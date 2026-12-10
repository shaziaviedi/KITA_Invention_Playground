import { beforeEach, describe, expect, it, vi } from "vitest";
beforeEach(() => {
  vi.resetModules();
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
});
describe("invention state across edits and views", () => {
  it("clears stale placement feedback on selection, navigation, undo and redo", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().addPart("block");
    const id = store.getState().project.parts[0].id;
    const actions = [
      () => store.getState().select(id),
      () => store.getState().navigate("build"),
      () => store.getState().undo(),
      () => store.getState().redo(),
    ];
    for (const action of actions) {
      store.getState().beginPlacement("beam", true);
      store.getState().previewPlacement({
        state: "snapped",
        message: "Release to connect",
        target: { partId: id, socketId: "top" },
      });
      action();
      expect(store.getState()).toMatchObject({
        placementKind: null,
        libraryDragging: false,
        placementFeedback: null,
        placementTargets: [],
      });
    }
    expect(store.getState().project.parts[0].id).toBe(id);
  });

  it("preserves invention identity and geometry when switching views and reloading", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().addPart("sphere");
    const snapshot = store.getState().project;
    store.getState().navigate("test");
    expect(store.getState().project).toEqual(snapshot);
    expect(store.getState().tests).toEqual([]);
    vi.resetModules();
    const { useProjectStore: reloaded } = await import("./useProjectStore");
    expect(reloaded.getState().project).toEqual(snapshot);
  });
  it("restores transforms with undo and discards redo after a new edit", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().addPart("block");
    const part = store.getState().project.parts[0];
    store
      .getState()
      .updatePart(part.id, { position: [3, 2, 1], rotation: [0, 1, 0] });
    store.getState().undo();
    expect(store.getState().project.parts[0]).toEqual(part);
    store.getState().redo();
    expect(store.getState().project.parts[0].position).toEqual([3, 2, 1]);
    store.getState().undo();
    store.getState().addPart("panel");
    expect(store.getState().future).toHaveLength(0);
  });
  it("can undo clearing all pieces without resetting project identity", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().addPart("ring");
    store.getState().addPart("wedge");
    const snapshot = store.getState().project;
    store.getState().clear();
    expect(store.getState().project.parts).toHaveLength(0);
    expect(store.getState().project.id).toBe(snapshot.id);
    store.getState().undo();
    expect(store.getState().project.parts).toEqual(snapshot.parts);
  });
});

