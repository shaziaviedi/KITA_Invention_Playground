import { describe, expect, it } from "vitest";
import { Box3, Vector3 } from "three";
import type { InventionPart, PartKind } from "../state/types";
import { defaultProperties, getPartDefinition } from "./catalog";
import { partBounds, partShapes } from "./geometry";

function part(kind: PartKind): InventionPart {
  return {
    id: kind,
    kind,
    position: [3, 2, -4],
    rotation: [0, 0, 0],
    color: getPartDefinition(kind).color,
    properties: defaultProperties(),
  };
}

describe("shared part geometry", () => {
  it("keeps translated and rotated extents in editor units without changing the part", () => {
    const beam = part("beam");
    beam.rotation[2] = Math.PI / 4;
    const before = structuredClone(beam);
    const [x, y, z] = getPartDefinition("beam").size;
    const bounds = partBounds(beam);
    const size = bounds.getSize(new Vector3());
    expect(size.x).toBeCloseTo((x + y) / Math.sqrt(2));
    expect(size.y).toBeCloseTo((x + y) / Math.sqrt(2));
    expect(size.z).toBeCloseTo(z);
    expect(bounds.getCenter(new Vector3()).toArray()).toEqual(beam.position);
    bounds.translate(new Vector3(10, 10, 10));
    expect(partBounds(beam).getCenter(new Vector3()).toArray()).toEqual(
      beam.position,
    );
    expect(beam).toEqual(before);
  });

  it("preserves the open cargo-holder cavity for editing and physics", () => {
    const holder = part("cargo-holder");
    const shapes = partShapes(holder).map((shape) =>
      new Box3().setFromCenterAndSize(
        new Vector3(...shape.center),
        new Vector3(...shape.size),
      ),
    );
    expect(shapes.some((box) => box.containsPoint(new Vector3()))).toBe(false);
    expect(
      shapes.some((box) => box.containsPoint(new Vector3(0, -0.3, 0))),
    ).toBe(true);
    expect(
      shapes.some((box) => box.containsPoint(new Vector3(0.8, 0, 0))),
    ).toBe(true);
  });

  it("retains the existing centered box approximation for other shapes", () => {
    const sphere = part("sphere");
    expect(partShapes(sphere)).toEqual([
      { size: getPartDefinition("sphere").size, center: [0, 0, 0] },
    ]);
  });
});
