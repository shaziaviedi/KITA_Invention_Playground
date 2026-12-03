import { memo, useRef, useState } from "react";
import { TransformControls } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type { Group } from "three";
import { PartMesh } from "./PartMesh";
import { ConnectionPoints } from "./ConnectionPoints";
import { useProjectStore } from "../../state/useProjectStore";
import { placementError } from "../../editor/assembly";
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
  const [invalid, setInvalid] = useState(false);
  const selected = useProjectStore((s) => s.selectedId === part.id);
  const pending = useProjectStore((s) => s.placementKind);
  const mode = useProjectStore((s) => s.mode);
  const select = useProjectStore((s) => s.select);
  const update = useProjectStore((s) => s.updatePart);
  const currentTransform = () => ({
    position: ref.current.position.toArray() as Vec3,
    rotation: ref.current.rotation.toArray().slice(0, 3) as Vec3,
  });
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
        <ConnectionPoints part={part} />
      </group>
      {selected && !pending && (
        <TransformControls
          object={ref}
          mode={mode}
          translationSnap={EDITOR.gridStep}
          rotationSnap={EDITOR.rotationStep}
          onMouseDown={() => setInvalid(false)}
          onObjectChange={() =>
            setInvalid(
              !!placementError(
                { ...part, ...currentTransform() },
                useProjectStore.getState().project.parts,
              ),
            )
          }
          onMouseUp={() => {
            update(part.id, currentTransform());
            // Rejected edits must also restore the object mutated by TransformControls.
            const saved = useProjectStore
              .getState()
              .project.parts.find((p) => p.id === part.id)!;
            ref.current.position.set(...saved.position);
            ref.current.rotation.set(...saved.rotation);
            setInvalid(false);
          }}
        />
      )}
    </>
  );
});
