import { describe, expect, it } from "vitest";
import {
  CYCLE_STAGES,
  cycleArrowPaths,
  fitCycleViewport,
  type CycleBox,
} from "./cycleLayout";

const distanceToBox = (point: { x: number; y: number }, box: CycleBox) =>
  Math.hypot(
    Math.max(box.left - point.x, 0, point.x - box.left - box.width),
    Math.max(box.top - point.y, 0, point.y - box.top - box.height),
  );

describe("cycle connections", () => {
  it("leaves real gaps around model slots at different desktop sizes", () => {
    for (const [ring, size] of [
      [480, 160],
      [520, 180],
    ]) {
      const models = CYCLE_STAGES.map(({ x, y }) => ({
        left: 540 + x * ring * 0.3 - size / 2,
        top: 272 + y * ring * 0.3 - size / 2,
        width: size,
        height: size,
      }));
      const paths = cycleArrowPaths(models, false);
      expect(paths).toHaveLength(4);
      paths.forEach(({ start, end, d, head }, index) => {
        expect(distanceToBox(start, models[index])).toBeGreaterThan(10);
        expect(distanceToBox(end, models[(index + 1) % 4])).toBeGreaterThan(10);
        expect(d).toContain("A");
        expect(d.match(/M/g)).toHaveLength(1);
        expect(head.match(/M/g)).toHaveLength(1);
        expect(head).toContain(`L${end.x.toFixed(3)} ${end.y.toFixed(3)}`);
        expect(d).not.toContain("Z");
        expect(d).not.toContain("NaN");
      });
      expect(paths[0].end.x).toBeGreaterThan(paths[0].start.x);
      expect(paths[1].end.y).toBeGreaterThan(paths[1].start.y);
      expect(paths[2].end.x).toBeLessThan(paths[2].start.x);
      expect(paths[3].end.y).toBeLessThan(paths[3].start.y);
    }
  });
  it("connects narrow stages in order and returns up the clear left margin", () => {
    const models = CYCLE_STAGES.map((_, i) => ({
      left: 30,
      top: 108 + i * 182,
      width: 130,
      height: 130,
    }));
    const paths = cycleArrowPaths(models, true);
    paths.slice(0, 3).forEach(({ start, end }, i) => {
      expect(start.y).toBe(models[i].top + models[i].height + 10);
      expect(end.y).toBe(models[i + 1].top - 10);
      expect(end.y).toBeGreaterThan(start.y);
    });
    expect(paths[3].start.x).toBeLessThan(models[3].left);
    expect(paths[3].end.x).toBeLessThan(models[0].left);
    expect(paths[3].end.y).toBeLessThan(paths[3].start.y);
  });
  it("waits until all four stage boxes exist", () => {
    expect(cycleArrowPaths([], false)).toEqual([]);
  });
});

it("fits the complete desktop chart below an unchanged heading", () => {
  for (const viewport of [568, 725, 795, 900, 1200]) {
    const heading = 80;
    const fit = fitCycleViewport(824, heading, viewport);
    expect(fit.scale).toBeGreaterThan(0);
    expect(fit.scale).toBeLessThanOrEqual(1);
    expect(fit.height / 824).toBeCloseTo(fit.scale);
    expect(24 + heading + 32 + fit.height + 24).toBeLessThanOrEqual(viewport);
  }
});
