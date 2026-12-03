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
    expect(store.getState().project.connections).toHaveLength(0);
    store.getState().undo();
    expect(store.getState().project.connections).toEqual(connected.connections);
    store.getState().redo();
    expect(store.getState().project.connections).toHaveLength(0);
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
    store.getState().placePart("buoyant-block", [0, 0.375, 0]);
    store.getState().placePart("buoyant-block", [4, 0.375, 0]);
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
