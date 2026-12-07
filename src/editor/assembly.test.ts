import { describe, expect, it } from "vitest";
import { defaultProperties, getPartDefinition } from "../parts/catalog";
import type { Assembly, InventionPart, PartKind, Vec3 } from "../state/types";
import {
  alignToSocket,
  connectionIsValid,
  placementError,
  poweredPropeller,
  reconcileConnections,
  resolvePlacement,
  worldSocket,
} from "./assembly";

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
describe("placement and explicit socket connections", () => {
  it("snaps matching structural sockets and records aligned endpoints", () => {
    const block = part("buoyant-block", [0, 0.375, 0]);
    const result = resolvePlacement(part("buoyant-block", [2.3, 0.375, 0]), {
      parts: [block],
      connections: [],
    });
    expect(result.error).toBeNull();
    expect(result.snapped).toBe(true);
    expect(result.part.position).toEqual([2, 0.375, 0]);
    expect(result.connections).toHaveLength(1);
    expect(connectionIsValid(result.connections[0], [block, result.part])).toBe(
      true,
    );
  });
  it("rejects overlap, below-grid placement, and out-of-bounds edits", () => {
    const block = part("buoyant-block", [0, 0.375, 0]);
    const assembly = { parts: [block], connections: [] };
    expect(
      resolvePlacement(part("motor", [0, 0.375, 0]), assembly, false).error,
    ).toContain("occupied");
    expect(placementError(part("beam", [0, 0, 0]), [])).toContain("above");
    expect(placementError(part("platform", [12, 1, 0]), [])).toContain(
      "inside",
    );
    expect(placementError(part("platform", [NaN, 1, 0]), [])).toContain(
      "finite",
    );
  });
  it("checks oriented boxes rather than rejecting all intersecting axis-aligned bounds", () => {
    const a = part("beam", [0, 0.2, 0], [0, Math.PI / 4, 0]);
    const b = part("beam", [0, 0.2, 0.6], [0, Math.PI / 4, 0]);
    expect(placementError(b, [a])).toBeNull();
    expect(
      placementError(part("beam", [0, 0.2, 0], [0, -Math.PI / 4, 0]), [a]),
    ).toContain("occupied");
  });
  it("secures treasure inside the holder cavity and prevents wall penetration", () => {
    const holder = part("cargo-holder", [0, 0.35, 0]);
    const assembly: Assembly = { parts: [holder], connections: [] };
    const result = alignToSocket(part("treasure", [3, 1, 0]), assembly, {
      partId: holder.id,
      socketId: "cargo",
    });
    expect(result.error).toBeNull();
    expect(result.connections[0].kind).toBe("cargo");
    expect(result.part.position[1]).toBeCloseTo(0.5);
    expect(
      placementError({ ...result.part, position: [0.6, 0.5, 0] }, [holder]),
    ).toContain("occupied");
  });
  it("requires a compatible, unoccupied socket and opposed normals", () => {
    const a = part("buoyant-block", [0, 0.375, 0]);
    const result = alignToSocket(
      part("buoyant-block", [4, 1, 0]),
      { parts: [a], connections: [] },
      { partId: a.id, socketId: "right" },
    );
    const assembly = {
      parts: [a, result.part],
      connections: result.connections,
    };
    expect(
      alignToSocket(part("beam", [4, 1, 0]), assembly, {
        partId: a.id,
        socketId: "right",
      }).error,
    ).toContain("already");
    expect(
      alignToSocket(part("treasure", [4, 1, 0]), assembly, {
        partId: a.id,
        socketId: "top",
      }).error,
    ).toBeTruthy();
    const turned = { ...result.part, rotation: [0, 0, Math.PI / 2] as Vec3 };
    expect(reconcileConnections([a, turned], result.connections)).toEqual([]);
  });
  it("powers a propeller only through its drive link to an enabled motor", () => {
    const motor = part("motor", [0, 0.75, 0]);
    const propeller = part("propeller", [2, 0.75, 0]);
    const attached = alignToSocket(
      propeller,
      { parts: [motor], connections: [] },
      { partId: motor.id, socketId: "drive" },
    );
    expect(attached.error).toBeNull();
    const assembly = {
      parts: [motor, attached.part],
      connections: attached.connections,
    };
    expect(poweredPropeller(propeller.id, assembly)?.id).toBe(motor.id);
    expect(
      poweredPropeller(propeller.id, { ...assembly, connections: [] }),
    ).toBeNull();
    expect(
      poweredPropeller(propeller.id, {
        ...assembly,
        parts: [
          { ...motor, properties: { ...motor.properties, enabled: false } },
          attached.part,
        ],
      }),
    ).toBeNull();
    const socket = getPartDefinition("propeller").sockets[0];
    const turned = { ...attached.part, rotation: [0, Math.PI / 2, 0] as Vec3 };
    expect(worldSocket(turned, socket).normal.x).toBeCloseTo(-1);
    expect(
      reconcileConnections([motor, turned], attached.connections),
    ).toHaveLength(0);
  });
  it("removes links to deleted parts and refuses reused sockets", () => {
    const a = part("buoyant-block", [0, 0.375, 0]);
    const attached = resolvePlacement(part("buoyant-block", [2, 0.375, 0]), {
      parts: [a],
      connections: [],
    });
    expect(reconcileConnections([a], attached.connections)).toHaveLength(0);
    expect(
      reconcileConnections(
        [a, attached.part],
        [
          ...attached.connections,
          { ...attached.connections[0], id: "duplicate-link" },
        ],
      ),
    ).toHaveLength(1);
  });
});

