import { Float, RoundedBox } from "@react-three/drei";
import { SceneCanvas } from "./SceneCanvas";
import { PartMesh } from "./PartMesh";
import { palette } from "../../styles/palette";
import { Treasure } from "./Treasure";
function Wave({
  position,
  size = 1,
}: {
  position: [number, number, number];
  size?: number;
}) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[size, 0.018, 6, 50, Math.PI * 0.68]} />
      <meshStandardMaterial
        color={palette["water-light"]}
        transparent
        opacity={0.65}
      />
    </mesh>
  );
}
export function HeroScene() {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  return (
    <SceneCanvas
      label="A miniature ocean with two islands, a treasure chest, and colorful loose invention pieces"
      zoom={53}
      position={[10, 10, 13]}
    >
      <group position={[0, -0.45, 0]} rotation={[0, -0.1, 0]}>
        <RoundedBox
          args={[8.8, 0.55, 6.3]}
          radius={0.28}
          position={[0, -0.3, 0]}
          receiveShadow
          castShadow
        >
          <meshStandardMaterial color={palette.water} roughness={0.6} />
        </RoundedBox>
        <RoundedBox
          args={[8.8, 0.12, 6.3]}
          radius={0.15}
          position={[0, 0.03, 0]}
          receiveShadow
        >
          <meshStandardMaterial
            color={palette["water-light"]}
            roughness={0.55}
          />
        </RoundedBox>
        <mesh position={[-2.7, 0.22, -0.9]} castShadow receiveShadow>
          <cylinderGeometry args={[1.38, 1.55, 0.45, 7]} />
          <meshStandardMaterial color={palette["island-sand"]} />
        </mesh>
        <mesh position={[-2.7, 0.47, -0.9]} receiveShadow>
          <cylinderGeometry args={[1.18, 1.32, 0.13, 7]} />
          <meshStandardMaterial color={palette.jade} />
        </mesh>
        <group position={[-2.65, 0.83, -0.85]} rotation={[0, 0.25, 0]}>
          <Treasure />
        </group>
        <mesh position={[2.8, 0.26, 1.2]} castShadow receiveShadow>
          <cylinderGeometry args={[1.12, 1.35, 0.5, 7]} />
          <meshStandardMaterial color={palette["island-sand"]} />
        </mesh>
        <mesh position={[2.8, 0.54, 1.2]} receiveShadow>
          <cylinderGeometry args={[0.98, 1.12, 0.12, 7]} />
          <meshStandardMaterial color={palette.jade} />
        </mesh>
        <mesh position={[2.95, 1.32, 1.12]} castShadow>
          <cylinderGeometry args={[0.035, 0.035, 1.5, 12]} />
          <meshStandardMaterial color={palette["dark-oak"]} />
        </mesh>
        <mesh position={[3.28, 1.8, 1.12]}>
          <boxGeometry args={[0.65, 0.4, 0.04]} />
          <meshStandardMaterial color={palette.orchid} />
        </mesh>
        <Float
          speed={reducedMotion ? 0 : 1.8}
          rotationIntensity={0.15}
          floatIntensity={0.25}
        >
          <group position={[-0.45, 0.42, 0.45]} rotation={[0, -0.35, 0]}>
            <PartMesh kind="block" />
          </group>
        </Float>
        <Float
          speed={reducedMotion ? 0 : 1.4}
          rotationIntensity={0.15}
          floatIntensity={0.2}
        >
          <group position={[0.6, 0.35, -1.5]} rotation={[0, 0.7, 0.18]}>
            <PartMesh kind="panel" />
          </group>
        </Float>
        <group position={[0.8, 0.55, 1.5]}>
          <PartMesh kind="sphere" />
        </group>
        <group position={[-1.2, 0.47, -2.15]} rotation={[0, 0, Math.PI / 2]}>
          <PartMesh kind="cylinder" />
        </group>
        <Wave position={[0, 0.11, 0]} size={1.5} />
        <Wave position={[1.6, 0.11, -0.3]} size={0.7} />
        <Wave position={[-2, 0.11, 1.8]} size={0.6} />
      </group>
    </SceneCanvas>
  );
}
