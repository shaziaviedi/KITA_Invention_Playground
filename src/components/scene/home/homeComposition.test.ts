import { describe, expect, it } from "vitest";
import { Box3, Vector3 } from "three";
import { fitCycleScene, homeSceneFrame } from "./homeComposition";

describe("homepage DOM-to-scene placement", () => {
  it("keeps a section's objects aligned as its DOM box scrolls", () => {
    const bounds = { left: 200, top: 100, width: 400, height: 300 };
    const viewport = { width: 1000, height: 800 };
    const frame = homeSceneFrame(bounds, viewport, [8, 6]);
    expect(frame).toEqual({ x: -100, y: 150, scale: 50 });
    const scrolled = homeSceneFrame({ ...bounds, top: -200 }, viewport, [8, 6]);
    expect(scrolled.x).toBe(frame.x);
    expect(scrolled.y - frame.y).toBe(300);
    expect(scrolled.scale).toBe(frame.scale);
  });
  it("fits narrower slots without needing another canvas or changing page geometry", () => {
    const bounds = { left: 20, top: 100, width: 280, height: 220 };
    expect(
      homeSceneFrame(bounds, { width: 320, height: 568 }, [10, 6]),
    ).toEqual({ x: 0, y: 74, scale: 28 });
  });
});

it("centers differently offset cycle assemblies at a consistent visible size", () => {
  const frame = { x: 120, y: -80, scale: 60 };
  for (const [x, y, width, height] of [
    [-40, 20, 150, 90],
    [220, -130, 70, 110],
    [100, -20, 130, 80],
  ]) {
    const bounds = new Box3(
      new Vector3(x, y, -10),
      new Vector3(x + width, y + height, 10),
    );
    const fit = fitCycleScene(bounds, frame, 180);
    expect(Math.hypot(width, height) * fit.scale).toBeCloseTo(180);
    expect(
      frame.x + (x + width / 2 - frame.x) * fit.scale + fit.x * frame.scale,
    ).toBeCloseTo(frame.x);
    expect(
      frame.y + (y + height / 2 - frame.y) * fit.scale + fit.y * frame.scale,
    ).toBeCloseTo(frame.y);
  }
});
