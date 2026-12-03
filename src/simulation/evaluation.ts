import type { CargoStatus, SimulationResult } from "./types";
import { PHYSICS } from "./constants";
export interface Evaluation {
  elapsed: number;
  wetFor: number;
  unsupportedFor: number;
  sunkFor: number;
  stuckFor: number;
  atFinish: boolean;
  cargo: CargoStatus;
}
export function evaluateTest(state: Evaluation): SimulationResult | null {
  if (state.sunkFor >= PHYSICS.sinkGrace)
    return { outcome: "failure", reason: "sunk" };
  if (state.wetFor >= PHYSICS.wetGrace)
    return { outcome: "failure", reason: "cargo-wet" };
  if (state.unsupportedFor >= PHYSICS.supportGrace)
    return { outcome: "failure", reason: "cargo-lost" };
  if (
    state.atFinish &&
    (state.cargo === "secured" || state.cargo === "supported")
  )
    return { outcome: "success", reason: null };
  if (state.stuckFor >= PHYSICS.stuckGrace)
    return { outcome: "failure", reason: "stuck" };
  if (state.elapsed >= PHYSICS.timeLimit)
    return { outcome: "failure", reason: "timeout" };
  return null;
}
