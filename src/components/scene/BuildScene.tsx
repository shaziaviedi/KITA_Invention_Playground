import { Grid, OrbitControls } from "@react-three/drei";
import { MOUSE } from "three";
import { SceneCanvas } from "./SceneCanvas";
import { PartMesh } from "./PartMesh";
import { EditablePart } from "./EditablePart";
import { useProjectStore } from "../../state/useProjectStore";
import { usePartPlacement } from "../../editor/usePartPlacement";
import { palette } from "../../styles/palette";

function BuildContents() {
  const autoSnap = useProjectStore((s) => s.autoSnap);
  const parts = useProjectStore((s) => s.project.parts);
  const pending = useProjectStore((s) => s.placementKind);
  const { preview, onPlacementPoint } = usePartPlacement();
  return (
    <>
      <color attach="background" args={[palette.slate]} />
      <Grid
        position={[0, -0.012, 0]}
        args={[24, 24]}
        cellSize={0.5}
        cellThickness={0.85}
        cellColor={palette.jade}
        sectionSize={2}
        sectionThickness={1.25}
        sectionColor={palette.violet}
        fadeDistance={75}
        infiniteGrid
      />
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onPointerMove={(event) => {
          if (pending) onPlacementPoint(event, false);
        }}
        onClick={(event) => {
          if (pending && event.delta < 4) {
            event.stopPropagation();
            onPlacementPoint(event, true);
          }
        }}
      >
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial
          color={palette.navy}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>
      {parts.map((part) => (
        <EditablePart
          key={part.id}
          part={part}
          onPlacementPoint={onPlacementPoint}
        />
      ))}
      {autoSnap &&
        preview?.snapped &&
        preview.assembly?.parts
          .filter(
            (p) =>
              p.id !== preview.part.id &&
              parts.some(
                (original) =>
                  original.id === p.id &&
                  original.position.some(
                    (n, i) => Math.abs(n - p.position[i]) > 1e-6,
                  ),
              ),
          )
          .map((p) => (
            <group
              key={`lift-${p.id}`}
              position={p.position}
              rotation={p.rotation}
              raycast={() => null}
            >
              <PartMesh kind={p.kind} color={palette.success} opacity={0.35} />
            </group>
          ))}
      {preview && (
        <group
          position={preview.part.position}
          rotation={preview.part.rotation}
          raycast={() => null}
        >
          <PartMesh
            kind={preview.part.kind}
            color={autoSnap && preview.snapped ? palette.success : undefined}
            invalid={!!preview.error}
            opacity={0.5}
          />
        </group>
      )}
      <OrbitControls
        makeDefault
        enabled={!pending}
        minZoom={18}
        maxZoom={100}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI / 2.1}
        mouseButtons={{
          LEFT: MOUSE.ROTATE,
          MIDDLE: MOUSE.DOLLY,
          RIGHT: MOUSE.PAN,
        }}
        target={[0, 0, 0]}
      />
    </>
  );
}
export function BuildScene() {
  const autoSnap = useProjectStore((s) => s.autoSnap);
  const select = useProjectStore((s) => s.select);
  return (
    <SceneCanvas
      label={`Interactive 3D construction workspace. Click to place; select a piece to move or rotate it. ${autoSnap ? "Matching socket markers appear while placing." : "Snap is off. Place pieces freely."}`}
      zoom={46}
      renderMode="demand"
      position={[10, 9, 11]}
      onMiss={() => {
        if (!useProjectStore.getState().placementKind) select(null);
      }}
    >
      <BuildContents />
    </SceneCanvas>
  );
}
