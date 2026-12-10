import { describe, expect, it } from "vitest";
import { Euler, Quaternion, Vector3 } from "three";
import { defaultProperties, getPartDefinition } from "../parts/catalog";
import type { Assembly, InventionPart, PartKind, Vec3 } from "../state/types";
import {
  alignToSocket,
  connectionIsValid,
  poweredPropeller,
  resolvePlacement,
  worldSocket,
} from "./assembly";
import { partBounds } from "../parts/geometry";
import { resolveConnectedTransform } from "./connectedTransforms";
function part(
  kind: PartKind,
  position: Vec3,
  rotation: Vec3 = [0, 0, 0],
): InventionPart {
  return {
    id: crypto.randomUUID(),
    kind,
    position,
    rotation,
    color: getPartDefinition(kind).color,
    properties: defaultProperties(),
  };
}
describe("forgiving socket snapping", () => {
  it.each<Vec3>([
    [0, 0, 0],
    [0, Math.PI / 2, 0],
    [0.4, 0.7, -0.3],
    [Math.PI / 2, 0.4, 0],
  ])(
    "aligns a propeller shaft to a rotated motor (%s, %s, %s)",
    (...rotation) => {
      const motor = part("motor", [2, 3, -1], rotation as Vec3);
      const output = worldSocket(
        motor,
        getPartDefinition("motor").sockets.find((s) => s.id === "drive")!,
      );
      const propeller = part(
        "propeller",
        output.position
          .clone()
          .add(new Vector3(0.4, 0.3, 0.1))
          .toArray() as Vec3,
        [0.8, -0.5, 0.2],
      );
      const result = resolvePlacement(propeller, {
        parts: [motor],
        connections: [],
      });
      expect(result.error).toBeNull();
      expect(result.snapped).toBe(true);
      expect(result.connections).toHaveLength(1);
      expect(
        connectionIsValid(result.connections[0], [motor, result.part]),
      ).toBe(true);
      const axis = new Vector3(0, 0, 1).applyEuler(
        new Euler(...result.part.rotation),
      );
      expect(axis.distanceTo(output.normal)).toBeLessThan(1e-6);
      expect(poweredPropeller(result.part.id, result.assembly!)?.id).toBe(
        motor.id,
      );
    },
  );
  it("raises a floor-mounted motor and its linked parts just enough for propeller clearance", () => {
    const motor = part("motor", [0, 0.375, 0]);
    const beam = alignToSocket(
      part("beam", [0, 1, 0]),
      { parts: [motor], connections: [] },
      { partId: motor.id, socketId: "left" },
    );
    const assembly = beam.assembly!;
    const result = alignToSocket(part("propeller", [0, 0.6, 1]), assembly, {
      partId: motor.id,
      socketId: "drive",
    });
    expect(result.error).toBeNull();
    expect(partBounds(result.part).min.y).toBeCloseTo(0);
    expect(
      result.assembly!.parts.find((p) => p.id === motor.id)!.position[1],
    ).toBeCloseTo(0.6);
    expect(result.connections).toHaveLength(2);
    expect(
      result.connections.every((c) =>
        connectionIsValid(c, result.assembly!.parts),
      ),
    ).toBe(true);
    expect(motor.position[1]).toBe(0.375);
  });
  it("chooses the nearest free drive predictably and rejects occupied sockets", () => {
    const first = part("motor", [-1, 2, 0]);
    const second = part("motor", [1, 2, 0]);
    const candidate = part("propeller", [0.65, 2, 0.8]);
    const assembly = { parts: [first, second], connections: [] };
    const result = resolvePlacement(candidate, assembly);
    expect(result.connections[0].b.partId).toBe(second.id);
    expect(resolvePlacement(candidate, assembly).part).toEqual(result.part);
    expect(
      alignToSocket(part("propeller", [0, 2, 1]), result.assembly!, {
        partId: second.id,
        socketId: "drive",
      }).error,
    ).toContain("already");
  });
  it("rejects a blocked drive instead of recording a visual-only connection", () => {
    const motor = part("motor", [0, 2, 0]);
    const obstacle = part("block", [0, 2, 1.3]);
    const result = alignToSocket(
      part("propeller", [0, 2, 1]),
      { parts: [motor, obstacle], connections: [] },
      { partId: motor.id, socketId: "drive" },
    );
    expect(result.error).toBeTruthy();
    expect(result.connections).toEqual([]);
    const invalid = {
      id: "fake",
      kind: "drive" as const,
      a: { partId: motor.id, socketId: "drive" },
      b: { partId: "loose", socketId: "drive" },
    };
    expect(
      poweredPropeller("loose", {
        parts: [motor, { ...part("propeller", [8, 2, 8]), id: "loose" }],
        connections: [invalid],
      }),
    ).toBeNull();
  });
});
it("rotates a linked assembly around the chosen piece without breaking its sockets", () => {
  const motor = part("motor", [0, 2, 0]);
  const attached = alignToSocket(
    part("propeller", [0, 2, 1]),
    { parts: [motor], connections: [] },
    { partId: motor.id, socketId: "drive" },
  );
  const assembly = attached.assembly!;
  const before = structuredClone(assembly);
  const result = resolveConnectedTransform(assembly, motor.id, {
    position: [3, 3, 2],
    rotation: [0.3, 1.2, 0.5],
  });
  expect(result.error).toBeNull();
  expect(result.connections).toEqual(assembly.connections);
  expect(
    result.connections.every((c) =>
      connectionIsValid(c, result.assembly!.parts),
    ),
  ).toBe(true);
  const separation = new Vector3(...result.part.position).distanceTo(
    new Vector3(
      ...result.assembly!.parts.find((p) => p.kind === "propeller")!.position,
    ),
  );
  expect(separation).toBeCloseTo(0.625);
  expect(assembly).toEqual(before);
  const detached: Assembly = { parts: assembly.parts, connections: [] };
  const moved = resolveConnectedTransform(detached, motor.id, {
    position: [6, 3, 2],
    rotation: [0, 0, 0],
  });
  expect(moved.assembly!.parts.find((p) => p.kind === "propeller")).toEqual(
    attached.part,
  );
  expect(
    new Quaternion().setFromEuler(new Euler(...result.part.rotation)).length(),
  ).toBeCloseTo(1);
});

