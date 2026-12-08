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
