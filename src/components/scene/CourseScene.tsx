import { useMemo, useRef } from "react";
import type { Group } from "three";
import { SceneCanvas } from "./SceneCanvas";
import { COURSE } from "../../simulation/course";
import { launchPlacement } from "../../simulation/courseGeometry";
import { useProjectStore } from "../../state/useProjectStore";
import { palette } from "../../styles/palette";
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
  const parts = useProjectStore((s) => s.project.parts);
  const placement = useMemo(() => launchPlacement(parts), [parts]);
  const anchor = useRef<Group>(null);
  return (
    <SceneCanvas
      label="Treasure Voyage: starting island, open water, rocky passage, sideways current arrows, and destination island. No simulation is running."
      position={COURSE.camera.overviewPosition}
      projection={mini ? "orthographic" : "perspective"}
      fov={COURSE.camera.fov}
      far={COURSE.camera.far}
      quality={mini ? "preview" : "full"}
      renderMode="demand"
      sceneRadius={75}
      lighting="daylight"
    >
      <color attach="background" args={[palette.navy]} />
      <CourseWorld
        course={COURSE}
        mini={mini}
        cargoLoaded={parts.some((part) => part.kind === "treasure")}
      />
      <CourseInvention
        parts={parts}
        course={COURSE}
        offset={placement.offset}
        anchor={anchor}
        mini={mini}
      />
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
