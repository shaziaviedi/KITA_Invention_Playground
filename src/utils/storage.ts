import type {
  InventionPart,
  PartConnection,
  Project,
  Vec3,
} from "../state/types";
import { defaultProperties, isPartKind } from "../parts/catalog";
import { reconcileConnections } from "../editor/assembly";
import { EDITOR } from "../editor/config";
export const STORAGE_KEY = "kita-project-v1";

const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object";
const isVector = (value: unknown): value is Vec3 =>
  Array.isArray(value) &&
  value.length === 3 &&
  value.every(
    (n) => typeof n === "number" && Number.isFinite(n) && Math.abs(n) <= 1000,
  );
function isPart(value: unknown): value is InventionPart {
  if (!isObject(value) || !isObject(value.properties)) return false;
  const properties = value.properties;
  return (
    typeof value.id === "string" &&
    isPartKind(value.kind) &&
    isVector(value.position) &&
    isVector(value.rotation) &&
    typeof value.color === "string" &&
    /^#[0-9a-f]{6}$/i.test(value.color) &&
    typeof properties.enabled === "boolean" &&
    typeof properties.powerLevel === "number" &&
    properties.powerLevel >= 0 &&
    properties.powerLevel <= 1 &&
    typeof properties.steeringAngle === "number" &&
    Number.isFinite(properties.steeringAngle) &&
    Math.abs(properties.steeringAngle) <= Math.PI / 4
  );
}
function isEndpoint(value: unknown) {
  return (
    isObject(value) &&
    typeof value.partId === "string" &&
    typeof value.socketId === "string"
  );
}
function isConnection(value: unknown): value is PartConnection {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    ["structural", "drive", "cargo"].includes(String(value.kind)) &&
    isEndpoint(value.a) &&
    isEndpoint(value.b)
  );
}
export function isProject(value: unknown): value is Project {
  if (
    !isObject(value) ||
    value.schemaVersion !== 2 ||
    !Array.isArray(value.parts) ||
    !Array.isArray(value.connections)
  )
    return false;
  if (
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    value.name.length > 60 ||
    value.challengeId !== "treasure-voyage" ||
    typeof value.updatedAt !== "string"
  )
    return false;
  if (
    value.parts.length > EDITOR.maxParts ||
    !value.parts.every(isPart) ||
    !value.connections.every(isConnection) ||
    value.connections.length > EDITOR.maxParts * 6
  )
    return false;
  const parts = value.parts;
  const connections = value.connections;
  return (
    new Set(parts.map((p) => p.id)).size === parts.length &&
    new Set(connections.map((c) => c.id)).size === connections.length &&
    reconcileConnections(parts, connections).length === connections.length
  );
}
function migrateProject(value: unknown): unknown {
  if (
    !isObject(value) ||
    value.schemaVersion !== undefined ||
    !Array.isArray(value.parts)
  )
    return value;
  // Legacy overlaps stay intact, but never become implicit connections.
  return {
    ...value,
    schemaVersion: 2,
    connections: [],
    parts: value.parts.map((part) =>
      isObject(part) ? { ...part, properties: defaultProperties() } : part,
    ),
  };
}
export const LIBRARY_KEY = "kita-inventions-v1";
export interface ProjectLibrary {
  schemaVersion: 1;
  activeId: string | null;
  projects: Project[];
}
interface LibraryRead {
  library: ProjectLibrary;
  warning?: string;
  blocked?: boolean;
}
const emptyLibrary = (): ProjectLibrary => ({
  schemaVersion: 1,
  activeId: null,
  projects: [],
});
export function loadProjectLibrary(): LibraryRead {
  try {
    const raw = localStorage.getItem(LIBRARY_KEY);
    if (raw) {
      const value: unknown = JSON.parse(raw);
      if (
        !isObject(value) ||
        value.schemaVersion !== 1 ||
        !Array.isArray(value.projects) ||
        !value.projects.every(isProject) ||
        new Set(value.projects.map((p) => p.id)).size !==
          value.projects.length ||
        !(
          value.activeId === null ||
          value.projects.some((p) => p.id === value.activeId)
        )
      )
        throw new Error("Invalid library");
      return { library: value as unknown as ProjectLibrary };
    }
    const legacy = localStorage.getItem(STORAGE_KEY);
    if (!legacy) return { library: emptyLibrary() };
    const project = migrateProject(JSON.parse(legacy));
    if (isProject(project))
      return {
        library: {
          schemaVersion: 1,
          activeId: project.id,
          projects: [project],
        },
      };
    return {
      library: emptyLibrary(),
      warning:
        "Your saved invention could not be opened. Its original data has been kept.",
    };
  } catch {
    return {
      library: emptyLibrary(),
      blocked: true,
      warning:
        "Saved inventions could not be read. Storage has not been replaced. Keep this tab open to retain your work.",
    };
  }
}
export function loadProject(): { project?: Project; warning?: string } {
  const { library, warning } = loadProjectLibrary();
  const project = library.projects.find((p) => p.id === library.activeId);
  return { ...(project ? { project } : {}), ...(warning ? { warning } : {}) };
}
export function saveProjects(projects: Project[], activeId: string): boolean {
  try {
    const { library, blocked } = loadProjectLibrary();
    if (blocked || !projects.every(isProject)) return false;
    const merged = new Map(
      library.projects.map((project) => [project.id, project]),
    );
    projects.forEach((project) => merged.set(project.id, project));
    if (!merged.has(activeId)) return false;
    // One write commits the active draft and any backup together; the legacy key stays untouched.
    localStorage.setItem(
      LIBRARY_KEY,
      JSON.stringify({
        schemaVersion: 1,
        activeId,
        projects: [...merged.values()],
      }),
    );
    return true;
  } catch {
    return false;
  }
}
export function saveProject(project: Project): boolean {
  return saveProjects([project], project.id);
}
