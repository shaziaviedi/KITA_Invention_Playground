import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  SphereGeometry,
} from "three";
import { palette } from "../../../styles/palette";
import type { Vec3 } from "../../../state/types";

function createAssets() {
  const arrow = new Shape();
  arrow.moveTo(-2, -0.3);
  arrow.lineTo(0.45, -0.3);
  arrow.lineTo(0.45, -1);
  arrow.lineTo(2, 0);
  arrow.lineTo(0.45, 1);
  arrow.lineTo(0.45, 0.3);
  arrow.lineTo(-2, 0.3);
  arrow.closePath();
  const shore = new CylinderGeometry(0.85, 1, 1, 16);
  const vertices = shore.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const angle = Math.atan2(vertices.getZ(i), vertices.getX(i));
    const contour =
      0.95 + 0.035 * Math.sin(angle * 3 + 0.6) + 0.015 * Math.cos(angle * 5);
    vertices.setX(i, vertices.getX(i) * contour);
    vertices.setZ(i, vertices.getZ(i) * contour);
  }
  shore.computeVertexNormals();
  const geometries = {
    box: new BoxGeometry(1, 1, 1),
    cylinder: new CylinderGeometry(1, 1, 1, 8),
    island: shore,
    cone: new ConeGeometry(1, 1, 4),
    rock: new DodecahedronGeometry(1, 0),
    sphere: new SphereGeometry(1, 8, 6),
    arrow: new ShapeGeometry(arrow),
  };
  const colors = {
    sand: palette.honeycomb,
    flag: palette["astro-dust"],
    grass: palette.jade,
    wood: palette["dark-oak"],
    stone: palette.lazuli,
    peach: palette.peach,
    violet: palette.violet,
    rope: palette.honeycomb,
    white: palette["off-white"],
  };
  const materials = Object.fromEntries(
    Object.entries(colors).map(([name, color]) => [
      name,
      new MeshStandardMaterial({
        color,
        roughness: 0.9,
        flatShading: true,
      }),
    ]),
  ) as Record<keyof typeof colors, MeshStandardMaterial>;
  return { geometries, materials };
}
type Assets = ReturnType<typeof createAssets>;
const AssetsContext = createContext<Assets | null>(null);
export function CourseAssets({ children }: { children: ReactNode }) {
  const assets = useMemo(createAssets, []);
  useEffect(
    () => () => {
      Object.values(assets.geometries).forEach((geometry) =>
        geometry.dispose(),
      );
      Object.values(assets.materials).forEach((material) => material.dispose());
    },
    [assets],
  );
  return (
    <AssetsContext.Provider value={assets}>{children}</AssetsContext.Provider>
  );
}
export function useCourseAssets() {
  const assets = useContext(AssetsContext);
  if (!assets) throw new Error("Course geometry needs CourseAssets");
  return assets;
}
export function CourseMesh({
  shape = "box",
  shade,
  position,
  rotation,
  scale = 1,
  shadow = true,
}: {
  shape?: keyof Assets["geometries"];
  shade: keyof Assets["materials"];
  position?: Vec3;
  rotation?: Vec3;
  scale?: Vec3 | number;
  shadow?: boolean;
}) {
  const assets = useCourseAssets();
  return (
    <mesh
      geometry={assets.geometries[shape]}
      material={assets.materials[shade]}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow={shadow}
      receiveShadow
      dispose={null}
    />
  );
}
