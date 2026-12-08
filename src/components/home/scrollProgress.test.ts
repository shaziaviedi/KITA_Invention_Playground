import { describe, expect, it } from "vitest";
import { fitCycleViewport } from "./cycleLayout";
import {
  cycleProgress,
  cycleStageProgress,
  cycleArrowProgress,
  cycleArrowStrokeProgress,
  scrollProgress,
  strokeProgress,
} from "./scrollProgress";

describe("homepage scroll drawing", () => {
  it("tracks scroll position in either direction and clamps outside the section", () => {
    expect(scrollProgress(900, 350, 800)).toBe(0);
    expect(scrollProgress(-500, 350, 800)).toBe(1);
    const middle = scrollProgress(400, 350, 800);
    const further = scrollProgress(200, 350, 800);
    expect(middle).toBeGreaterThan(0);
    expect(further).toBeGreaterThan(middle);
    expect(scrollProgress(400, 350, 800)).toBe(middle);
    expect(scrollProgress(0, 0, 0)).toBe(0);
  });
  it("starts paths in order and completes every stroke", () => {
    expect(strokeProgress(0.15, 0, 3)).toBeGreaterThan(0);
    expect(strokeProgress(0.15, 2, 3)).toBe(0);
    for (let index = 0; index < 5; index++) {
      expect(strokeProgress(0, index, 5)).toBe(0);
      expect(strokeProgress(1, index, 5)).toBe(1);
    }
  });
  it("finishes the drawing while a short section is still comfortably in view", () => {
    for (const [viewport, height] of [
      [800, 400],
      [568, 350],
    ]) {
      const progress = scrollProgress(viewport * 0.2, height, viewport);
      expect(progress).toBe(1);
      expect(strokeProgress(progress, 2, 3)).toBe(1);
      expect(scrollProgress(viewport * 0.7, height, viewport)).toBeLessThan(
        progress,
      );
    }
  });
});

describe("invention cycle progression", () => {
  it("activates the four models in order and reverses without losing the return loop", () => {
    for (let index = 0; index < 4; index++) {
      const progress = index / 4 + 0.05;
      expect(cycleStageProgress(progress, index)).toBeCloseTo(0.5);
      if (index < 3) expect(cycleStageProgress(progress, index + 1)).toBe(0);
      if (index > 0) expect(cycleStageProgress(progress, index - 1)).toBe(1);
    }
    expect(cycleStageProgress(0.05, 0)).toBe(0.5);
    for (let index = 0; index < 4; index++)
      expect(cycleStageProgress(1, index)).toBe(1);
  });
  it("finishes the full loop while its bottom is visible on desktop and phones", () => {
    for (const [viewport, height] of [
      [800, 820],
      [568, 840],
    ]) {
      expect(cycleProgress(viewport * 0.85, height, viewport)).toBe(0);
      expect(
        cycleProgress(viewport * 0.55 - height, height, viewport),
      ).toBeCloseTo(1);
      expect(cycleProgress(-height - 20, height, viewport)).toBe(1);
      expect(cycleProgress(100, height, viewport)).toBeLessThan(
        cycleProgress(0, height, viewport),
      );
    }
  });
});

it("completes the cycle with the whole composition still visible", () => {
  for (const [viewport, height] of [
    [800, 620],
    [725, 605],
    [568, 392],
  ]) {
    const finishTop = viewport - height - 24;
    expect(cycleProgress(finishTop, height, viewport)).toBe(1);
    expect(finishTop + height).toBeLessThan(viewport);
    expect(
      cycleStageProgress(cycleProgress(finishTop, height, viewport), 3),
    ).toBe(1);
    expect(cycleProgress(finishTop + 50, height, viewport)).toBeLessThan(1);
  }
});
it("starts each model when the drawn circle reaches its quarter point", () => {
  for (let index = 0; index < 4; index++) {
    expect(cycleStageProgress(index / 4, index)).toBe(0);
    expect(cycleStageProgress(index / 4 + 0.01, index)).toBeGreaterThan(0);
    expect(cycleStageProgress((index + 1) / 4, index)).toBe(1);
  }
});

it("draws each connecting arrow after its model and before the next model", () => {
  for (let index = 0; index < 4; index++) {
    const start = index / 4;
    expect(cycleArrowProgress(start + 0.05, index)).toBe(0);
    expect(cycleStageProgress(start + 0.1, index)).toBeCloseTo(1);
    expect(cycleArrowProgress(start + 0.1, index)).toBeCloseTo(0);
    expect(cycleArrowProgress(start + 0.175, index)).toBeCloseTo(0.5);
    expect(cycleArrowProgress(start + 0.25, index)).toBeCloseTo(1);
    expect(cycleArrowProgress(start + 0.1, index)).toBeLessThan(
      cycleArrowProgress(start + 0.2, index),
    );
  }
});
it("keeps tall narrow layouts progressing until the final stage is visible", () => {
  const viewport = 568;
  const height = 784;
  expect(cycleProgress(0, height, viewport)).toBeLessThan(1);
  expect(cycleProgress(viewport * 0.8 - height, height, viewport)).toBeCloseTo(
    1,
  );
});

it("finishes arrow shafts before drawing heads and rewinds in reverse order", () => {
  for (const progress of [0, 0.2, 0.5, 0.85, 0.86]) {
    expect(cycleArrowStrokeProgress(progress).head).toBe(0);
  }
  expect(cycleArrowStrokeProgress(0.86).shaft).toBe(1);
  const drawingHead = cycleArrowStrokeProgress(0.93);
  expect(drawingHead.shaft).toBe(1);
  expect(drawingHead.head).toBeCloseTo(0.5);
  expect(cycleArrowStrokeProgress(1).head).toBeCloseTo(1);
  expect(cycleArrowStrokeProgress(0.5).head).toBe(0);
  expect(cycleArrowStrokeProgress(0.5).shaft).toBeLessThan(1);
  expect(cycleArrowStrokeProgress(-1)).toEqual({ shaft: 0, head: 0 });
  expect(cycleArrowStrokeProgress(2)).toEqual({ shaft: 1, head: 1 });
});

it("completes every arrow and head when the fitted chart and heading are visible", () => {
  for (const viewport of [568, 725, 795, 900]) {
    const heading = 80;
    const fit = fitCycleViewport(824, heading, viewport);
    const chartTop = 24 + heading + 32;
    const progress = cycleProgress(chartTop, fit.height, viewport);
    expect(progress).toBeCloseTo(1);
    for (let index = 0; index < 4; index++) {
      const arrow = cycleArrowStrokeProgress(
        cycleArrowProgress(progress, index),
      );
      expect(arrow.shaft).toBeCloseTo(1);
      expect(arrow.head).toBeCloseTo(1);
    }
    expect(cycleProgress(chartTop + 100, fit.height, viewport)).toBeLessThan(1);
  }
});
