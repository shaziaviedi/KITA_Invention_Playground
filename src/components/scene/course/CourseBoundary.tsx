import type { BoundaryDefinition } from "../../../simulation/course";
import { CourseMesh } from "./CourseAssets";
import { Buoy } from "./Buoy";

export function CourseBoundary({
  boundary,
  mini,
}: {
  boundary: BoundaryDefinition;
  mini: boolean;
}) {
  const length = Math.hypot(
    boundary.to[0] - boundary.from[0],
    boundary.to[2] - boundary.from[2],
  );
  const count = Math.ceil(length / (mini ? 28 : 14));
  return (
    <group>
      {Array.from({ length: count + 1 }, (_, i) => (
        <Buoy
          key={i}
          mini={mini}
          position={
            boundary.from.map(
              (n, axis) => n + ((boundary.to[axis] - n) * i) / count,
            ) as [number, number, number]
          }
        />
      ))}
      {!mini && (
        <CourseMesh
          shade="rope"
          position={
            boundary.from.map((n, axis) =>
              axis === 1 ? 0.2 : (n + boundary.to[axis]) / 2,
            ) as [number, number, number]
          }
          scale={[0.09, 0.09, length]}
          rotation={[
            0,
            Math.atan2(
              boundary.to[0] - boundary.from[0],
              boundary.to[2] - boundary.from[2],
            ),
            0,
          ]}
          shadow={false}
        />
      )}
    </group>
  );
}
