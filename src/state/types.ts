export type Vec3 = [number, number, number];
export type PartKind =
  | "buoyant-block"
  | "platform"
  | "beam"
  | "propeller"
  | "motor"
  | "rudder"
  | "ballast"
  | "cargo-holder"
  | "treasure"
  | "block"
  | "sphere"
  | "cylinder"
  | "panel"
  | "wedge"
  | "ring";
export type PartCategory =
  "All parts" | "Structure" | "Motion" | "Cargo" | "Shapes";
export type SocketKind = "structural" | "drive" | "cargo";
export interface PartProperties {
  enabled: boolean;
  powerLevel: number;
  steeringAngle: number;
}
export interface InventionPart {
  id: string;
  kind: PartKind;
  position: Vec3;
  rotation: Vec3;
  color: string;
  properties: PartProperties;
}
export interface SocketEndpoint {
  partId: string;
  socketId: string;
}
export interface PartConnection {
  id: string;
  kind: SocketKind;
  a: SocketEndpoint;
  b: SocketEndpoint;
}
export interface Assembly {
  parts: InventionPart[];
  connections: PartConnection[];
}
export interface Project extends Assembly {
  schemaVersion: 2;
  id: string;
  name: string;
  challengeId: "treasure-voyage";
  updatedAt: string;
}
// The course preview never creates test records.
export interface TestRecord {
  id: string;
  projectId: string;
  startedAt: string;
  outcome: "completed" | "stopped";
  notes: string;
}
export type View = "home" | "build" | "test";
