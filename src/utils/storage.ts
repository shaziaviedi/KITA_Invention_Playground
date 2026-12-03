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
export function loadProject(): { project?: Project; warning?: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const project = migrateProject(JSON.parse(raw));
    if (isProject(project)) return { project };
    return {
      warning:
        "Your saved project could not be opened. A fresh workspace is ready.",
    };
  } catch {
    return {
      warning:
        "Browser storage is unavailable or unreadable. Changes may only last for this visit.",
    };
  }
}
export function saveProject(project: Project): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    return true;
  } catch {
    return false;
  }
}
