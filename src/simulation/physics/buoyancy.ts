import { Vector3, Quaternion } from "three";
import type { RigidBody } from "@dimforge/rapier3d-compat";
import { getPartDefinition, METERS_PER_UNIT } from "../../parts/catalog";
import type { InventionPart } from "../../state/types";
import { PHYSICS } from "../constants";
import { COURSE } from "../course";
import { sampleOcean, type OceanSample } from "../ocean";
import { vector } from "./assembly";
export function submergedFraction(
  pointY: number,
  heightM: number,
  surfaceM = 0,
) {
  return Math.max(
    0,
    Math.min(1, 0.5 + (surfaceM - pointY) / Math.max(heightM, 0.005)),
  );
}
export function waterVelocity(point: Vector3, time = 0, surface?: OceanSample) {
  const current = COURSE.currents.find(
    (c) =>
      Math.abs(point.x / METERS_PER_UNIT - c.position[0]) <= c.size[0] / 2 &&
      Math.abs(point.z / METERS_PER_UNIT - c.position[2]) <= c.size[2] / 2,
  );
  const wave = surface ?? sampleOcean(point.x, point.z, time, point.y);
  const velocity = new Vector3(...wave.velocity);
  if (current)
    velocity.addScaledVector(
      vector(current.direction),
      current.speedUnitsPerSecond * METERS_PER_UNIT,
    );
  return velocity;
}
export function pointVelocity(body: RigidBody, point: Vector3) {
  const velocity = new Vector3().copy(body.linvel());
  return velocity.add(
    new Vector3()
      .copy(body.angvel())
      .cross(point.clone().sub(new Vector3().copy(body.worldCom()))),
  );
}
export function applyWaterForces(
  body: RigidBody,
  part: InventionPart,
  position: Vector3,
  rotation: Quaternion,
  time = 0,
) {
  const definition = getPartDefinition(part.kind);
  const size = vector(definition.size).multiplyScalar(METERS_PER_UNIT);
  const vertical = new Vector3(0, 1, 0).applyQuaternion(rotation);
  // Four smooth water columns distribute lift; their lever arms produce roll and pitch.
  const columnHeight = Math.max(0.01, Math.abs(vertical.y) * size.y);
  const axes = [
    new Vector3(1, 0, 0),
    new Vector3(0, 1, 0),
    new Vector3(0, 0, 1),
  ].map((v) => v.applyQuaternion(rotation));
  for (const x of [-0.3, 0.3])
    for (const z of [-0.3, 0.3]) {
      const point = new Vector3(x * size.x, 0, z * size.z)
        .applyQuaternion(rotation)
        .add(position);
      const surface = sampleOcean(point.x, point.z, time, point.y);
      const submerged = submergedFraction(
        point.y,
        columnHeight,
        surface.height,
      );
      const force = new Vector3(
        0,
        (PHYSICS.waterDensity *
          PHYSICS.gravity *
          definition.buoyancy.displacedVolume *
          submerged) /
          4,
        0,
      );
      const relative = pointVelocity(body, point).sub(
        waterVelocity(point, time, surface),
      );
      const areas = [size.y * size.z, size.x * size.z, size.x * size.y];
      axes.forEach((axis, i) => {
        const speed = relative.dot(axis);
        const drag =
          ((0.5 *
            PHYSICS.waterDensity *
            PHYSICS.waterDrag[i] *
            areas[i] *
            speed *
            Math.abs(speed) +
            definition.mass * PHYSICS.linearWaterDrag * speed) *
            submerged) /
          4;
        // Limit only dissipative drag to avoid reversing a sample's velocity in one step.
        const limit = (definition.mass * Math.abs(speed)) / (8 * PHYSICS.step);
        force.addScaledVector(
          axis,
          -Math.sign(drag) * Math.min(Math.abs(drag), limit),
        );
      });
      body.addForceAtPoint(force, point, true);
    }
}
