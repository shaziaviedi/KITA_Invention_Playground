import { PartMesh } from "../PartMesh";
import { Treasure } from "../Treasure";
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
export function HomeTreasure() {
  return <Treasure />;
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
