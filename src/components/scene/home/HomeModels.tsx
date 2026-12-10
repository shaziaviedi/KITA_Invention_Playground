import { PartMesh } from "../PartMesh";
import type { RefObject } from "react";
import type { Group } from "three";
import { Island } from "../course/Island";
import { Dock } from "../course/Dock";
import { Rock } from "../course/Rock";
import { Scenery } from "../course/Scenery";
import { COURSE } from "../../../simulation/course";

export function VoyageIslands() {
  return (
    <>
      <group position={[-2.4, -0.2, -0.8]} scale={0.12}>
        <group position={[0, 0, 46]}>
          <Island island={COURSE.islands[0]} mini />
          <Dock dock={COURSE.docks[0]} mini={false} />
        </group>
      </group>
      <group position={[2.5, -0.2, 0.5]} scale={0.12}>
        <group position={[0, 0, -46]}>
          <Island island={COURSE.islands[1]} mini />
          <Dock dock={COURSE.docks[1]} mini={false} />
        </group>
        <Scenery
          item={{
            id: "home-flag",
            kind: "flag",
            position: [4, 2, 0],
            rotation: 0,
            scale: 2,
          }}
        />
      </group>
      <group position={[0.7, -0.4, -1.8]} scale={0.16}>
        <group position={[-3, -1.1, -10]}>
          <Rock rock={COURSE.rocks[1]} mini={false} />
        </group>
      </group>
    </>
  );
}
export function IdeaPieces() {
  return (
    <>
      <PartMesh kind="block" />
      <group position={[0, 0.65, 0]}>
        <PartMesh kind="panel" />
      </group>
      <group position={[0, 1.08, 0]} scale={0.55}>
        <PartMesh kind="sphere" />
      </group>
    </>
  );
}

export function OpeningModels({
  id,
  first,
  outerParts,
}: {
  id: "opening" | "opening-title" | "opening-details";
  first: RefObject<Group | null>;
  outerParts: RefObject<Group | null>;
}) {
  if (id === "opening-title") return (
    <>
      <group
        position={[-3.55, 1.15, -1]}
        rotation={[0.45, 0.3, -0.4]}
        scale={0.65}
      >
        <PartMesh kind="buoyant-block" />
      </group>
      <group
        position={[0.6, 1.2, -1]}
        rotation={[0.3, 0.2, -0.5]}
        scale={0.75}
      >
        <PartMesh kind="beam" />
      </group>
      <group
        position={[3.6, -0.65, 0.5]}
        rotation={[0.5, 0.3, 0.2]}
        scale={1.1}
      >
        <PartMesh kind="ring" />
      </group>
    </>
  );
  if (id === "opening") return (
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
      <group
        position={[2.3, -0.1, 1.6]}
        rotation={[0.1, -0.3, -0.15]}
        scale={1.15}
      >
        <PartMesh kind="motor" />
      </group>
      <group ref={outerParts}>
        <group
          position={[2.6, 2.4, -0.8]}
          rotation={[0.3, -0.3, -0.3]}
          scale={0.8}
        >
          <PartMesh kind="buoyant-block" />
        </group>
        <group
          position={[3.3, -2.2, -0.2]}
          rotation={[0.3, 0.2, -0.45]}
          scale={1.15}
        >
          <PartMesh kind="rudder" />
        </group>
      </group>
    </>
  );
  return (
    <>
      <group
        position={[-0.65, 1.15, 0]}
        rotation={[0.12, 0.2, -0.15]}
        scale={0.9}
      >
        <PartMesh kind="buoyant-block" />
      </group>
      <group
        position={[0.3, -1.05, 0.15]}
        rotation={[0.2, 0.4, -0.5]}
        scale={0.85}
      >
        <PartMesh kind="beam" />
      </group>
      <group
        position={[1.1, 0.05, -0.1]}
        rotation={[0.1, -0.4, 0.3]}
        scale={0.85}
      >
        <PartMesh kind="wedge" />
      </group>
    </>
  );
}
