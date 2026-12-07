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
        transparent
        side={DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}
