import { describe, expect, it } from "vitest";
import { Box3, Vector3 } from "three";
import { COURSE } from "./course";
import {
  colliderBounds,
  courseColliders,
  inventionBounds,
  isInsideRegion,
  launchPlacement,
  regionBounds,
} from "./courseGeometry";
import { defaultProperties, getPartDefinition } from "../parts/catalog";
import type { InventionPart } from "../state/types";

describe("Treasure Voyage level configuration", () => {
  it("keeps the five sections continuous and uses editor units", () => {
    expect(COURSE.sections).toHaveLength(5);
    COURSE.sections
      .slice(1)
      .forEach((section, i) =>
        expect(section.fromZ).toBe(COURSE.sections[i].toZ),
      );
    expect(COURSE.units).toEqual({ metersPerUnit: 0.1, up: "y" });
    expect(COURSE.simulationAvailable).toBe(false);
    expect(new Set(courseColliders(COURSE).map((c) => c.id)).size).toBe(
      courseColliders(COURSE).length,
    );
  });
  it("keeps all colliders inside the rendered ocean footprint", () => {
    const water = regionBounds(COURSE.water);
    for (const shape of courseColliders(COURSE)) {
      const bounds = colliderBounds(shape);
      expect(bounds.min.x).toBeGreaterThanOrEqual(water.min.x);
      expect(bounds.max.x).toBeLessThanOrEqual(water.max.x);
      expect(bounds.min.z).toBeGreaterThanOrEqual(water.min.z);
      expect(bounds.max.z).toBeLessThanOrEqual(water.max.z);
      expect(shape.size.every((n) => n > 0)).toBe(true);
    }
  });
  it("leaves the launch and wide open-water passage free of rocks and docks", () => {
    const launch = new Box3(
      new Vector3(-12, 0, -37),
      new Vector3(12, 12.12, -13),
    );
    const open = COURSE.sections.find(
      (section) => section.id === "open-water",
    )!;
    for (const shape of [...COURSE.rocks, ...COURSE.docks, ...COURSE.islands]) {
      expect(launch.intersectsBox(colliderBounds(shape.collider))).toBe(false);
    }
    COURSE.rocks.forEach((rock) =>
      expect(colliderBounds(rock.collider).min.z).toBeGreaterThanOrEqual(
        open.toZ,
      ),
    );
    expect(COURSE.launch.size[0]).toBeGreaterThan(24);
    expect(COURSE.launch.size[2]).toBeGreaterThan(24);
  });
  it("provides distinct clear routes on either side of the rocky passage", () => {
    for (const x of [-25, 25]) {
      const route = new Box3(
        new Vector3(x - 4, -2, 2),
        new Vector3(x + 4, 5, 20),
      );
      COURSE.rocks.forEach((rock) =>
        expect(route.intersectsBox(colliderBounds(rock.collider))).toBe(false),
      );
    }
  });
  it("defines a detectable finish region without declaring a test result", () => {
    expect(isInsideRegion([0, 0.2, 34], COURSE.finish)).toBe(true);
    expect(isInsideRegion(COURSE.launch.position, COURSE.finish)).toBe(false);
    expect(isInsideRegion([25, 0, 34], COURSE.finish)).toBe(false);
  });
  it("stores normalized sideways current directions and readable arrow positions", () => {
    COURSE.currents.forEach((current) => {
      expect(new Vector3(...current.direction).length()).toBeCloseTo(1);
      expect(current.direction[0]).toBe(1);
      expect(current.speedUnitsPerSecond).toBeGreaterThan(0);
      current.arrows.forEach((point) =>
        expect(isInsideRegion(point, current)).toBe(true),
      );
    });
  });
  it("places an unchanged invention at full scale with its lowest point above the sea", () => {
    const parts: InventionPart[] = [
      {
        id: "beam",
        kind: "beam",
        color: getPartDefinition("beam").color,
        position: [5, 2, -3],
        rotation: [0, 0, Math.PI / 4],
        properties: defaultProperties(),
      },
    ];
    const before = JSON.stringify(parts);
    const placement = launchPlacement(parts);
    const original = inventionBounds(parts);
    const placed = original
      .clone()
      .translate(new Vector3(...placement.offset))
      .translate(new Vector3(...COURSE.launch.position));
    expect(placed.min.y).toBeCloseTo(COURSE.launch.position[1]);
    expect(placed.getCenter(new Vector3()).x).toBeCloseTo(
      COURSE.launch.position[0],
    );
    expect(placed.getCenter(new Vector3()).z).toBeCloseTo(
      COURSE.launch.position[2],
    );
    placed
      .getSize(new Vector3())
      .toArray()
      .forEach((length, axis) =>
        expect(length).toBeCloseTo(
          original.getSize(new Vector3()).getComponent(axis),
          10,
        ),
      );
    expect(JSON.stringify(parts)).toBe(before);
  });
});
