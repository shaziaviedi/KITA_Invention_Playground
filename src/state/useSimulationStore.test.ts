import { beforeEach, describe, expect, it, vi } from "vitest";
import { voyageFixture } from "../simulation/fixtures";
beforeEach(() => {
  vi.resetModules();
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
});
describe("test session lifecycle", () => {
  it("pauses, restarts, records once, and preserves the editor assembly", async () => {
    const { useProjectStore: projects } = await import("./useProjectStore");
    const { useSimulationStore: sessions } =
      await import("./useSimulationStore");
    projects.setState({
      project: { ...projects.getState().project, ...voyageFixture() },
    });
    const original = structuredClone(projects.getState().project);
    await sessions.getState().start();
    expect(projects.getState().view).toBe("test");
    expect(sessions.getState().status).toBe("running");
    sessions.getState().advance(0.2);
    const elapsed = sessions.getState().engine!.snapshot.elapsed;
    sessions.getState().pause();
    sessions.getState().advance(0.2);
    expect(sessions.getState().engine!.snapshot.elapsed).toBe(elapsed);
    sessions.getState().resume();
    sessions.getState().advance(0.2);
    expect(sessions.getState().engine!.snapshot.elapsed).toBeGreaterThan(
      elapsed,
    );
    await sessions.getState().start();
    expect(sessions.getState().snapshot!.elapsed).toBe(0);
    expect(projects.getState().tests).toHaveLength(1);
    sessions.getState().stop();
    sessions.getState().stop();
    expect(projects.getState().tests.map((t) => t.attempt)).toEqual([1, 2]);
    expect(projects.getState().project).toEqual(original);
  });
  it("records completion once and cancels a loading session safely", async () => {
    const { useProjectStore: projects } = await import("./useProjectStore");
    const { useSimulationStore: sessions } =
      await import("./useSimulationStore");
    const assembly = voyageFixture();
    const cargo = assembly.parts.find((p) => p.kind === "treasure")!;
    cargo.position = [10, 0.35, 0];
    const project = { ...projects.getState().project, ...assembly };
    projects.setState({ project });
    await sessions.getState().start();
    for (let i = 0; i < 40; i++) sessions.getState().advance(0.1);
    expect(sessions.getState().status).toBe("finished");
    expect(projects.getState().tests).toHaveLength(1);
    expect(projects.getState().tests[0].outcome).toBe("failure");
    sessions.getState().stop();
    expect(projects.getState().tests).toHaveLength(1);
    const pending = sessions.getState().start();
    sessions.getState().stop();
    await pending;
    expect(sessions.getState().engine).toBeNull();
    expect(sessions.getState().status).toBe("idle");
  });
});

it.each(["build", "test"] as const)(
  "keeps the %s entry unavailable until treasure is placed, and blocks again after removal",
  async (view) => {
    const { hasPlacedTreasure, useProjectStore: projects } =
      await import("./useProjectStore");
    const { useSimulationStore: sessions } = await import("./useSimulationStore");
    projects.getState().navigate(view);
    projects.getState().addPart("motor");
    projects.getState().beginPlacement("treasure");
    expect(hasPlacedTreasure(projects.getState())).toBe(false);
    const original = projects.getState();
    await sessions.getState().start();
    expect(sessions.getState().treasureReminder).toBe(true);
    expect(sessions.getState().status).toBe("idle");
    expect(sessions.getState().engine).toBeNull();
    expect(sessions.getState().request).toBeNull();
    expect(projects.getState()).toBe(original);
    sessions.getState().dismissTreasureReminder();
    expect(sessions.getState().treasureReminder).toBe(false);
    expect(projects.getState()).toBe(original);
    projects.getState().addPart("treasure");
    expect(hasPlacedTreasure(projects.getState())).toBe(true);
    await sessions.getState().start();
    expect(sessions.getState().treasureReminder).toBe(false);
    expect(sessions.getState().status).toBe("running");
    expect(projects.getState().view).toBe("test");
    sessions.getState().stop();
    projects.getState().navigate(view);
    const treasure = projects.getState().project.parts.find(
      (part) => part.kind === "treasure",
    )!;
    projects.getState().select(treasure.id);
    projects.getState().removeSelected();
    expect(hasPlacedTreasure(projects.getState())).toBe(false);
    const afterRemoval = projects.getState();
    await sessions.getState().start();
    expect(sessions.getState().treasureReminder).toBe(true);
    expect(sessions.getState().status).toBe("idle");
    expect(sessions.getState().request).toBeNull();
    expect(sessions.getState().engine).toBeNull();
    expect(projects.getState()).toBe(afterRemoval);
  },
);
