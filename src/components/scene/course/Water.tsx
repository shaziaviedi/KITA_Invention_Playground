import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute } from "three";
import type { VoyageSimulation } from "../../../simulation/engine";
import { createOceanMaterial } from "./shaders/ocean";

export function oceanGeometry(mini: boolean) {
  const half = 80,
    step = mini ? 5 : 1.25;
  const coordinates = [-2000, -800, -400, -160, -100];
  for (let p = -half; p <= half; p += step) coordinates.push(p);
  coordinates.push(100, 160, 400, 800, 2000);
  const positions: number[] = [],
    indices: number[] = [];
  const side = coordinates.length;
  for (const z of coordinates)
    for (const x of coordinates) positions.push(x, 0, z);
  for (let z = 0; z < side - 1; z++)
    for (let x = 0; x < side - 1; x++) {
      const a = z * side + x,
        b = a + 1,
        c = a + side,
        d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}
export function Water({
  mini,
  engine,
}: {
  mini: boolean;
  engine: VoyageSimulation | null;
}) {
  const geometry = useMemo(() => oceanGeometry(mini), [mini]);
  const material = useMemo(createOceanMaterial, []);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  // Read after the fixed-step update; paused and completed tests keep their exact surface.
  useFrame(() => {
    material.uniforms.time.value = mini ? 0 : (engine?.snapshot.elapsed ?? 0);
  }, -1);
  return (
    <mesh
      geometry={geometry}
      material={material}
      dispose={null}
      frustumCulled={false}
    />
  );
}
