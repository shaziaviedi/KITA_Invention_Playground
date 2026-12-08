import { useTexture } from "@react-three/drei";
import { DoubleSide } from "three";
export function PirateEmblem({
  position,
  size = 1,
}: {
  position: [number, number, number];
  size?: number;
}) {
  const texture = useTexture("/assets/pirate/skull.png");
  return (
    <mesh position={position} scale={size}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial
        map={texture}
        onBeforeCompile={(shader) => {
          // Keep the skull texture's alpha while making its dark ink white.
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <map_fragment>",
            "#include <map_fragment>\ndiffuseColor.rgb = vec3(1.0);",
          );
        }}
        customProgramCacheKey={() => "white-pirate-emblem"}
        transparent
        side={DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}
