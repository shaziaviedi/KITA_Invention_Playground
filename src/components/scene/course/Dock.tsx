import type { DockDefinition } from "../../../simulation/course";
import { CourseMesh } from "./CourseAssets";

export function Dock({ dock, mini }: { dock: DockDefinition; mini: boolean }) {
  const [width, thickness, length] = dock.size;
  const planks = mini ? 1 : 12;
  return (
    <group position={dock.position} rotation={dock.rotation}>
      {Array.from({ length: planks }, (_, i) => (
        <CourseMesh
          key={i}
          shade="wood"
          position={[0, 0, -length / 2 + ((i + 0.5) * length) / planks]}
          scale={[width, thickness, length / planks - (mini ? 0 : 0.1)]}
        />
      ))}
      {[-1, 1].flatMap((side) =>
        [-0.4, 0.4].map((end) => (
          <group key={`${side}-${end}`}>
            <CourseMesh
              shape="cylinder"
              shade="wood"
              position={[(side * width) / 2, -0.7, end * length]}
              scale={[0.25, 2.8, 0.25]}
            />
            {!mini && (
              <CourseMesh
                shape="cylinder"
                shade="rope"
                position={[(side * width) / 2, 0.45, end * length]}
                scale={[0.28, 0.15, 0.28]}
              />
            )}
          </group>
        )),
      )}
      {!mini &&
        [-1, 1].map((side) => (
          <CourseMesh
            key={side}
            shade="wood"
            position={[side * width * 0.3, -0.4, 0]}
            scale={[0.25, 0.3, length]}
          />
        ))}
    </group>
  );
}
