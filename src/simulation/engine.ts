import RAPIER, {
  type RigidBody,
  type Collider,
} from "@dimforge/rapier3d-compat";
import { Quaternion, Vector3 } from "three";
import type { Assembly, InventionPart, Vec3 } from "../state/types";
import { poweredPropeller } from "../editor/assembly";
import { getPartDefinition, METERS_PER_UNIT } from "../parts/catalog";
import { COURSE } from "./course";
import { isInsideRegion } from "./courseGeometry";
import { oceanHeight } from "./ocean";
import { PHYSICS } from "./constants";
import { evaluateTest } from "./evaluation";
import type {
  Controls,
  CargoStatus,
  SimulationSnapshot,
  TestEvidence,
} from "./types";
import {
  prepareAssembly,
  localPosition,
  orientation,
  vector,
} from "./physics/assembly";
import { addCourseColliders, addPartColliders } from "./physics/collisions";
import { applyWaterForces } from "./physics/buoyancy";
import { applyPropulsion } from "./physics/propulsion";
import { applySteering } from "./physics/steering";
let initialized: Promise<void> | undefined;
export const initializePhysics = () =>
  (initialized ??= RAPIER.init().catch((error) => {
    initialized = undefined;
    throw error;
  }));
export interface SimulatedGroup {
  body: RigidBody;
  parts: InventionPart[];
  colliders: Collider[];
}
export class VoyageSimulation {
  readonly world = new RAPIER.World({ x: 0, y: -PHYSICS.gravity, z: 0 });
  readonly prepared: ReturnType<typeof prepareAssembly>;
  readonly groups: SimulatedGroup[];
  readonly primary: SimulatedGroup;
  snapshot: SimulationSnapshot;
  readonly evidence: TestEvidence = {
    maxTiltRadians: 0,
    rocksTouched: 0,
    hasConnectedPropulsion: false,
    poweredSeconds: 0,
  };
  private readonly fixedColliderIds: Map<number, string>;
  private readonly touchedRocks = new Set<string>();
  private steps = 0;
  private accumulator = 0;
  private wetFor = 0;
  private unsupportedFor = 0;
  private sunkFor = 0;
  private stuckFor = 0;
  private previousCargo: Vector3;
  private readonly localPoses = new Map<
    string,
    { position: Vector3; rotation: Quaternion }
  >();
  private disposed = false;
  constructor(assembly: Assembly) {
    if (!assembly.parts.some((p) => p.kind === "treasure")) {
      this.world.free();
      throw new Error("Add a treasure chest before testing.");
    }
    this.prepared = prepareAssembly(assembly);
    for (const part of this.prepared.assembly.parts)
      this.localPoses.set(part.id, {
        position: localPosition(part, this.prepared.offset),
        rotation: orientation(part),
      });
    this.world.timestep = PHYSICS.step;
    this.world.numSolverIterations = PHYSICS.solverIterations;
    this.fixedColliderIds = addCourseColliders(this.world);
    const rotation = new Quaternion().setFromAxisAngle(
      new Vector3(0, 1, 0),
      COURSE.launch.heading,
    );
    const launch = vector(COURSE.launch.position).multiplyScalar(
      METERS_PER_UNIT,
    );
    this.groups = this.prepared.groups.map((parts) => {
      const body = this.world.createRigidBody(
        RAPIER.RigidBodyDesc.dynamic()
          .setTranslation(launch.x, launch.y, launch.z)
          .setRotation(rotation)
          .setCcdEnabled(true)
          .setCanSleep(false)
          .setLinearDamping(PHYSICS.linearDamping)
          .setAngularDamping(PHYSICS.angularDamping),
      );
      const colliders = parts.flatMap((part) =>
        addPartColliders(this.world, body, part, this.prepared.offset),
      );
      body.recomputeMassPropertiesFromColliders();
      return { body, parts, colliders };
    });
    this.primary = [...this.groups].sort(
      (a, b) => this.groupPriority(b) - this.groupPriority(a),
    )[0];
    this.previousCargo = this.cargoPose()[0].position;
    this.snapshot = {
      elapsed: 0,
      progress: 0,
      distanceM: 0,
      section: "Starting island",
      cargo: "unsupported",
      speedMps: 0,
      movement: "",
      result: null,
    };
    this.updateSnapshot({ throttle: 0, steer: 0 });
  }
  private groupPriority(group: SimulatedGroup) {
    return (
      (group.parts.some((p) => p.kind === "treasure") && group.parts.length > 1
        ? 1000
        : 0) +
      group.parts
        .filter((p) => p.kind !== "treasure")
        .reduce((n, p) => n + getPartDefinition(p.kind).mass, 0)
    );
  }
  partPose(group: SimulatedGroup, part: InventionPart) {
    const rotation = new Quaternion().copy(group.body.rotation());
    const local = this.localPoses.get(part.id)!;
    return {
      position: local.position
        .clone()
        .applyQuaternion(rotation)
        .add(new Vector3().copy(group.body.translation())),
      rotation: rotation.multiply(local.rotation),
    };
  }
  private cargoPose() {
    return this.groups.flatMap((group) =>
      group.parts
        .filter((p) => p.kind === "treasure")
        .map((part) => ({ ...this.partPose(group, part), group, part })),
    );
  }
  advance(delta: number, controls: Controls) {
    if (this.disposed || this.snapshot.result) return;
    this.accumulator += Math.max(0, Math.min(PHYSICS.maxFrameDelta, delta));
    const input = {
      throttle: Math.max(-1, Math.min(1, controls.throttle)),
      steer: Math.max(-1, Math.min(1, controls.steer)),
    };
    while (this.accumulator + 1e-10 >= PHYSICS.step && !this.snapshot.result) {
      this.step(input);
      this.accumulator -= PHYSICS.step;
    }
  }
  step(input: Controls) {
    if (this.disposed || this.snapshot.result) return;
    for (const group of this.groups) {
      group.body.resetForces(true);
      group.body.resetTorques(true);
      for (const part of group.parts) {
        const { position, rotation } = this.partPose(group, part);
        applyWaterForces(
          group.body,
          part,
          position,
          rotation,
          this.steps * PHYSICS.step,
        );
        applyPropulsion(
          group.body,
          part,
          this.prepared.assembly,
          position,
          rotation,
          input.throttle,
          this.steps * PHYSICS.step,
        );
        applySteering(
          group.body,
          part,
          position,
          rotation,
          input.steer,
          this.steps * PHYSICS.step,
        );
      }
    }
    this.world.step();
    this.steps++;
    this.updateSnapshot(input);
  }
  private cargoSupported(
    group: SimulatedGroup,
    part: InventionPart,
    position: Vector3,
    rotation: Quaternion,
  ) {
    const secured = this.prepared.assembly.connections.some(
      (c) =>
        c.kind === "cargo" &&
        (c.a.partId === part.id || c.b.partId === part.id),
    );
    if (secured) return true;
    const size = vector(getPartDefinition(part.kind).size).multiplyScalar(
      METERS_PER_UNIT,
    );
    for (const x of [-0.3, 0, 0.3]) {
      const origin = new Vector3(x * size.x, -size.y / 2 + 0.005, 0)
        .applyQuaternion(rotation)
        .add(position);
      const hit = this.world.castRay(
        new RAPIER.Ray(origin, { x: 0, y: -1, z: 0 }),
        PHYSICS.supportProbeM,
        true,
        undefined,
        undefined,
        undefined,
        group.body,
        (c) => c.parent() !== null,
      );
      if (hit) return true;
    }
    return false;
  }
  private updateSnapshot(input: Controls) {
    const cargo = this.cargoPose();
    let wet = false,
      supported = true,
      secured = true;
    for (const item of cargo) {
      const size = vector(
        getPartDefinition(item.part.kind).size,
      ).multiplyScalar(METERS_PER_UNIT);
      for (const x of [-0.5, 0.5])
        for (const y of [-0.5, 0.5])
          for (const z of [-0.5, 0.5]) {
            const corner = new Vector3(x * size.x, y * size.y, z * size.z)
              .applyQuaternion(item.rotation)
              .add(item.position);
            wet ||=
              corner.y <
              oceanHeight(corner.x, corner.z, this.steps * PHYSICS.step) -
                PHYSICS.wetDepthM;
          }
      supported &&= this.cargoSupported(
        item.group,
        item.part,
        item.position,
        item.rotation,
      );
      secured &&= this.prepared.assembly.connections.some(
        (c) =>
          c.kind === "cargo" &&
          (c.a.partId === item.part.id || c.b.partId === item.part.id),
      );
    }
    const status: CargoStatus = wet
      ? "wet"
      : !supported
        ? "unsupported"
        : secured
          ? "secured"
          : "supported";
    const position = cargo[0].position;
    const distance = new Vector3(
      position.x - this.previousCargo.x,
      0,
      position.z - this.previousCargo.z,
    ).length();
    this.previousCargo.copy(position);
    const elapsed = this.steps * PHYSICS.step;
    const z = position.z / METERS_PER_UNIT;
    const launchZ = COURSE.launch.position[2];
    const finishZ = COURSE.finish.position[2] - COURSE.finish.size[2] / 2;
    const progress = Math.max(
      this.snapshot?.progress ?? 0,
      Math.min(1, Math.max(0, (z - launchZ) / (finishZ - launchZ))),
    );
    const speed = new Vector3().copy(this.primary.body.linvel()).length();
    let inContact = false;
    for (const collider of this.primary.colliders) {
      this.world.contactPairsWith(collider, (other) => {
        if (other.parent() !== null) return;
        inContact = true;
        this.world.contactPair(collider, other, (manifold) => {
          // Proximity-only pairs are not evidence of a rock collision.
          if (manifold.numSolverContacts() === 0) return;
          const id = this.fixedColliderIds.get(other.handle);
          if (id && COURSE.rocks.some((rock) => rock.id === id))
            this.touchedRocks.add(id);
        });
      });
    }
    const duration = this.steps > 0 ? PHYSICS.step : 0;
    this.wetFor = wet ? this.wetFor + duration : 0;
    this.unsupportedFor = !supported ? this.unsupportedFor + duration : 0;
    const allUnderwater = this.primary.parts.every((part) => {
      const pose = this.partPose(this.primary, part);
      return (
        pose.position.y +
          (vector(getPartDefinition(part.kind).size).length() *
            METERS_PER_UNIT) /
            2 <
        oceanHeight(
          pose.position.x,
          pose.position.z,
          this.steps * PHYSICS.step,
        ) -
          0.1
      );
    });
    this.sunkFor = allUnderwater ? this.sunkFor + duration : 0;
    const powered = this.primary.parts.some((p) =>
      poweredPropeller(p.id, this.prepared.assembly),
    );
    const up = new Vector3(0, 1, 0).applyQuaternion(
      new Quaternion().copy(this.primary.body.rotation()),
    );
    this.evidence.maxTiltRadians = Math.max(
      this.evidence.maxTiltRadians,
      Math.acos(Math.max(-1, Math.min(1, up.y))),
    );
    this.evidence.rocksTouched = this.touchedRocks.size;
    this.evidence.hasConnectedPropulsion = powered;
    if (powered && Math.abs(input.throttle) > 0)
      this.evidence.poweredSeconds += duration;
    this.stuckFor =
      inContact &&
      Math.hypot(this.primary.body.linvel().x, this.primary.body.linvel().z) <
        PHYSICS.stalledSpeedMps &&
      Math.abs(input.throttle) > 0.5 &&
      powered
        ? this.stuckFor + duration
        : 0;
    const atFinish = cargo.every((item) =>
      isInsideRegion(
        item.position.clone().divideScalar(METERS_PER_UNIT).toArray() as Vec3,
        COURSE.finish,
      ),
    );
    const result = evaluateTest({
      elapsed,
      wetFor: this.wetFor,
      unsupportedFor: this.unsupportedFor,
      sunkFor: this.sunkFor,
      stuckFor: this.stuckFor,
      atFinish,
      cargo: status,
    });
    const hasRudder = this.primary.parts.some(
      (p) => p.kind === "rudder" && p.properties.enabled,
    );
    this.snapshot = {
      elapsed,
      progress,
      distanceM: (this.snapshot?.distanceM ?? 0) + distance,
      section:
        [...COURSE.sections]
          .reverse()
          .find((s) => launchZ + progress * (finishZ - launchZ) >= s.fromZ)
          ?.name ?? "Starting island",
      cargo: status,
      speedMps: speed,
      movement: !powered
        ? "No connected propulsion"
        : !hasRudder
          ? "Powered · No rudder"
          : "Powered · Rudder ready",
      result,
    };
  }
  stop() {
    if (!this.snapshot.result)
      this.snapshot = {
        ...this.snapshot,
        result: { outcome: "stopped", reason: null },
      };
  }
  dispose() {
    if (!this.disposed) {
      this.disposed = true;
      this.world.free();
    }
  }
}
