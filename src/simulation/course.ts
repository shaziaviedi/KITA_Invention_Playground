import type { Vec3 } from '../state/types';
// Scene descriptors only. No buoyancy, collision response, or success logic is implemented.
export const COURSE = {
  title: 'Treasure Voyage',
  start: [-5, 0.6, 0] as Vec3,
  finish: [5, 0.6, 0] as Vec3,
  obstacles: [
    { position: [-1.8, 0.2, -1.4] as Vec3, radius: 0.7 },
    { position: [0, 0.15, 1.5] as Vec3, radius: 0.9 },
    { position: [2.1, 0.2, -0.6] as Vec3, radius: 0.6 },
  ],
  simulationAvailable: false,
} as const;
