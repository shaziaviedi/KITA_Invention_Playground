import { memo, useEffect, useRef, useState } from "react";
import { TransformControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import type { Group } from "three";
import { SelectionOutline } from "./SelectionOutline";
import { PartMesh } from "./PartMesh";
import { ConnectionPoints } from "./ConnectionPoints";
import { useProjectStore } from "../../state/useProjectStore";
import { connectedPartIds, type PlacementResult } from "../../editor/assembly";
import {
  moveConnectedParts,
  resolveConnectedTransform,
} from "../../editor/connectedTransforms";
import { palette } from "../../styles/palette";
import { EDITOR } from "../../editor/config";
import type { InventionPart, Vec3 } from "../../state/types";

export const EditablePart = memo(function EditablePart({
  part,
  onPlacementPoint,
}: {
  part: InventionPart;
  onPlacementPoint: (
    event: ThreeEvent<PointerEvent | MouseEvent>,
    place: boolean,
  ) => void;
}) {
  const ref = useRef<Group>(null!);
  const { scene, invalidate } = useThree();
  const dragging = useRef(false);
  const syncObjects = (parts: InventionPart[], skipSelected = false) => {
    const byId = new Map(parts.map((p) => [p.id, p]));
    scene.traverse((object) => {
      if (skipSelected && object === ref.current) return;
      const saved = byId.get(object.userData.partId);
      if (!saved) return;
      object.position.set(...saved.position);
      object.rotation.set(...saved.rotation);
    });
    invalidate();
  };
  const [invalid, setInvalid] = useState(false);
  const [snapPreview, setSnapPreview] = useState<PlacementResult | null>(null);
  const autoSnap = useProjectStore((s) => s.autoSnap);
  useEffect(() => setSnapPreview(null), [autoSnap]);
  const selected = useProjectStore((s) => s.selectedId === part.id);
  const pending = useProjectStore((s) => s.placementKind);
  const mode = useProjectStore((s) => s.mode);
  const select = useProjectStore((s) => s.select);
  const update = useProjectStore((s) => s.updatePart);
  const currentTransform = () => ({
    position: ref.current.position.toArray() as Vec3,
    rotation: ref.current.rotation.toArray().slice(0, 3) as Vec3,
  });
  const previewIds =
    autoSnap && snapPreview
      ? connectedPartIds(part.id, useProjectStore.getState().project)
      : null;
  if (previewIds && snapPreview?.assembly) {
    const originals = useProjectStore.getState().project.parts;
    for (const next of snapPreview.assembly.parts) {
      const previous = originals.find((p) => p.id === next.id);
      if (
        previous &&
        (next.position.some(
          (n, i) => Math.abs(n - previous.position[i]) > 1e-8,
        ) ||
          next.rotation.some(
            (n, i) => Math.abs(n - previous.rotation[i]) > 1e-8,
          ))
      )
        previewIds.add(next.id);
    }
  }
  return (
    <>
      <group
        ref={ref}
        position={part.position}
        rotation={part.rotation}
        userData={{ partId: part.id }}
        onPointerMove={(event) => {
          if (pending) {
            event.stopPropagation();
            onPlacementPoint(event, false);
          }
        }}
        onClick={(event) => {
          event.stopPropagation();
          if (event.delta > 4) return;
          if (pending) onPlacementPoint(event, true);
          else select(part.id);
        }}
      >
        <PartMesh
          kind={part.kind}
          color={part.color}
          selected={selected}
          invalid={invalid}
        />
        {selected && !pending && <SelectionOutline kind={part.kind} />}
        <ConnectionPoints part={part} />
      </group>
      {autoSnap &&
        selected &&
        !pending &&
        snapPreview?.snapped &&
        snapPreview.assembly?.parts
          .filter((p) => previewIds?.has(p.id))
          .map((p) => (
            <group
              key={`snap-${p.id}`}
              position={p.position}
              rotation={p.rotation}
              raycast={() => null}
            >
              <PartMesh kind={p.kind} color={palette.success} opacity={0.35} />
            </group>
          ))}
      {selected && !pending && (
        <TransformControls
          object={ref}
          mode={mode}
          translationSnap={EDITOR.gridStep}
          rotationSnap={EDITOR.rotationStep}
          onMouseDown={() => {
            dragging.current = true;
            setInvalid(false);
            setSnapPreview(null);
          }}
          onObjectChange={() => {
            if (!dragging.current) return;
            const assembly = useProjectStore.getState().project;
            const transformed = currentTransform();
            syncObjects(
              moveConnectedParts(assembly, part.id, transformed).parts,
              true,
            );
            const preview = resolveConnectedTransform(
              assembly,
              part.id,
              transformed,
              useProjectStore.getState().autoSnap,
            );
            setInvalid(!!preview.error);
            setSnapPreview(preview.snapped ? preview : null);
          }}
          onMouseUp={() => {
            dragging.current = false;
            setSnapPreview(null);
            update(part.id, currentTransform());
            syncObjects(useProjectStore.getState().project.parts);
            setInvalid(false);
          }}
        />
      )}
    </>
  );
});
