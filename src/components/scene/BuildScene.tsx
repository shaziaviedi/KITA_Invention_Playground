import { useRef } from 'react';
import { Grid, OrbitControls, TransformControls } from '@react-three/drei';
import type { Group } from 'three';
import { MathUtils } from 'three';
import { SceneCanvas } from './SceneCanvas';
import { PartMesh } from './PartMesh';
import { useProjectStore } from '../../state/useProjectStore';
import type { InventionPart, Vec3 } from '../../state/types';
function EditablePart({ part }: { part: InventionPart }) {
  const ref = useRef<Group>(null!);
  const selected = useProjectStore(s => s.selectedId === part.id);
  const select = useProjectStore(s => s.select);
  const mode = useProjectStore(s => s.mode);
  const update = useProjectStore(s => s.updatePart);
  const partGroup = <group ref={ref} position={part.position} rotation={part.rotation} onClick={event => { event.stopPropagation(); select(part.id); }}><PartMesh kind={part.kind} color={part.color} selected={selected} /></group>;
  if (!selected) return partGroup;
  return <>{partGroup}<TransformControls object={ref} mode={mode} translationSnap={0.25} rotationSnap={Math.PI / 12} onMouseUp={() => {
    if (!ref.current) return;
    const p = ref.current.position;
    const r = ref.current.rotation;
    const position: Vec3 = [MathUtils.clamp(p.x, -12, 12), MathUtils.clamp(p.y, 0.1, 12), MathUtils.clamp(p.z, -12, 12)];
    const rotation: Vec3 = [r.x, r.y, r.z];
    if ([...position, ...rotation].some((n, i) => Math.abs(n - [...part.position, ...part.rotation][i]) > 0.0001)) update(part.id, { position, rotation });
    p.set(...position);
  }} /></>;
}
export function BuildScene({ resetKey }: { resetKey: number }) {
  const parts = useProjectStore(s => s.project.parts);
  const select = useProjectStore(s => s.select);
  return <SceneCanvas label="Interactive 3D invention workspace. Select a part, then use its handles to move or rotate it." zoom={46} position={[10, 9, 11]} onMiss={() => select(null)}>
    <color attach="background" args={['#eeeae2']} />
    <Grid position={[0, -0.02, 0]} args={[24, 24]} cellSize={0.5} cellThickness={0.6} cellColor="#d4cfc4" sectionSize={2} sectionThickness={0.9} sectionColor="#bcb8ad" fadeDistance={35} infiniteGrid />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow><planeGeometry args={[200, 200]} /><shadowMaterial transparent opacity={0.15} /></mesh>
    {parts.map(part => <EditablePart key={part.id} part={part} />)}
    <OrbitControls key={resetKey} makeDefault minZoom={18} maxZoom={100} minPolarAngle={0.1} maxPolarAngle={Math.PI / 2.1} target={[0, 0, 0]} />
  </SceneCanvas>;
}
