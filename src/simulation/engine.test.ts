import { resolvePlacement, reconcileConnections } from "../editor/assembly";
import { defaultProperties, getPartDefinition } from "../parts/catalog";
import type { Assembly, PartKind, Vec3 } from "../state/types";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { initializePhysics, VoyageSimulation } from "./engine";
import { voyageFixture } from "./fixtures";
import { PHYSICS } from "./constants";
import { connectedGroups } from "./physics/assembly";
import type { Controls } from "./types";
beforeAll(initializePhysics);
function run(
  sim: VoyageSimulation,
  seconds: number,
  input: Controls = { throttle: 1, steer: 0 },
) {
  for (let t = 0; t < seconds / PHYSICS.step && !sim.snapshot.result; t++)
    sim.step(input);
}
describe("water simulation", () => {
  it.each(["wide", "narrow"] as const)(
    "floats and drives the %s assembly",
    (layout) => {
      const assembly = voyageFixture(layout);
      expect(connectedGroups(assembly)).toHaveLength(1);
      const sim = new VoyageSimulation(assembly);
      run(sim, 8);
      expect(sim.snapshot.cargo).toBe("secured");
      expect(sim.snapshot.result).toBeNull();
      expect(sim.snapshot.progress).toBeGreaterThan(0.1);
      sim.dispose();
    },
  );
});
describe("course navigation", () => {
  it.each(["wide", "narrow"] as const)(
    "can complete with a %s design using only movement inputs",
    (layout) => {
      const sim = new VoyageSimulation(voyageFixture(layout));
      const waypoints = [
        [-2, -1],
        [-2.35, 2.2],
        [-1.8, 2.7],
        [0, 3.35],
      ];
      let next = 0;
      for (
        let step = 0;
        step < PHYSICS.timeLimit / PHYSICS.step && !sim.snapshot.result;
        step++
      ) {
        const p = sim.primary.body.worldCom();
        const target = waypoints[next];
        if (
          next < waypoints.length - 1 &&
          Math.hypot(target[0] - p.x, target[1] - p.z) < 0.8
        )
          next++;
        const heading = Math.atan2(target[0] - p.x, target[1] - p.z);
        const q = sim.primary.body.rotation();
        const forwardX = 2 * (q.x * q.z + q.w * q.y);
        const forwardZ = 1 - 2 * (q.x * q.x + q.y * q.y);
        const error = Math.atan2(
          Math.sin(heading - Math.atan2(forwardX, forwardZ)),
          Math.cos(heading - Math.atan2(forwardX, forwardZ)),
        );
        const steer = Math.max(
          -1,
          Math.min(1, error * 4 - sim.primary.body.angvel().y * 0.3),
        );
        sim.step({ throttle: 1, steer });
      }
      expect(
        sim.snapshot.result,
        JSON.stringify({
          ...sim.snapshot,
          p: sim.primary.body.translation(),
          next,
        }),
      ).toEqual({ outcome: "success", reason: null });
      sim.dispose();
    },
  );
});
function add(
  assembly: Assembly,
  kind: PartKind,
  position: Vec3,
  rotation: Vec3 = [0, 0, 0],
) {
  const part = {
    id: `${kind}-${assembly.parts.length}`,
    kind,
    position,
    rotation,
    color: getPartDefinition(kind).color,
    properties: defaultProperties(),
  };
  const placement = resolvePlacement(part, assembly, false);
  expect(placement.error).toBeNull();
  return {
    parts: [...assembly.parts, placement.part],
    connections: placement.connections,
  };
}
function remove(assembly: Assembly, kind: PartKind): Assembly {
  const parts = assembly.parts.filter((p) => p.kind !== kind);
  return {
    parts,
    connections: reconcileConnections(parts, assembly.connections),
  };
}
describe("design consequences", () => {
  it("leaves an unpowered structure floating until time runs out", () => {
    const sim = new VoyageSimulation(remove(voyageFixture(), "propeller"));
    run(sim, 180);
    expect(sim.snapshot.progress).toBeLessThan(0.04);
    expect(sim.snapshot.cargo).toBe("secured");
    expect(sim.snapshot.result).toEqual({
      outcome: "failure",
      reason: "timeout",
    });
    sim.dispose();
  });
  it("does not let a disconnected drive move the cargo structure", () => {
    const assembly = voyageFixture();
    assembly.connections = assembly.connections.filter(
      (c) =>
        !(
          c.kind === "structural" &&
          (assembly.parts.find((p) => p.id === c.a.partId)?.kind === "motor" ||
            assembly.parts.find((p) => p.id === c.b.partId)?.kind === "motor")
        ),
    );
    const sim = new VoyageSimulation(assembly);
    expect(sim.groups).toHaveLength(2);
    run(sim, 20);
    expect(sim.snapshot.progress).toBeLessThan(0.04);
    expect(sim.snapshot.movement).toBe("No connected propulsion");
    const drive = sim.groups.find((g) =>
      g.parts.some((p) => p.kind === "motor"),
    )!;
    expect(
      drive.body.translation().z - sim.primary.body.translation().z,
    ).toBeGreaterThan(0.3);
    sim.dispose();
  });
  it("cannot float an overloaded structure", () => {
    let assembly = voyageFixture("narrow");
    for (let i = 0; i < 13; i++)
      assembly = add(assembly, "ballast", [0, 2.075 + i * 0.45, -1.25]);
    const sim = new VoyageSimulation(assembly);
    run(sim, 30);
    expect(sim.snapshot.result?.outcome).toBe("failure");
    expect(["cargo-wet", "sunk"]).toContain(sim.snapshot.result?.reason);
    sim.dispose();
  });
  it("makes a tall poorly balanced structure less stable", () => {
    let assembly = remove(
      remove(voyageFixture("narrow"), "treasure"),
      "cargo-holder",
    );
    for (let i = 0; i < 3; i++)
      assembly = add(
        assembly,
        "beam",
        [0, 3.1 + i * 2.5, 0],
        [0, 0, Math.PI / 2],
      );
    assembly = add(assembly, "cargo-holder", [0, 9.7, 0]);
    assembly = add(assembly, "treasure", [0, 9.85, 0]);
    const sim = new VoyageSimulation(assembly);
    run(sim, 30, { throttle: 1, steer: 1 });
    expect(sim.snapshot.result?.outcome, JSON.stringify(sim.snapshot)).toBe(
      "failure",
    );
    expect(sim.snapshot.cargo).toBe("wet");
    expect(sim.evidence.maxTiltRadians).toBeGreaterThan(Math.PI / 3);
    sim.dispose();
  });
  it("collides with obstacles according to the actual width", () => {
    let assembly = voyageFixture();
    for (const x of [-4, -6, -8, -10, 4, 6, 8, 10])
      assembly = add(assembly, "buoyant-block", [x, 1.475, 0]);
    const sim = new VoyageSimulation(assembly);
    run(sim, 60);
    expect(sim.snapshot.progress).toBeLessThan(0.6);
    expect(sim.snapshot.result?.outcome).not.toBe("success");
    expect(sim.primary.body.translation().z).toBeLessThan(0.6);
    expect(sim.evidence.rocksTouched).toBeGreaterThan(0);
    sim.dispose();
  });
  it("repeats identical builds and fixed-step inputs exactly without changing editor data", () => {
    const assembly = voyageFixture();
    const before = structuredClone(assembly);
    const first = new VoyageSimulation(assembly);
    const second = new VoyageSimulation(assembly);
    for (let i = 0; i < 1200; i++) {
      const input = { throttle: 0.8, steer: i > 500 ? 0.25 : 0 };
      first.step(input);
      second.step(input);
    }
    expect(first.snapshot).toEqual(second.snapshot);
    expect(first.evidence).toEqual(second.evidence);
    expect(first.primary.body.translation()).toEqual(
      second.primary.body.translation(),
    );
    expect(assembly).toEqual(before);
    first.dispose();
    second.dispose();
  });
});
describe("physical inputs and cargo", () => {
  it("keeps an unlatched chest on a real supporting surface", () => {
    const assembly = voyageFixture();
    assembly.connections = assembly.connections.filter(
      (c) => c.kind !== "cargo",
    );
    const sim = new VoyageSimulation(assembly);
    run(sim, 5, { throttle: 0, steer: 0 });
    expect(sim.groups).toHaveLength(2);
    expect(sim.snapshot.cargo, JSON.stringify(sim.snapshot)).toBe("supported");
    expect(sim.snapshot.result).toBeNull();
    sim.dispose();
  });
  it("detects loose cargo entering water", () => {
    const assembly = voyageFixture();
    const cargo = assembly.parts.find((p) => p.kind === "treasure")!;
    cargo.position = [9, 0.35, 0];
    assembly.connections = reconcileConnections(
      assembly.parts,
      assembly.connections,
    );
    const sim = new VoyageSimulation(assembly);
    run(sim, 5);
    expect(sim.snapshot.result).toEqual({
      outcome: "failure",
      reason: "cargo-wet",
    });
    sim.dispose();
  });
  it("cannot produce thrust with a disabled power module", () => {
    const assembly = voyageFixture();
    assembly.parts.find((p) => p.kind === "motor")!.properties.enabled = false;
    const first = new VoyageSimulation(assembly);
    const second = new VoyageSimulation(assembly);
    run(first, 3, { throttle: 1, steer: 0 });
    run(second, 3, { throttle: 0, steer: 0 });
    expect(first.primary.body.translation()).toEqual(
      second.primary.body.translation(),
    );
    expect(first.prepared.build.poweredPropellers).toBe(0);
    first.dispose();
    second.dispose();
  });
  it("steers through its rudder and reverses its propulsion", () => {
    const straight = new VoyageSimulation(voyageFixture());
    const turning = new VoyageSimulation(voyageFixture());
    const reverse = new VoyageSimulation(voyageFixture());
    run(straight, 4, { throttle: 1, steer: 0 });
    run(turning, 4, { throttle: 1, steer: 1 });
    run(reverse, 4, { throttle: -1, steer: 0 });
    expect(turning.primary.body.rotation().y).toBeGreaterThan(
      straight.primary.body.rotation().y + 0.05,
    );
    expect(straight.primary.body.translation().z).toBeGreaterThan(
      reverse.primary.body.translation().z + 0.2,
    );
    straight.dispose();
    turning.dispose();
    reverse.dispose();
  });
  it("runs the same steps with different render-frame batches", () => {
    const first = new VoyageSimulation(voyageFixture());
    const second = new VoyageSimulation(voyageFixture());
    for (let i = 0; i < 120; i++)
      first.advance(1 / 60, { throttle: 1, steer: 0 });
    for (let i = 0; i < 40; i++)
      second.advance(1 / 20, { throttle: 1, steer: 0 });
    expect(first.snapshot).toEqual(second.snapshot);
    expect(first.evidence).toEqual(second.evidence);
    expect(first.primary.body.translation()).toEqual(
      second.primary.body.translation(),
    );
    first.dispose();
    second.dispose();
  });
});
it("derives body mass and center of mass from the same component shapes as the build summary", () => {
  const sim = new VoyageSimulation(voyageFixture());
  const com = sim.primary.body.worldCom();
  const expected = sim.prepared.build.centerOfMass.map(
    (n, axis) => (n + sim.prepared.offset[axis]) * 0.1,
  );
  const origin = sim.primary.body.translation();
  expect(sim.primary.body.mass()).toBeCloseTo(sim.prepared.build.massKg, 5);
  [com.x - origin.x, com.y - origin.y, com.z - origin.z].forEach((n, i) =>
    expect(n).toBeCloseTo(expected[i], 5),
  );
  sim.dispose();
});
it("uses the assembled propeller orientation for thrust", () => {
  const forward = voyageFixture();
  const backward = structuredClone(forward);
  backward.parts.forEach((part) => {
    part.position[0] *= -1;
    part.position[2] *= -1;
    part.rotation[1] += Math.PI;
  });
  expect(
    reconcileConnections(backward.parts, backward.connections),
  ).toHaveLength(forward.connections.length);
  const first = new VoyageSimulation(forward);
  const second = new VoyageSimulation(backward);
  run(first, 3);
  run(second, 3);
  expect(first.primary.body.translation().z).toBeGreaterThan(-2.4);
  expect(second.primary.body.translation().z).toBeLessThan(-2.6);
  first.dispose();
  second.dispose();
});
it("pushes submerged bodies sideways through water-relative current drag", () => {
  const sim = new VoyageSimulation(voyageFixture());
  const start = sim.primary.body.translation();
  sim.primary.body.setTranslation({ x: 0, y: start.y, z: 2.5 }, true);
  run(sim, 4, { throttle: 0, steer: 0 });
  expect(sim.primary.body.translation().x).toBeGreaterThan(0.05);
  sim.dispose();
});
it("does not grant steering when a build has no rudder", () => {
  const assembly = remove(voyageFixture(), "rudder");
  const first = new VoyageSimulation(assembly);
  const second = new VoyageSimulation(assembly);
  run(first, 4, { throttle: 1, steer: 0 });
  run(second, 4, { throttle: 1, steer: 1 });
  expect(first.primary.body.translation()).toEqual(
    second.primary.body.translation(),
  );
  expect(first.primary.body.rotation()).toEqual(second.primary.body.rotation());
  first.dispose();
  second.dispose();
});

