import { describe, expect, it } from "vitest";
import { evaluateTest, type Evaluation } from "./evaluation";
const safe: Evaluation = {
  elapsed: 5,
  wetFor: 0,
  unsupportedFor: 0,
  sunkFor: 0,
  stuckFor: 0,
  atFinish: false,
  cargo: "secured",
};
describe("test outcomes", () => {
  it("requires supported dry cargo inside the finish", () => {
    expect(evaluateTest({ ...safe, atFinish: true })).toEqual({
      outcome: "success",
      reason: null,
    });
    expect(evaluateTest({ ...safe, atFinish: true, cargo: "wet" })).toBeNull();
    expect(
      evaluateTest({ ...safe, atFinish: true, cargo: "unsupported" }),
    ).toBeNull();
  });
  it("ignores brief collisions and evaluates sustained failure conditions", () => {
    expect(evaluateTest({ ...safe, stuckFor: 0.4 })).toBeNull();
    expect(evaluateTest({ ...safe, stuckFor: 18 })?.reason).toBe("stuck");
    expect(evaluateTest({ ...safe, sunkFor: 2 })?.reason).toBe("sunk");
    expect(evaluateTest({ ...safe, unsupportedFor: 1 })?.reason).toBe(
      "cargo-lost",
    );
    expect(evaluateTest({ ...safe, elapsed: 180 })?.reason).toBe("timeout");
    expect(
      evaluateTest({ ...safe, atFinish: true, wetFor: 0.2, cargo: "wet" })
        ?.reason,
    ).toBe("cargo-wet");
  });
});
