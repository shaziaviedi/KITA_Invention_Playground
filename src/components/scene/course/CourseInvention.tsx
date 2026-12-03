import type { RefObject } from "react";
import type { Group } from "three";
import type { InventionPart, Vec3 } from "../../../state/types";
import type { CourseDefinition } from "../../../simulation/course";
import { PartMesh } from "../PartMesh";

export function CourseInvention({
  parts,
  course,
  offset,
  anchor,
  mini,
}: {
  parts: InventionPart[];
  course: CourseDefinition;
  offset: Vec3;
  anchor: RefObject<Group | null>;
  mini: boolean;
}) {
  return (
    <group
      ref={anchor}
      position={course.launch.position}
      rotation={[0, course.launch.heading, 0]}
    >
      {!mini && (
        <group position={offset}>
          {parts.map((part) => (
            <group
              key={part.id}
              position={part.position}
              rotation={part.rotation}
            >
              <PartMesh kind={part.kind} color={part.color} />
            </group>
          ))}
        </group>
      )}
    </group>
  );
}
