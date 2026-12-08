import { describe, expect, it } from "vitest";
import { getPartDefinition, partDisplayColor } from "./catalog";
import { palette } from "../styles/palette";

describe("shared part material colors", () => {
  it("uses orange spheres and cyan buoyant blocks for new and saved default parts", () => {
    expect(getPartDefinition("sphere").color).toBe(palette.peach);
    expect(getPartDefinition("buoyant-block").color).toBe(palette.cyan);
    expect(partDisplayColor("sphere", palette.cyan)).toBe(palette.peach);
    expect(partDisplayColor("buoyant-block", palette.jade)).toBe(palette.cyan);
    expect(partDisplayColor("buoyant-block", "#80957a")).toBe(palette.cyan);
  });
  it("preserves custom colors and unaffected parts", () => {
    expect(partDisplayColor("sphere", palette.violet)).toBe(palette.violet);
    expect(partDisplayColor("block", palette.jade)).toBe(palette.jade);
    expect(partDisplayColor("sphere")).toBe(palette.peach);
  });
});
