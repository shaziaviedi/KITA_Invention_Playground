import { Box3, Euler, Matrix3, Matrix4, Quaternion, Vector3 } from "three";
import { OBB } from "three/addons/math/OBB.js";
import { getPartDefinition, type AttachmentPoint } from "../parts/catalog";
import type {
  Assembly,
  InventionPart,
  PartConnection,
  PartKind,
  SocketEndpoint,
  Vec3,
} from "../state/types";
import { EDITOR } from "./config";

const vector = (v: Vec3) => new Vector3(...v);
const orientation = (part: InventionPart) =>
  new Quaternion().setFromEuler(new Euler(...part.rotation));
export const endpointKey = (endpoint: SocketEndpoint) =>
  `${endpoint.partId}/${endpoint.socketId}`;
export function socketsCompatible(a: AttachmentPoint, b: AttachmentPoint) {
  return (
    a.kind === b.kind &&
    (a.kind === "structural" ||
      (!!a.polarity && !!b.polarity && a.polarity !== b.polarity))
  );
}
export function worldSocket(part: InventionPart, socket: AttachmentPoint) {
  const rotation = orientation(part);
  return {
    position: vector(socket.position)
      .applyQuaternion(rotation)
      .add(vector(part.position)),
    normal: vector(socket.normal).applyQuaternion(rotation),
  };
}
export function partBounds(part: InventionPart) {
  const box = new Box3().setFromCenterAndSize(
    new Vector3(),
    vector(getPartDefinition(part.kind).size),
  );
  return box.applyMatrix4(
    new Matrix4().compose(
      vector(part.position),
      orientation(part),
      new Vector3(1, 1, 1),
    ),
  );
}
function collisionBoxes(part: InventionPart) {
  const definition = getPartDefinition(part.kind);
  const boxes = definition.collisionBoxes ?? [
    { size: definition.size, center: [0, 0, 0] as Vec3 },
  ];
  const rotation = orientation(part);
  const matrix = new Matrix3().setFromMatrix4(
    new Matrix4().makeRotationFromQuaternion(rotation),
  );
  // A small inset allows touching surfaces without allowing visible penetration.
  return boxes.map(
    (box) =>
      new OBB(
        vector(box.center).applyQuaternion(rotation).add(vector(part.position)),
        vector(box.size).multiplyScalar(0.5).addScalar(-EDITOR.contactInset),
        matrix,
      ),
  );
}
export function placementError(
  candidate: InventionPart,
  others: InventionPart[],
): string | null {
  if (![...candidate.position, ...candidate.rotation].every(Number.isFinite))
    return "Use finite numbers for position and rotation.";
  const bounds = partBounds(candidate);
  if (bounds.min.y < -EDITOR.contactInset)
    return "Keep the piece above the building grid.";
  if (
    bounds.min.x < -EDITOR.boundary ||
    bounds.max.x > EDITOR.boundary ||
    bounds.min.z < -EDITOR.boundary ||
    bounds.max.z > EDITOR.boundary ||
    bounds.max.y > EDITOR.maxHeight
  ) {
    return "Keep your idea inside the 24 × 24 building area and below 12 units high.";
  }
  const candidateBoxes = collisionBoxes(candidate);
  for (const other of others) {
    if (other.id === candidate.id) continue;
    if (
      candidateBoxes.some((a) =>
        collisionBoxes(other).some((b) => a.intersectsOBB(b)),
      )
    ) {
      return `That space is occupied by ${getPartDefinition(other.kind).name}. Try a free spot or a matching socket.`;
    }
  }
  return null;
}
function socketForEndpoint(parts: InventionPart[], endpoint: SocketEndpoint) {
  const part = parts.find((p) => p.id === endpoint.partId);
  const socket =
    part &&
    getPartDefinition(part.kind).sockets.find(
      (s) => s.id === endpoint.socketId,
    );
  return part && socket ? { part, socket, ...worldSocket(part, socket) } : null;
}
export function connectionIsValid(
  connection: PartConnection,
  parts: InventionPart[],
) {
  const a = socketForEndpoint(parts, connection.a);
  const b = socketForEndpoint(parts, connection.b);
  return (
    !!a &&
    !!b &&
    a.part.id !== b.part.id &&
    a.socket.kind === connection.kind &&
    b.socket.kind === connection.kind &&
    socketsCompatible(a.socket, b.socket) &&
    a.position.distanceTo(b.position) <= EDITOR.connectionTolerance &&
    a.normal.dot(b.normal) < -0.999
  );
}
export function reconcileConnections(
  parts: InventionPart[],
  connections: PartConnection[],
) {
  const occupied = new Set<string>();
  return connections.filter((connection) => {
    const a = endpointKey(connection.a);
    const b = endpointKey(connection.b);
    if (
      occupied.has(a) ||
      occupied.has(b) ||
      !connectionIsValid(connection, parts)
    )
      return false;
    occupied.add(a);
    occupied.add(b);
    return true;
  });
}
function occupiedSockets(
  connections: PartConnection[],
  excludingPart?: string,
) {
  return new Set(
    connections
      .filter(
        (c) => c.a.partId !== excludingPart && c.b.partId !== excludingPart,
      )
      .flatMap((c) => [endpointKey(c.a), endpointKey(c.b)]),
  );
}
function addContactConnections(
  candidate: InventionPart,
  parts: InventionPart[],
  connections: PartConnection[],
) {
  const allParts = parts.filter((p) => p.id !== candidate.id).concat(candidate);
  const result = reconcileConnections(allParts, connections);
  const occupied = occupiedSockets(result);
  for (const source of getPartDefinition(candidate.kind).sockets) {
    const a = { partId: candidate.id, socketId: source.id };
    if (occupied.has(endpointKey(a))) continue;
    const sourceWorld = worldSocket(candidate, source);
    for (const other of allParts) {
      if (other.id === candidate.id) continue;
      const target = getPartDefinition(other.kind).sockets.find((socket) => {
        const b = { partId: other.id, socketId: socket.id };
        const targetWorld = worldSocket(other, socket);
        return (
          socketsCompatible(source, socket) &&
          !occupied.has(endpointKey(b)) &&
          sourceWorld.position.distanceTo(targetWorld.position) <=
            EDITOR.connectionTolerance &&
          sourceWorld.normal.dot(targetWorld.normal) < -0.999
        );
      });
      if (!target) continue;
      const b = { partId: other.id, socketId: target.id };
      result.push({ id: crypto.randomUUID(), kind: source.kind, a, b });
      occupied.add(endpointKey(a));
      occupied.add(endpointKey(b));
      break;
    }
  }
  return result;
}
export interface PlacementResult {
  part: InventionPart;
  connections: PartConnection[];
  error: string | null;
  snapped: boolean;
  target?: SocketEndpoint;
  assembly?: Assembly;
}
export function resolvePlacement(
  candidate: InventionPart,
  assembly: Assembly,
  snap = true,
  allowLift = true,
  acceptsPart?: (part: InventionPart) => boolean,
): PlacementResult {
  const occupied = occupiedSockets(assembly.connections, candidate.id);
  const possibilities: {
    result: PlacementResult;
    distance: number;
    key: string;
  }[] = [];
  if (snap) {
    for (const source of getPartDefinition(candidate.kind).sockets) {
      if (
        assembly.connections.some((c) =>
          [c.a, c.b].some(
            (e) => e.partId === candidate.id && e.socketId === source.id,
          ),
        )
      )
        continue;
      const sourceWorld = worldSocket(candidate, source);
      for (const other of assembly.parts) {
        if (other.id === candidate.id) continue;
        for (const target of getPartDefinition(other.kind).sockets) {
          const endpoint = { partId: other.id, socketId: target.id };
          if (
            !socketsCompatible(source, target) ||
            occupied.has(endpointKey(endpoint))
          )
            continue;
          const distance = sourceWorld.position.distanceTo(
            worldSocket(other, target).position,
          );
          if (distance > EDITOR.snapDistance) continue;
          const result = fitSocket(
            candidate,
            assembly,
            endpoint,
            source,
            allowLift,
          );
          if (!result.error && (!acceptsPart || acceptsPart(result.part)))
            possibilities.push({
              result,
              distance,
              key: `${endpointKey(endpoint)}/${source.id}`,
            });
        }
      }
    }
  }
  const snapped = possibilities.sort(
    (a, b) => a.distance - b.distance || a.key.localeCompare(b.key),
  )[0];
  if (snapped) return snapped.result;
  const error = placementError(candidate, assembly.parts);
  return {
    part: candidate,
    error,
    snapped: false,
    connections: error
      ? assembly.connections
      : addContactConnections(candidate, assembly.parts, assembly.connections),
  };
}

