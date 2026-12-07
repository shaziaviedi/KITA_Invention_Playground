import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Group } from "three";
import type { VoyageSimulation } from "../../../simulation/engine";
import { METERS_PER_UNIT } from "../../../parts/catalog";
import { useSimulationStore } from "../../../state/useSimulationStore";
import { PartMesh } from "../PartMesh";
export function SimulatedInvention({
  engine,
  anchor,
}: {
  engine: VoyageSimulation;
  anchor: RefObject<Group | null>;
}) {
  const roots = useRef<(Group | null)[]>([]);
  useFrame((_, delta) => {
    const session = useSimulationStore.getState();
    if (session.engine !== engine) return;
    session.advance(delta);
    engine.groups.forEach((group, i) => {
      const root = roots.current[i];
      if (!root) return;
      const p = group.body.translation();
      root.position.set(
        p.x / METERS_PER_UNIT,
        p.y / METERS_PER_UNIT,
        p.z / METERS_PER_UNIT,
      );
      root.quaternion.copy(group.body.rotation());
      root.updateMatrixWorld();
    });
  }, -2);
  return (
    <>
      {engine.groups.map((group, i) => (
        <group
          key={group.body.handle}
          ref={(root) => {
            roots.current[i] = root;
            if (group === engine.primary) anchor.current = root;
          }}
        >
          <group position={engine.prepared.offset}>
            {group.parts.map((part) => (
              <group
                key={part.id}
                position={part.position}
                rotation={part.rotation}
              >
                <PartMesh kind={part.kind} color={part.color} />
              </group>
            ))}
          </group>
        </group>
      ))}
    </>
  );
}
