import { PHYSICS } from "./constants";

// Metres and simulation seconds. The shader receives these same coefficients.
export const OCEAN_WAVES = [
  { amplitude: 0.018, wavelength: 3.6, direction: [0.94, 0.342], phase: 0.4 },
  { amplitude: 0.004, wavelength: 0.95, direction: [-0.6, 0.8], phase: 1.8 },
  { amplitude: 0.002, wavelength: 0.55, direction: [0.28, -0.96], phase: 3.1 },
].map((wave) => ({
  ...wave,
  k: (2 * Math.PI) / wave.wavelength,
  omega: Math.sqrt((PHYSICS.gravity * 2 * Math.PI) / wave.wavelength),
}));
export const MAX_WAVE_HEIGHT = OCEAN_WAVES.reduce(
  (sum, wave) => sum + wave.amplitude,
  0,
);
export function oceanHeight(x: number, z: number, time: number) {
  return OCEAN_WAVES.reduce(
    (height, wave) =>
      height +
      wave.amplitude *
        Math.sin(
          wave.k * (wave.direction[0] * x + wave.direction[1] * z) -
            wave.omega * time +
            wave.phase,
        ),
    0,
  );
}
export type OceanSample = ReturnType<typeof sampleOcean>;
export function sampleOcean(x: number, z: number, time: number, depthY = 0) {
  let height = 0,
    dx = 0,
    dz = 0,
    vx = 0,
    vy = 0,
    vz = 0;
  for (const wave of OCEAN_WAVES) {
    const [nx, nz] = wave.direction;
    const phase = wave.k * (nx * x + nz * z) - wave.omega * time + wave.phase;
    const sine = Math.sin(phase),
      cosine = Math.cos(phase);
    height += wave.amplitude * sine;
    dx += wave.amplitude * wave.k * nx * cosine;
    dz += wave.amplitude * wave.k * nz * cosine;
    const speed =
      wave.amplitude * wave.omega * Math.exp(wave.k * Math.min(0, depthY));
    vx += speed * sine * nx;
    vy -= speed * cosine;
    vz += speed * sine * nz;
  }
  const length = Math.hypot(dx, 1, dz);
  return {
    height,
    normal: [-dx / length, 1 / length, -dz / length] as const,
    velocity: [vx, vy, vz] as const,
  };
}
