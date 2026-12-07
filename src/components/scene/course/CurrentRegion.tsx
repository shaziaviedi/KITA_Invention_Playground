import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { sampleOcean } from "../../../simulation/ocean";
import type { VoyageSimulation } from "../../../simulation/engine";
import { InstancedMesh, Object3D } from "three";
import type { CurrentDefinition } from "../../../simulation/course";
import { useCourseAssets } from "./CourseAssets";
import { Buoy } from "./Buoy";

export function CurrentRegion({
  current,
  mini,
  engine,
}: {
  current: CurrentDefinition;
  mini: boolean;
  engine: VoyageSimulation | null;
}) {
  const ref = useRef<InstancedMesh>(null!);
  const assets = useCourseAssets();
  useFrame(() => {
    const object = new Object3D();
    current.arrows.forEach((position, i) => {
      object.position.set(...position);
      object.position.y =
        sampleOcean(
          position[0] * 0.1,
          position[2] * 0.1,
          mini ? 0 : (engine?.snapshot.elapsed ?? 0),
        ).height /
          0.1 +
        0.25;
      object.rotation.set(
        -Math.PI / 2,
        0,
        Math.atan2(-current.direction[2], current.direction[0]),
      );
      object.updateMatrix();
      ref.current.setMatrixAt(i, object.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, -1);
  return (
    <group>
      <instancedMesh
        ref={ref}
        args={[
          assets.geometries.arrow,
          assets.materials.white,
          current.arrows.length,
        ]}
        frustumCulled={false}
        dispose={null}
      />
      {!mini &&
        [-1, 1].flatMap((x) =>
          [-1, 1].map((z) => (
            <Buoy
              key={`${x}-${z}`}
              shade="peach"
              position={[
                current.position[0] + (x * current.size[0]) / 2,
                0,
                current.position[2] + (z * current.size[2]) / 2,
              ]}
            />
          )),
        )}
    </group>
  );
}
