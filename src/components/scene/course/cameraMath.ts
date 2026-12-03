import { Matrix4, Vector3 } from "three";
import type { Vec3 } from "../../../state/types";
import { regionBounds } from "../../../simulation/courseGeometry";
import type { CourseDefinition } from "../../../simulation/course";

export type CourseCameraMode = "follow" | "orbit" | "overview";
export function overviewFrame(
  course: CourseDefinition,
  width: number,
  height: number,
) {
  const target = new Vector3(...course.camera.overviewTarget);
  const direction = new Vector3(...course.camera.overviewPosition)
    .sub(target)
    .normalize();
  const view = new Matrix4()
    .lookAt(
      new Vector3(...course.camera.overviewPosition),
      target,
      new Vector3(0, 1, 0),
    )
    .invert();
  const bounds = regionBounds(course.water).union(regionBounds(course.bounds));
  bounds.translate(target.clone().negate()).applyMatrix4(view);
  const size = bounds.getSize(new Vector3());
  const aspect = Math.max(width, 1) / Math.max(height, 1);
  const tangent = Math.tan((course.camera.fov * Math.PI) / 360);
  const distance =
    Math.max(size.y / (2 * tangent), size.x / (2 * tangent * aspect)) * 1.12 +
    size.z / 2;
  return {
    position: target
      .clone()
      .addScaledVector(direction, distance)
      .toArray() as Vec3,
    target: target.toArray() as Vec3,
    zoom: Math.min(width / size.x, height / size.y) / 1.1,
  };
}
export function followFrame(anchor: Vec3, size: Vec3, heading: number) {
  const extent = Math.max(size[0], size[2], size[1] * 0.8, 4);
  const rotation = new Matrix4().makeRotationY(heading);
  const offset = new Vector3(
    Math.max(6, extent * 0.4),
    Math.max(12, extent * 1.15),
    -Math.max(20, extent * 1.85),
  ).applyMatrix4(rotation);
  const ahead = new Vector3(
    0,
    Math.max(0.8, size[1] * 0.35),
    Math.min(7, 4 + extent * 0.15),
  ).applyMatrix4(rotation);
  return {
    position: offset.add(new Vector3(...anchor)).toArray() as Vec3,
    target: ahead.add(new Vector3(...anchor)).toArray() as Vec3,
  };
}
