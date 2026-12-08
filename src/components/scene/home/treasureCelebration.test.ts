import { describe, expect, it } from "vitest";
import {
  confettiPieces,
  TREASURE_FRONT,
  treasureRotationLap,
} from "./treasureCelebration";

describe("treasure celebration", () => {
  it("waits until the actual rotation returns to the front on each complete lap", () => {
    expect(treasureRotationLap(TREASURE_FRONT)).toBe(0);
    for (const quarter of [1, 2, 3])
      expect(
        treasureRotationLap(TREASURE_FRONT + (quarter * Math.PI) / 2),
      ).toBe(0);
    expect(treasureRotationLap(TREASURE_FRONT + Math.PI * 2 - 0.03)).toBe(0);
    expect(treasureRotationLap(TREASURE_FRONT + Math.PI * 2 - 0.01)).toBe(1);
    expect(treasureRotationLap(TREASURE_FRONT + Math.PI * 2.5)).toBe(1);
    expect(treasureRotationLap(TREASURE_FRONT + Math.PI * 4 - 0.01)).toBe(2);
  });
  it("distributes a bounded burst outward in three dimensions", () => {
    expect(confettiPieces).toHaveLength(56);
    expect(confettiPieces.some((piece) => piece.x > 0)).toBe(true);
    expect(confettiPieces.some((piece) => piece.x < 0)).toBe(true);
    expect(confettiPieces.some((piece) => piece.z > 0)).toBe(true);
    expect(confettiPieces.some((piece) => piece.z < 0)).toBe(true);
    for (const piece of confettiPieces) {
      expect(piece.y).toBeGreaterThan(0);
      expect(Math.hypot(piece.x, piece.z)).toBeLessThan(1.5);
    }
  });
});
