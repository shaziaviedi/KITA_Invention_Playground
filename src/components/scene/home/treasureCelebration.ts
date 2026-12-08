export const TREASURE_FRONT = 0.25;
export const CONFETTI_LIFETIME = 1.8;

export function treasureRotationLap(angle: number) {
  // Damping approaches its target, so allow about one degree at the front.
  return Math.max(
    0,
    Math.floor((angle - TREASURE_FRONT + 0.02) / (Math.PI * 2)),
  );
}

export const confettiPieces = Array.from({ length: 56 }, (_, index) => {
  const angle = index * 2.399963;
  const speed = 0.7 + (index % 7) * 0.13;
  return {
    x: Math.cos(angle) * speed,
    y: 2.4 + (index % 5) * 0.3,
    z: Math.sin(angle) * speed,
    spin: 3 + (index % 9) * 0.7,
  };
});
