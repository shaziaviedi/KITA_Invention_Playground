import type { Vec3 } from "../../../state/types";
import { CourseMesh } from "./CourseAssets";

export function Buoy({
  position,
  shade = "violet",
  mini = false,
}: {
  position: Vec3;
  shade?: "violet" | "peach" | "grass";
  mini?: boolean;
}) {
  return (
    <group position={position}>
      <CourseMesh
        shape="cone"
        shade={shade}
        position={[0, 0.55, 0]}
        scale={[0.65, 1.5, 0.65]}
        shadow={false}
      />
      {!mini && (
        <>
          <CourseMesh
            shape="cylinder"
            shade="white"
            position={[0, 0.2, 0]}
            scale={[0.47, 0.25, 0.47]}
            shadow={false}
          />
          <CourseMesh
            shape="sphere"
            shade="rope"
            position={[0, 1.35, 0]}
            scale={0.17}
            shadow={false}
          />
        </>
      )}
    </group>
  );
}
