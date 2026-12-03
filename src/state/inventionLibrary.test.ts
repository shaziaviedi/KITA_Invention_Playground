import { beforeEach, describe, expect, it, vi } from "vitest";
import { voyageFixture } from "../simulation/fixtures";
import type { TestRecord } from "../simulation/types";
function recordedAttempt(projectId: string): TestRecord {
  return {
    id: "test",
    projectId,
    attempt: 1,
    startedAt: new Date().toISOString(),
    outcome: "failure",
    reason: "timeout",
    duration: 180,
    distanceM: 0,
    progress: 0,
    section: "Starting island",
    cargo: "secured",
    build: {
      massKg: 1,
      displacedVolumeM3: 0.004,
      centerOfMass: [0, 1, 0],
      groups: 1,
      poweredPropellers: 0,
      rudders: 0,
      widthUnits: 6,
    },
  };
}
beforeEach(() => {
  vi.resetModules();
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
});
describe("invention library and reflections", () => {
  it("preserves complete assemblies when saving, renaming, creating and loading inventions", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.setState({
      project: { ...store.getState().project, ...voyageFixture() },
    });
    expect(
      store.getState().placePart("sphere", [5, 2, 5], [0.2, 0.4, 0.1]),
    ).toBe(true);
    const motor = store
      .getState()
      .project.parts.find((p) => p.kind === "motor")!;
    store.getState().setProperties(motor.id, { powerLevel: 0.4 });
    store.getState().rename("Many ways across");
    const first = structuredClone(store.getState().project);
    expect(store.getState().saveInvention()).toBe(true);
    expect(store.getState().newInvention()).toBe(true);
    const secondId = store.getState().project.id;
    expect(secondId).not.toBe(first.id);
    store.getState().addPart("sphere");
    const second = structuredClone(store.getState().project);
    expect(store.getState().loadInvention(first.id)).toBe(true);
    expect(store.getState().project).toEqual(first);
    expect(store.getState().past).toEqual([]);
    expect(store.getState().inventions.find((p) => p.id === secondId)).toEqual(
      second,
    );
    vi.resetModules();
    const { useProjectStore: reloaded } = await import("./useProjectStore");
    expect(reloaded.getState().project).toEqual(first);
    expect(reloaded.getState().inventions).toHaveLength(2);
  });
  it("keeps a persistent backup on reset and can still undo the reset", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().addPart("block");
    const before = structuredClone(store.getState().project);
    expect(store.getState().clear()).toBe(true);
    const backup = store.getState().inventions.find((p) => p.id !== before.id)!;
    expect(backup.parts).toEqual(before.parts);
    expect(store.getState().project.id).toBe(before.id);
    expect(store.getState().project.parts).toHaveLength(0);
    store.getState().undo();
    expect(store.getState().project.parts).toEqual(before.parts);
    expect(store.getState().loadInvention(backup.id)).toBe(true);
    expect(store.getState().project.parts).toEqual(before.parts);
  });
  it("blocks new/load/reset when current work cannot be safely saved", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    store.getState().addPart("block");
    const previousId = store.getState().project.id;
    store.getState().newInvention();
    store.getState().addPart("sphere");
    const before = structuredClone(store.getState().project);
    vi.stubGlobal("localStorage", {
      getItem: localStorage.getItem,
      setItem: () => {
        throw new Error("full");
      },
    });
    expect(store.getState().newInvention()).toBe(false);
    expect(store.getState().loadInvention(previousId)).toBe(false);
    expect(store.getState().clear()).toBe(false);
    expect(store.getState().project).toEqual(before);
    expect(store.getState().storageWarning).toBeTruthy();
  });
  it("persists optional reflections with their own attempt and keeps them across project changes", async () => {
    const { useProjectStore: store } = await import("./useProjectStore");
    const projectId = store.getState().project.id;
    const test = recordedAttempt(projectId);
    store.getState().recordTest(test);
    const before = structuredClone(store.getState().project);
    expect(
      store.getState().reflect(test.id, {
        noticed: "It stayed afloat.",
        nextChange: "Try a different connection.",
      }),
    ).toBe(true);
    expect(store.getState().project).toEqual(before);
    store.getState().newInvention();
    expect(store.getState().tests[0].projectId).toBe(projectId);
    vi.resetModules();
    const { useProjectStore: reloaded } = await import("./useProjectStore");
    expect(reloaded.getState().tests[0].reflection?.noticed).toBe(
      "It stayed afloat.",
    );
  });
});

it("keeps reflection text in memory and reports failure when storage fills up", async () => {
  const { useProjectStore: store } = await import("./useProjectStore");
  const attempt = recordedAttempt(store.getState().project.id);
  store.getState().recordTest(attempt);
  vi.stubGlobal("localStorage", {
    getItem: localStorage.getItem,
    setItem: () => {
      throw new Error("full");
    },
  });
  expect(
    store
      .getState()
      .reflect(attempt.id, { noticed: "Keep this thought.", nextChange: "" }),
  ).toBe(false);
  expect(store.getState().tests[0].reflection?.noticed).toBe(
    "Keep this thought.",
  );
  expect(store.getState().historyWarning).toBeTruthy();
});
