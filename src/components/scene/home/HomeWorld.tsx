import {
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera, Preload, useTexture } from "@react-three/drei";
import { Box3, MathUtils, Vector3, type Group } from "three";
import { PartAssets } from "../PartAssets";
import { CourseAssets } from "../course/CourseAssets";
import { Treasure } from "../Treasure";
import { PartMesh } from "../PartMesh";
import { palette } from "../../../styles/palette";
import {
  sceneIds,
  type HomeMotion,
  type HomeSceneId,
} from "../../home/useHomeScroll";
import { VoyageIslands, OpeningModels, IdeaPieces } from "./HomeModels";
import { fitCycleScene, homeSceneFrame } from "./homeComposition";
import { TreasureConfetti } from "./TreasureConfetti";
import { TREASURE_FRONT, treasureRotationLap } from "./treasureCelebration";

useTexture.preload("/assets/pirate/skull.png");

type HomeWorldProps = {
  treasureTarget: RefObject<HTMLButtonElement | null>;
  motion: RefObject<HomeMotion>;
  reduced: boolean;
  turns: number;
  onReady: () => void;
};
function FrameDriver({ onReady }: Pick<HomeWorldProps, "onReady">) {
  const invalidate = useThree((state) => state.invalidate);
  const reportedReady = useRef(false);
  useEffect(() => {
    const wake = () => invalidate();
    window.addEventListener("kita-home-frame", wake);
    document.addEventListener("visibilitychange", wake);
    invalidate();
    return () => {
      window.removeEventListener("kita-home-frame", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [invalidate]);
  useFrame(() => {
    if (!reportedReady.current) {
      reportedReady.current = true;
      onReady();
    }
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
  const illustration = useRef<Group>(null);
  const illustrationBounds = useRef(new Box3());
  const chest = useRef<Group>(null);
  const first = useRef<Group>(null);
  const second = useRef<Group>(null);
  const third = useRef<Group>(null);
  const outerParts = useRef<Group>(null);
  const animation = useRef({ time: 0, hop: 1 });
  const celebration = useRef(0);
  const completedLaps = useRef(0);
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
    if (outerParts.current) outerParts.current.visible = size.width > 960;
    const stage =
      id === "imagine" || id === "build" || id === "test" || id === "improve";
    const span: [number, number] =
      id === "voyage"
        ? [7.5, 4.6]
        : id === "opening-title"
          ? [8, 3]
          : id === "opening"
            ? size.width <= 640
              ? [6.5, 5.6]
              : [7.2, 6.4]
            : stage
              ? id === "test"
                ? [4.6, 3.6]
                : [3.4, 3.2]
              : id === "invitation"
                ? [4.6, 4]
                : [3, 2.8];
    const frame = homeSceneFrame(bounds, size, span);
    if (anchor.current) {
      anchor.current.position.set(frame.x, frame.y, 0);
      anchor.current.scale.setScalar(frame.scale);
    }
    const dt = Math.min(delta, 0.05);
    if (!reduced && motion.current.tabVisible) animation.current.time += dt;
    const time = animation.current.time;
    const p = reduced ? 1 : motion.current.progress[id];
    const bob =
      reduced || (stage && p === 0)
        ? 0
        : Math.sin(time * 0.38 + sceneIds.indexOf(id) * 0.9) * 0.018;
    if (group.current) {
      group.current.rotation.y = reduced
        ? 0
        : MathUtils.damp(
            group.current.rotation.y,
            id === "opening" ||
              id === "opening-details" ||
              id === "opening-title"
              ? motion.current.pointer.x * 0.16
              : id === "voyage"
                ? motion.current.voyagePointer.x * 0.16
                : 0,
            5,
            dt,
          );
      const centerOffset =
        id === "build" || id === "improve"
          ? 0.45 + (1 - p) * 0.25
          : id === "test"
            ? 0.45
            : 0;
      group.current.position.y = bob - centerOffset;
    }
    if (id === "voyage" && chest.current) {
      animation.current.hop = Math.min(1, animation.current.hop + dt / 0.9);
      chest.current.position.y =
        0.42 +
        (reduced ? 0 : Math.sin(animation.current.hop * Math.PI) * 0.055);
      const target = TREASURE_FRONT + (turns * Math.PI) / 2;
      chest.current.rotation.y = reduced
        ? target
        : MathUtils.damp(chest.current.rotation.y, target, 10, dt);
      const lap = treasureRotationLap(chest.current.rotation.y);
      if (lap > completedLaps.current && !reduced) celebration.current += 1;
      completedLaps.current = lap;
      const emphasis = motion.current.treasureActive ? 1.24 : 1.2;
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
    if (id === "imagine" && first.current) {
      first.current.rotation.y = p * 0.4;
      first.current.scale.setScalar(0.8 + p * 0.2);
    }
    if (id === "opening" && first.current) {
      first.current.rotation.z =
        -0.25 + (reduced ? 0 : Math.sin(time * 0.28) * 0.025);
      first.current.rotation.y = p * 0.18;
    }
    if (
      (id === "build" || id === "improve") &&
      first.current &&
      second.current &&
      third.current
    ) {
      const gap = reduced ? 0 : (1 - p) * 0.6;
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
      first.current.position.x = -1 + p * 2;
      first.current.position.z = Math.sin(p * Math.PI) * 0.25;
      first.current.rotation.y = -0.3 + p * 0.6;
    }
    if (stage && illustration.current && group.current && anchor.current) {
      // Fit the projected bounds: the assemblies have different origins and travel.
      illustration.current.position.set(0, 0, 0);
      illustration.current.scale.setScalar(1);
      anchor.current.updateWorldMatrix(true, true);
      illustrationBounds.current.setFromObject(group.current);
      const fit = fitCycleScene(
        illustrationBounds.current,
        frame,
        Math.min(bounds.width, bounds.height) * 0.94,
      );
      illustration.current.position.set(fit.x, fit.y, 0);
      illustration.current.scale.setScalar(fit.scale);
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
        <group ref={illustration}>
          <group
            rotation={id === "opening-title" ? [0, 0, 0] : [0.49, -0.64, 0]}
          >
            <group ref={group}>
              {id === "voyage" ? (
                <>
                  <VoyageIslands />
                  <group ref={chest} position={[-2.3, 0.42, -0.35]} scale={1.2}>
                    <Treasure />
                  </group>
                  <TreasureConfetti
                    burst={celebration}
                    motion={motion}
                    reduced={reduced}
                  />
                  <group position={[-0.3, 0, 0.5]} rotation={[0, -0.3, 0]}>
                    <PartMesh kind="block" />
                  </group>
                  <group position={[0.9, 0, 1.3]} scale={0.65}>
                    <PartMesh kind="sphere" />
                  </group>
                </>
              ) : id === "opening-title" ||
                id === "opening" ||
                id === "opening-details" ? (
                <OpeningModels id={id} first={first} outerParts={outerParts} />
              ) : id === "imagine" ? (
                <>
                  <group
                    ref={first}
                    position={[-0.8, -0.6, 0]}
                    rotation={[0.2, 0.5, 0.1]}
                  >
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
                  <group ref={first} scale={0.95}>
                    <IdeaPieces />
                  </group>
                  <group position={[1.4, -0.8, -1]} rotation={[0.3, 0.5, 0]}>
                    <PartMesh kind="wedge" />
                  </group>
                </>
              ) : (
                <>
                  <group
                    position={[0.45, 0.2, 0]}
                    rotation={[0.3, 0, 0.4]}
                    scale={3.3}
                  >
                    <PartMesh kind="propeller" />
                  </group>
                  <group position={[-1.65, -0.95, 0.2]} scale={1.05}>
                    <PartMesh kind="sphere" />
                  </group>
                </>
              )}
            </group>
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
  const [prepared, setPrepared] = useState(false);
  const [active, setActive] = useState(true);
  const sceneReady = useCallback(() => {
    setPrepared(true);
    onReady();
  }, [onReady]);
  useEffect(() => {
    const update = () =>
      setActive(
        !reduced && !document.hidden && motion.current.visible.size > 0,
      );
    window.addEventListener("kita-home-frame", update);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      window.removeEventListener("kita-home-frame", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [motion, reduced]);
  return (
    <div className="home-world-layer" aria-hidden="true">
      <Canvas
        frameloop={!prepared || active ? "always" : "demand"}
        dpr={1}
        gl={{ alpha: true, antialias: true }}
        fallback={null}
      >
        <Suspense fallback={null}>
          <PartAssets>
            <CourseAssets>
              <FrameDriver onReady={sceneReady} />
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
              <Preload all />
              {sceneIds.map((id) => (
                <WorldMoment
                  key={id}
                  id={id}
                  treasureTarget={treasureTarget}
                  motion={motion}
                  reduced={reduced}
                  turns={turns}
                />
              ))}
            </CourseAssets>
          </PartAssets>
        </Suspense>
      </Canvas>
    </div>
  );
}
