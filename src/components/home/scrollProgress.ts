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
