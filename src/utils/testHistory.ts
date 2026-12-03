import type { TestRecord } from "../simulation/types";
const KEY = "kita-test-history-v1";
const finite = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0;
export function isTestRecord(value: unknown): value is TestRecord {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  const b = r.build as Record<string, unknown> | undefined;
  return (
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
