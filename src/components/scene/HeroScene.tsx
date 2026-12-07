import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils, OrthographicCamera, type Group } from "three";
import { SceneCanvas } from "./SceneCanvas";
import { PartMesh } from "./PartMesh";
import { Treasure } from "./Treasure";
import { CourseAssets } from "./course/CourseAssets";
import { Water } from "./course/Water";
import { Island } from "./course/Island";
import { Dock } from "./course/Dock";
import { Rock } from "./course/Rock";
import { Scenery } from "./course/Scenery";
import { COURSE } from "../../simulation/course";

type HeroSceneProps = {
  active: boolean;
  reducedMotion: boolean;
  pointer: RefObject<{ x: number; y: number }>;
  turns: number;
  sideView: boolean;
  onTurn: () => void;
  onReady: () => void;
  fallback: ReactNode;
};

function ShowcaseContents({
  active,
  reducedMotion,
  pointer,
  turns,
  sideView,
  onTurn,
  onReady,
}: Omit<HeroSceneProps, "fallback">) {
  const { camera, size, invalidate, gl } = useThree();
  const chest = useRef<Group>(null);
  const pieces = useRef<Group>(null);
  const motion = useRef({ time: 0, hop: 1 });
  useEffect(onReady, [onReady]);
  useLayoutEffect(() => {
    if (!(camera instanceof OrthographicCamera)) return;
    // Frame the miniature independently of the course's real dimensions.
    camera.zoom = Math.min(size.width / 10.8, size.height / 6.4);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size.width, size.height, invalidate]);
  useLayoutEffect(() => {
    motion.current.hop = turns === 0 || reducedMotion ? 1 : 0;
    if (reducedMotion) {
      camera.position.set(sideView ? 14 : 10, 10, sideView ? 8 : 13);
      camera.lookAt(0, 0.4, 0);
      if (chest.current) {
        chest.current.rotation.y = 0.25 + (turns * Math.PI) / 2;
        chest.current.position.y = 0.95;
      }
      if (pieces.current) {
        pieces.current.position.y = 0;
        pieces.current.rotation.z = 0;
      }
    }
    invalidate();
  }, [turns, sideView, reducedMotion, camera, invalidate]);
  useFrame((_, delta) => {
    if (!active || reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    motion.current.time += dt;
    motion.current.hop = Math.min(1, motion.current.hop + dt / 0.48);
    camera.position.x = MathUtils.damp(
      camera.position.x,
      (sideView ? 14 : 10) + pointer.current.x * 0.85,
      5,
      dt,
    );
    camera.position.z = MathUtils.damp(
      camera.position.z,
      (sideView ? 8 : 13) - pointer.current.x * 0.6,
      5,
      dt,
    );
    camera.position.y = MathUtils.damp(
      camera.position.y,
      10 + pointer.current.y * 0.5,
      5,
      dt,
    );
    camera.lookAt(0, 0.4, 0);
    if (chest.current) {
      chest.current.position.y =
        0.95 + Math.sin(motion.current.hop * Math.PI) * 0.28;
      chest.current.rotation.y = MathUtils.damp(
        chest.current.rotation.y,
        0.25 + (turns * Math.PI) / 2,
        10,
        dt,
      );
    }
    if (pieces.current) {
      pieces.current.position.y = Math.sin(motion.current.time * 1.5) * 0.065;
      pieces.current.rotation.z = Math.sin(motion.current.time * 1.2) * 0.035;
    }
  });
  return (
    <CourseAssets>
      <Water mini engine={null} />
      <group position={[-2.4, 0.35, -0.8]} scale={0.12}>
        <group position={[0, 0, 46]}>
          <Island island={COURSE.islands[0]} mini />
          <Dock dock={COURSE.docks[0]} mini={false} />
        </group>
      </group>
      <group position={[2.5, 0.35, 0.5]} scale={0.12}>
        <group position={[0, 0, -46]}>
          <Island island={COURSE.islands[1]} mini />
          <Dock dock={COURSE.docks[1]} mini={false} />
        </group>
        <Scenery
          item={{
            id: "showcase-flag",
            kind: "flag",
            position: [4, 2, 0],
            rotation: 0,
            scale: 2,
          }}
        />
      </group>
      <group position={[0.7, 0, -1.8]} scale={0.16}>
        <group position={[-3, -1.1, -10]}>
          <Rock rock={COURSE.rocks[1]} mini={false} />
        </group>
      </group>
      <group
        ref={chest}
        position={[-2.3, 0.95, -0.35]}
        rotation={[0, 0.25, 0]}
        onPointerOver={() => {
          gl.domElement.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          gl.domElement.style.cursor = "auto";
        }}
        onClick={(event) => {
          event.stopPropagation();
          onTurn();
        }}
      >
        <Treasure />
      </group>
      <group ref={pieces}>
        <group position={[-0.3, 0.3, 0.65]} rotation={[0, -0.35, 0]}>
          <PartMesh kind="block" />
        </group>
        <group position={[0.7, 0.27, -0.6]} rotation={[0, 0.7, 0.18]}>
          <PartMesh kind="panel" />
        </group>
        <group position={[0.9, 0.38, 1.35]} scale={0.7}>
          <PartMesh kind="sphere" />
        </group>
      </group>
    </CourseAssets>
  );
}

export function HeroScene(props: HeroSceneProps) {
  return (
    <SceneCanvas
      label="Interactive Treasure Voyage miniature: two palm islands, wooden docks, rocks, pirate flag, treasure and floating invention parts. Use Turn treasure and Another angle below to explore."
      zoom={40}
      position={[10, 10, 13]}
      quality="preview"
      renderMode={props.active && !props.reducedMotion ? "always" : "demand"}
      fallback={props.fallback}
    >
      <ShowcaseContents {...props} />
    </SceneCanvas>
  );
}
