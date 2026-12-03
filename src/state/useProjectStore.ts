import type { TestRecord } from "../simulation/types";
import { loadTestHistory, saveTestHistory } from "../utils/testHistory";
import { create } from "zustand";
import type {
  Assembly,
  InventionPart,
  PartKind,
  PartProperties,
  Project,
  SocketEndpoint,
  Vec3,
  View,
} from "./types";
import { defaultProperties, getPartDefinition } from "../parts/catalog";
import { loadProject, saveProject } from "../utils/storage";
import {
  alignToSocket,
  findFreePosition,
  reconcileConnections,
  resolvePlacement,
  validAttachmentTargets,
  type PlacementResult,
} from "../editor/assembly";
import { EDITOR } from "../editor/config";

const loaded = loadProject();
const freshProject = (): Project => ({
  schemaVersion: 2,
  id: crypto.randomUUID(),
  name: "My brilliant idea",
  challengeId: "treasure-voyage",
  parts: [],
  connections: [],
  updatedAt: new Date().toISOString(),
});
export function createPart(
  kind: PartKind,
  position: Vec3 = [0, 0, 0],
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
interface ProjectStore {
  project: Project;
  view: View;
  selectedId: string | null;
  mode: "translate" | "rotate";
  past: Assembly[];
  future: Assembly[];
  tests: TestRecord[];
  recordTest: (record: TestRecord) => void;
  placementKind: PartKind | null;
  placementTargets: SocketEndpoint[];
  placementRotation: Vec3;
  editorMessage: string;
  storageWarning: string | null;
  saved: boolean;
  navigate: (view: View) => void;
  select: (id: string | null) => void;
  setMode: (mode: "translate" | "rotate") => void;
  rename: (name: string) => void;
  beginPlacement: (kind: PartKind | null) => void;
  rotatePlacement: () => void;
  addPart: (kind: PartKind) => boolean;
  placePart: (kind: PartKind, position: Vec3, rotation?: Vec3) => boolean;
  placeAtSocket: (endpoint: SocketEndpoint) => boolean;
  updatePart: (
    id: string,
    patch: Partial<Pick<InventionPart, "position" | "rotation">>,
  ) => boolean;
  setProperties: (id: string, patch: Partial<PartProperties>) => void;
  duplicateSelected: () => void;
  disconnectSelected: () => void;
  removeSelected: () => void;
  undo: () => void;
  redo: () => void;
  clear: () => void;
}
const snapshot = (project: Project): Assembly => ({
  parts: project.parts,
  connections: project.connections,
});

export const useProjectStore = create<ProjectStore>((set, get) => {
  const persist = (project: Project) => {
    const saved = saveProject(project);
    return {
      project,
      saved,
      storageWarning: saved
        ? null
        : "Could not save to this browser. Keep this tab open to retain your work.",
    };
  };
  const commit = (assembly: Assembly, message: string) => {
    const state = get();
    set({
      ...persist({
        ...state.project,
        ...assembly,
        updatedAt: new Date().toISOString(),
      }),
      past: [
        ...state.past.slice(1 - EDITOR.historyLimit),
        snapshot(state.project),
      ],
      future: [],
      editorMessage: message,
    });
  };
  const applyPlacement = (result: PlacementResult, adding: boolean) => {
    if (result.error) {
      set({ editorMessage: result.error });
      return false;
    }
    const cleanVector = (value: Vec3) =>
      value.map((n) => (Math.abs(n) < 1e-10 ? 0 : n)) as Vec3;
    const part = {
      ...result.part,
      position: cleanVector(result.part.position),
      rotation: cleanVector(result.part.rotation),
    };
    const parts = get().project.parts;
    commit(
      {
        parts: adding
          ? [...parts, part]
          : parts.map((p) => (p.id === part.id ? part : p)),
        connections: result.connections,
      },
      `${getPartDefinition(result.part.kind).name} ${adding ? "placed" : "updated"}${result.snapped ? " and snapped to a matching socket" : ""}.`,
    );
    set({
      selectedId: result.part.id,
      placementKind: null,
      placementTargets: [],
    });
    return true;
  };
  const canAdd = () => {
    if (get().project.parts.length < EDITOR.maxParts) return true;
    set({
      editorMessage:
        "Your workspace has 100 pieces. Remove a piece to make room.",
    });
    return false;
  };
  const restore = (direction: "undo" | "redo") => {
    const state = get();
    const source = direction === "undo" ? state.past : state.future;
    if (!source.length) return;
    const assembly = direction === "undo" ? source.at(-1)! : source[0];
    set({
      ...persist({
        ...state.project,
        ...assembly,
        updatedAt: new Date().toISOString(),
      }),
      past:
        direction === "undo"
          ? state.past.slice(0, -1)
          : [...state.past, snapshot(state.project)],
      future:
        direction === "undo"
          ? [snapshot(state.project), ...state.future]
          : state.future.slice(1),
      selectedId: null,
      placementKind: null,
      placementTargets: [],
      editorMessage: direction === "undo" ? "Edit undone." : "Edit restored.",
    });
  };
  return {
    project: loaded.project ?? freshProject(),
    view: "home",
    selectedId: null,
    mode: "translate",
    past: [],
    future: [],
    tests: loadTestHistory(),
    recordTest: (record) => {
      if (get().tests.some((t) => t.id === record.id)) return;
      const tests = [...get().tests, record].slice(-100);
      const saved = saveTestHistory(tests);
      set({
        tests,
        ...(!saved
          ? {
              storageWarning:
                "This test log could not be saved. Keep this tab open to retain it.",
            }
          : {}),
      });
    },
    placementKind: null,
    placementTargets: [],
    placementRotation: [0, 0, 0],
    editorMessage: "",
    storageWarning: loaded.warning ?? null,
    saved: !!loaded.project,
    navigate: (view) =>
      set({ view, placementKind: null, placementTargets: [] }),
    select: (selectedId) =>
      set({ selectedId, placementKind: null, placementTargets: [] }),
    setMode: (mode) => set({ mode }),
    rename: (name) =>
      set(
        persist({
          ...get().project,
          name: name.trim().slice(0, 60) || "My brilliant idea",
          updatedAt: new Date().toISOString(),
        }),
      ),
    beginPlacement: (kind) =>
      set({
        placementKind: kind,
        placementTargets: kind
          ? validAttachmentTargets(createPart(kind), get().project)
          : [],
        placementRotation: [0, 0, 0],
        selectedId: null,
        editorMessage: kind
          ? "Click the grid to place. Click a free socket to attach. Escape cancels."
          : "Placement cancelled.",
      }),
    rotatePlacement: () => {
      const state = get();
      const rotation: Vec3 = [0, state.placementRotation[1] + Math.PI / 2, 0];
      set({
        placementRotation: rotation,
        placementTargets: state.placementKind
          ? validAttachmentTargets(
              createPart(state.placementKind, [0, 0, 0], rotation),
              state.project,
            )
          : [],
      });
    },
    addPart: (kind) => {
      if (!canAdd()) return false;
      const result = findFreePosition(createPart(kind), get().project);
      if (!result) {
        set({
          editorMessage:
            "No free grid space found. Place the piece yourself or move another piece.",
        });
        return false;
      }
      return applyPlacement(result, true);
    },
    placePart: (kind, position, rotation = get().placementRotation) => {
      if (!canAdd()) return false;
      return applyPlacement(
        resolvePlacement(createPart(kind, position, rotation), get().project),
        true,
      );
    },
    placeAtSocket: (endpoint) => {
      const { placementKind, placementRotation, project } = get();
      if (!placementKind || !canAdd()) return false;
      return applyPlacement(
        alignToSocket(
          createPart(placementKind, [0, 0, 0], placementRotation),
          project,
          endpoint,
        ),
        true,
      );
    },
    updatePart: (id, patch) => {
      const part = get().project.parts.find((p) => p.id === id);
      if (!part) return false;
      if (
        JSON.stringify({ position: part.position, rotation: part.rotation }) ===
        JSON.stringify({
          position: patch.position ?? part.position,
          rotation: patch.rotation ?? part.rotation,
        })
      )
        return true;
      return applyPlacement(
        resolvePlacement({ ...part, ...patch }, get().project),
        false,
      );
    },
    setProperties: (id, patch) => {
      const part = get().project.parts.find((p) => p.id === id);
      if (!part) return;
      const next = { ...part.properties, ...patch };
      if (
        typeof next.enabled !== "boolean" ||
        !Number.isFinite(next.powerLevel) ||
        !Number.isFinite(next.steeringAngle)
      )
        return;
      const limit =
        getPartDefinition(part.kind).functional.maxSteeringAngle ?? 0;
      next.powerLevel = Math.max(0, Math.min(1, next.powerLevel));
      next.steeringAngle = Math.max(
        -limit,
        Math.min(limit, next.steeringAngle),
      );
      commit(
        {
          ...snapshot(get().project),
          parts: get().project.parts.map((p) =>
            p.id === id ? { ...p, properties: next } : p,
          ),
        },
        "Component settings saved.",
      );
    },
    duplicateSelected: () => {
      const state = get();
      const part = state.project.parts.find((p) => p.id === state.selectedId);
      if (!part || !canAdd()) return;
      const copy = {
        ...part,
        id: crypto.randomUUID(),
        properties: { ...part.properties },
      };
      const result = findFreePosition(copy, state.project);
      if (result) applyPlacement(result, true);
      else
        set({
          editorMessage:
            "No free space for a duplicate. Move another piece first.",
        });
    },
    disconnectSelected: () => {
      const { project, selectedId } = get();
      const connections = project.connections.filter(
        (c) => c.a.partId !== selectedId && c.b.partId !== selectedId,
      );
      if (connections.length === project.connections.length) return;
      commit(
        { parts: project.parts, connections },
        "Sockets disconnected. Move the piece away to keep it separate.",
      );
    },
    removeSelected: () => {
      const { project, selectedId } = get();
      if (!selectedId) return;
      const parts = project.parts.filter((p) => p.id !== selectedId);
      commit(
        {
          parts,
          connections: reconcileConnections(parts, project.connections),
        },
        "Piece and its connections removed.",
      );
      set({ selectedId: null });
    },
    undo: () => restore("undo"),
    redo: () => restore("redo"),
    clear: () => {
      if (!get().project.parts.length) return;
      commit(
        { parts: [], connections: [] },
        "Workspace cleared. Undo can bring your invention back.",
      );
      set({ selectedId: null, placementKind: null, placementTargets: [] });
    },
  };
});