describe("connected editor transactions", () => {
  it("restores connections as well as geometry through move, undo, redo, and deletion", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().placePart("buoyant-block", [0, 0.375, 0]);
    const firstId = store.getState().selectedId!;
    store.getState().placePart("buoyant-block", [2, 0.375, 0]);
    const secondId = store.getState().selectedId!;
    const connected = store.getState().project;
    expect(connected.connections).toHaveLength(1);
    expect(
      store.getState().updatePart(secondId, { position: [4, 0.375, 0] }),
    ).toBe(true);
    expect(store.getState().project.connections).toEqual(connected.connections);
    expect(
      store.getState().project.parts.find((p) => p.id === firstId)!.position,
    ).toEqual([2, 0.375, 0]);
    store.getState().undo();
    expect(store.getState().project).toMatchObject({
      parts: connected.parts,
      connections: connected.connections,
    });
    store.getState().redo();
    expect(store.getState().project.connections).toEqual(connected.connections);
    store.getState().undo();
    store.getState().select(firstId);
    store.getState().removeSelected();
    expect(store.getState().project.parts).toHaveLength(1);
    expect(store.getState().project.connections).toHaveLength(0);
    store.getState().undo();
    expect(store.getState().project.parts).toEqual(connected.parts);
    expect(store.getState().project.connections).toEqual(connected.connections);
  });
  it("rejects overlapping moves atomically without adding undo entries", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().placePart("sphere", [0, 0.5, 0]);
    store.getState().placePart("treasure", [4, 0.375, 0]);
    const before = store.getState();
    expect(
      before.updatePart(before.selectedId!, { position: [0, 0.375, 0] }),
    ).toBe(false);
    expect(store.getState().project).toBe(before.project);
    expect(store.getState().past).toBe(before.past);
    expect(store.getState().editorMessage).toContain("occupied");
  });
  it("duplicates with a new ID, preserved properties, and valid placement; deletion is undoable", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().addPart("motor");
    const original = store.getState().project.parts[0];
    store
      .getState()
      .setProperties(original.id, { powerLevel: 0.4, enabled: false });
    store.getState().duplicateSelected();
    const parts = store.getState().project.parts;
    expect(parts).toHaveLength(2);
    expect(parts[1].id).not.toBe(parts[0].id);
    expect(parts[1].properties).toEqual(parts[0].properties);
    expect(parts[1].position).not.toEqual(parts[0].position);
    store.getState().removeSelected();
    expect(store.getState().project.parts).toHaveLength(1);
    store.getState().undo();
    expect(store.getState().project.parts).toEqual(parts);
  });
  it("preserves transforms, motor properties, and drive links across views and a reload", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().placePart("motor", [0, 0.75, 0]);
    const motorId = store.getState().selectedId!;
    store.getState().beginPlacement("propeller");
    expect(store.getState().placementTargets).toContainEqual({
      partId: motorId,
      socketId: "drive",
    });
    expect(
      store.getState().placeAtSocket({ partId: motorId, socketId: "drive" }),
    ).toBe(true);
    expect(store.getState().placementTargets).toEqual([]);
    store.getState().setProperties(motorId, { powerLevel: 0.6 });
    store.getState().rename("Treasure carrier");
    const snapshot = store.getState().project;
    store.getState().navigate("test");
    store.getState().navigate("build");
    expect(store.getState().project).toEqual(snapshot);
    expect(store.getState().tests).toEqual([]);
    vi.resetModules();
    const { useProjectStore: reloaded } = await import("./useProjectStore");
    expect(reloaded.getState().project).toEqual(snapshot);
    expect(reloaded.getState().placementTargets).toEqual([]);
  });
  it("undoes rotation while retaining valid drive links", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().placePart("motor", [0, 0.8, 0]);
    const motorId = store.getState().selectedId!;
    store.getState().beginPlacement("propeller");
    store.getState().placeAtSocket({ partId: motorId, socketId: "drive" });
    const id = store.getState().selectedId!;
    // A turn around the shaft leaves the drive socket aligned.
    expect(
      store.getState().updatePart(id, { rotation: [0, 0, Math.PI / 2] }),
    ).toBe(true);
    expect(store.getState().project.connections).toHaveLength(1);
    store.getState().undo();
    expect(
      store.getState().project.parts.find((p) => p.id === id)?.rotation,
    ).toEqual([0, 0, 0]);
  });
});

it("undoes and reloads the complete floor-clearance attachment transaction", async () => {
  const { useProjectStore: store } = await import("./useProjectStore");
  store.getState().addPart("motor");
  const before = structuredClone(store.getState().project);
  const motor = before.parts[0];
  store.getState().beginPlacement("propeller");
  expect(
    store.getState().placeAtSocket({ partId: motor.id, socketId: "drive" }),
  ).toBe(true);
  const attached = structuredClone(store.getState().project);
  expect(
    attached.parts.find((p) => p.id === motor.id)!.position[1],
  ).toBeCloseTo(0.6);
  store.getState().undo();
  expect(store.getState().project.parts).toEqual(before.parts);
  store.getState().redo();
  expect(store.getState().project.parts).toEqual(attached.parts);
  expect(store.getState().project.connections).toEqual(attached.connections);
  expect(
    store
      .getState()
      .updatePart(motor.id, { position: [2, 3, 1], rotation: [0.4, 0.8, 0.1] }),
  ).toBe(true);
  const moved = structuredClone(store.getState().project);
  store.getState().saveInvention();
  vi.resetModules();
  const { useProjectStore: reloaded } = await import("./useProjectStore");
  expect(reloaded.getState().project).toEqual(moved);
  reloaded.getState().navigate("test");
  reloaded.getState().navigate("build");
  expect(reloaded.getState().project).toEqual(moved);
});

it("lets the learner turn automatic snapping off for precise detached placement", async () => {
  const { useProjectStore: store } = await import("./useProjectStore");
  store.getState().placePart("buoyant-block", [0, 0.375, 0]);
  store.getState().toggleAutoSnap();
  expect(store.getState().autoSnap).toBe(false);
  store.getState().placePart("buoyant-block", [2.3, 0.375, 0]);
  const second = store.getState().selectedId!;
  expect(store.getState().project.connections).toEqual([]);
  expect(store.getState().project.parts[1].position[0]).toBe(2.3);
  store.getState().toggleAutoSnap();
  store.getState().updatePart(second, { position: [2.2, 0.375, 0] });
  expect(store.getState().project.connections).toHaveLength(1);
  store.getState().disconnectSelected();
  store.getState().toggleAutoSnap();
  store.getState().updatePart(second, { position: [2.1, 0.375, 0] });
  expect(store.getState().project.connections).toEqual([]);
  expect(store.getState().project.parts[1].position[0]).toBe(2.1);
});

