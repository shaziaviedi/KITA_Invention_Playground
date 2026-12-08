import { describe, expect, it } from "vitest";
import {
  BoxGeometry,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Vector3,
} from "three";
import { createPart } from "../state/useProjectStore";
import { getPartDefinition } from "../parts/catalog";
import { validAttachmentTargets, worldSocket } from "./assembly";
import {
  insideWorkspace,
  nearestPointerSocket,
  pointerPlacement,
} from "./placementPointer";

const rect = { left: 240, top: 130, width: 800, height: 600 };
function cameraFor(width = 800, height = 600, zoom = 46) {
  const camera = new OrthographicCamera(
    -width / 2,
    width / 2,
    height / 2,
    -height / 2,
    0.1,
    150,
  );
  camera.zoom = zoom;
  camera.position.set(10, 9, 11);
  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return camera;
}
function pointerAt(point: Vector3, camera: OrthographicCamera, bounds = rect) {
  const projected = point.clone().project(camera);
  return {
    clientX: bounds.left + ((projected.x + 1) * bounds.width) / 2,
    clientY: bounds.top + ((1 - projected.y) * bounds.height) / 2,
  };
}
describe("workspace pointer placement", () => {
  it("maps an offset canvas to the grid, independent of side-panel and header sizes", () => {
    const camera = cameraFor();
    const pointer = pointerAt(new Vector3(2.13, 0, -1.13), camera);
    const point = pointerPlacement(
      pointer,
      rect,
      camera,
      [],
      "buoyant-block",
      [0, 0, 0],
    );
    expect(point).toEqual([2.25, 0.375, -1.25]);
    const phone = { left: 0, top: 240, width: 390, height: 420 };
    const mobileCamera = cameraFor(phone.width, phone.height, 32);
    expect(
      pointerPlacement(
        pointerAt(new Vector3(2.13, 0, -1.13), mobileCamera, phone),
        phone,
        mobileCamera,
        [],
        "buoyant-block",
        [0, 0, 0],
      ),
    ).toEqual(point);
  });
  it("rejects side-panel/outside coordinates instead of projecting unexpected floor positions", () => {
    const camera = cameraFor();
    for (const pointer of [
      { clientX: 100, clientY: 400 },
      { clientX: 1040, clientY: 400 },
      { clientX: 400, clientY: 80 },
      { clientX: 400, clientY: 730 },
    ]) {
      expect(insideWorkspace(pointer, rect)).toBe(false);
      expect(
        pointerPlacement(pointer, rect, camera, [], "beam", [0, 0, 0]),
      ).toBeNull();
    }
    expect(
      insideWorkspace({ clientX: 0, clientY: 0 }, { ...rect, width: 0 }),
    ).toBe(false);
  });
  it("uses real part surfaces while ignoring uncommitted preview meshes", () => {
    const camera = cameraFor();
    const geometry = new BoxGeometry(2, 1, 2);
    const material = new MeshBasicMaterial();
    const part = new Mesh(geometry, material);
    part.position.set(0, 0.5, 0);
    part.userData.partId = "real";
    part.updateMatrixWorld();
    const ghost = new Mesh(geometry, material);
    ghost.position.set(0, 2, 0);
    ghost.updateMatrixWorld();
    const pointer = pointerAt(new Vector3(0, 1, 0), camera);
    expect(
      pointerPlacement(
        pointer,
        rect,
        camera,
        [ghost, part],
        "platform",
        [0, 0, 0],
      )?.[1],
    ).toBeCloseTo(1.1);
    geometry.dispose();
    material.dispose();
  });
  it("magnetizes a rotated drive in screen pixels at different zoom levels and excludes occupied targets", () => {
    const motor = createPart("motor", [0, 3, 0], [0.3, 0.8, -0.2]);
    const assembly = { parts: [motor], connections: [] };
    const targets = validAttachmentTargets(createPart("propeller"), assembly);
    const drive = worldSocket(
      motor,
      getPartDefinition("motor").sockets.find((s) => s.id === "drive")!,
    ).position;
    for (const zoom of [18, 46, 100]) {
      const camera = cameraFor(800, 600, zoom);
      const pointer = pointerAt(drive, camera);
      pointer.clientX += 25;
      expect(
        nearestPointerSocket(pointer, rect, camera, assembly, targets),
      ).toEqual({ partId: motor.id, socketId: "drive" });
      expect(
        nearestPointerSocket(pointer, rect, camera, assembly, []),
      ).toBeUndefined();
      pointer.clientX += 20;
      expect(
        nearestPointerSocket(pointer, rect, camera, assembly, targets),
      ).toBeUndefined();
    }
  });
});
