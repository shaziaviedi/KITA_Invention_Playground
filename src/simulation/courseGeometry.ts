import { Box3, Euler, Matrix4, Quaternion, Vector3 } from "three";
import type { InventionPart, Vec3 } from "../state/types";
import { getPartDefinition } from "../parts/catalog";
import type { BoxRegion, CourseDefinition } from "./course";

export function regionBounds(region: BoxRegion) {
  return new Box3().setFromCenterAndSize(
    new Vector3(...region.position),
    new Vector3(...region.size),
  );
}
export function isInsideRegion(point: Vec3, region: BoxRegion) {
  return regionBounds(region).containsPoint(new Vector3(...point));
}
export function courseColliders(course: CourseDefinition) {
  return [
    ...course.islands,
    ...course.docks,
    ...course.rocks,
    ...course.boundaries,
  ].map((item) => ({ id: item.id, ...item.collider }));
}
export function inventionBounds(parts: InventionPart[]) {
  const bounds = new Box3();
  for (const part of parts) {
    const box = new Box3().setFromCenterAndSize(
      new Vector3(),
      new Vector3(...getPartDefinition(part.kind).size),
    );
    box.applyMatrix4(
      new Matrix4().compose(
        new Vector3(...part.position),
        new Quaternion().setFromEuler(new Euler(...part.rotation)),
        new Vector3(1, 1, 1),
      ),
    );
    bounds.union(box);
  }
  return parts.length
    ? bounds
    : new Box3(new Vector3(-1, 0, -1), new Vector3(1, 1, 1));
}
export function launchPlacement(parts: InventionPart[]) {
  const bounds = inventionBounds(parts);
  const center = bounds.getCenter(new Vector3());
  return {
    offset: [-center.x, -bounds.min.y, -center.z] as Vec3,
    size: bounds.getSize(new Vector3()).toArray() as Vec3,
  };
}

export function colliderBounds(collider: import("./course").BoxCollider) {
  return new Box3()
    .setFromCenterAndSize(new Vector3(), new Vector3(...collider.size))
    .applyMatrix4(
      new Matrix4().makeRotationFromEuler(new Euler(...collider.rotation)),
    )
    .translate(new Vector3(...collider.position));
}
