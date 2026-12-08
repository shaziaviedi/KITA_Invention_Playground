import { useCallback, useEffect, useMemo, useState } from "react";
import { useThree, type ThreeEvent } from "@react-three/fiber";
import { getPartDefinition } from "../parts/catalog";
import { createPart, useProjectStore } from "../state/useProjectStore";
import type { PartKind, SocketEndpoint, Vec3 } from "../state/types";
import { alignToSocket, resolvePlacement } from "./assembly";
import { nearestPointerSocket, pointerPlacement } from "./placementPointer";

type PlacementPoint = { position: Vec3; target?: SocketEndpoint };
export function usePartPlacement() {
  const { gl, camera, scene } = useThree();
  const kind = useProjectStore((s) => s.placementKind);
  const autoSnap = useProjectStore((s) => s.autoSnap);
  const rotation = useProjectStore((s) => s.placementRotation);
  const project = useProjectStore((s) => s.project);
  const dragging = useProjectStore((s) => s.libraryDragging);
  const [point, setPoint] = useState<PlacementPoint | null>(null);
  useEffect(() => setPoint(null), [kind, dragging]);
  useEffect(
    () =>
      setPoint((current) => (current ? { position: current.position } : null)),
    [autoSnap],
  );
  const locate = useCallback(
    (event: { clientX: number; clientY: number }, partKind: PartKind) => {
      const state = useProjectStore.getState();
      const rect = gl.domElement.getBoundingClientRect();
      scene.updateMatrixWorld(true);
      const position = pointerPlacement(
        event,
        rect,
        camera,
        scene.children,
        partKind,
        state.placementRotation,
      );
      if (!position) return null;
      const target = state.autoSnap
        ? nearestPointerSocket(
            event,
            rect,
            camera,
            state.project,
            state.placementTargets,
          )
        : undefined;
      return { position, target };
    },
    [gl, camera, scene],
  );
  const onPlacementPoint = useCallback(
    (event: ThreeEvent<PointerEvent | MouseEvent>, place: boolean) => {
      const state = useProjectStore.getState();
      if (!state.placementKind || state.libraryDragging) return;
      const next = locate(event.nativeEvent, state.placementKind);
      setPoint(next);
      if (place && next)
        state.placePart(
          state.placementKind,
          next.position,
          state.placementRotation,
          next.target,
        );
    },
    [locate],
  );

  useEffect(() => {
    const canvas = gl.domElement;
    const dropArea = canvas.closest<HTMLElement>(".build-canvas") ?? canvas;
    const leave = () => {
      setPoint(null);
      useProjectStore.getState().previewPlacement(null);
    };
    function move(event: PointerEvent) {
      const state = useProjectStore.getState();
      if (state.libraryDragging && state.placementKind) {
        setPoint(locate(event, state.placementKind));
      }
    }
    function release(event: PointerEvent) {
      const state = useProjectStore.getState();
      if (!state.libraryDragging || !state.placementKind) return;
      const next = locate(event, state.placementKind);
      if (!next) state.endLibraryDrag();
      else if (
        !state.placePart(
          state.placementKind,
          next.position,
          state.placementRotation,
          next.target,
        )
      )
        useProjectStore
          .getState()
          .rejectDrop(useProjectStore.getState().editorMessage);
      leave();
    }
    const cancel = () => {
      useProjectStore.getState().endLibraryDrag();
      leave();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);
    dropArea.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("blur", cancel);
      dropArea.removeEventListener("pointerleave", leave);
    };
  }, [gl, locate]);

  const preview = useMemo(() => {
    if (!kind || !point) return null;
    const candidate = createPart(kind, point.position, rotation);
    return point.target && autoSnap
      ? alignToSocket(candidate, project, point.target)
      : resolvePlacement(candidate, project, autoSnap);
  }, [kind, rotation, point, project, autoSnap]);
  useEffect(() => {
    const state = useProjectStore.getState();
    if (!preview || !kind) {
      state.previewPlacement(null);
      return;
    }
    const targetPart = project.parts.find(
      (p) => p.id === preview.target?.partId,
    );
    state.previewPlacement({
      state: preview.error ? "invalid" : preview.snapped ? "snapped" : "free",
      message:
        preview.error ??
        (preview.snapped
          ? `${dragging ? "Release" : "Click"} to connect${targetPart ? ` to ${getPartDefinition(targetPart.kind).name}` : ""}`
          : `${dragging ? "Release" : "Click"} to place${autoSnap ? " · Move near a socket to connect" : " freely"}`),
      target: preview.target,
    });
  }, [preview, kind, project, dragging, autoSnap]);
  return { preview, onPlacementPoint };
}
