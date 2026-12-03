import { describe, expect, it, vi, beforeEach } from "vitest";
import { isProject, loadProject, saveProject, STORAGE_KEY } from "./storage";
import { defaultProperties } from "../parts/catalog";
import type { Project } from "../state/types";
const project: Project = {
  schemaVersion: 2,
  connections: [],
  id: "example",
  name: "A surprising idea",
  challengeId: "treasure-voyage",
  updatedAt: "2026-12-02T00:00:00.000Z",
  parts: [
    {
      id: "one",
      kind: "block",
      color: "#80957A",
      position: [0, 0.5, 0],
      rotation: [0, 0, 0],
      properties: defaultProperties(),
    },
  ],
};
beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
});
describe("local project persistence", () => {
  it("round-trips a project and all transforms", () => {
    expect(saveProject(project)).toBe(true);
    expect(loadProject()).toEqual({ project });
  });
  it("rejects corrupt or incompatible part data", () => {
    expect(
      isProject({
        ...project,
        parts: [{ ...project.parts[0], kind: "unknown" }],
      }),
    ).toBe(false);
    expect(
      isProject({
        ...project,
        parts: [{ ...project.parts[0], position: [0, NaN, 0] }],
      }),
    ).toBe(false);
    expect(
      isProject({ ...project, parts: [project.parts[0], project.parts[0]] }),
    ).toBe(false);
    localStorage.setItem(STORAGE_KEY, "{broken");
    expect(loadProject().warning).toBeTruthy();
  });
  it("reports storage failures without throwing", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("Blocked");
      },
      setItem: () => {
        throw new Error("Full");
      },
    });
    expect(loadProject().warning).toBeTruthy();
    expect(saveProject(project)).toBe(false);
  });
});

it("migrates the original project format without inventing connections or moving pieces", () => {
  const {
    schemaVersion: _version,
    connections: _connections,
    ...legacy
  } = project;
  const { properties: _properties, ...piece } = project.parts[0];
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...legacy, parts: [piece] }),
  );
  expect(loadProject().project).toEqual(project);
});
it("rejects dangling or incompatible serialized socket links", () => {
  expect(
    isProject({
      ...project,
      connections: [
        {
          id: "bad",
          kind: "drive",
          a: { partId: "one", socketId: "top" },
          b: { partId: "missing", socketId: "bottom" },
        },
      ],
    }),
  ).toBe(false);
});

it("imports the existing single-project save without rewriting its data", async () => {
  const { LIBRARY_KEY, loadProjectLibrary } = await import("./storage");
  localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  expect(loadProjectLibrary().library.projects).toEqual([project]);
  expect(saveProject({ ...project, name: "A new name" })).toBe(true);
  expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(project));
  expect(localStorage.getItem(LIBRARY_KEY)).toBeTruthy();
});
it("keeps every invention and refuses to replace an unreadable library", async () => {
  const { LIBRARY_KEY, loadProjectLibrary, saveProjects } =
    await import("./storage");
  expect(saveProject(project)).toBe(true);
  const next = {
    ...project,
    id: "next",
    name: "Another idea",
    parts: [],
    connections: [],
  };
  expect(saveProjects([next], next.id)).toBe(true);
  expect(loadProject().project).toEqual(next);
  expect(loadProjectLibrary().library.projects).toEqual([project, next]);
  localStorage.setItem(LIBRARY_KEY, "{broken");
  expect(saveProject(project)).toBe(false);
  expect(localStorage.getItem(LIBRARY_KEY)).toBe("{broken");
});