describe("previewed library placement", () => {
  it("cancels an outside drop without adding a part, writing history, or leaving placement active", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    const before = store.getState().project;
    store.getState().beginPlacement("platform", true);
    store.getState().endLibraryDrag();
    expect(store.getState().project).toEqual(before);
    expect(store.getState().past).toHaveLength(0);
    expect(store.getState().placementKind).toBeNull();
    expect(store.getState().libraryDragging).toBe(false);
    expect(store.getState().editorMessage).toContain(
      "inside the building area",
    );
  });
  it("commits the indicated rotated motor socket and keeps it powered across undo, redo and reload", async () => {
    const { useProjectStore: store, createPart } =
      await import("./useProjectStore");
    const { alignToSocket, poweredPropeller, connectionIsValid } =
      await import("../editor/assembly");
    store.getState().placePart("motor", [2, 3, 0], [0.4, 0.7, -0.3]);
    const motor = store.getState().project.parts[0];
    const target = { partId: motor.id, socketId: "drive" };
    const expected = alignToSocket(
      createPart("propeller"),
      store.getState().project,
      target,
    );
    store.getState().beginPlacement("propeller", true);
    expect(
      store.getState().placePart("propeller", [0, 0, 0], [0, 0, 0], target),
    ).toBe(true);
    const placed = store.getState().project.parts[1];
    placed.position.forEach((n, i) =>
      expect(n).toBeCloseTo(expected.part.position[i]),
    );
    placed.rotation.forEach((n, i) =>
      expect(n).toBeCloseTo(expected.part.rotation[i]),
    );
    expect(poweredPropeller(placed.id, store.getState().project)?.id).toBe(
      motor.id,
    );
    expect(store.getState().libraryDragging).toBe(false);
    expect(store.getState().placementFeedback).toBeNull();
    store.getState().undo();
    expect(store.getState().project.connections).toHaveLength(0);
    store.getState().redo();
    expect(
      store
        .getState()
        .project.connections.every((c) =>
          connectionIsValid(c, store.getState().project.parts),
        ),
    ).toBe(true);
    store.getState().navigate("test");
    const saved = store.getState().project;
    vi.resetModules();
    const { useProjectStore: restored } = await import("./useProjectStore");
    expect(restored.getState().project).toEqual(saved);
  });
  it("rejects a stale occupied socket and preserves its existing connection", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().placePart("motor", [0, 2, 0]);
    const target = {
      partId: store.getState().project.parts[0].id,
      socketId: "drive",
    };
    expect(
      store.getState().placePart("propeller", [0, 2, 1], [0, 0, 0], target),
    ).toBe(true);
    const before = store.getState().project;
    expect(
      store.getState().placePart("propeller", [0, 2, 1], [0, 0, 0], target),
    ).toBe(false);
    expect(store.getState().project).toEqual(before);
    expect(store.getState().editorMessage).toContain("already");
  });
});

it("clears snap targets immediately without cancelling placement or changing the invention", async () => {
  const { useProjectStore: store } = await import("./useProjectStore");
  store.getState().placePart("buoyant-block", [0, 0.375, 0]);
  store.getState().beginPlacement("buoyant-block", true);
  const target = store.getState().placementTargets[0];
  expect(target).toBeDefined();
  store.getState().previewPlacement({
    state: "snapped",
    message: "Release to connect",
    target,
  });
  const before = structuredClone(store.getState().project);
  const historyLength = store.getState().past.length;
  store.getState().toggleAutoSnap();
  expect(store.getState().placementFeedback).toBeNull();
  expect(store.getState().placementTargets).toEqual([]);
  expect(store.getState().libraryDragging).toBe(true);
  expect(store.getState().placementKind).toBe("buoyant-block");
  expect(store.getState().project).toEqual(before);
  expect(store.getState().past).toHaveLength(historyLength);
  store
    .getState()
    .previewPlacement({ state: "snapped", message: "Stale preview", target });
  expect(store.getState().placementFeedback).toBeNull();
  store.getState().rotatePlacement();
  expect(store.getState().placementTargets).toEqual([]);
  store.getState().toggleAutoSnap();
  expect(store.getState().placementTargets.length).toBeGreaterThan(0);
  expect(
    store.getState().placeAtSocket(store.getState().placementTargets[0]),
  ).toBe(true);
  expect(store.getState().project.connections.length).toBeGreaterThan(0);
});