export function connectedPartIds(id: string, assembly: Assembly) {
  const ids = new Set([id]);
  const links = reconcileConnections(assembly.parts, assembly.connections);
  for (const current of ids)
    for (const link of links) {
      if (link.a.partId === current) ids.add(link.b.partId);
      if (link.b.partId === current) ids.add(link.a.partId);
    }
  return ids;
}

function fitSocket(
  candidate: InventionPart,
  assembly: Assembly,
  endpoint: SocketEndpoint,
  source: AttachmentPoint,
  allowLift = true,
): PlacementResult {
  const target = socketForEndpoint(assembly.parts, endpoint)!;
  const sourceNormal = worldSocket(candidate, source).normal;
  let rotation = new Quaternion()
    .setFromUnitVectors(sourceNormal, target.normal.clone().negate())
    .multiply(orientation(candidate));
  if (source.kind === "drive") {
    // A shaft has a local up vector too, so arbitrary motor rotations keep their roll.
    const frame = (normal: Vector3, up: Vector3) => {
      const z = normal.normalize();
      const y = up.addScaledVector(z, -up.dot(z)).normalize();
      return new Quaternion().setFromRotationMatrix(
        new Matrix4().makeBasis(y.clone().cross(z), y, z),
      );
    };
    rotation = frame(
      target.normal.clone().negate(),
      vector(target.socket.up ?? [0, 1, 0]).applyQuaternion(
        orientation(target.part),
      ),
    ).multiply(
      frame(vector(source.normal), vector(source.up ?? [0, 1, 0])).invert(),
    );
  }
  let part: InventionPart = {
    ...candidate,
    rotation: new Euler()
      .setFromQuaternion(rotation)
      .toArray()
      .slice(0, 3) as Vec3,
    position: target.position
      .clone()
      .sub(vector(source.position).applyQuaternion(rotation))
      .toArray() as Vec3,
  };
  let others = assembly.parts.filter((p) => p.id !== candidate.id);
  const lifted = new Set<string>();
  const lift = -partBounds(part).min.y;
  // A floor-mounted motor's larger propeller needs clearance; lift its linked structure atomically.
  if (
    allowLift &&
    source.kind === "drive" &&
    lift > EDITOR.contactInset &&
    !assembly.parts.some((p) => p.id === candidate.id)
  ) {
    const linked = connectedPartIds(target.part.id, assembly);
    linked.forEach((id) => lifted.add(id));
    others = others.map((p) =>
      linked.has(p.id)
        ? {
            ...p,
            position: [
              p.position[0],
              p.position[1] + lift,
              p.position[2],
            ] as Vec3,
          }
        : p,
    );
    part = {
      ...part,
      position: [part.position[0], part.position[1] + lift, part.position[2]],
    };
  }
  const parts = [...others, part];
  const error =
    placementError(part, others) ??
    others
      .filter((p) => lifted.has(p.id))
      .map((p) =>
        placementError(
          p,
          others.filter((other) => !lifted.has(other.id)),
        ),
      )
      .find(Boolean) ??
    null;
  const connections = error
    ? assembly.connections
    : addContactConnections(part, others, assembly.connections);
  return {
    part,
    error,
    connections,
    snapped: !error,
    target: error ? undefined : endpoint,
    assembly: { parts, connections },
  };
}

