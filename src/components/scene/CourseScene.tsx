import { useMemo } from "react";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import { SceneCanvas } from "./SceneCanvas";
import { Treasure } from "./Treasure";
import { PartMesh } from "./PartMesh";
import { previewTransform } from "../../utils/previewTransform";
import { palette } from "../../styles/palette";
import { COURSE } from "../../simulation/course";
import { useProjectStore } from "../../state/useProjectStore";
export function CourseScene({ mini = false }: { mini?: boolean }) {
  const parts = useProjectStore((s) => s.project.parts);
  const preview = useMemo(() => previewTransform(parts), [parts]);
  const showIslandTreasure =
    mini || !parts.some((part) => part.kind === "treasure");
  return (
    <SceneCanvas
      label="Treasure Voyage course preview, with two islands and rocks between them. No simulation is running."
      zoom={mini ? 17 : 48}
      position={[12, 12, 16]}
    >
      <color attach="background" args={[palette.navy]} />
      <RoundedBox
        args={[15, 0.6, 8]}
        position={[0, -0.45, 0]}
        radius={0.2}
        receiveShadow
      >
        <meshStandardMaterial color={palette.water} roughness={0.5} />
      </RoundedBox>
      {[-5, 5].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[1.55, 1.8, 0.7, 7]} />
            <meshStandardMaterial color={palette["island-sand"]} />
          </mesh>
          <mesh position={[0, 0.5, 0]} receiveShadow>
            <cylinderGeometry args={[1.42, 1.55, 0.16, 7]} />
            <meshStandardMaterial color={palette.jade} />
          </mesh>
          {i === 0 ? (
            showIslandTreasure && (
              <group position={[0, 0.89, -0.65]}>
                <Treasure />
              </group>
            )
          ) : (
            <group position={[0.4, 1.15, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.04, 0.04, 1.4, 8]} />
                <meshStandardMaterial color={palette["dark-oak"]} />
              </mesh>
              <mesh position={[0.4, 0.45, 0]}>
                <boxGeometry args={[0.8, 0.45, 0.04]} />
                <meshStandardMaterial color={palette.orchid} />
              </mesh>
            </group>
          )}
        </group>
      ))}
      {COURSE.obstacles.map((rock, i) => (
        <mesh
          key={i}
          position={rock.position}
          rotation={[0.2, i, 0]}
          castShadow
        >
          <dodecahedronGeometry args={[rock.radius, 0]} />
          <meshStandardMaterial color={palette.rock} flatShading />
        </mesh>
      ))}
      {/* An unchanged, uniformly scaled snapshot of the invention, placed at the departure island. */}
      {!mini && (
        <group position={[-5, 0.62, 0.2]} scale={preview.scale}>
          <group position={preview.offset}>
            {parts.map((part) => (
              <group
                key={part.id}
                position={part.position}
                rotation={part.rotation}
              >
                <PartMesh kind={part.kind} color={part.color} />
              </group>
            ))}
          </group>
        </group>
      )}
      {[-3, -1, 1, 3].map((x, i) => (
        <mesh
          key={x}
          position={[x, -0.1, i % 2 ? -2.5 : 2.5]}
          rotation={[-Math.PI / 2, 0, 0.2]}
        >
          <torusGeometry args={[0.6, 0.02, 6, 32, Math.PI]} />
          <meshStandardMaterial color={palette["water-light"]} />
        </mesh>
      ))}
      {!mini && (
        <OrbitControls
          makeDefault
          minZoom={22}
          maxZoom={95}
          maxPolarAngle={Math.PI / 2.2}
          target={[0, 0, 0]}
        />
      )}
    </SceneCanvas>
  );
}
