import { Box3, Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { getPartDefinition } from '../parts/catalog';
import type { InventionPart, Vec3 } from '../state/types';
// Presentation only: fit the unchanged invention onto the preview's departure island.
// This transform does not modify project data or imply a physical size/buoyancy model.
export function previewTransform(parts: InventionPart[]): { scale: number; offset: Vec3 } {
  if (!parts.length) return { scale: 1, offset: [0, 0, 0] };
  const bounds = new Box3();
  for (const part of parts) {
    const size = new Vector3(...getPartDefinition(part.kind).size).addScalar(0.1);
    const box = new Box3().setFromCenterAndSize(new Vector3(), size);
    const matrix = new Matrix4().compose(new Vector3(...part.position), new Quaternion().setFromEuler(new Euler(...part.rotation)), new Vector3(1, 1, 1));
    bounds.union(box.applyMatrix4(matrix));
  }
  const size = bounds.getSize(new Vector3());
  const center = bounds.getCenter(new Vector3());
  return { scale: Math.min(0.75, 2.1 / Math.max(size.x, size.z), 2.4 / size.y), offset: [-center.x, -bounds.min.y, -center.z] };
}
