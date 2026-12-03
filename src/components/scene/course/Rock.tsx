import type { RockDefinition } from "../../../simulation/course";
import { CourseMesh } from "./CourseAssets";

export function Rock({ rock, mini }: { rock: RockDefinition; mini: boolean }) {
  return (
    <group position={rock.position} rotation={rock.rotation}>
      <CourseMesh
        shape="rock"
        shade="stone"
        scale={rock.size.map((n) => n / 2) as [number, number, number]}
      />
      {!mini && (
        <CourseMesh
          shape="rock"
          shade="peach"
          position={[
            rock.size[0] * 0.28,
            -rock.position[1],
            rock.size[2] * 0.25,
          ]}
          scale={[rock.size[0] * 0.15, 0.25, rock.size[2] * 0.14]}
        />
      )}
    </group>
  );
}
