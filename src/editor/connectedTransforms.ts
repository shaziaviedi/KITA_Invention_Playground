import { Euler, Quaternion, Vector3 } from "three";
import type { Assembly, InventionPart, Vec3 } from "../state/types";
import {
  connectedPartIds,
  placementError,
  reconcileConnections,
  resolvePlacement,
  type PlacementResult,
} from "./assembly";

export type PartTransform = Pick<InventionPart, "position" | "rotation">;
export function moveConnectedParts(
  assembly: Assembly,
  id: string,
  transform: PartTransform,
): Assembly {
  const pivot = assembly.parts.find((p) => p.id === id)!;
  const ids = connectedPartIds(id, assembly);
  const rotation = (angles: Vec3) =>
    new Quaternion().setFromEuler(new Euler(...angles));
  const delta = rotation(transform.rotation).multiply(
    rotation(pivot.rotation).invert(),
  );
  const origin = new Vector3(...pivot.position);
  return {
    parts: assembly.parts.map((part) =>
      ids.has(part.id)
        ? {
            ...part,
            position: new Vector3(...part.position)
              .sub(origin)
              .applyQuaternion(delta)
              .add(new Vector3(...transform.position))
              .toArray() as Vec3,
            rotation: new Euler()
              .setFromQuaternion(
                delta.clone().multiply(rotation(part.rotation)),
              )
              .toArray()
              .slice(0, 3) as Vec3,
          }
        : part,
    ),
    connections: assembly.connections,
  };
}
export function resolveConnectedTransform(
  assembly: Assembly,
  id: string,
  transform: PartTransform,
  snap = true,
): PlacementResult {
  const ids = connectedPartIds(id, assembly);
  const moved = moveConnectedParts(assembly, id, transform);
  const candidate = moved.parts.find((p) => p.id === id)!;
  if (ids.size === 1) {
    const placement = resolvePlacement(candidate, moved, snap);
    const result = placement.assembly ?? moved;
    const connections = reconcileConnections(
      result.parts,
      placement.connections,
    );
    return {
      ...placement,
      connections,
      assembly: { parts: result.parts, connections },
    };
  }
  const staticAssembly = {
    parts: assembly.parts.filter((p) => !ids.has(p.id)),
    connections: assembly.connections,
  };
  const atPose = (part: InventionPart) => moveConnectedParts(moved, id, part);
  const groupError = (group: Assembly) =>
    group.parts
      .filter((p) => ids.has(p.id))
      .map((p) => placementError(p, staticAssembly.parts))
      .find(Boolean) ?? null;
  const placement = resolvePlacement(
    candidate,
    staticAssembly,
    snap,
    false,
    (part) => !groupError(atPose(part)),
  );
  const result = placement.snapped ? atPose(placement.part) : moved;
  const error = groupError(result);
  const connections = reconcileConnections(result.parts, [
    ...assembly.connections,
    ...placement.connections,
  ]);
  return {
    part: result.parts.find((p) => p.id === id)!,
    error,
    snapped: placement.snapped && !error,
    connections,
    assembly: { parts: result.parts, connections },
  };
}
