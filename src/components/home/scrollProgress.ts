export function scrollProgress(top: number, height: number, viewport: number) {
  return Math.max(
    0,
    Math.min(
      1,
      (viewport * 0.78 - top) / Math.max(1, viewport * 0.44 + height * 0.12),
    ),
  );
}
export function strokeProgress(progress: number, index: number, count: number) {
  return Math.max(
    0,
    Math.min(1, progress * (1 + Math.max(0, count - 1) * 0.12) - index * 0.12),
  );
}

export function cycleProgress(top: number, height: number, viewport: number) {
  const finishTop =
    height <= viewport ? viewport - height - 24 : viewport * 0.8 - height;
  return Math.max(
    0,
    Math.min(
      1,
      (viewport * 0.85 - top) / Math.max(1, viewport * 0.85 - finishTop),
    ),
  );
}
export function cycleStageProgress(progress: number, index: number) {
  return Math.max(0, Math.min(1, (progress - index / 4) / 0.1));
}

export function cycleArrowProgress(progress: number, index: number) {
  return Math.max(0, Math.min(1, (progress - index / 4 - 0.1) / 0.15));
}

export function cycleArrowStrokeProgress(progress: number) {
  return {
    shaft: Math.max(0, Math.min(1, progress / 0.86)),
    head: Math.max(0, Math.min(1, (progress - 0.86) / 0.14)),
  };
}
