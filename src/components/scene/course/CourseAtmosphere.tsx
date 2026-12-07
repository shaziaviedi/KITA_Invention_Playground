import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  BackSide,
  Color,
  Object3D,
  Vector3,
  type InstancedMesh,
  type Mesh,
} from "three";
import { palette } from "../../../styles/palette";

const cloudBanks = [
  [-420, 170, -480, 1.2],
  [260, 210, -620, 1.5],
  [620, 190, -140, 1.1],
  [430, 230, 510, 1.4],
  [-170, 180, 650, 1.3],
  [-640, 220, 240, 1.6],
];

export function CourseAtmosphere() {
  const sky = useRef<Mesh>(null);
  const clouds = useRef<InstancedMesh>(null);
  const uniforms = useMemo(
    () => ({
      horizon: { value: new Color(palette["ocean-sky"]) },
      zenith: { value: new Color(palette["sky-blue"]) },
      sunlight: { value: new Color(palette["off-white"]) },
      sunDirection: { value: new Vector3(-0.65, 0.95, -0.45).normalize() },
    }),
    [],
  );
  useLayoutEffect(() => {
    if (!clouds.current) return;
    const transform = new Object3D();
    let index = 0;
    for (const [x, y, z, scale] of cloudBanks) {
      for (const [dx, dy, dz, width] of [
        [-28, 0, 0, 29],
        [0, 9, 0, 36],
        [31, -2, 6, 27],
        [4, -6, 13, 42],
      ]) {
        transform.position.set(x + dx * scale, y + dy * scale, z + dz * scale);
        transform.scale.set(
          width * scale,
          (dy === 9 ? 17 : 11) * scale,
          22 * scale,
        );
        transform.updateMatrix();
        clouds.current.setMatrixAt(index++, transform.matrix);
      }
    }
    clouds.current.instanceMatrix.needsUpdate = true;
    clouds.current.computeBoundingSphere();
  }, []);
  useFrame(({ camera }) => {
    // Keep the sky infinitely distant without moving any course geometry.
    sky.current?.position.copy(camera.position);
  });
  return (
    <>
      <fog attach="fog" args={[palette["ocean-sky"], 260, 1800]} />
      <mesh
        ref={sky}
        renderOrder={-1000}
        frustumCulled={false}
        raycast={() => null}
      >
        <sphereGeometry args={[2800, 32, 16]} />
        <shaderMaterial
          side={BackSide}
          depthWrite={false}
          depthTest={false}
          uniforms={uniforms}
          vertexShader={`
          varying vec3 skyDirection;
          void main() {
            skyDirection = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
          fragmentShader={`
          uniform vec3 horizon;
          uniform vec3 zenith;
          uniform vec3 sunlight;
          uniform vec3 sunDirection;
          varying vec3 skyDirection;
          void main() {
            vec3 direction = normalize(skyDirection);
            float altitude = max(direction.y, 0.0);
            vec3 color = mix(horizon, zenith, pow(smoothstep(0.0, 0.8, altitude), 0.65));
            float alignment = max(dot(direction, sunDirection), 0.0);
            color = mix(color, sunlight, 0.12 * pow(alignment, 24.0));
            color = mix(color, sunlight, smoothstep(0.9993, 0.9997, alignment));
            gl_FragColor = vec4(color, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `}
        />
      </mesh>
      <instancedMesh
        ref={clouds}
        args={[undefined, undefined, cloudBanks.length * 4]}
        raycast={() => null}
      >
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color={palette["off-white"]} roughness={1} />
      </instancedMesh>
    </>
  );
}