it("ignores stale socket targets and keeps exact-contact placement detached with Snap off", async () => {
  const { useProjectStore: store } = await import("./useProjectStore");
  store.getState().placePart("buoyant-block", [0, 0.375, 0]);
  const target = {
    partId: store.getState().project.parts[0].id,
    socketId: "right",
  };
  store.getState().toggleAutoSnap();
  store.getState().beginPlacement("buoyant-block");
  expect(store.getState().placementTargets).toEqual([]);
  expect(store.getState().placeAtSocket(target)).toBe(false);
  expect(store.getState().project.parts).toHaveLength(1);
  expect(
    store
      .getState()
      .placePart("buoyant-block", [2, 0.375, 0], [0, 0, 0], target),
  ).toBe(true);
  expect(store.getState().project.parts[1].position).toEqual([2, 0.375, 0]);
  expect(store.getState().project.connections).toEqual([]);
  expect(
    store
      .getState()
      .updatePart(store.getState().selectedId!, { position: [2, 0.375, 0.1] }),
  ).toBe(true);
  expect(store.getState().project.connections).toEqual([]);
});

it("preserves existing socket links and rigid-group movement when Snap is disabled", async () => {
  const { useProjectStore: store } = await import("./useProjectStore");
  store.getState().placePart("buoyant-block", [0, 0.375, 0]);
  store.getState().placePart("buoyant-block", [2.3, 0.375, 0]);
  const before = structuredClone(store.getState().project);
  expect(before.connections).toHaveLength(1);
  const selected = store.getState().selectedId!;
  store.getState().toggleAutoSnap();
  expect(store.getState().project).toEqual(before);
  expect(store.getState().updatePart(selected, { position: [4, 1, 0] })).toBe(
    true,
  );
  expect(store.getState().project.connections).toEqual(before.connections);
  const moved = store.getState().project.parts;
  expect(moved[1].position[0] - moved[0].position[0]).toBeCloseTo(2);
  expect(moved[1].position[1]).toBeCloseTo(moved[0].position[1]);
});

it("saves, reloads, moves, and detaches a drive reconnected after grid placement", async () => {
  const { useProjectStore: store } = await import("./useProjectStore");
  const { prepareAssembly } = await import("../simulation/physics/assembly");
  store.getState().addPart("motor");
  const motor = store.getState().project.parts[0];
  store.getState().placePart("propeller", [5, 0.6, 0]);
  const propellerId = store.getState().selectedId!;
  const before = structuredClone(store.getState().project);
  expect(
    store.getState().updatePart(propellerId, { position: [0, 0.375, 0.625] }),
  ).toBe(true);
  const attached = structuredClone(store.getState().project);
  expect(prepareAssembly(attached).build.poweredPropellers).toBe(1);
  store.getState().undo();
  expect(store.getState().project.parts).toEqual(before.parts);
  store.getState().redo();
  expect(store.getState().project.parts).toEqual(attached.parts);
  expect(
    store
      .getState()
      .updatePart(motor.id, { position: [2, 3, 1], rotation: [0.3, 0.7, 0.2] }),
  ).toBe(true);
  const moved = structuredClone(store.getState().project);
  store.getState().saveInvention();
  vi.resetModules();
  const { useProjectStore: restored } = await import("./useProjectStore");
  expect(restored.getState().project).toEqual(moved);
  expect(
    prepareAssembly(restored.getState().project).build.poweredPropellers,
  ).toBe(1);
  restored.getState().select(propellerId);
  restored.getState().disconnectSelected();
  expect(
    prepareAssembly(restored.getState().project).build.poweredPropellers,
  ).toBe(0);
  restored.getState().toggleAutoSnap();
  expect(
    restored.getState().updatePart(propellerId, { position: [6, 2, 5] }),
  ).toBe(true);
  expect(
    restored.getState().project.parts.find((p) => p.id === motor.id),
  ).toEqual(moved.parts.find((p) => p.id === motor.id));
});
