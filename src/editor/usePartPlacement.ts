import { useCallback, useEffect, useMemo, useState } from "react";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import { Plane, Raycaster, Vector2, Vector3, type Object3D } from "three";
import { isPartKind } from "../parts/catalog";
import { createPart, useProjectStore } from "../state/useProjectStore";
import type { PartKind, Vec3 } from "../state/types";
import { placementCenter, resolvePlacement } from "./assembly";
import { EDITOR } from "./config";

function belongsToPart(object: Object3D | null): boolean {
  for (let current = object; current; current = current.parent) {
    if (current.userData.partId) return true;
  }
  return false;
}
export function usePartPlacement() {
  const { gl, camera, scene } = useThree();
  const kind = useProjectStore((s) => s.placementKind);
  const autoSnap = useProjectStore((s) => s.autoSnap);
  const rotation = useProjectStore((s) => s.placementRotation);
  const project = useProjectStore((s) => s.project);
  const [position, setPosition] = useState<Vec3 | null>(null);
  useEffect(() => setPosition(null), [kind]);

  const onPlacementPoint = useCallback(
    (event: ThreeEvent<PointerEvent | MouseEvent>, place: boolean) => {
      const state = useProjectStore.getState();
      if (!state.placementKind) return;
      const normal =
        event.face?.normal
          .clone()
          .transformDirection(event.object.matrixWorld) ?? new Vector3(0, 1, 0);
      const next = placementCenter(
        event.point,
        normal,
        state.placementKind,
        state.placementRotation,
      );
      setPosition(next);
      if (place) state.placePart(state.placementKind, next);
    },
    [],
  );

  useEffect(() => {
    const canvas = gl.domElement;
    const raycaster = new Raycaster();
    const floor = new Plane(new Vector3(0, 1, 0), 0);
    function screenPlacement(event: DragEvent, partKind: PartKind) {
      const rect = canvas.getBoundingClientRect();
      raycaster.setFromCamera(
        new Vector2(
          ((event.clientX - rect.left) / rect.width) * 2 - 1,
          (-(event.clientY - rect.top) / rect.height) * 2 + 1,
        ),
        camera,
      );
      const hit = raycaster
        .intersectObjects(scene.children, true)
        .find(
          (intersection) =>
            !intersection.object.userData.socketPoint &&
            belongsToPart(intersection.object),
        );
      const point =
        hit?.point ?? raycaster.ray.intersectPlane(floor, new Vector3());
      if (!point) return null;
      const normal =
        hit?.face?.normal.clone().transformDirection(hit.object.matrixWorld) ??
        new Vector3(0, 1, 0);
      return placementCenter(
        point,
        normal,
        partKind,
        useProjectStore.getState().placementRotation,
      );
    }
    function dragOver(event: DragEvent) {
      if (!event.dataTransfer?.types.includes(EDITOR.dragMime)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
      const pending = useProjectStore.getState().placementKind;
      if (pending) setPosition(screenPlacement(event, pending));
    }
    function drop(event: DragEvent) {
      const value = event.dataTransfer?.getData(EDITOR.dragMime);
      if (!isPartKind(value)) return;
      event.preventDefault();
      const next = screenPlacement(event, value);
      if (next) useProjectStore.getState().placePart(value, next);
    }
    canvas.addEventListener("dragover", dragOver);
    canvas.addEventListener("drop", drop);
    return () => {
      canvas.removeEventListener("dragover", dragOver);
      canvas.removeEventListener("drop", drop);
    };
  }, [gl, camera, scene]);

  const preview = useMemo(() => {
    if (!kind) return null;
    const point =
      position ??
      placementCenter(new Vector3(), new Vector3(0, 1, 0), kind, rotation);
    return resolvePlacement(
      createPart(kind, point, rotation),
      project,
      autoSnap,
    );
  }, [kind, rotation, position, project, autoSnap]);
  return { preview, onPlacementPoint };
}
