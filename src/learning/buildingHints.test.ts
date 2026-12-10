import { describe, expect, it } from "vitest";
import { BUILDING_TIPS, buildingSuggestion } from "./buildingHints";
import { createPart } from "../state/useProjectStore";
import { alignToSocket } from "../editor/assembly";
import type { Project } from "../state/types";
import type { TestRecord } from "../simulation/types";

const project = (
  parts: Project["parts"] = [],
  connections: Project["connections"] = [],
): Project => ({
  schemaVersion: 2,
  id: "build",
  name: "Idea",
  challengeId: "treasure-voyage",
  updatedAt: "2026-12-10T12:00:00Z",
  parts,
  connections,
});
const topic = (build: Project, test?: TestRecord) =>
  BUILDING_TIPS[buildingSuggestion(build, test).index].id;
const failed: TestRecord = {
  id: "attempt",
  projectId: "build",
  startedAt: "2026-12-10T12:00:00Z",
  attempt: 1,
  outcome: "failure",
  reason: "cargo-wet",
  duration: 4,
  progress: 0.1,
  distanceM: 1,
  section: "Open water",
  cargo: "wet",
  build: {
    massKg: 0.5,
    displacedVolumeM3: 0.01,
    centerOfMass: [0, 0, 0],
    groups: 1,
    poweredPropellers: 1,
    rudders: 0,
    widthUnits: 3,
  },
};
describe("beginner building hints", () => {
  it("suggests flotation for an empty workspace and cargo for a build without placed treasure", () => {
    expect(topic(project())).toBe("flotation");
    expect(topic(project([createPart("buoyant-block")]))).toBe("cargo");
  });
  it("uses real drive links and settings rather than the presence of motor and propeller", () => {
    const motor = createPart("motor", [0, 2, 0]);
    const attached = alignToSocket(
      createPart("propeller"),
      { parts: [motor], connections: [] },
      { partId: motor.id, socketId: "drive" },
    );
    const build = project(
      [...attached.assembly!.parts, createPart("treasure", [4, 2, 0])],
      attached.connections,
    );
    expect(topic(build)).toBe("explore");
    expect(topic({ ...build, connections: [] })).toBe("drive");
    expect(
      topic({
        ...build,
        parts: build.parts.map((part) =>
          part.id === motor.id
            ? { ...part, properties: { ...part.properties, enabled: false } }
            : part,
        ),
      }),
    ).toBe("drive");
  });
  it("suggests flotation from actual weight and displacement without requiring a particular shape", () => {
    expect(
      topic(project([createPart("treasure"), createPart("ballast")])),
    ).toBe("flotation");
    expect(topic(project([createPart("treasure"), createPart("sphere")]))).toBe(
      "drive",
    );
  });
  it("only attributes instability to measured evidence and keeps old outcomes explicitly historical", () => {
    const build = project([createPart("treasure")]);
    expect(topic(build, failed)).toBe("cargo");
    const tilted = {
      ...failed,
      evidence: {
        maxTiltRadians: 1.2,
        rocksTouched: 0,
        hasConnectedPropulsion: true,
        poweredSeconds: 2,
      },
    };
    expect(topic(build, tilted)).toBe("balance");
    expect(buildingSuggestion(build, tilted).observation).toMatch(
      /^Last test:.*tilted/,
    );
    expect(topic(build, { ...failed, reason: "sunk" })).toBe("flotation");
    expect(
      topic(build, { ...failed, projectId: "another-project", reason: "sunk" }),
    ).toBe("drive");
    expect(topic(build, { ...failed, outcome: "stopped", reason: null })).toBe(
      "drive",
    );
  });
  it("does not change construction, test records, or prescribe an assembly", () => {
    const build = project([createPart("treasure")]);
    const before = structuredClone({ build, failed });
    buildingSuggestion(build, failed);
    expect({ build, failed }).toEqual(before);
    expect(BUILDING_TIPS).toHaveLength(5);
    expect(new Set(BUILDING_TIPS.map((tip) => tip.id)).size).toBe(5);
  });
});