it("applies changing wave lift and torque through real rigid-body forces", async () => {
  const { applyWaterForces } = await import("./physics/buoyancy");
  const { Vector3, Quaternion } = await import("three");
  const sim = new VoyageSimulation(voyageFixture());
  const body = sim.primary.body;
  const float = sim.primary.parts.find((p) => p.kind === "buoyant-block")!;
  const position = new Vector3(0, 0, 0);
  const before = { ...body.translation() };
  const applied = vi.spyOn(body, "addForceAtPoint");
  const total = () =>
    applied.mock.calls.reduce(
      (sum, [force, point]) => ({
        force: sum.force.add(new Vector3().copy(force)),
        torque: sum.torque.add(
          new Vector3()
            .copy(point)
            .sub(new Vector3().copy(body.worldCom()))
            .cross(new Vector3().copy(force)),
        ),
      }),
      { force: new Vector3(), torque: new Vector3() },
    );
  body.resetForces(true);
  body.resetTorques(true);
  applyWaterForces(body, float, position, new Quaternion(), 0);
  const first = total();
  applied.mockClear();
  body.resetForces(true);
  body.resetTorques(true);
  applyWaterForces(body, float, position, new Quaternion(), 0.37);
  expect(total().force.y).not.toBeCloseTo(first.force.y, 4);
  expect(total().torque).not.toEqual(first.torque);
  expect(body.translation()).toEqual(before);
  sim.dispose();
});
