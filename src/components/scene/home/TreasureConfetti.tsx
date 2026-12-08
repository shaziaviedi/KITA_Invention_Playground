import { useLayoutEffect, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, Object3D, type InstancedMesh } from "three";
import { palette } from "../../../styles/palette";
import type { HomeMotion } from "../../home/useHomeScroll";
import { CONFETTI_LIFETIME, confettiPieces } from "./treasureCelebration";

const colors = [
  palette.honeycomb,
  palette.cyan,
  palette.turquoise,
  palette.violet,
  palette.peach,
  palette.orchid,
];

export function TreasureConfetti({
  burst,
  motion,
  reduced,
}: {
  burst: RefObject<number>;
  motion: RefObject<HomeMotion>;
  reduced: boolean;
}) {
  const mesh = useRef<InstancedMesh>(null);
  const transform = useRef(new Object3D());
  const animation = useRef({ burst: 0, elapsed: CONFETTI_LIFETIME });
  useLayoutEffect(() => {
    if (!mesh.current) return;
    const color = new Color();
    confettiPieces.forEach((_, index) => {
      mesh.current!.setColorAt(index, color.set(colors[index % colors.length]));
    });
    if (mesh.current.instanceColor)
      mesh.current.instanceColor.needsUpdate = true;
  }, []);
  useFrame((_, delta) => {
    const particles = mesh.current;
    if (!particles) return;
    const state = animation.current;
    if (state.burst !== burst.current) {
      state.burst = burst.current;
      state.elapsed = reduced ? CONFETTI_LIFETIME : 0;
    }
    if (
      reduced ||
      !motion.current.visible.has("voyage") ||
      !motion.current.tabVisible
    ) {
      state.elapsed = CONFETTI_LIFETIME;
    }
    particles.visible = state.elapsed < CONFETTI_LIFETIME;
    if (!particles.visible) return;
    state.elapsed = Math.min(
      CONFETTI_LIFETIME,
      state.elapsed + Math.min(delta, 0.05),
    );
    const time = state.elapsed;
    const size = Math.min(1, (CONFETTI_LIFETIME - time) / 0.35);
    confettiPieces.forEach((piece, index) => {
      const object = transform.current;
      object.position.set(
        piece.x * time,
        piece.y * time - 2.5 * time * time,
        piece.z * time,
      );
      object.rotation.set(
        piece.spin * time,
        index + time * 2,
        piece.spin * time * 0.6,
      );
      object.scale.setScalar(size);
      object.updateMatrix();
      particles.setMatrixAt(index, object.matrix);
    });
    particles.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, confettiPieces.length]}
      position={[-2.3, 0.95, -0.35]}
      visible={false}
      frustumCulled={false}
    >
      <boxGeometry args={[0.095, 0.055, 0.018]} />
      <meshStandardMaterial roughness={0.7} />
    </instancedMesh>
  );
}
