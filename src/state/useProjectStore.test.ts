import { beforeEach, describe, expect, it, vi } from 'vitest';
beforeEach(() => {
  vi.resetModules();
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value) });
});
describe('invention state across edits and views', () => {
  it('preserves invention identity and geometry when switching views and reloading', async () => {
    const { useProjectStore: store } = await import('./useProjectStore');
    store.getState().addPart('sphere');
    const snapshot = store.getState().project;
    store.getState().navigate('test');
    expect(store.getState().project).toEqual(snapshot);
    expect(store.getState().tests).toEqual([]);
    vi.resetModules();
    const { useProjectStore: reloaded } = await import('./useProjectStore');
    expect(reloaded.getState().project).toEqual(snapshot);
  });
  it('restores transforms with undo and discards redo after a new edit', async () => {
    const { useProjectStore: store } = await import('./useProjectStore');
    store.getState().addPart('block');
    const part = store.getState().project.parts[0];
    store.getState().updatePart(part.id, { position: [3, 2, 1], rotation: [0, 1, 0] });
    store.getState().undo();
    expect(store.getState().project.parts[0]).toEqual(part);
    store.getState().redo();
    expect(store.getState().project.parts[0].position).toEqual([3, 2, 1]);
    store.getState().undo();
    store.getState().addPart('panel');
    expect(store.getState().future).toHaveLength(0);
  });
  it('can undo clearing all pieces without resetting project identity', async () => {
    const { useProjectStore: store } = await import('./useProjectStore');
    store.getState().addPart('ring');
    store.getState().addPart('wedge');
    const snapshot = store.getState().project;
    store.getState().clear();
    expect(store.getState().project.parts).toHaveLength(0);
    expect(store.getState().project.id).toBe(snapshot.id);
    store.getState().undo();
    expect(store.getState().project.parts).toEqual(snapshot.parts);
  });
});
