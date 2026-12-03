import { getPartDefinition } from "../../parts/catalog";
import { palette } from "../../styles/palette";
import { usePartAssets, partBox, chestLid } from "./PartAssets";
import type { Vec3 } from "../../state/types";
export function Treasure({
  color = palette.honeycomb,
  opacity = 1,
  selected = false,
}: {
  color?: string;
  opacity?: number;
  selected?: boolean;
}) {
  const assets = usePartAssets();
  const [x, y, z] = getPartDefinition("treasure").size;
  const material = (shade: string) =>
    assets.material({
      color: shade,
      roughness: 0.7,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity === 1,
      emissive: selected ? palette.honeycomb : palette.black,
      emissiveIntensity: selected ? 0.12 : 0,
    });
  const box = (size: Vec3, position: Vec3, shade: string, radius = 0.015) => (
    <mesh
      geometry={assets.geometry(`box:${size}:${radius}`, () =>
        partBox(size, radius),
      )}
      material={material(shade)}
      position={position}
      castShadow
      receiveShadow
      dispose={null}
    />
  );
  return (
    <group>
      {box([x, y * 0.64, z], [0, -y * 0.18, 0], palette["dark-oak"], 0.035)}
      <mesh
        position={[0, y * 0.32, 0]}
        geometry={assets.geometry("treasure-lid", () =>
          chestLid([x, y * 0.36, z]),
        )}
        material={material(color)}
        castShadow
        receiveShadow
        dispose={null}
      />
      {[-0.3, 0.3].flatMap((fraction) =>
        [-1, 1].map((side) => (
          <group key={`${fraction}:${side}`}>
            {box(
              [x * 0.09, y * 0.64, 0.018],
              [x * fraction, -y * 0.18, side * (z / 2 + 0.005)],
              color,
              0.004,
            )}
          </group>
        )),
      )}
      {box([x * 0.18, y * 0.25, 0.04], [0, y * 0.03, z / 2 + 0.015], color)}
      {box(
        [x * 0.055, y * 0.1, 0.012],
        [0, y * 0.03, z / 2 + 0.04],
        palette.lazuli,
        0.004,
      )}
    </group>
  );
}
