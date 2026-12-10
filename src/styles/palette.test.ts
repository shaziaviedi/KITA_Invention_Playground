import { describe, expect, it } from "vitest";
import { palette } from "./palette";

function luminance(hex: string) {
  const channels = [1, 3, 5].map((offset) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
function contrast(first: string, second: string) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe("interface palette contrast", () => {
  it("keeps body copy, secondary labels, focus and selection readable on every UI surface", () => {
    for (const surface of [palette.night, palette.navy, palette.slate]) {
      for (const ink of [
        palette["off-white"],
        palette.muted,
        palette.cyan,
        palette.turquoise,
      ]) {
        expect(contrast(ink, surface)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
  it("keeps dark action labels readable in default, hover and selected states", () => {
    for (const fill of [
      palette.honeycomb,
      palette.peach,
      palette.turquoise,
      palette.cyan,
    ]) {
      expect(contrast(palette.night, fill)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("keeps warnings readable on panels and ocean line art visible on the homepage", () => {
    expect(contrast(palette.peach, palette.navy)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(palette.cyan, palette.night)).toBeGreaterThanOrEqual(3);
  });
  it("keeps voyage typography readable over the sky and open water", () => {
    for (const surface of [
      palette["ocean-sky"],
      palette.cyan,
      palette.turquoise,
    ]) {
      expect(contrast(palette.night, surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(palette.lazuli, surface)).toBeGreaterThanOrEqual(3);
    }
    expect(
      contrast(palette["off-white"], palette.night),
    ).toBeGreaterThanOrEqual(4.5);
  });
});

it("keeps the brighter green and purple ecosystem headings readable", () => {
  for (const ink of [palette["jade-ink"], palette["violet-ink"]]) {
    for (const surface of [palette.night, palette.navy, palette.slate])
      expect(contrast(ink, surface)).toBeGreaterThanOrEqual(4.5);
  }
});