it("rejects two power outputs or two cargo holders as functional socket pairs", () => {
  const motor = part("motor", [0, 2, 0]);
  expect(
    alignToSocket(
      part("motor", [0, 2, 2]),
      { parts: [motor], connections: [] },
      { partId: motor.id, socketId: "drive" },
    ).error,
  ).toBeTruthy();
  const holder = part("cargo-holder", [0, 2, 0]);
  expect(
    alignToSocket(
      part("cargo-holder", [0, 4, 0]),
      { parts: [holder], connections: [] },
      { partId: holder.id, socketId: "cargo" },
    ).error,
  ).toBeTruthy();
});

it.each([
  ["beam", "platform", "top"],
  ["buoyant-block", "beam", "right"],
  ["cargo-holder", "platform", "top"],
] as const)(
  "automatically fits %s to a rotated %s without manual alignment",
  (kind, support, socketId) => {
    const base = part(support, [1, 4, -1], [0.3, 0.6, -0.2]);
    const socket = getPartDefinition(support).sockets.find(
      (s) => s.id === socketId,
    )!;
    const target = worldSocket(base, socket);
    const position = target.position
      .clone()
      .addScaledVector(target.normal, 0.4)
      .toArray() as Vec3;
    const result = resolvePlacement(part(kind, position), {
      parts: [base],
      connections: [],
    });
    expect(result.error).toBeNull();
    expect(result.snapped).toBe(true);
    expect(result.connections.length).toBeGreaterThan(0);
    expect(
      result.connections.every((c) =>
        connectionIsValid(c, result.assembly!.parts),
      ),
    ).toBe(true);
  },
);

