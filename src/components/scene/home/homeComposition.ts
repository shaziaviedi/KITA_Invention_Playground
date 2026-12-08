import type { Box3 } from "three";

export function homeSceneFrame(
  bounds: { left: number; top: number; width: number; height: number },
  viewport: { width: number; height: number },
  span: readonly [number, number],
) {
  return {
    x: bounds.left + bounds.width / 2 - viewport.width / 2,
    y: viewport.height / 2 - bounds.top - bounds.height / 2,
    scale: Math.max(
      0,
      Math.min(bounds.width / span[0], bounds.height / span[1]),
    ),
  };
}

export function fitCycleScene(
  bounds: Box3,
  frame: ReturnType<typeof homeSceneFrame>,
  diameter: number,
) {
  const width = bounds.max.x - bounds.min.x;
  const height = bounds.max.y - bounds.min.y;
  const diagonal = Math.hypot(width, height);
  if (!diagonal || !frame.scale) return { x: 0, y: 0, scale: 1 };
  const scale = diameter / diagonal;
  return {
    x: ((frame.x - (bounds.min.x + bounds.max.x) / 2) * scale) / frame.scale,
    y: ((frame.y - (bounds.min.y + bounds.max.y) / 2) * scale) / frame.scale,
    scale,
  };
}
