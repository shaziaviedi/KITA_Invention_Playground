import { memo } from "react";
import type { CourseDefinition } from "../../../simulation/course";
import { CourseAssets } from "./CourseAssets";
import { Treasure } from "../Treasure";
import { Water } from "./Water";
import { Island } from "./Island";
import { Dock } from "./Dock";
import { Rock } from "./Rock";
import { CurrentRegion } from "./CurrentRegion";
import { CourseMarker } from "./CourseMarker";
import type { VoyageSimulation } from "../../../simulation/engine";
import { Scenery } from "./Scenery";

export const CourseWorld = memo(function CourseWorld({
  course,
  mini,
  cargoLoaded,
  engine,
}: {
  course: CourseDefinition;
  mini: boolean;
  cargoLoaded: boolean;
  engine: VoyageSimulation | null;
}) {
  return (
    <CourseAssets>
      <Water mini={mini} engine={engine} />
      {!cargoLoaded && (
        <group position={course.cargoSpawn}>
          <Treasure />
        </group>
      )}
      {course.islands.map((island) => (
        <Island key={island.id} island={island} mini={mini} />
      ))}
      {course.docks.map((dock) => (
        <Dock key={dock.id} dock={dock} mini={mini} />
      ))}
      {course.rocks.map((rock) => (
        <Rock key={rock.id} rock={rock} mini={mini} />
      ))}
      {course.currents.map((current) => (
        <CurrentRegion
          key={current.id}
          current={current}
          mini={mini}
          engine={engine}
        />
      ))}
      {course.markers.map((marker) => (
        <CourseMarker key={marker.id} marker={marker} mini={mini} />
      ))}
      {!mini &&
        course.distantRocks.map((rock) => (
          <Rock key={rock.id} rock={rock} mini />
        ))}
      {!mini &&
        course.decorations.map((item) => <Scenery key={item.id} item={item} />)}
    </CourseAssets>
  );
});
