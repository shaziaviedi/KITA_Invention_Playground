import type { CourseDefinition } from "../../../simulation/course";
import { CourseMesh } from "./CourseAssets";

export function Water({ water }: { water: CourseDefinition["water"] }) {
  return (
    <CourseMesh
      shade="water"
      position={water.position}
      scale={water.size}
      shadow={false}
    />
  );
}
