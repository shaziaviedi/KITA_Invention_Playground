import { Quaternion, Vector3 } from "three";
import type { RigidBody } from "@dimforge/rapier3d-compat";
import type { InventionPart } from "../../state/types";
import { getPartDefinition, METERS_PER_UNIT } from "../../parts/catalog";
import { oceanHeight } from "../ocean";
import { PHYSICS } from "../constants";
import { pointVelocity, submergedFraction, waterVelocity } from "./buoyancy";
export function applySteering(
  body: RigidBody,
  part: InventionPart,
  position: Vector3,
  rotation: Quaternion,
  steer: number,
  time = 0,
) {
  if (part.kind !== "rudder" || !part.properties.enabled) return;
  const definition = getPartDefinition(part.kind);
  const limit = definition.functional.maxSteeringAngle ?? 0;
  const angle = Math.max(
    -limit,
    Math.min(limit, part.properties.steeringAngle + steer * limit),
  );
  const forward = new Vector3(0, 0, 1).applyQuaternion(rotation);
  const side = new Vector3(1, 0, 0).applyQuaternion(rotation);
  const relative = pointVelocity(body, position).sub(
    waterVelocity(position, time),
  );
  const speed = relative.dot(forward);
  const area = definition.size[1] * definition.size[2] * METERS_PER_UNIT ** 2;
  const immersed = submergedFraction(
    position.y,
    definition.size[1] * METERS_PER_UNIT,
    oceanHeight(position.x, position.z, time),
  );
  const force =
    -0.5 *
    PHYSICS.waterDensity *
    PHYSICS.rudderLift *
    area *
    speed *
    Math.abs(speed) *
    Math.sin(angle) *
    immersed;
  body.addForceAtPoint(side.multiplyScalar(force), position, true);
}
