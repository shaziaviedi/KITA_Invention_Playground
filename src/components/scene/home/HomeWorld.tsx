import { Suspense, useEffect, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import { MathUtils, Vector3, type Group } from "three";
import { PartAssets } from "../PartAssets";
import { CourseAssets } from "../course/CourseAssets";
import { PartMesh } from "../PartMesh";
import { palette } from "../../../styles/palette";
import {
  sceneIds,
  type HomeMotion,
  type HomeSceneId,
} from "../../home/useHomeScroll";
import { VoyageIslands, HomeTreasure, IdeaPieces } from "./HomeModels";
import { homeSceneFrame } from "./homeComposition";

type HomeWorldProps = {
  treasureTarget: RefObject<HTMLButtonElement | null>;
  motion: RefObject<HomeMotion>;
  reduced: boolean;
  turns: number;
  onReady: () => void;
};
function FrameDriver({
  motion,
  reduced,
  onReady,
}: Pick<HomeWorldProps, "motion" | "reduced" | "onReady">) {
  const invalidate = useThree((state) => state.invalidate);
  const reportedReady = useRef(false);
  useEffect(() => {
    const wake = () => invalidate();
    window.addEventListener("kita-home-frame", wake);
    invalidate();
    return () => window.removeEventListener("kita-home-frame", wake);
  }, [invalidate, onReady]);
  useFrame(() => {
    if (!reportedReady.current) {
      reportedReady.current = true;
      onReady();
    }
    if (!reduced && motion.current.tabVisible && motion.current.visible.size)
      invalidate();
  });
  return null;
}
function WorldMoment({
  id,
  treasureTarget,
  motion,
  reduced,
  turns,
}: { id: HomeSceneId } & Pick<
  HomeWorldProps,
  "motion" | "reduced" | "turns" | "treasureTarget"
>) {
  const invalidate = useThree((state) => state.invalidate);
  const anchor = useRef<Group>(null);
  const group = useRef<Group>(null);
  const chest = useRef<Group>(null);
  const first = useRef<Group>(null);
  const second = useRef<Group>(null);
  const third = useRef<Group>(null);
  const animation = useRef({ time: 0, hop: 1 });
  const screenPoint = useRef(new Vector3());
  useEffect(() => {
    animation.current.hop = reduced || !turns ? 1 : 0;
    invalidate();
  }, [turns, reduced, invalidate]);
  useFrame(({ size, camera }, delta) => {
    const bounds = motion.current.bounds[id];
    const visible = motion.current.visible.has(id) && !!bounds;
    if (anchor.current) anchor.current.visible = visible;
    if (id === "voyage" && treasureTarget.current)
      treasureTarget.current.hidden = !visible;
    if (!visible || !bounds) return;
    const span: [number, number] =
      id === "voyage" ? [9, 5.5] : id === "opening" ? [6.5, 5.6] : [4.8, 4];
    const frame = homeSceneFrame(bounds, size, span);
    if (anchor.current) {
      anchor.current.position.set(frame.x, frame.y, 0);
      anchor.current.scale.setScalar(frame.scale);
    }
    const dt = Math.min(delta, 0.05);
    if (!reduced && motion.current.tabVisible) animation.current.time += dt;
    const time = animation.current.time;
    const p = reduced ? 1 : motion.current.progress[id];
    const bob = reduced ? 0 : Math.sin(time * 1.15) * 0.08;
    if (group.current) {
      group.current.rotation.y = reduced
        ? 0
        : MathUtils.damp(
            group.current.rotation.y,
            motion.current.pointer.x * 0.12,
            5,
            dt,
          );
      group.current.position.y = bob;
    }
    if (id === "voyage" && chest.current) {
      animation.current.hop = Math.min(1, animation.current.hop + dt / 0.55);
      chest.current.position.y =
        0.42 + (reduced ? 0 : Math.sin(animation.current.hop * Math.PI) * 0.3);
      const target = 0.25 + (turns * Math.PI) / 2;
      chest.current.rotation.y = reduced
        ? target
        : MathUtils.damp(chest.current.rotation.y, target, 10, dt);
      const emphasis = motion.current.treasureActive ? 1.35 : 1.2;
      chest.current.scale.setScalar(
        reduced ? 1.2 : MathUtils.damp(chest.current.scale.x, emphasis, 8, dt),
      );
      if (treasureTarget.current) {
        // Project the moving chest so its native touch/keyboard target stays aligned.
        chest.current.getWorldPosition(screenPoint.current).project(camera);
        const x = ((screenPoint.current.x + 1) * size.width) / 2;
        const y = ((1 - screenPoint.current.y) * size.height) / 2;
        const style = treasureTarget.current.style;
        style.setProperty("--treasure-x", `${x}px`);
        style.setProperty("--treasure-y", `${y}px`);
        style.setProperty(
          "--treasure-size",
          `${MathUtils.clamp(frame.scale * 1.7, 48, 120)}px`,
        );
      }
    }
    if (id === "opening" && first.current) {
      first.current.rotation.z =
        -0.25 + (reduced ? 0 : Math.sin(time * 0.5) * 0.08);
      first.current.rotation.y = p * 0.6;
    }
    if (
      (id === "build" || id === "improve") &&
      first.current &&
      second.current &&
      third.current
    ) {
      const gap = reduced ? 0 : (1 - p) * 1.3;
      first.current.position.set(-gap, -gap * 0.3, 0);
      second.current.position.set(gap, 0.65 + gap, 0);
      third.current.position.set(
        id === "improve" ? p * 0.9 : 0,
        1.08 + gap * 1.5,
        0,
      );
      second.current.rotation.y =
        id === "improve" ? (p * Math.PI) / 2 : gap * 0.4;
    }
    if (id === "test" && first.current) {
      first.current.position.x = -1.7 + p * 3.4;
      first.current.position.z = Math.sin(p * Math.PI) * 0.65;
      first.current.rotation.y = -0.3 + p * 0.6;
    }
  });
  const pieces = (
    <>
      <group ref={first}>
        <PartMesh kind="block" />
      </group>
      <group ref={second} position={[0, 0.65, 0]}>
        <PartMesh kind="panel" />
      </group>
      <group ref={third} position={[0, 1.08, 0]} scale={0.55}>
        <PartMesh kind="sphere" />
      </group>
    </>
  );
  return (
    <>
      <group ref={anchor}>
        <group rotation={[0.49, -0.64, 0]}>
          <group ref={group}>
            {id === "voyage" ? (
              <>
                <VoyageIslands />
                <group ref={chest} position={[-2.3, 0.42, -0.35]} scale={1.2}>
                  <HomeTreasure />
                </group>
                <group position={[-0.3, 0, 0.5]} rotation={[0, -0.3, 0]}>
                  <PartMesh kind="block" />
                </group>
                <group position={[0.9, 0, 1.3]} scale={0.65}>
                  <PartMesh kind="sphere" />
                </group>
              </>
            ) : id === "opening" ? (
              <>
                <group ref={first} position={[-1.55, 1.1, 0.6]} scale={1.8}>
                  <PartMesh kind="block" />
                </group>
                <group
                  position={[1.5, 0.65, -0.6]}
                  rotation={[0.3, 0.2, 0.4]}
                  scale={2.5}
                >
                  <PartMesh kind="propeller" />
                </group>
                <group
                  position={[-0.45, -1.35, 0.8]}
                  rotation={[0.1, 0.6, 0.2]}
                  scale={1.65}
                >
                  <PartMesh kind="panel" />
                </group>
                <group position={[2, -1.25, -0.5]} scale={1.1}>
                  <PartMesh kind="sphere" />
                </group>
              </>
            ) : id === "imagine" ? (
              <>
                <group position={[-0.8, -0.6, 0]} rotation={[0.2, 0.5, 0.1]}>
                  <PartMesh kind="block" />
                </group>
                <group position={[1.2, 0.65, 0]} scale={0.7}>
                  <PartMesh kind="sphere" />
                </group>
              </>
            ) : id === "build" || id === "improve" ? (
              pieces
            ) : id === "test" ? (
              <>
                <group ref={first} scale={0.75}>
                  <IdeaPieces />
                </group>
                <group position={[1.4, -0.8, -1]} rotation={[0.3, 0.5, 0]}>
                  <PartMesh kind="wedge" />
                </group>
              </>
            ) : id === "ecosystem" ? (
              <>
                <group position={[-1.5, 0.6, 0]} rotation={[0, 0.5, 0]}>
                  <PartMesh kind="block" />
                </group>
                <group position={[1.3, 1, 0]} scale={1.2}>
                  <PartMesh kind="sphere" />
                </group>
                <group position={[0.3, -1, 0]} rotation={[0.2, 0.3, 0.2]}>
                  <PartMesh kind="panel" />
                </group>
              </>
            ) : (
              <>
                <group rotation={[0.3, 0, 0.4]} scale={2.1}>
                  <PartMesh kind="propeller" />
                </group>
                <group position={[-1.8, -0.6, 0]} scale={0.6}>
                  <PartMesh kind="sphere" />
                </group>
              </>
            )}
          </group>
        </group>
      </group>
    </>
  );
}
export function HomeWorld({
  treasureTarget,
  motion,
  reduced,
  turns,
  onReady,
}: HomeWorldProps) {
  return (
    <div className="home-world-layer" aria-hidden="true">
      <Canvas
        frameloop="demand"
        dpr={[1, 1.25]}
        gl={{ alpha: true, antialias: true }}
        fallback={null}
      >
        <Suspense fallback={null}>
          <PartAssets>
            <CourseAssets>
              <FrameDriver
                motion={motion}
                reduced={reduced}
                onReady={onReady}
              />
              <OrthographicCamera
                makeDefault
                position={[0, 0, 1000]}
                zoom={1}
                near={0.1}
                far={5000}
              />
              <ambientLight intensity={1.3} />
              <hemisphereLight
                args={[palette["off-white"], palette.violet, 1]}
              />
              <directionalLight position={[-500, 1000, 600]} intensity={2.2} />
              {sceneIds.map((id) => (
                <WorldMoment
                  key={id}
                  id={id}
                  treasureTarget={treasureTarget}
                  motion={motion}
                  reduced={reduced}
                  turns={turns}
                  onTurn={onTurn}
                />
              ))}
            </CourseAssets>
          </PartAssets>
        </Suspense>
      </Canvas>
    </div>
  );
}