export function alignToSocket(
  candidate: InventionPart,
  assembly: Assembly,
  endpoint: SocketEndpoint,
): PlacementResult {
  const target = socketForEndpoint(assembly.parts, endpoint);
  const fail = (error: string): PlacementResult => ({
    part: candidate,
    connections: assembly.connections,
    error,
    snapped: false,
  });
  if (!target) return fail("That attachment point is no longer available.");
  if (
    occupiedSockets(assembly.connections, candidate.id).has(
      endpointKey(endpoint),
    )
  )
    return fail("That socket already has a connection.");
  const sources = getPartDefinition(candidate.kind)
    .sockets.filter((socket) => socketsCompatible(socket, target.socket))
    .sort(
      (a, b) =>
        worldSocket(candidate, a).normal.dot(target.normal) -
        worldSocket(candidate, b).normal.dot(target.normal),
    );
  for (const source of sources) {
    const result = fitSocket(candidate, assembly, endpoint, source);
    if (!result.error) return result;
  }
  return fail(
    "This piece cannot fit that socket. Try a different attachment point.",
  );
}
export function findFreePosition(
  part: InventionPart,
  assembly: Assembly,
): PlacementResult | null {
  const bounds = partBounds({ ...part, position: [0, 0, 0] });
  const y = -bounds.min.y;
  for (let ring = 0; ring <= 22; ring++) {
    for (let x = -ring; x <= ring; x++) {
      for (let z = -ring; z <= ring; z++) {
        if (ring && Math.max(Math.abs(x), Math.abs(z)) !== ring) continue;
        const candidate = { ...part, position: [x * 0.5, y, z * 0.5] as Vec3 };
        if (!placementError(candidate, assembly.parts))
          return resolvePlacement(candidate, assembly, false);
      }
    }
  }
  return null;
}
export function poweredPropeller(partId: string, assembly: Assembly) {
  const propeller = assembly.parts.find(
    (p) => p.id === partId && p.kind === "propeller",
  );
  if (!propeller) return null;
  const connection = assembly.connections.find(
    (c) =>
      connectionIsValid(c, assembly.parts) &&
      c.kind === "drive" &&
      (c.a.partId === partId || c.b.partId === partId),
  );
  const motorId =
    connection &&
    (connection.a.partId === partId
      ? connection.b.partId
      : connection.a.partId);
  const motor = assembly.parts.find(
    (p) => p.id === motorId && p.kind === "motor",
  );
  return motor?.properties.enabled &&
    motor.properties.powerLevel > 0 &&
    propeller.properties.enabled
    ? motor
    : null;
}

export function placementCenter(
  point: Vector3,
  normal: Vector3,
  kind: PartKind,
  rotation: Vec3,
): Vec3 {
  const size = getPartDefinition(kind).size;
  const quaternion = new Quaternion().setFromEuler(new Euler(...rotation));
  const axes = [
    new Vector3(1, 0, 0),
    new Vector3(0, 1, 0),
    new Vector3(0, 0, 1),
  ];
  const radius = axes.reduce(
    (sum, axis, i) =>
      sum +
      (Math.abs(axis.applyQuaternion(quaternion).dot(normal)) * size[i]) / 2,
    0,
  );
  const center = point.clone().addScaledVector(normal, radius);
  const snap = (n: number) => Math.round(n / EDITOR.gridStep) * EDITOR.gridStep;
  return [snap(center.x), center.y, snap(center.z)];
}

export function validAttachmentTargets(
  candidate: InventionPart,
  assembly: Assembly,
): SocketEndpoint[] {
  return assembly.parts
    .flatMap((part) =>
      getPartDefinition(part.kind).sockets.map((socket) => ({
        partId: part.id,
        socketId: socket.id,
      })),
    )
    .filter((endpoint) => !alignToSocket(candidate, assembly, endpoint).error);
}
