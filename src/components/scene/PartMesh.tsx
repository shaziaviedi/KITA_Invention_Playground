import { useMemo } from 'react';
import { ExtrudeGeometry, Shape } from 'three';
import { RoundedBox } from '@react-three/drei';
import { getPartDefinition } from '../../parts/catalog';
import type { PartKind } from '../../state/types';
export function PartMesh({ kind, color, selected = false }: { kind: PartKind; color?: string; selected?: boolean }) {
  const definition = getPartDefinition(kind);
  const wedge = useMemo(() => {
    const shape = new Shape(); shape.moveTo(-0.65, -0.45); shape.lineTo(0.65, -0.45); shape.lineTo(-0.65, 0.45); shape.closePath();
    const geometry = new ExtrudeGeometry(shape, { depth: 1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 2, steps: 1 });
    geometry.translate(0, 0, -0.5); return geometry;
  }, []);
  const material = <meshStandardMaterial color={color ?? definition.color} roughness={0.8} metalness={0.02} emissive={selected ? '#203864' : '#000000'} emissiveIntensity={selected ? 0.17 : 0} />;
  if (kind === 'block' || kind === 'panel') return <RoundedBox args={definition.size} radius={0.06} smoothness={3} castShadow receiveShadow>{material}</RoundedBox>;
  return <mesh castShadow receiveShadow geometry={kind === 'wedge' ? wedge : undefined} rotation={kind === 'ring' ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
    {kind === 'sphere' && <sphereGeometry args={[0.5, 32, 24]} />}
    {kind === 'cylinder' && <cylinderGeometry args={[0.35, 0.35, 1.4, 32]} />}
    {kind === 'ring' && <torusGeometry args={[0.45, 0.15, 16, 40]} />}
    {material}
  </mesh>;
}
