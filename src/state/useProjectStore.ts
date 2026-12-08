import type { TestRecord, Reflection } from "../simulation/types";
import { loadTestHistory, saveTestHistory } from "../utils/testHistory";
import { create } from "zustand";
import type {
  Assembly,
  InventionPart,
  PartKind,
  PartProperties,
  Project,
  PlacementFeedback,
  SocketEndpoint,
  Vec3,
  View,
} from "./types";
import { defaultProperties, getPartDefinition } from "../parts/catalog";
import {
  loadProject,
  saveProject,
  loadProjectLibrary,
  saveProjects,
} from "../utils/storage";
import {
  alignToSocket,
  findFreePosition,
  reconcileConnections,
  resolvePlacement,
  validAttachmentTargets,
  type PlacementResult,
} from "../editor/assembly";
import { resolveConnectedTransform } from "../editor/connectedTransforms";
import { EDITOR } from "../editor/config";

const idlePlacement = { libraryDragging: false, placementFeedback: null };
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
  autoSnap: boolean;
  toggleAutoSnap: () => void;
  past: Assembly[];
  future: Assembly[];
  tests: TestRecord[];
  inventions: Project[];
  projectWarning: string | null;
  historyWarning: string | null;
  saveInvention: () => boolean;
  loadInvention: (id: string) => boolean;
  newInvention: () => boolean;
  refreshInventions: () => void;
  reflect: (id: string, reflection: Reflection) => boolean;
  recordTest: (record: TestRecord) => void;
  libraryDragging: boolean;
  placementFeedback: PlacementFeedback | null;
  previewPlacement: (feedback: PlacementFeedback | null) => void;
  endLibraryDrag: () => void;
  rejectDrop: (message: string) => void;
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
  beginPlacement: (kind: PartKind | null, dragging?: boolean) => void;
  rotatePlacement: () => void;
  addPart: (kind: PartKind) => boolean;
  placePart: (
    kind: PartKind,
    position: Vec3,
    rotation?: Vec3,
    target?: SocketEndpoint,
  ) => boolean;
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
  clear: () => boolean;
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
      inventions: saved
        ? loadProjectLibrary().library.projects
        : get().inventions,
      projectWarning: saved
        ? null
        : "Could not save this invention. Keep this tab open to retain your work.",
      storageWarning: saved
        ? get().historyWarning
        : "Could not save this invention. Keep this tab open to retain your work.",
    };
  };
  const persistTests = (tests: TestRecord[]) => {
    const saved = saveTestHistory(tests);
    const historyWarning = saved
      ? null
      : "This test log or reflection could not be saved. Keep this tab open to retain it.";
    set({
      tests,
      historyWarning,
      storageWarning: historyWarning ?? get().projectWarning,
    });
    return saved;
  };
  const switchProject = (project: Project, message: string) => {
    set({
      project,
      inventions: loadProjectLibrary().library.projects,
      saved: true,
      projectWarning: null,
      storageWarning: get().historyWarning,
      past: [],
      future: [],
      selectedId: null,
      ...idlePlacement,
      placementKind: null,
      placementTargets: [],
      mode: "translate",
      view: "build",
      editorMessage: message,
    });
  };
  const saveError = () => {
    const message =
      "Could not save your current invention. It is still open; try again before switching.";
    set({
      saved: false,
      projectWarning: message,
      storageWarning: message,
      editorMessage: message,
    });
    return false;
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
        parts:
          result.assembly?.parts.map((p) => (p.id === part.id ? part : p)) ??
          (adding
            ? [...parts, part]
            : parts.map((p) => (p.id === part.id ? part : p))),
        connections: get().autoSnap
          ? result.connections
          : result.connections.filter((connection) =>
              get().project.connections.some(
                (existing) => existing.id === connection.id,
              ),
            ),
      },
      `${getPartDefinition(result.part.kind).name} ${adding ? "placed" : "updated"}${result.snapped ? " and snapped to a matching socket" : ""}.`,
    );
    set({
      selectedId: result.part.id,
      ...idlePlacement,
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
      ...idlePlacement,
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
    autoSnap: true,
    toggleAutoSnap: () =>
      set((state) => ({
        autoSnap: !state.autoSnap,
        placementFeedback: null,
        placementTargets:
          !state.autoSnap && state.placementKind
            ? validAttachmentTargets(
                createPart(
                  state.placementKind,
                  [0, 0, 0],
                  state.placementRotation,
                ),
                state.project,
              )
            : [],
        editorMessage: state.autoSnap
          ? "Snap off. Place and move pieces freely."
          : "Snap on. Bring pieces near matching sockets.",
      })),
    past: [],
    future: [],
    tests: loadTestHistory(),
    inventions: loadProjectLibrary().library.projects,
    projectWarning: loaded.warning ?? null,
    historyWarning: null,
    recordTest: (record) => {
      if (get().tests.some((t) => t.id === record.id)) return;
      persistTests([...get().tests, record].slice(-100));
    },
    reflect: (id, reflection) => {
      if (!get().tests.some((test) => test.id === id)) return false;
      const clean = {
        noticed: reflection.noticed.slice(0, 360),
        nextChange: reflection.nextChange.slice(0, 360),
      };
      return persistTests(
        get().tests.map((test) =>
          test.id === id ? { ...test, reflection: clean } : test,
        ),
      );
    },
    saveInvention: () => {
      const result = persist(get().project);
      set({
        ...result,
        editorMessage: result.saved
          ? "Invention saved in this browser."
          : (result.storageWarning ?? ""),
      });
      return result.saved;
    },
    refreshInventions: () => {
      const { library, warning } = loadProjectLibrary();
      set({
        inventions: library.projects,
        ...(warning
          ? { projectWarning: warning, storageWarning: warning }
          : {}),
      });
    },
    loadInvention: (id) => {
      if (id === get().project.id) return true;
      const target = loadProjectLibrary().library.projects.find(
        (project) => project.id === id,
      );
      if (!target) {
        set({ editorMessage: "That saved invention could not be found." });
        return false;
      }
      if (!saveProjects([get().project], id)) return saveError();
      switchProject(structuredClone(target), "Invention loaded.");
      return true;
    },
    newInvention: () => {
      const project = freshProject();
      if (!saveProjects([get().project, project], project.id))
        return saveError();
      switchProject(
        project,
        "A fresh workspace. Your previous invention is saved.",
      );
      return true;
    },
    ...idlePlacement,
    placementKind: null,
    placementTargets: [],
    placementRotation: [0, 0, 0],
    editorMessage: "",
    storageWarning: loaded.warning ?? null,
    saved: !!loaded.project,
    previewPlacement: (placementFeedback) => {
      if (
        !get().autoSnap &&
        (placementFeedback?.target || placementFeedback?.state === "snapped")
      )
        placementFeedback = null;
      if (
        JSON.stringify(placementFeedback) !==
        JSON.stringify(get().placementFeedback)
      )
        set({ placementFeedback });
    },
    endLibraryDrag: () => {
      if (!get().libraryDragging) return;
      set({
        ...idlePlacement,
        placementKind: null,
        placementTargets: [],
        editorMessage: "Drop inside the building area to add a piece.",
      });
    },
    rejectDrop: (editorMessage) =>
      set({
        ...idlePlacement,
        placementKind: null,
        placementTargets: [],
        editorMessage,
      }),
    navigate: (view) =>
      set({
        view,
        ...idlePlacement,
        placementKind: null,
        placementTargets: [],
      }),
    select: (selectedId) =>
      set({
        selectedId,
        ...idlePlacement,
        placementKind: null,
        placementTargets: [],
      }),
    setMode: (mode) => set({ mode }),
    rename: (name) =>
      set(
        persist({
          ...get().project,
          name: name.trim().slice(0, 60) || "My brilliant idea",
          updatedAt: new Date().toISOString(),
        }),
      ),
    beginPlacement: (kind, dragging = false) =>
      set({
        ...idlePlacement,
        libraryDragging: !!kind && dragging,
        placementKind: kind,
        placementTargets:
          kind && get().autoSnap
            ? validAttachmentTargets(createPart(kind), get().project)
            : [],
        placementRotation: [0, 0, 0],
        selectedId: null,
        editorMessage: kind
          ? get().autoSnap
            ? "Move into Build. Click to place, or choose a connection. Escape cancels."
            : "Move into Build. Click to place freely. Escape cancels."
          : "Placement cancelled.",
      }),
    rotatePlacement: () => {
      const state = get();
      const rotation: Vec3 = [0, state.placementRotation[1] + Math.PI / 2, 0];
      set({
        placementRotation: rotation,
        placementTargets:
          state.placementKind && state.autoSnap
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
    placePart: (kind, position, rotation = get().placementRotation, target) => {
      if (!canAdd()) return false;
      return applyPlacement(
        target && get().autoSnap
          ? alignToSocket(
              createPart(kind, position, rotation),
              get().project,
              target,
            )
          : resolvePlacement(
              createPart(kind, position, rotation),
              get().project,
              get().autoSnap,
            ),
        true,
      );
    },
    placeAtSocket: (endpoint) => {
      const { placementKind, placementRotation, project } = get();
      if (!get().autoSnap || !placementKind || !canAdd()) return false;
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
        resolveConnectedTransform(
          get().project,
          id,
          {
            position: patch.position ?? part.position,
            rotation: patch.rotation ?? part.rotation,
          },
          get().autoSnap,
        ),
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
        "Piece detached. Move it away from the socket to keep it separate.",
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
      const state = get();
      if (!state.project.parts.length) return false;
      const updatedAt = new Date().toISOString();
      const backup = {
        ...state.project,
        id: crypto.randomUUID(),
        name: `${state.project.name.slice(0, 43)} (before reset)`,
        updatedAt,
      };
      const project = {
        ...state.project,
        parts: [],
        connections: [],
        updatedAt,
      };
      if (!saveProjects([backup, project], project.id)) return saveError();
      set({
        project,
        saved: true,
        projectWarning: null,
        storageWarning: state.historyWarning,
        inventions: loadProjectLibrary().library.projects,
        past: [
          ...state.past.slice(1 - EDITOR.historyLimit),
          snapshot(state.project),
        ],
        future: [],
        selectedId: null,
        ...idlePlacement,
        placementKind: null,
        placementTargets: [],
        editorMessage:
          "Workspace reset. A copy is saved; Undo can also bring the pieces back.",
      });
      return true;
    },
  };
});
