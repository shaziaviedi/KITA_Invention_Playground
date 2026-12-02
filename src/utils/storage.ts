import type { Project, InventionPart } from '../state/types';
import { PARTS } from '../parts/catalog';
export const STORAGE_KEY = 'kita-project-v1';
const isVector = (value: unknown): value is [number, number, number] =>
  Array.isArray(value) && value.length === 3 && value.every((n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) <= 1000);
export function isProject(value: unknown): value is Project {
  if (!value || typeof value !== 'object') return false;
  const p = value as Partial<Project>;
  return typeof p.id === 'string' && typeof p.name === 'string' && p.name.length <= 60 &&
    p.challengeId === 'treasure-voyage' && typeof p.updatedAt === 'string' &&
    Array.isArray(p.parts) && p.parts.length <= 100 && new Set(p.parts.map(x => x?.id)).size === p.parts.length &&
    p.parts.every((part: InventionPart) => part && typeof part.id === 'string' &&
      PARTS.some((definition) => definition.kind === part.kind) && isVector(part.position) && isVector(part.rotation) &&
      typeof part.color === 'string' && /^#[0-9a-f]{6}$/i.test(part.color));
}
export function loadProject(): { project?: Project; warning?: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const data: unknown = JSON.parse(raw);
    if (isProject(data)) return { project: data };
    return { warning: 'Your saved project could not be opened. A fresh workspace is ready.' };
  } catch {
    return { warning: 'Browser storage is unavailable or unreadable. Changes may only last for this visit.' };
  }
}
export function saveProject(project: Project): boolean {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(project)); return true; }
  catch { return false; }
}
