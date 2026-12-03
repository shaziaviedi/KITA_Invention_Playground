import type { IslandDefinition } from "../../../simulation/course";
import { CourseMesh } from "./CourseAssets";

function Palm({
  tree,
  mini,
}: {
  tree: IslandDefinition["palms"][number];
  mini: boolean;
}) {
  return (
    <group position={tree.position} rotation={[0, 0, tree.lean]}>
      <CourseMesh
        shape="cylinder"
        shade="wood"
        position={[0, tree.height / 2, 0]}
        scale={[0.35, tree.height, 0.35]}
      />
      <group position={[0, tree.height, 0]}>
        {Array.from({ length: mini ? 4 : 6 }, (_, i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / (mini ? 4 : 6), 0]}>
            <CourseMesh
              shape="cone"
              shade="grass"
              position={[0, -0.3, 1.9]}
              rotation={[Math.PI / 2 + 0.18, 0, 0]}
              scale={[0.95, 4.6, 0.25]}
            />
          </group>
        ))}
        {!mini &&
          [-0.35, 0.35].map((x) => (
            <CourseMesh
              key={x}
              shape="sphere"
              shade="wood"
              position={[x, -0.45, 0.2]}
              scale={0.45}
            />
          ))}
      </group>
    </group>
  );
}
export function Island({
  island,
  mini,
}: {
  island: IslandDefinition;
  mini: boolean;
}) {
  const [x, y, z] = island.size;
  return (
    <group>
      <CourseMesh
        shape="island"
        shade="sand"
        position={island.position}
        scale={[x / 2, y, z / 2]}
      />
      <CourseMesh
        shape="island"
        shade="grass"
        position={[
          island.position[0],
          island.position[1] + y / 2 + 0.035,
          island.position[2],
        ]}
        scale={[x * 0.36, 0.08, z * 0.31]}
        shadow={false}
      />
      {island.palms.map((tree, i) => (
        <Palm key={i} tree={tree} mini={mini} />
      ))}
    </group>
  );
}
