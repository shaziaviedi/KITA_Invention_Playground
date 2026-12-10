import { create } from "zustand";
import type { VoyageSimulation } from "../simulation/engine";
import type {
  Controls,
  SimulationSnapshot,
  TestRequest,
} from "../simulation/types";
import { hasPlacedTreasure, useProjectStore } from "./useProjectStore";
interface SimulationStore {
  engine: VoyageSimulation | null;
  request: TestRequest | null;
  status: "idle" | "loading" | "running" | "paused" | "finished" | "error";
  snapshot: SimulationSnapshot | null;
  controls: Controls;
  error: string | null;
  treasureReminder: boolean;
  dismissTreasureReminder: () => void;
  start: () => Promise<void>;
  advance: (delta: number) => void;
  setControls: (controls: Controls) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}
export const useSimulationStore = create<SimulationStore>((set, get) => {
  const record = () => {
    const { engine, request } = get();
    if (!engine || !request || !engine.snapshot.result) return;
    const s = engine.snapshot;
    const project = useProjectStore.getState();
    project.recordTest({
      id: request.id,
      projectId: request.projectId,
      startedAt: request.startedAt,
      attempt:
        Math.max(
          0,
          ...project.tests
            .filter((t) => t.projectId === request.projectId)
            .map((t) => t.attempt),
        ) + 1,
      ...s.result!,
      duration: s.elapsed,
      progress: s.progress,
      distanceM: s.distanceM,
      section: s.section,
      cargo: s.cargo,
      build: engine.prepared.build,
      evidence: { ...engine.evidence },
    });
  };
  return {
    engine: null,
    request: null,
    status: "idle",
    snapshot: null,
    controls: { throttle: 0, steer: 0 },
    error: null,
    treasureReminder: false,
    dismissTreasureReminder: () => set({ treasureReminder: false }),
    start: async () => {
      const projectState = useProjectStore.getState();
      if (!hasPlacedTreasure(projectState)) {
        set({ treasureReminder: true });
        return;
      }
      const project = projectState.project;
      set({ treasureReminder: false });
      get().stop();
      const request: TestRequest = {
        id: crypto.randomUUID(),
        projectId: project.id,
        startedAt: new Date().toISOString(),
        assembly: structuredClone({
          parts: project.parts,
          connections: project.connections,
        }),
      };
      set({ request, status: "loading", error: null, snapshot: null });
      useProjectStore.getState().navigate("test");
      try {
        const { initializePhysics, VoyageSimulation } =
          await import("../simulation/engine");
        await initializePhysics();
        if (get().request?.id !== request.id) return;
        if (useProjectStore.getState().view !== "test") {
          get().stop();
          return;
        }
        const engine = new VoyageSimulation(request.assembly);
        set({ engine, snapshot: { ...engine.snapshot }, status: "running" });
      } catch (error) {
        if (get().request?.id === request.id)
          set({
            status: "error",
            error:
              error instanceof Error
                ? error.message
                : "Physics could not load. Try again.",
          });
      }
    },
    advance: (delta) => {
      const state = get();
      if (state.status !== "running" || !state.engine) return;
      state.engine.advance(delta, state.controls);
      const snapshot = state.engine.snapshot;
      if (snapshot.result) {
        record();
        set({
          snapshot: { ...snapshot },
          status: "finished",
          controls: { throttle: 0, steer: 0 },
        });
      } else if (
        !state.snapshot ||
        snapshot.elapsed - state.snapshot.elapsed >= 0.1
      )
        set({ snapshot: { ...snapshot } });
    },
    setControls: (controls) => set({ controls }),
    pause: () => {
      if (get().status === "running")
        set({ status: "paused", controls: { throttle: 0, steer: 0 } });
    },
    resume: () => {
      if (get().status === "paused") set({ status: "running" });
    },
    stop: () => {
      const engine = get().engine;
      if (engine) {
        engine.stop();
        record();
        engine.dispose();
      }
      set({
        engine: null,
        request: null,
        status: "idle",
        snapshot: null,
        error: null,
        controls: { throttle: 0, steer: 0 },
      });
    },
  };
});
