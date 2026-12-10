import { Box3, Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { InventionPart, Vec3 } from "../state/types";
import { getPartDefinition } from "./catalog";

export function partBounds(part: InventionPart) {
  const box = new Box3().setFromCenterAndSize(
    new Vector3(),
    new Vector3(...getPartDefinition(part.kind).size),
  );
  return box.applyMatrix4(
    new Matrix4().compose(
      new Vector3(...part.position),
      new Quaternion().setFromEuler(new Euler(...part.rotation)),
      new Vector3(1, 1, 1),
    ),
  );
}

export function partShapes(part: InventionPart) {
  const definition = getPartDefinition(part.kind);
  return (
    definition.collisionBoxes ?? [
      { size: definition.size, center: [0, 0, 0] as Vec3 },
    ]
  );
}