it("reconnects an already placed propeller to a floor-mounted drive with clearance", () => {
  const motor = part("motor", [0, 0.375, 0]);
  const propeller = part("propeller", [4, 0.6, 0]);
  const assembly = { parts: [motor, propeller], connections: [] };
  const result = resolveConnectedTransform(assembly, propeller.id, {
    position: [0, 0.375, 0.625],
    rotation: [0, Math.PI / 2, 0],
  });
  expect(result.error).toBeNull();
  expect(result.snapped).toBe(true);
  expect(partBounds(result.part).min.y).toBeCloseTo(0);
  expect(poweredPropeller(propeller.id, result.assembly!)?.id).toBe(motor.id);
});

it.each<Vec3>([
  [0, 0, 0],
  [0, Math.PI / 2, 0],
  [0.4, 0.7, -0.3],
  [Math.PI / 2, 0.4, 0],
])(
  "repositions an existing propeller onto a floor-level rotated module (%s, %s, %s)",
  (...rotation) => {
    const motor = part("motor", [0, 0, 0], rotation as Vec3);
    motor.position[1] = -partBounds(motor).min.y;
    const loose = part("propeller", [5, 2, 5]);
    const assembly = { parts: [motor, loose], connections: [] };
    const output = worldSocket(
      motor,
      getPartDefinition("motor").sockets.find((s) => s.id === "drive")!,
    );
    const result = resolveConnectedTransform(assembly, loose.id, {
      position: output.position
        .clone()
        .addScaledVector(output.normal, 0.225)
        .toArray() as Vec3,
      rotation: [0.8, -0.4, 0.3],
    });
    expect(result.error).toBeNull();
    expect(result.snapped).toBe(true);
    expect(
      result.assembly!.parts.every((p) => partBounds(p).min.y >= -1e-8),
    ).toBe(true);
    expect(
      result.connections.every((c) =>
        connectionIsValid(c, result.assembly!.parts),
      ),
    ).toBe(true);
    expect(poweredPropeller(loose.id, result.assembly!)?.id).toBe(motor.id);
  },
);

it("lifts the target's connected structure when reconnecting a loose propeller", () => {
  const motor = part("motor", [0, 0.375, 0]);
  const base = alignToSocket(
    part("beam", [4, 1, 0]),
    { parts: [motor], connections: [] },
    { partId: motor.id, socketId: "left" },
  ).assembly!;
  const loose = part("propeller", [5, 0.6, 0]);
  const assembly = { ...base, parts: [...base.parts, loose] };
  const before = structuredClone(assembly);
  const result = resolveConnectedTransform(assembly, loose.id, {
    position: [0, 0.375, 0.625],
    rotation: [0, 0, 0],
  });
  expect(result.error).toBeNull();
  expect(result.connections).toHaveLength(2);
  for (const original of base.parts)
    expect(
      result.assembly!.parts.find((p) => p.id === original.id)!.position[1] -
        original.position[1],
    ).toBeCloseTo(0.225);
  expect(
    result.connections.every((c) =>
      connectionIsValid(c, result.assembly!.parts),
    ),
  ).toBe(true);
  expect(assembly).toEqual(before);
  const noSnap = resolveConnectedTransform(
    assembly,
    loose.id,
    { position: [0, 0.375, 0.625], rotation: [0, 0, 0] },
    false,
  );
  expect(noSnap.error).toContain("above");
  expect(noSnap.snapped).toBe(false);
});

it("rejects clearance lifts blocked by other pieces without mutating the assembly", () => {
  const motor = part("motor", [0, 0.375, 0]);
  const obstacle = part("beam", [0, 0.95, 0]);
  const loose = part("propeller", [5, 0.6, 0]);
  const assembly = { parts: [motor, obstacle, loose], connections: [] };
  const before = structuredClone(assembly);
  const result = alignToSocket(loose, assembly, {
    partId: motor.id,
    socketId: "drive",
  });
  expect(result.error).toBeTruthy();
  expect(result.snapped).toBe(false);
  expect(result.connections).toEqual([]);
  expect(assembly).toEqual(before);
});
