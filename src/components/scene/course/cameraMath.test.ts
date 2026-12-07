import { describe, expect, it } from "vitest";
import { OrthographicCamera, PerspectiveCamera, Vector3 } from "three";
import { COURSE } from "../../../simulation/course";
import { regionBounds } from "../../../simulation/courseGeometry";
import { followFrame, overviewFrame } from "./cameraMath";

const box = regionBounds(COURSE.bounds);
const corners = [box.min.x, box.max.x].flatMap((x) =>
  [box.min.y, box.max.y].flatMap((y) =>
    [box.min.z, box.max.z].map((z) => new Vector3(x, y, z)),
  ),
);
describe("course camera framing", () => {
  it.each([
    [900, 560],
    [360, 430],
    [240, 150],
  ])("frames the entire course in perspective at %s × %s", (width, height) => {
    const frame = overviewFrame(COURSE, width, height);
    const camera = new PerspectiveCamera(
      COURSE.camera.fov,
      width / height,
      0.1,
      COURSE.camera.far,
    );
    camera.position.set(...frame.position);
    camera.lookAt(new Vector3(...frame.target));
    camera.updateMatrixWorld();
    corners.forEach((corner) => {
      const point = corner.clone().project(camera);
      expect(Math.abs(point.x)).toBeLessThan(1);
      expect(Math.abs(point.y)).toBeLessThan(1);
      expect(point.z).toBeGreaterThan(-1);
      expect(point.z).toBeLessThan(1);
    });
  });
  it("fits the same level inside the lightweight orthographic preview", () => {
    const width = 240,
      height = 150;
    const frame = overviewFrame(COURSE, width, height);
    const camera = new OrthographicCamera(
      -width / 2,
      width / 2,
      height / 2,
      -height / 2,
      0.1,
      COURSE.camera.far,
    );
    camera.zoom = frame.zoom;
    camera.position.set(...frame.position);
    camera.lookAt(new Vector3(...frame.target));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    corners.forEach((corner) => {
      const point = corner.clone().project(camera);
      expect(Math.abs(point.x)).toBeLessThan(1);
      expect(Math.abs(point.y)).toBeLessThan(1);
    });
  });
  it("frames the route independently of the distant ocean extent", () => {
    const frame = overviewFrame(COURSE, 900, 560);
    const largerOcean = {
      ...COURSE,
      water: {
        ...COURSE.water,
        size: [8000, 2.4, 8000] as [number, number, number],
      },
    };
    expect(overviewFrame(largerOcean, 900, 560)).toEqual(frame);
    expect(new Vector3(...frame.position).length()).toBeLessThan(300);
  });
  it("follows actual anchor displacement and accommodates wider inventions", () => {
    const a = followFrame([0, 0, 0], [2, 1, 2], 0);
    const b = followFrame([8, 3, 10], [2, 1, 2], 0);
    expect(b.position.map((n, i) => n - a.position[i])).toEqual([8, 3, 10]);
    expect(b.target.map((n, i) => n - a.target[i])).toEqual([8, 3, 10]);
    const wide = followFrame([0, 0, 0], [24, 8, 20], 0);
    expect(wide.position[1]).toBeGreaterThan(a.position[1]);
    expect(wide.position[2]).toBeLessThan(a.position[2]);
    const turned = followFrame([0, 0, 0], [2, 1, 2], Math.PI);
    expect(turned.position[2]).toBeGreaterThan(0);
  });
});
