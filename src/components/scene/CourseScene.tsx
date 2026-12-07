import { useSimulationStore } from "../../state/useSimulationStore";
import { SimulatedInvention } from "./course/SimulatedInvention";
import { useMemo, useRef } from "react";
import type { Group } from "three";
import { SceneCanvas } from "./SceneCanvas";
import { COURSE } from "../../simulation/course";
import { launchPlacement } from "../../simulation/courseGeometry";
import { useProjectStore } from "../../state/useProjectStore";
import { palette } from "../../styles/palette";
import { CourseAtmosphere } from "./course/CourseAtmosphere";
import { CourseWorld } from "./course/CourseWorld";
import { CourseCamera } from "./course/CourseCamera";
import { CourseInvention } from "./course/CourseInvention";
import type { CourseCameraMode } from "./course/cameraMath";

export function CourseScene({
  mini = false,
  cameraMode = "overview",
  resetKey = 0,
}: {
  mini?: boolean;
  cameraMode?: CourseCameraMode;
  resetKey?: number;
}) {
  const status = useSimulationStore((s) => s.status);
  const activeEngine = useSimulationStore((s) => s.engine);
  const engine = mini ? null : activeEngine;
  const parts = useProjectStore((s) => s.project.parts);
  const placement = useMemo(() => launchPlacement(parts), [parts]);
  const anchor = useRef<Group>(null);
  return (
    <SceneCanvas
      label="Treasure Voyage: starting island, open water, rocky passage, sideways current arrows, and destination island. Steer your invention from the starting island to the destination."
      position={COURSE.camera.overviewPosition}
      projection={mini ? "orthographic" : "perspective"}
      fov={COURSE.camera.fov}
      far={COURSE.camera.far}
      quality={mini ? "preview" : "full"}
      renderMode={engine && status === "running" ? "always" : "demand"}
      sceneRadius={75}
      lighting="daylight"
    >
      <color
        attach="background"
        args={[mini ? palette.navy : palette["ocean-sky"]]}
      />
      {!mini && <CourseAtmosphere />}
      <CourseWorld
        course={COURSE}
        engine={engine}
        mini={mini}
        cargoLoaded={parts.some((part) => part.kind === "treasure")}
      />
      {engine ? (
        <SimulatedInvention engine={engine} anchor={anchor} />
      ) : (
        <CourseInvention
          parts={parts}
          course={COURSE}
          offset={placement.offset}
          anchor={anchor}
          mini={mini}
        />
      )}
      <CourseCamera
        course={COURSE}
        mode={cameraMode}
        resetKey={resetKey}
        anchor={anchor}
        inventionSize={placement.size}
        mini={mini}
      />
    </SceneCanvas>
  );
}
