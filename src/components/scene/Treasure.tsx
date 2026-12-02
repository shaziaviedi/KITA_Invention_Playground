import { RoundedBox } from '@react-three/drei';
export function Treasure() {
  return <group>
    <RoundedBox args={[0.85, 0.55, 0.65]} radius={0.06} castShadow><meshStandardMaterial color="#b97c44" roughness={0.8} /></RoundedBox>
    <mesh position={[0, 0.27, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.325, 0.325, 0.85, 24, 1, false, 0, Math.PI]} /><meshStandardMaterial color="#F5BE60" /></mesh>
    {[-0.28, 0.28].map(x => <mesh key={x} position={[x, 0.04, 0.335]}><boxGeometry args={[0.08, 0.48, 0.025]} /><meshStandardMaterial color="#F5BE60" /></mesh>)}
    <mesh position={[0, 0.08, 0.36]}><boxGeometry args={[0.15, 0.16, 0.05]} /><meshStandardMaterial color="#423831" /></mesh>
  </group>;
}
