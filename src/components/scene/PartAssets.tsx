import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import {
  BoxGeometry,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  ExtrudeGeometry,
  Shape,
  MeshStandardMaterial,
  type BufferGeometry,
  type MeshStandardMaterialParameters,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import type { Vec3 } from "../../state/types";
export function createPartAssets() {
  const geometries = new Map<string, BufferGeometry>();
  const materials = new Map<string, MeshStandardMaterial>();
  return {
    geometry(key: string, create: () => BufferGeometry) {
      if (!geometries.has(key)) geometries.set(key, create());
      return geometries.get(key)!;
    },
    material(parameters: MeshStandardMaterialParameters) {
      const key = JSON.stringify(parameters);
      if (!materials.has(key))
        materials.set(key, new MeshStandardMaterial(parameters));
      return materials.get(key)!;
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
const Context = createContext<ReturnType<typeof createPartAssets> | null>(null);
export function PartAssets({ children }: { children: ReactNode }) {
  const assets = useMemo(createPartAssets, []);
  useEffect(() => () => assets.dispose(), [assets]);
  return <Context.Provider value={assets}>{children}</Context.Provider>;
}
export function usePartAssets() {
  const assets = useContext(Context);
  if (!assets) throw new Error("Part geometry needs PartAssets");
  return assets;
}
export function partBox(size: Vec3, radius: number) {
  const bevel = Math.min(radius, ...size.map((n) => n / 3));
  return bevel > 0
    ? new RoundedBoxGeometry(...size, 2, bevel)
    : new BoxGeometry(...size);
}
export const partSphere = (radius: number) =>
  new SphereGeometry(radius, 16, 12);
export const partCylinder = (radius: number, height: number) =>
  new CylinderGeometry(radius, radius, height, 16);
export const partRing = (radius: number, tube: number) =>
  new TorusGeometry(radius, tube, 8, 24);
export function partWedge([x, y, z]: Vec3) {
  const shape = new Shape();
  shape.moveTo(-x / 2, -y / 2);
  shape.lineTo(x / 2, -y / 2);
  shape.lineTo(-x / 2, y / 2);
  shape.closePath();
  return new ExtrudeGeometry(shape, {
    depth: z,
    bevelEnabled: false,
    steps: 1,
  }).translate(0, 0, -z / 2);
}
export function chestLid([x, y, z]: Vec3) {
  const shape = new Shape();
  shape.moveTo(-z / 2, -y / 2);
  shape.lineTo(z / 2, -y / 2);
  shape.lineTo(z / 2, 0);
  shape.quadraticCurveTo(z / 2, y / 2, 0, y / 2);
  shape.quadraticCurveTo(-z / 2, y / 2, -z / 2, 0);
  shape.closePath();
  return new ExtrudeGeometry(shape, {
    depth: x,
    bevelEnabled: false,
    curveSegments: 5,
    steps: 1,
  })
    .rotateY(Math.PI / 2)
    .translate(-x / 2, 0, 0);
}
