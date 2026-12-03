import { RoundedBox } from "@react-three/drei";
import { getPartDefinition } from "../../parts/catalog";
import { palette } from "../../styles/palette";

export function Treasure({
  color = palette.honeycomb,
  opacity = 1,
}: {
  color?: string;
  opacity?: number;
}) {
  const [x, y, z] = getPartDefinition("treasure").size;
  const material = (shade: string) => (
    <meshStandardMaterial
      color={shade}
      roughness={0.7}
      transparent={opacity < 1}
      opacity={opacity}
    />
  );
  return (
    <group>
      <RoundedBox
        args={[x, y * 0.64, z]}
        position={[0, -y * 0.18, 0]}
        radius={0.045}
        castShadow
        receiveShadow
      >
        {material(palette["dark-oak"])}
      </RoundedBox>
      <RoundedBox
        args={[x, y * 0.36, z]}
        position={[0, y * 0.32, 0]}
        radius={0.08}
        castShadow
      >
        {material(color)}
      </RoundedBox>
      {[-0.3, 0.3].map((fraction) => (
        <RoundedBox
          key={fraction}
          args={[x * 0.09, y * 0.64, 0.025]}
          position={[x * fraction, -y * 0.18, z / 2]}
          radius={0.005}
        >
          {material(color)}
        </RoundedBox>
      ))}
      <RoundedBox
        args={[x * 0.16, y * 0.23, 0.05]}
        position={[0, y * 0.05, z / 2]}
        radius={0.015}
      >
        {material(palette.lazuli)}
      </RoundedBox>
    </group>
  );
}