it("highlights only attachments that fit above the grid and leave sockets free", async () => {
  const { validAttachmentTargets } = await import("./assembly");
  const base = part("buoyant-block", [0, 0.375, 0]);
  const candidate = part("platform", [0, 0, 0]);
  const assembly = { parts: [base], connections: [] };
  const targets = validAttachmentTargets(candidate, assembly);
  expect(targets).toContainEqual({ partId: base.id, socketId: "top" });
  expect(targets).not.toContainEqual({ partId: base.id, socketId: "bottom" });
  const attached = alignToSocket(candidate, assembly, {
    partId: base.id,
    socketId: "top",
  });
  expect(
    validAttachmentTargets(part("beam", [0, 0, 0]), {
      parts: [base, attached.part],
      connections: attached.connections,
    }),
  ).not.toContainEqual({ partId: base.id, socketId: "top" });
});
it("projects click and drop placement with the same oriented support and grid spacing", async () => {
  const { placementCenter } = await import("./assembly");
  const { Vector3 } = await import("three");
  expect(
    placementCenter(
      new Vector3(0.13, 0, -0.14),
      new Vector3(0, 1, 0),
      "buoyant-block",
      [0, 0, 0],
    ),
  ).toEqual([0.25, 0.375, -0.25]);
  const uprightBeam = placementCenter(
    new Vector3(0, 0, 0),
    new Vector3(0, 1, 0),
    "beam",
    [0, 0, Math.PI / 2],
  );
  expect(uprightBeam[1]).toBeCloseTo(getPartDefinition("beam").size[0] / 2);
  const againstWall = placementCenter(
    new Vector3(2, 1, 0),
    new Vector3(1, 0, 0),
    "platform",
    [0, 0, 0],
  );
  expect(againstWall[0]).toBe(3.25);
});
it("keeps a platform horizontal when its bottom already matches a top attachment", () => {
  const base = part("buoyant-block", [0, 0.375, 0]);
  const platform = part("platform", [3, 1, 0]);
  const result = alignToSocket(
    platform,
    { parts: [base], connections: [] },
    { partId: base.id, socketId: "top" },
  );
  expect(result.error).toBeNull();
  result.part.rotation.forEach((angle) => expect(angle).toBeCloseTo(0));
  expect(result.part.position[1]).toBeCloseTo(0.85);
});
