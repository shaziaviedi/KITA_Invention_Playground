export const EDITOR = {
  maxParts: 100,
  historyLimit: 30,
  boundary: 12,
  maxHeight: 12,
  gridStep: 0.25,
  snapDistance: 1.1,
  connectionTolerance: 0.015,
  contactInset: 0.001,
  rotationStep: Math.PI / 12,
  dragThreshold: 6,
  pointerSnapRadius: 32,
} as const;
