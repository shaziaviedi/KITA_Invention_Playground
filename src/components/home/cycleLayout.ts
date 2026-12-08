export const CYCLE_STAGES = [
  {
    id: "imagine",
    title: "Imagine",
    text: "Start with a what if",
    x: -1,
    y: -1,
  },
  { id: "build", title: "Build", text: "Give your idea a shape", x: 1, y: -1 },
  { id: "test", title: "Test", text: "Find out what happens", x: 1, y: 1 },
  {
    id: "improve",
    title: "Improve",
    text: "Try another possibility",
    x: -1,
    y: 1,
  },
] as const;
export type CycleBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};
type Point = { x: number; y: number };
const center = (box: CycleBox): Point => ({
  x: box.left + box.width / 2,
  y: box.top + box.height / 2,
});
const point = (p: Point) => `${p.x.toFixed(3)} ${p.y.toFixed(3)}`;
function arrowhead(tip: Point, direction: Point) {
  const length = Math.hypot(direction.x, direction.y) || 1;
  const dx = direction.x / length;
  const dy = direction.y / length;
  const wing = (side: number) => ({
    x: tip.x - dx * 9 - dy * 5 * side,
    y: tip.y - dy * 9 + dx * 5 * side,
  });
  return `M${point(wing(-1))}L${point(tip)}L${point(wing(1))}`;
}

export function cycleArrowPaths(models: readonly CycleBox[], narrow: boolean) {
  if (models.length !== CYCLE_STAGES.length) return [];
  const centers = models.map(center);
  const origin = {
    x: centers.reduce((sum, p) => sum + p.x, 0) / 4,
    y: centers.reduce((sum, p) => sum + p.y, 0) / 4,
  };
  return models.map((model, index) => {
    const next = models[(index + 1) % 4];
    const currentPoint = centers[index];
    const nextPoint = centers[(index + 1) % 4];
    if (narrow) {
      if (index === 3) {
        const start = { x: model.left - 10, y: currentPoint.y };
        const end = { x: next.left - 10, y: nextPoint.y };
        const rail = Math.max(4, Math.min(model.left, next.left) - 26);
        const d = `M${point(start)}C${rail} ${start.y} ${rail} ${start.y - 20} ${rail} ${start.y - 32}V${end.y + 32}Q${rail} ${end.y} ${point(end)}`;
        return { start, end, d, head: arrowhead(end, { x: 1, y: 0 }) };
      }
      const start = { x: currentPoint.x, y: model.top + model.height + 10 };
      const end = { x: nextPoint.x, y: next.top - 10 };
      const bend = index % 2 ? -12 : 12;
      const middleY = (start.y + end.y) / 2;
      const d = `M${point(start)}C${start.x + bend} ${middleY} ${end.x + bend} ${middleY} ${point(end)}`;
      return {
        start,
        end,
        d,
        head: arrowhead(end, { x: -bend, y: end.y - middleY }),
      };
    }
    const radius = Math.hypot(
      currentPoint.x - origin.x,
      currentPoint.y - origin.y,
    );
    if (!radius)
      return { start: currentPoint, end: nextPoint, d: "", head: "" };
    // Clear each whole model slot, including its corners, rather than masking the line.
    const gap = (box: CycleBox) =>
      2 *
      Math.asin(
        Math.min(
          0.38,
          (Math.hypot(box.width, box.height) / 2 + 10) / (2 * radius),
        ),
      );
    const from =
      Math.atan2(currentPoint.y - origin.y, currentPoint.x - origin.x) +
      gap(model);
    let to =
      Math.atan2(nextPoint.y - origin.y, nextPoint.x - origin.x) - gap(next);
    while (to < from) to += Math.PI * 2;
    const at = (angle: number) => ({
      x: origin.x + Math.cos(angle) * radius,
      y: origin.y + Math.sin(angle) * radius,
    });
    const start = at(from);
    const end = at(to);
    const d = `M${point(start)}A${radius} ${radius} 0 0 1 ${point(end)}`;
    return {
      start,
      end,
      d,
      head: arrowhead(end, { x: -Math.sin(to), y: Math.cos(to) }),
    };
  });
}

export function fitCycleViewport(
  height: number,
  headingHeight: number,
  viewport: number,
) {
  const available = Math.max(1, viewport - headingHeight - 32 - 48);
  const scale = Math.min(1, available / Math.max(1, height));
  return { scale, height: height * scale };
}
