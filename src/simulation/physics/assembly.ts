import { Euler, Quaternion, Vector3 } from "three";
import { reconcileConnections, poweredPropeller } from "../../editor/assembly";
import { getPartDefinition, METERS_PER_UNIT } from "../../parts/catalog";
import type { Assembly, InventionPart, Vec3 } from "../../state/types";
import { inventionBounds, launchPlacement } from "../courseGeometry";
import type { BuildProperties } from "../types";
export const vector = (v: Vec3) => new Vector3(...v);
export const orientation = (part: InventionPart) =>
  new Quaternion().setFromEuler(new Euler(...part.rotation));
export function connectedGroups(assembly: Assembly): InventionPart[][] {
  const links = reconcileConnections(assembly.parts, assembly.connections);
  const remaining = new Set(assembly.parts.map((p) => p.id));
  const groups: InventionPart[][] = [];
  for (const part of assembly.parts) {
    if (!remaining.has(part.id)) continue;
    const ids = new Set([part.id]);
    const queue = [part.id];
    remaining.delete(part.id);
    for (const id of queue) {
      for (const link of links) {
        const next =
          link.a.partId === id
            ? link.b.partId
            : link.b.partId === id
              ? link.a.partId
              : null;
        if (next && remaining.delete(next)) {
          ids.add(next);
          queue.push(next);
        }
      }
    }
    groups.push(assembly.parts.filter((p) => ids.has(p.id)));
  }
  return groups;
}
export function partShapes(part: InventionPart) {
  const definition = getPartDefinition(part.kind);
  return (
    definition.collisionBoxes ?? [
      { size: definition.size, center: [0, 0, 0] as Vec3 },
    ]
  );
}
function partMassCenter(part: InventionPart) {
  const shapes = partShapes(part);
  const volume = shapes.reduce(
    (n, box) => n + box.size[0] * box.size[1] * box.size[2],
    0,
  );
  return shapes
    .reduce(
      (center, box) =>
        center.addScaledVector(
          vector(box.center),
          (box.size[0] * box.size[1] * box.size[2]) / volume,
        ),
      new Vector3(),
    )
    .applyQuaternion(orientation(part))
    .add(vector(part.position));
}
export function prepareAssembly(assembly: Assembly) {
  const clean: Assembly = {
    parts: structuredClone(assembly.parts),
    connections: structuredClone(
      reconcileConnections(assembly.parts, assembly.connections),
    ),
  };
  const groups = connectedGroups(clean);
  const offset = launchPlacement(clean.parts).offset;
  const mass = clean.parts.reduce(
    (n, p) => n + getPartDefinition(p.kind).mass,
    0,
  );
  const center = clean.parts
    .reduce(
      (v, p) =>
        v.addScaledVector(partMassCenter(p), getPartDefinition(p.kind).mass),
      new Vector3(),
    )
    .divideScalar(mass || 1);
  const build: BuildProperties = {
    massKg: mass,
    displacedVolumeM3: clean.parts.reduce(
      (n, p) => n + getPartDefinition(p.kind).buoyancy.displacedVolume,
      0,
    ),
    centerOfMass: center.toArray() as Vec3,
    groups: groups.length,
    poweredPropellers: clean.parts.filter((p) => poweredPropeller(p.id, clean))
      .length,
    rudders: clean.parts.filter(
      (p) => p.kind === "rudder" && p.properties.enabled,
    ).length,
    widthUnits: inventionBounds(clean.parts).getSize(new Vector3()).x,
  };
  return { assembly: clean, groups, offset, build };
}
export const localPosition = (part: InventionPart, offset: Vec3) =>
  vector(part.position).add(vector(offset)).multiplyScalar(METERS_PER_UNIT);
