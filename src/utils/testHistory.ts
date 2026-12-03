import type { TestRecord } from "../simulation/types";
const KEY = "kita-test-history-v1";
const finite = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0;
function isReflection(value: unknown) {
  if (!value || typeof value !== "object") return false;
  const reflection = value as Record<string, unknown>;
  return (
    typeof reflection.noticed === "string" &&
    reflection.noticed.length <= 360 &&
    typeof reflection.nextChange === "string" &&
    reflection.nextChange.length <= 360
  );
}
function isEvidence(value: unknown) {
  if (!value || typeof value !== "object") return false;
  const evidence = value as Record<string, unknown>;
  return (
    finite(evidence.maxTiltRadians) &&
    evidence.maxTiltRadians <= Math.PI &&
    finite(evidence.rocksTouched) &&
    Number.isInteger(evidence.rocksTouched) &&
    typeof evidence.hasConnectedPropulsion === "boolean" &&
    finite(evidence.poweredSeconds)
  );
}
export function isTestRecord(value: unknown): value is TestRecord {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  const b = r.build as Record<string, unknown> | undefined;
  return (
    (r.reflection === undefined || isReflection(r.reflection)) &&
    (r.evidence === undefined || isEvidence(r.evidence)) &&
    typeof r.id === "string" &&
    typeof r.projectId === "string" &&
    Number.isInteger(r.attempt) &&
    (r.attempt as number) > 0 &&
    typeof r.startedAt === "string" &&
    Number.isFinite(Date.parse(r.startedAt)) &&
    ["success", "failure", "stopped"].includes(String(r.outcome)) &&
    (r.reason === null ||
      ["cargo-wet", "cargo-lost", "sunk", "stuck", "timeout"].includes(
        String(r.reason),
      )) &&
    (r.outcome === "failure" ? r.reason !== null : r.reason === null) &&
    finite(r.duration) &&
    finite(r.progress) &&
    r.progress <= 1 &&
    finite(r.distanceM) &&
    typeof r.section === "string" &&
    ["secured", "supported", "unsupported", "wet", "missing"].includes(
      String(r.cargo),
    ) &&
    !!b &&
    finite(b.massKg) &&
    finite(b.displacedVolumeM3) &&
    finite(b.groups) &&
    finite(b.poweredPropellers) &&
    finite(b.rudders) &&
    finite(b.widthUnits) &&
    Array.isArray(b.centerOfMass) &&
    b.centerOfMass.length === 3 &&
    b.centerOfMass.every((n) => typeof n === "number" && Number.isFinite(n))
  );
}
export function loadTestHistory(): TestRecord[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(data) ? data.filter(isTestRecord).slice(-100) : [];
  } catch {
    return [];
  }
}
export function saveTestHistory(tests: TestRecord[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(tests));
    return true;
  } catch {
    return false;
  }
}
