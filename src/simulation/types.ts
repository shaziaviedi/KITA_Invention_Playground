import type { Assembly, Vec3 } from "../state/types";
export interface Controls {
  throttle: number;
  steer: number;
}
export type CargoStatus =
  "secured" | "supported" | "unsupported" | "wet" | "missing";
export type FailureReason =
  "cargo-wet" | "cargo-lost" | "sunk" | "stuck" | "timeout";
export interface BuildProperties {
  massKg: number;
  displacedVolumeM3: number;
  centerOfMass: Vec3; // Original editor coordinates, before launch placement.
  groups: number;
  poweredPropellers: number;
  rudders: number;
  widthUnits: number;
}
export interface SimulationResult {
  outcome: "success" | "failure" | "stopped";
  reason: FailureReason | null;
}
export interface SimulationSnapshot {
  elapsed: number;
  progress: number;
  distanceM: number;
  section: string;
  cargo: CargoStatus;
  speedMps: number;
  movement: string;
  result: SimulationResult | null;
}
export interface TestEvidence {
  maxTiltRadians: number;
  rocksTouched: number;
  hasConnectedPropulsion: boolean;
  poweredSeconds: number;
}
export interface Reflection {
  noticed: string;
  nextChange: string;
}
export interface TestRecord extends SimulationResult {
  id: string;
  projectId: string;
  attempt: number;
  startedAt: string;
  duration: number;
  progress: number;
  distanceM: number;
  section: string;
  cargo: CargoStatus;
  build: BuildProperties;
  evidence?: TestEvidence;
  reflection?: Reflection;
}
export interface TestRequest {
  id: string;
  projectId: string;
  assembly: Assembly;
  startedAt: string;
}
export const reasonText: Record<FailureReason, string> = {
  "cargo-wet": "The treasure touched the water",
  "cargo-lost": "The treasure lost its support",
  sunk: "The invention sank",
  stuck: "The invention stayed blocked",
  timeout: "Time ran out",
};
