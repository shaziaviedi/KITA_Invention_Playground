import { describe, expect, it } from "vitest";
import { scrollProgress, strokeProgress } from "./scrollProgress";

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
