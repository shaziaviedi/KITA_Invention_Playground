import { useLayoutEffect, useRef } from "react";
import { InstancedMesh, Object3D } from "three";
import type { CurrentDefinition } from "../../../simulation/course";
import { useCourseAssets } from "./CourseAssets";
import { Buoy } from "./Buoy";

export function CurrentRegion({
  current,
  mini,
}: {
  current: CurrentDefinition;
  mini: boolean;
}) {
  const ref = useRef<InstancedMesh>(null!);
  const assets = useCourseAssets();
  useLayoutEffect(() => {
    const object = new Object3D();
    current.arrows.forEach((position, i) => {
      object.position.set(...position);
      object.rotation.set(
        -Math.PI / 2,
        0,
        Math.atan2(-current.direction[2], current.direction[0]),
      );
      object.updateMatrix();
      ref.current.setMatrixAt(i, object.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [current]);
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
