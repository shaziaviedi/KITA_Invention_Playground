import { useReducedMotion } from "../../../utils/useReducedMotion";
import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { OrthographicCamera, Quaternion, Vector3, type Group } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { CourseDefinition } from "../../../simulation/course";
import type { Vec3 } from "../../../state/types";
import {
  followFrame,
  overviewFrame,
  type CourseCameraMode,
} from "./cameraMath";

export function CourseCamera({
  course,
  mode,
  resetKey,
  anchor,
  inventionSize,
  mini,
}: {
  course: CourseDefinition;
  mode: CourseCameraMode;
  resetKey: number;
  anchor: RefObject<Group | null>;
  inventionSize: Vec3;
  mini: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const { camera, size, invalidate } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const worldPosition = useRef(new Vector3());
  const worldRotation = useRef(new Quaternion());
  const lookTarget = useRef(new Vector3());
  const currentFollow = useCallback(() => {
    const position = worldPosition.current;
    position.set(...course.launch.position);
    let heading = course.launch.heading;
    if (anchor.current) {
      anchor.current.getWorldPosition(position);
      anchor.current.getWorldQuaternion(worldRotation.current);
      const forward = new Vector3(0, 0, 1).applyQuaternion(
        worldRotation.current,
      );
      heading = Math.atan2(forward.x, forward.z);
    }
    return followFrame(position.toArray() as Vec3, inventionSize, heading);
  }, [anchor, course.launch, inventionSize]);
  useLayoutEffect(() => {
    const frame =
      mini || mode === "overview"
        ? overviewFrame(course, size.width, size.height)
        : currentFollow();
    camera.position.set(...frame.position);
    lookTarget.current.set(...frame.target);
    camera.lookAt(lookTarget.current);
    if (
      camera instanceof OrthographicCamera &&
      "zoom" in frame &&
      typeof frame.zoom === "number"
    )
      camera.zoom = frame.zoom;
    camera.updateProjectionMatrix();
    if (controls.current) {
      controls.current.target.copy(lookTarget.current);
      controls.current.update();
    }
    invalidate();
  }, [
    camera,
    mode,
    resetKey,
    size.width,
    size.height,
    course,
    mini,
    inventionSize,
    anchor,
    currentFollow,
    invalidate,
  ]);

  useFrame((_, delta) => {
    if (mini || mode !== "follow") return;
    const frame = currentFollow();
    const desired = new Vector3(...frame.position);
    const target = new Vector3(...frame.target);
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-8 * Math.min(delta, 0.1));
    camera.position.lerp(desired, alpha);
    lookTarget.current.lerp(target, alpha);
    camera.lookAt(lookTarget.current);
    // Static previews sleep once the camera settles.
    if (
      camera.position.distanceToSquared(desired) > 0.0001 ||
      lookTarget.current.distanceToSquared(target) > 0.0001
    )
      invalidate();
  });
  return !mini && mode !== "follow" ? (
    <OrbitControls
      ref={controls}
      makeDefault
      minDistance={8}
      maxDistance={430}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI / 2.05}
      enableDamping={!reducedMotion}
    />
  ) : null;
}
