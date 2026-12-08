type Rect = { left: number; top: number; width: number; height: number };
const padding = 8;
const margin = 12;
function overlap(a: Rect, b: Rect) {
  return (
    Math.max(
      0,
      Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left),
    ) *
    Math.max(
      0,
      Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top),
    )
  );
}
export function tourLayout(
  target: Rect | null,
  popup: { width: number; height: number },
  viewport: Rect,
) {
  const size = { width: popup.width, height: popup.height };
  const left = viewport.left + margin;
  const top = viewport.top + margin;
  const right = viewport.left + viewport.width - margin;
  const bottom = viewport.top + viewport.height - margin;
  const highlight = target
    ? {
        left: Math.max(viewport.left + 2, target.left - padding),
        top: Math.max(viewport.top + 2, target.top - padding),
        width: 0,
        height: 0,
      }
    : null;
  if (highlight && target) {
    highlight.width = Math.max(
      0,
      Math.min(
        viewport.left + viewport.width - 2,
        target.left + target.width + padding,
      ) - highlight.left,
    );
    highlight.height = Math.max(
      0,
      Math.min(
        viewport.top + viewport.height - 2,
        target.top + target.height + padding,
      ) - highlight.top,
    );
  }
  const candidates = [
    {
      left: Math.max(left, right - popup.width),
      top: Math.max(top, bottom - popup.height),
      ...size,
    },
    { left, top: Math.max(top, bottom - popup.height), ...size },
    { left: Math.max(left, right - popup.width), top, ...size },
    { left, top, ...size },
  ];
  const position = highlight
    ? candidates.reduce((best, next) =>
        overlap(next, highlight) < overlap(best, highlight) ? next : best,
      )
    : candidates[0];
  return { highlight, position };
}
