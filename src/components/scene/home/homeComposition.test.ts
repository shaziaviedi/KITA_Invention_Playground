import { describe, expect, it } from "vitest";
import { homeSceneFrame } from "./homeComposition";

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
