import { Html } from "@react-three/drei";
import type { MarkerDefinition } from "../../../simulation/course";
import { CourseMesh } from "./CourseAssets";

export function CourseMarker({
  marker,
  mini,
}: {
  marker: MarkerDefinition;
  mini: boolean;
}) {
  return (
    <group position={marker.position} rotation={[0, marker.facing, 0]}>
      <CourseMesh
        shape="cylinder"
        shade="wood"
        position={[0, 2.5, 0]}
        scale={[0.15, 5, 0.15]}
      />
      <CourseMesh
        shade={marker.kind === "start" ? "rope" : "grass"}
        position={[1.1, 4, 0]}
        scale={[2.2, 1.5, 0.12]}
      />
      {!mini && (
        <>
          <CourseMesh
            shade="white"
            position={[1.1, 4, -0.075]}
            scale={[0.45, 0.45, 0.025]}
            rotation={[0, 0, Math.PI / 4]}
            shadow={false}
          />
          <Html
            center
            position={[0, 6, 0]}
            className="course-world-label"
            zIndexRange={[10, 8]}
          >
            {marker.kind === "start" ? "Start" : "Finish"}
          </Html>
        </>
      )}
    </group>
  );
}
