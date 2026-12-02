import { create } from 'zustand';
import type { InventionPart, PartKind, Project, TestRecord, View } from './types';
import { getPartDefinition } from '../parts/catalog';
import { loadProject, saveProject } from '../utils/storage';
const loaded = loadProject();
const freshProject = (): Project => ({ id: crypto.randomUUID(), name: 'My brilliant idea', challengeId: 'treasure-voyage', parts: [], updatedAt: new Date().toISOString() });
interface ProjectStore {
  project: Project; view: View; selectedId: string | null; mode: 'translate' | 'rotate';
  past: InventionPart[][]; future: InventionPart[][]; tests: TestRecord[];
  storageWarning: string | null; saved: boolean;
  navigate: (view: View) => void;
  select: (id: string | null) => void;
  setMode: (mode: 'translate' | 'rotate') => void;
  rename: (name: string) => void;
  addPart: (kind: PartKind) => void;
  updatePart: (id: string, patch: Partial<Pick<InventionPart, 'position' | 'rotation'>>) => void;
  removeSelected: () => void;
  undo: () => void; redo: () => void; clear: () => void;
}
export const useProjectStore = create<ProjectStore>((set, get) => {
  const persist = (project: Project) => {
    const saved = saveProject(project);
    return { project, saved, storageWarning: saved ? null : 'Could not save to this browser. Keep this tab open to retain your work.' };
  };
  const changeParts = (parts: InventionPart[]) => {
    const state = get();
    set({ ...persist({ ...state.project, parts, updatedAt: new Date().toISOString() }), past: [...state.past.slice(-29), state.project.parts], future: [] });
  };
  return {
    project: loaded.project ?? freshProject(), view: 'home', selectedId: null, mode: 'translate',
    past: [], future: [], tests: [], storageWarning: loaded.warning ?? null, saved: !!loaded.project,
    navigate: (view) => set({ view }), select: (selectedId) => set({ selectedId }), setMode: (mode) => set({ mode }),
    rename: (name) => set(persist({ ...get().project, name: name.trim().slice(0, 60) || 'My brilliant idea', updatedAt: new Date().toISOString() })),
    addPart: (kind) => {
      const state = get();
      if (state.project.parts.length >= 100) return;
      const definition = getPartDefinition(kind);
      const i = state.project.parts.length;
      const slots = [0, 1, -1, 2, -2];
      const part: InventionPart = { id: crypto.randomUUID(), kind, color: definition.color, position: [slots[i % 5] * 1.75, definition.size[1] / 2 + Math.floor(i / 25) * 1.5, slots[Math.floor(i / 5) % 5] * 1.75], rotation: [0, 0, 0] };
      changeParts([...state.project.parts, part]);
      set({ selectedId: part.id });
    },
    updatePart: (id, patch) => changeParts(get().project.parts.map(p => p.id === id ? { ...p, ...patch } : p)),
    removeSelected: () => { if (!get().selectedId) return; changeParts(get().project.parts.filter(p => p.id !== get().selectedId)); set({ selectedId: null }); },
    undo: () => {
      const s = get(); if (!s.past.length) return;
      set({ ...persist({ ...s.project, parts: s.past.at(-1)!, updatedAt: new Date().toISOString() }), past: s.past.slice(0, -1), future: [s.project.parts, ...s.future], selectedId: null });
    },
    redo: () => {
      const s = get(); if (!s.future.length) return;
      set({ ...persist({ ...s.project, parts: s.future[0], updatedAt: new Date().toISOString() }), past: [...s.past, s.project.parts], future: s.future.slice(1), selectedId: null });
    },
    clear: () => { changeParts([]); set({ selectedId: null }); },
  };
});
