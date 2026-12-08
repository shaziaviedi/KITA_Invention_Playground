import { describe, expect, it } from "vitest";
import { tourLayout } from "./tourLayout";
const viewport = { left: 0, top: 0, width: 1280, height: 800 };
const popup = { width: 350, height: 280 };
function intersects(
  a: { left: number; top: number; width: number; height: number },
  b: typeof a,
) {
  return (
    a.left < b.left + b.width &&
    a.left + a.width > b.left &&
    a.top < b.top + b.height &&
    a.top + a.height > b.top
  );
}
describe("contextual tutorial layout", () => {
  it("adds breathing room around the measured target without changing its layout", () => {
    const target = { left: 300, top: 120, width: 600, height: 44 };
    expect(tourLayout(target, popup, viewport).highlight).toEqual({
      left: 292,
      top: 112,
      width: 616,
      height: 60,
    });
    expect(target).toEqual({ left: 300, top: 120, width: 600, height: 44 });
  });
  it("moves the guide away from the real log or library instead of covering either", () => {
    for (const target of [
      { left: 1020, top: 500, width: 240, height: 280 },
      { left: 16, top: 90, width: 244, height: 690 },
    ]) {
      const { highlight, position } = tourLayout(target, popup, viewport);
      expect(intersects(highlight!, position)).toBe(false);
      expect(position.left).toBeGreaterThanOrEqual(12);
      expect(position.left + position.width).toBeLessThanOrEqual(1268);
    }
  });
  it("tracks changed bounds and clips padded outlines to a phone's visible viewport", () => {
    const phone = { left: 0, top: 0, width: 390, height: 640 };
    const target = { left: 0, top: -40, width: 390, height: 200 };
    const first = tourLayout(target, { width: 350, height: 250 }, phone);
    expect(first.highlight).toEqual({
      left: 2,
      top: 2,
      width: 386,
      height: 166,
    });
    expect(intersects(first.highlight!, first.position)).toBe(false);
    const moved = tourLayout(
      { ...target, top: 440 },
      { width: 350, height: 250 },
      phone,
    );
    expect(moved.highlight?.top).toBe(432);
    expect(moved.position.top).toBe(12);
  });
  it("accepts browser rectangle dimensions inherited from DOMRect prototypes", () => {
    const browserRect = Object.create({
      width: 350,
      height: 280,
    }) as typeof popup;
    const target = { left: 1020, top: 500, width: 240, height: 280 };
    expect(tourLayout(target, browserRect, viewport)).toEqual(
      tourLayout(target, popup, viewport),
    );
  });
  it("supports an offset visual viewport and a missing or offscreen target", () => {
    const visible = { left: 30, top: 180, width: 390, height: 400 };
    const { position, highlight } = tourLayout(
      null,
      { width: 350, height: 250 },
      visible,
    );
    expect(highlight).toBeNull();
    expect(position).toEqual({ left: 58, top: 318, width: 350, height: 250 });
    expect(
      tourLayout(
        { left: 0, top: -300, width: 100, height: 100 },
        popup,
        viewport,
      ).highlight?.height,
    ).toBe(0);
  });
});
