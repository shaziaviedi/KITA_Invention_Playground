import { describe, expect, it } from "vitest";
import {
  guideFor,
  guideTopic,
  mainObservation,
  compareAttempts,
} from "./inventorGuide";
import type { TestRecord } from "../simulation/types";
const attempt: TestRecord = {
  id: "test",
  projectId: "project",
  attempt: 1,
  startedAt: "2026-12-02T12:00:00Z",
  outcome: "failure",
  reason: "timeout",
  duration: 180,
  progress: 0,
  distanceM: 0.1,
  section: "Starting island",
  cargo: "secured",
  build: {
    massKg: 1,
    displacedVolumeM3: 0.004,
    centerOfMass: [0, 1, 0],
    groups: 1,
    poweredPropellers: 0,
    rudders: 0,
    widthUnits: 6,
  },
};
describe("contextual inventor guidance", () => {
  it.each([
    [{ reason: "sunk" }, "flotation"],
    [{ reason: "cargo-lost" }, "cargo"],
    [{ reason: "cargo-wet", cargo: "wet" }, "cargo"],
    [{ reason: "stuck" }, "clearance"],
    [{}, "drive"],
    [{ outcome: "success", reason: null, progress: 1 }, "explore"],
  ] as const)(
    "uses recorded outcomes to choose a relevant principle",
    (patch, topic) => {
      const record = { ...attempt, ...patch } as TestRecord;
      expect(guideTopic(record)).toBe(topic);
      expect(guideFor(record).Nudge.endsWith("?")).toBe(true);
      expect(guideFor(record).Clue.length).toBeGreaterThan(10);
      expect(guideFor(record).Explain.length).toBeGreaterThan(20);
    },
  );
  it("only discusses tipping or rock contact when measurements exist", () => {
    const wet = {
      ...attempt,
      reason: "cargo-wet" as const,
      cargo: "wet" as const,
    };
    expect(guideTopic(wet)).toBe("cargo");
    expect(mainObservation(wet)).not.toMatch(/tilt|rock/);
    const evidence = {
      maxTiltRadians: 1.2,
      rocksTouched: 0,
      hasConnectedPropulsion: true,
      poweredSeconds: 4,
    };
    expect(guideTopic({ ...wet, evidence })).toBe("balance");
    expect(mainObservation({ ...wet, evidence })).toMatch(/tilted/);
    expect(
      guideTopic({ ...attempt, evidence: { ...evidence, rocksTouched: 1 } }),
    ).toBe("clearance");
  });
  it("distinguishes disconnected propulsion and unused controls from a completed voyage", () => {
    const powered = {
      ...attempt,
      build: { ...attempt.build, groups: 2, poweredPropellers: 1 },
      evidence: {
        maxTiltRadians: 0.1,
        rocksTouched: 0,
        hasConnectedPropulsion: false,
        poweredSeconds: 0,
      },
    };
    expect(guideTopic(powered)).toBe("drive");
    expect(mainObservation(powered)).toMatch(/no connected propulsion/);
    expect(
      guideTopic({
        ...powered,
        evidence: { ...powered.evidence, hasConnectedPropulsion: true },
      }),
    ).toBe("controls");
    expect(guideTopic({ ...powered, outcome: "success", reason: null })).toBe(
      "explore",
    );
  });
  it("does not diagnose a design from a briefly stopped test or change the invention data", () => {
    const before = structuredClone(attempt);
    expect(
      guideTopic({
        ...attempt,
        outcome: "stopped",
        reason: null,
        duration: 0.5,
      }),
    ).toBe("explore");
    guideFor(attempt);
    mainObservation(attempt);
    expect(attempt).toEqual(before);
    expect(
      compareAttempts(attempt, { ...attempt, projectId: "other" }),
    ).toBeNull();
    expect(compareAttempts(attempt, { ...attempt, cargo: "wet" })).toMatch(
      /cargo wet/,
    );
  });
});
