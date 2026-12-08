import {
  Plane,
  Raycaster,
  Vector2,
  Vector3,
  type Camera,
  type Object3D,
} from "three";
import { EDITOR } from "./config";
import { getPartDefinition } from "../parts/catalog";
import type { Assembly, PartKind, SocketEndpoint, Vec3 } from "../state/types";
import { placementCenter, worldSocket } from "./assembly";

type Pointer = { clientX: number; clientY: number };
type ViewportRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};
export function insideWorkspace(pointer: Pointer, rect: ViewportRect) {
  return (
    rect.width > 0 &&
    rect.height > 0 &&
    pointer.clientX >= rect.left &&
    pointer.clientY >= rect.top &&
    pointer.clientX < rect.left + rect.width &&
    pointer.clientY < rect.top + rect.height
  );
}
function belongsToPart(object: Object3D | null): boolean {
  for (let current = object; current; current = current.parent) {
    if (current.userData.partId) return true;
  }
  return false;
}
export function pointerPlacement(
  pointer: Pointer,
  rect: ViewportRect,
  camera: Camera,
  objects: Object3D[],
  kind: PartKind,
  rotation: Vec3,
): Vec3 | null {
  if (!insideWorkspace(pointer, rect)) return null;
  const raycaster = new Raycaster();
  raycaster.setFromCamera(
    new Vector2(
      ((pointer.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((pointer.clientY - rect.top) / rect.height) * 2,
    ),
    camera,
  );
  const hit = raycaster
    .intersectObjects(objects, true)
    .find(
      (intersection) =>
        !intersection.object.userData.socketPoint &&
        belongsToPart(intersection.object),
    );
  const point =
    hit?.point ??
    raycaster.ray.intersectPlane(
      new Plane(new Vector3(0, 1, 0), 0),
      new Vector3(),
    );
  if (!point) return null;
  const normal =
    hit?.face?.normal.clone().transformDirection(hit.object.matrixWorld) ??
    new Vector3(0, 1, 0);
  return placementCenter(point, normal, kind, rotation);
}
export function nearestPointerSocket(
  pointer: Pointer,
  rect: ViewportRect,
  camera: Camera,
  assembly: Assembly,
  targets: SocketEndpoint[],
  radius: number = EDITOR.pointerSnapRadius,
): SocketEndpoint | undefined {
  if (!insideWorkspace(pointer, rect)) return;
  let closest: SocketEndpoint | undefined;
  let distance = radius;
  for (const target of targets) {
    const part = assembly.parts.find((p) => p.id === target.partId);
    const socket =
      part &&
      getPartDefinition(part.kind).sockets.find(
        (s) => s.id === target.socketId,
      );
    if (!part || !socket) continue;
    const point = worldSocket(part, socket).position.project(camera);
    if (point.z < -1 || point.z > 1) continue;
    const pixels = Math.hypot(
      rect.left + ((point.x + 1) * rect.width) / 2 - pointer.clientX,
      rect.top + ((1 - point.y) * rect.height) / 2 - pointer.clientY,
    );
    if (pixels < distance) {
      closest = target;
      distance = pixels;
    }
  }
  return closest;
}
