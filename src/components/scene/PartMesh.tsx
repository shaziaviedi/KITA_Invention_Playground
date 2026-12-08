import {
  usePartAssets,
  partBox,
  partSphere,
  partCylinder,
  partRing,
  partWedge,
} from "./PartAssets";
import { getPartDefinition, partDisplayColor } from "../../parts/catalog";
import type { PartKind, Vec3 } from "../../state/types";
import { palette } from "../../styles/palette";
import { Treasure } from "./Treasure";

export function PartMesh({
  kind,
  color,
  selected = false,
  invalid = false,
  opacity = 1,
}: {
  kind: PartKind;
  color?: string;
  selected?: boolean;
  invalid?: boolean;
  opacity?: number;
}) {
  const assets = usePartAssets();
  const definition = getPartDefinition(kind);
  const [x, y, z] = definition.size;
  const shade = invalid ? palette.danger : partDisplayColor(kind, color);
  const material = (tint = shade) =>
    assets.material({
      color: tint,
      roughness: definition.material.roughness,
      metalness: definition.material.metalness,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity === 1,
      emissive: invalid
        ? palette.danger
        : selected
          ? shade === palette.cyan
            ? palette.honeycomb
            : palette.cyan
          : palette.black,
      emissiveIntensity: invalid ? 0.25 : selected ? 0.08 : 0,
    });
  const box = (
    size: Vec3,
    position: Vec3 = [0, 0, 0],
    tint = shade,
    radius = 0.025,
  ) => (
    <mesh
      geometry={assets.geometry(`box:${size}:${radius}`, () =>
        partBox(size, radius),
      )}
      material={material(tint)}
      position={position}
      castShadow
      receiveShadow
      dispose={null}
    />
  );

  switch (kind) {
    case "treasure":
      return <Treasure color={shade} opacity={opacity} selected={selected} />;
    case "cargo-holder":
      return (
        <group>
          {definition.collisionBoxes!.map((piece, i) => (
            <group key={i}>{box(piece.size, piece.center)}</group>
          ))}
        </group>
      );
    case "buoyant-block":
      return (
        <group>
          {box(definition.size, [0, 0, 0], shade, 0.12)}
          {[-0.32, 0.32].map((f) => (
            <group key={f}>
              {box(
                [x * 0.08, 0.015, z * 0.92],
                [x * f, y / 2, 0],
                palette.lazuli,
                0.005,
              )}
            </group>
          ))}
        </group>
      );
    case "platform":
      return (
        <group>
          {box(definition.size, [0, 0, 0], shade, 0.05)}
          {[-0.25, 0.25].map((f) => (
            <group key={f}>
              {box(
                [0.014, 0.008, z * 0.9],
                [x * f, y / 2, 0],
                palette["dark-oak"],
                0.001,
              )}
            </group>
          ))}
        </group>
      );
    case "beam":
      return (
        <group>
          {box(definition.size)}
          {[-0.42, 0.42].map((f) => (
            <group key={f}>
              {box(
                [x * 0.08, y * 1.01, z * 1.01],
                [x * f, 0, 0],
                palette["dark-oak"],
              )}
            </group>
          ))}
        </group>
      );
    case "motor":
      return (
        <group>
          {box(definition.size, [0, 0, 0], shade, 0.09)}
          {box([x * 0.65, 0.025, z * 0.6], [0, y / 2, 0], palette.lazuli)}
          {box(
            [x * 0.36, y * 0.15, 0.025],
            [0, y * 0.06, z / 2],
            palette.honeycomb,
          )}
          <mesh
            position={[0, 0, z / 2]}
            rotation={[Math.PI / 2, 0, 0]}
            geometry={assets.geometry(`cylinder:${x * 0.18}:0.035`, () =>
              partCylinder(x * 0.18, 0.035),
            )}
            material={material(palette.orchid)}
            dispose={null}
          />
        </group>
      );
    case "propeller":
      return (
        <group>
          {[0, 1, 2].map((i) => (
            <group key={i} rotation={[0, 0, (i * Math.PI * 2) / 3]}>
              {box(
                [x * 0.23, y * 0.5, z * 0.2],
                [0, y * 0.22, z * 0.12],
                shade,
                0.08,
              )}
            </group>
          ))}
          <mesh
            rotation={[Math.PI / 2, 0, 0]}
            castShadow
            geometry={assets.geometry(`cylinder:${x * 0.15}:${z}`, () =>
              partCylinder(x * 0.15, z),
            )}
            material={material(palette["dark-oak"])}
            dispose={null}
          />
          <mesh
            position={[0, 0, z * 0.1]}
            castShadow
            geometry={assets.geometry(`sphere:${x * 0.14}`, () =>
              partSphere(x * 0.14),
            )}
            material={material(palette.honeycomb)}
            dispose={null}
          />
        </group>
      );
    case "rudder":
      return (
        <group>
          {box([x, y * 0.75, z], [0, -y * 0.125, 0], shade, 0.05)}
          {box(
            [x * 0.65, y * 0.25, z * 0.2],
            [0, y * 0.375, 0],
            palette["dark-oak"],
          )}
        </group>
      );
    case "ballast":
      return (
        <group>
          {box(definition.size, [0, 0, 0], shade, 0.09)}
          {box([x * 0.25, y * 1.01, z * 1.01], [0, 0, 0], palette["dark-oak"])}
        </group>
      );
    case "block":
    case "panel":
      return box(definition.size, [0, 0, 0], shade, 0.05);
    case "sphere":
      return (
        <mesh
          geometry={assets.geometry(`sphere:${x / 2}`, () => partSphere(x / 2))}
          material={material()}
          castShadow
          receiveShadow
          dispose={null}
        />
      );
    case "cylinder":
      return (
        <mesh
          geometry={assets.geometry(`cylinder:${x / 2}:${y}`, () =>
            partCylinder(x / 2, y),
          )}
          material={material()}
          castShadow
          receiveShadow
          dispose={null}
        />
      );
    case "ring":
      return (
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          geometry={assets.geometry(`ring:${x}:${y}`, () =>
            partRing((x - y) / 2, y / 2),
          )}
          material={material()}
          castShadow
          receiveShadow
          dispose={null}
        />
      );
    case "wedge":
      return (
        <mesh
          geometry={assets.geometry(`wedge:${x}:${y}:${z}`, () =>
            partWedge(definition.size),
          )}
          material={material()}
          castShadow
          receiveShadow
          dispose={null}
        />
      );
  }
}
