import type { DecorationDefinition } from "../../../simulation/course";
import { CourseMesh } from "./CourseAssets";

export function Scenery({ item }: { item: DecorationDefinition }) {
  return (
    <group
      position={item.position}
      rotation={[0, item.rotation, 0]}
      scale={item.scale}
    >
      {item.kind === "coral" && (
        <>
          {[-1, 0, 1].map((side, i) => (
            <group
              key={side}
              position={[side * 0.7, 0, 0]}
              rotation={[0, i, side * -0.35]}
            >
              <CourseMesh
                shape="cylinder"
                shade={i % 2 ? "violet" : "peach"}
                position={[0, 0.8, 0]}
                scale={[0.18, 1.6, 0.18]}
              />
              {[-1, 1].map((branch) => (
                <CourseMesh
                  key={branch}
                  shape="cylinder"
                  shade={i % 2 ? "violet" : "peach"}
                  position={[branch * 0.25, 1.4, 0]}
                  rotation={[0, 0, branch * 0.7]}
                  scale={[0.13, 0.8, 0.13]}
                />
              ))}
            </group>
          ))}
        </>
      )}
      {item.kind === "barrel" && (
        <>
          <CourseMesh
            shape="cylinder"
            shade="wood"
            position={[0, 1.1, 0]}
            scale={[0.85, 2.2, 0.85]}
          />
          {[0.5, 1.7].map((y) => (
            <CourseMesh
              key={y}
              shape="cylinder"
              shade="rope"
              position={[0, y, 0]}
              scale={[0.88, 0.16, 0.88]}
            />
          ))}
        </>
      )}
      {item.kind === "crate" && (
        <>
          <CourseMesh
            shade="wood"
            position={[0, 0.8, 0]}
            scale={[1.8, 1.6, 1.8]}
          />
          <CourseMesh
            shade="sand"
            position={[0, 0.8, -0.92]}
            rotation={[0, 0, Math.PI / 4]}
            scale={[0.15, 1.8, 0.06]}
          />
        </>
      )}
      {item.kind === "flag" && (
        <>
          <CourseMesh
            shape="cylinder"
            shade="wood"
            position={[0, 3, 0]}
            scale={[0.15, 6, 0.15]}
          />
          <CourseMesh
            shade="flag"
            position={[1.3, 4.7, 0]}
            scale={[2.6, 1.7, 0.1]}
          />
          <CourseMesh
            shade="white"
            position={[1.3, 4.7, -0.065]}
            rotation={[0, 0, Math.PI / 4]}
            scale={[0.65, 0.65, 0.025]}
          />
        </>
      )}
      {item.kind === "treasure-stand" && (
        <>
          <CourseMesh
            shade="wood"
            position={[0, 0.3, 0]}
            scale={[3.5, 0.6, 3]}
          />
          <CourseMesh
            shade="sand"
            position={[0, 0.65, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[1.3, 1.3, 0.1]}
          />
          <CourseMesh
            shape="cone"
            shade="peach"
            position={[0, 1.3, 0]}
            scale={[0.65, 1.2, 0.65]}
          />
        </>
      )}
    </group>
  );
}
