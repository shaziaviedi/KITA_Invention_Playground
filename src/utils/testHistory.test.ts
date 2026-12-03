import { beforeEach, describe, expect, it, vi } from "vitest";
import { isTestRecord, loadTestHistory, saveTestHistory } from "./testHistory";
import type { TestRecord } from "../simulation/types";
const record: TestRecord = {
  id: "run",
  projectId: "project",
  attempt: 1,
  startedAt: "2026-12-02T12:00:00Z",
  outcome: "failure",
  reason: "timeout",
  duration: 180,
  progress: 0.3,
  distanceM: 2,
  section: "Open water",
  cargo: "secured",
  build: {
    massKg: 1.2,
    displacedVolumeM3: 0.006,
    centerOfMass: [0, 1, 0],
    groups: 1,
    poweredPropellers: 1,
    rudders: 1,
    widthUnits: 6,
  },
};
beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
});
describe("test history", () => {
  it("persists complete actual results across loads and rejects malformed records", () => {
    expect(saveTestHistory([record])).toBe(true);
    expect(loadTestHistory()).toEqual([record]);
    expect(isTestRecord({ ...record, progress: NaN })).toBe(false);
    expect(isTestRecord({ ...record, reason: null })).toBe(false);
    expect(
      isTestRecord({ ...record, build: { ...record.build, massKg: -1 } }),
    ).toBe(false);
  });
  it("reports storage failures instead of claiming a saved log", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("full");
      },
    });
    expect(saveTestHistory([record])).toBe(false);
    expect(loadTestHistory()).toEqual([]);
  });
});

it("keeps measured evidence and optional reflections while loading older records unchanged", () => {
  const extended: TestRecord = {
    ...record,
    evidence: {
      maxTiltRadians: 1.3,
      rocksTouched: 1,
      hasConnectedPropulsion: true,
      poweredSeconds: 5,
    },
    reflection: {
      noticed: "It tipped.",
      nextChange: "Try another weight position.",
    },
  };
  expect(saveTestHistory([record, extended])).toBe(true);
  expect(loadTestHistory()).toEqual([record, extended]);
  expect(
    isTestRecord({
      ...extended,
      evidence: { ...extended.evidence, maxTiltRadians: NaN },
    }),
  ).toBe(false);
  expect(
    isTestRecord({
      ...extended,
      reflection: { ...extended.reflection, noticed: "x".repeat(361) },
    }),
  ).toBe(false);
});
