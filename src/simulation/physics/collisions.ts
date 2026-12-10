import RAPIER, { type World, type RigidBody } from "@dimforge/rapier3d-compat";
import { Euler, Quaternion } from "three";
import { getPartDefinition, METERS_PER_UNIT } from "../../parts/catalog";
import type { InventionPart, Vec3 } from "../../state/types";
import { partShapes } from "../../parts/geometry";
import { COURSE } from "../course";
import { courseColliders } from "../courseGeometry";
import { localPosition, orientation, vector } from "./assembly";
export function addCourseColliders(world: World) {
  const ids = new Map<number, string>();
  for (const collider of courseColliders(COURSE)) {
    const size = vector(collider.size).multiplyScalar(METERS_PER_UNIT / 2);
    const position = vector(collider.position).multiplyScalar(METERS_PER_UNIT);
    const rotation = new Quaternion().setFromEuler(
      new Euler(...collider.rotation),
    );
    const shape = world.createCollider(
      RAPIER.ColliderDesc.cuboid(size.x, size.y, size.z)
        .setTranslation(position.x, position.y, position.z)
        .setRotation(rotation)
        .setFriction(0.6)
        .setRestitution(0.05),
    );
    ids.set(shape.handle, collider.id);
  }
  return ids;
}
export function addPartColliders(
  world: World,
  body: RigidBody,
  part: InventionPart,
  offset: Vec3,
) {
  const definition = getPartDefinition(part.kind);
  const boxes = partShapes(part);
  const totalVolume = boxes.reduce(
    (n, box) => n + box.size[0] * box.size[1] * box.size[2],
    0,
  );
  const rotation: Quaternion = orientation(part);
  return boxes.map((box) => {
    const size = vector(box.size).multiplyScalar(METERS_PER_UNIT / 2);
    const position = vector(box.center)
      .multiplyScalar(METERS_PER_UNIT)
      .applyQuaternion(rotation)
      .add(localPosition(part, offset));
    const mass =
      (definition.mass * box.size[0] * box.size[1] * box.size[2]) / totalVolume;
    return world.createCollider(
      RAPIER.ColliderDesc.cuboid(size.x, size.y, size.z)
        .setTranslation(position.x, position.y, position.z)
        .setRotation(rotation)
        .setMass(mass)
        .setFriction(0.8)
        .setRestitution(0.02),
      body,
    );
  });
}
