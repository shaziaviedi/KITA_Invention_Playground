import { describe, expect, it } from "vitest";
import {
  oceanHeight,
  sampleOcean,
  MAX_WAVE_HEIGHT,
  OCEAN_WAVES,
} from "./ocean";
import { createOceanMaterial } from "../components/scene/course/shaders/ocean";
import { oceanGeometry } from "../components/scene/course/Water";
describe("shared ocean surface", () => {
  it("has bounded deterministic height, unit normals, and no random state", () => {
    for (let t = 0; t < 15; t += 0.3) {
      const sample = sampleOcean(0.7, -1.2, t);
      expect(Math.abs(sample.height)).toBeLessThanOrEqual(MAX_WAVE_HEIGHT);
      expect(Math.hypot(...sample.normal)).toBeCloseTo(1);
      expect(sample).toEqual(sampleOcean(0.7, -1.2, t));
    }
  });
  it("matches surface derivatives and vertical particle speed", () => {
    const x = 0.4,
      z = -0.2,
      t = 1.1,
      epsilon = 1e-5;
    const surface = sampleOcean(x, z, t);
    const dx =
      (sampleOcean(x + epsilon, z, t).height -
        sampleOcean(x - epsilon, z, t).height) /
      (2 * epsilon);
    const dz =
      (sampleOcean(x, z + epsilon, t).height -
        sampleOcean(x, z - epsilon, t).height) /
      (2 * epsilon);
    const dt =
      (sampleOcean(x, z, t + epsilon).height -
        sampleOcean(x, z, t - epsilon).height) /
      (2 * epsilon);
    expect(-surface.normal[0] / surface.normal[1]).toBeCloseTo(dx, 6);
    expect(-surface.normal[2] / surface.normal[1]).toBeCloseTo(dz, 6);
    expect(surface.velocity[1]).toBeCloseTo(dt, 6);
    expect(Math.hypot(...sampleOcean(x, z, t, -1).velocity)).toBeLessThan(
      Math.hypot(...surface.velocity),
    );
  });
  it("supplies the renderer with the exact physics coefficients and units", () => {
    const material = createOceanMaterial();
    OCEAN_WAVES.forEach((wave, i) => {
      const coefficients = material.uniforms.waves.value[i];
      expect(coefficients.toArray()).toEqual([
        wave.direction[0] * wave.k,
        wave.direction[1] * wave.k,
        wave.amplitude,
        wave.omega,
      ]);
      expect(material.uniforms.phases.value[i]).toBe(wave.phase);
    });
    expect(material.vertexShader).toContain("p.xz * 0.1");
    material.dispose();
  });
  it("extends past the course without a mesh seam and keeps the overview lightweight", () => {
    const full = oceanGeometry(false),
      mini = oceanGeometry(true);
    full.computeBoundingBox();
    expect(full.boundingBox!.min.x).toBe(-2000);
    expect(full.boundingBox!.max.z).toBe(2000);
    expect(full.attributes.position.count).toBeLessThan(20000);
    expect(mini.attributes.position.count).toBeLessThan(2000);
    full.dispose();
    mini.dispose();
  });
});

it("keeps triangle-interpolated water within 2 mm of the physical surface on the route", () => {
  const geometry = oceanGeometry(false);
  const positions = geometry.attributes.position;
  const step =
    Math.min(
      ...Array.from({ length: positions.count }, (_, i) =>
        positions.getX(i),
      ).filter((x) => x > 0),
    ) * 0.1;
  for (const t of [0, 1.17, 30, 179])
    for (let x = -3; x < 3; x += 0.19)
      for (let z = -3; z < 4; z += 0.23) {
        const x0 = Math.floor(x / step) * step,
          z0 = Math.floor(z / step) * step;
        const u = (x - x0) / step,
          v = (z - z0) / step;
        const a = oceanHeight(x0, z0, t),
          b = oceanHeight(x0 + step, z0, t);
        const c = oceanHeight(x0, z0 + step, t),
          d = oceanHeight(x0 + step, z0 + step, t);
        const rendered =
          u + v <= 1
            ? a * (1 - u - v) + b * u + c * v
            : b * (1 - v) + c * (1 - u) + d * (u + v - 1);
        expect(Math.abs(rendered - oceanHeight(x, z, t))).toBeLessThan(0.002);
      }
  geometry.dispose();
});
