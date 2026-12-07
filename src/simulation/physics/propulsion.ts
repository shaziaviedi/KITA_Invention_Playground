import { Quaternion, Vector3 } from "three";
import type { RigidBody } from "@dimforge/rapier3d-compat";
import type { Assembly, InventionPart } from "../../state/types";
import { poweredPropeller } from "../../editor/assembly";
import { getPartDefinition, METERS_PER_UNIT } from "../../parts/catalog";
import { oceanHeight } from "../ocean";
import { PHYSICS } from "../constants";
import { pointVelocity, submergedFraction } from "./buoyancy";
export function applyPropulsion(
  body: RigidBody,
  part: InventionPart,
  assembly: Assembly,
  position: Vector3,
  rotation: Quaternion,
  throttle: number,
  time = 0,
) {
  if (part.kind !== "propeller") return;
  const motor = poweredPropeller(part.id, assembly);
  if (!motor || !throttle) return;
  const definition = getPartDefinition(part.kind);
  const direction = new Vector3(0, 0, 1).applyQuaternion(rotation);
  const immersion = submergedFraction(
    position.y,
    definition.size[1] * METERS_PER_UNIT,
    oceanHeight(position.x, position.z, time),
  );
  // Above water, the propeller is a weaker air fan.
  const efficiency =
    PHYSICS.airPropellerEfficiency +
    (1 - PHYSICS.airPropellerEfficiency) * immersion;
  const speed = Math.abs(pointVelocity(body, position).dot(direction));
  const power =
    (getPartDefinition(motor.kind).functional.maxPowerW ?? 0) *
    motor.properties.powerLevel *
    0.5;
  const thrust = Math.min(
    (definition.functional.maxThrustN ?? 0) * motor.properties.powerLevel,
    power / Math.max(speed, 0.1),
  );
  body.addForceAtPoint(
    direction.multiplyScalar(
      thrust *
        efficiency *
        throttle *
        (throttle < 0 ? PHYSICS.reverseEfficiency : 1),
    ),
    position,
    true,
  );
}
