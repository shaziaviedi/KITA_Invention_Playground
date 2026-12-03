import { describe, expect, it, vi } from "vitest";
import { Vector3 } from "three";
import { createPartAssets, partBox, chestLid } from "./PartAssets";
describe("shared part rendering resources", () => {
  it("reuses cached geometry/materials and disposes them with their canvas owner", () => {
    const assets = createPartAssets();
    const create = vi.fn(() => partBox([2, 0.75, 1.25], 0.12));
    const first = assets.geometry("float", create);
    expect(assets.geometry("float", create)).toBe(first);
    expect(create).toHaveBeenCalledTimes(1);
    const material = assets.material({ color: "#80957A", roughness: 0.9 });
    expect(assets.material({ color: "#80957A", roughness: 0.9 })).toBe(
      material,
    );
    const geometryDisposed = vi.fn(),
      materialDisposed = vi.fn();
    first.addEventListener("dispose", geometryDisposed);
    material.addEventListener("dispose", materialDisposed);
    assets.dispose();
    expect(geometryDisposed).toHaveBeenCalledTimes(1);
    expect(materialDisposed).toHaveBeenCalledTimes(1);
  });
  it("keeps the polished chest lid within the existing physical dimensions", () => {
    const geometry = chestLid([1, 0.252, 0.8]);
    geometry.computeBoundingBox();
    const size = geometry.boundingBox!.getSize(new Vector3());
    expect(size.x).toBeCloseTo(1);
    expect(size.y).toBeCloseTo(0.252);
    expect(size.z).toBeCloseTo(0.8);
    geometry.dispose();
  });
});
