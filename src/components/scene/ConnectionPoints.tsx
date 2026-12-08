import { Billboard } from "@react-three/drei";
import { socketsCompatible, endpointKey } from "../../editor/assembly";
import { useProjectStore } from "../../state/useProjectStore";
import { getPartDefinition, partDisplayColor } from "../../parts/catalog";
import { palette } from "../../styles/palette";
import type { InventionPart } from "../../state/types";

export function ConnectionPoints({ part }: { part: InventionPart }) {
  const autoSnap = useProjectStore((s) => s.autoSnap);
  const connections = useProjectStore((s) => s.project.connections);
  const pending = useProjectStore((s) => s.placementKind);
  const targets = useProjectStore((s) => s.placementTargets);
  const attach = useProjectStore((s) => s.placeAtSocket);
  const active = useProjectStore((s) => s.placementFeedback?.target);
  if (!autoSnap || !pending) return null;
  const sources = getPartDefinition(pending).sockets;
  const surfaceColor = partDisplayColor(part.kind, part.color);
  return (
    <group>
      {getPartDefinition(part.kind).sockets.map((socket) => {
        const occupied = connections.some((c) =>
          [c.a, c.b].some(
            (e) => e.partId === part.id && e.socketId === socket.id,
          ),
        );
        if (!sources.some((source) => socketsCompatible(source, socket)))
          return null;
        const available = targets.some(
          (target) =>
            target.partId === part.id && target.socketId === socket.id,
        );
        const highlighted =
          !!active &&
          endpointKey(active) ===
            endpointKey({ partId: part.id, socketId: socket.id });
        const color = occupied
          ? palette.success
          : !available
            ? palette.muted
            : socket.kind === "drive"
              ? palette.orchid
              : socket.kind === "cargo"
                ? palette.violet
                : surfaceColor === palette.cyan
                  ? palette.honeycomb
                  : palette.cyan;
        return (
          <group
            key={socket.id}
            position={socket.position}
            userData={{ socketPoint: true }}
          >
            <mesh raycast={() => null} renderOrder={5}>
              <sphereGeometry args={[available ? 0.12 : 0.055, 12, 12]} />
              <meshBasicMaterial color={color} depthTest={false} />
            </mesh>
            <Billboard>
              <mesh raycast={() => null} renderOrder={6}>
                <ringGeometry
                  args={
                    highlighted
                      ? [0.22, 0.27, 24]
                      : available
                        ? [0.17, 0.2, 24]
                        : [0.075, 0.1, 16]
                  }
                />
                <meshBasicMaterial
                  color={
                    highlighted
                      ? palette.turquoise
                      : available
                        ? surfaceColor === palette.cyan
                          ? palette.honeycomb
                          : palette.cyan
                        : palette.muted
                  }
                  depthTest={false}
                />
              </mesh>
            </Billboard>
            {available && !occupied && (
              <mesh
                userData={{ socketPoint: true }}
                onClick={(event) => {
                  event.stopPropagation();
                  if (
                    useProjectStore.getState().autoSnap &&
                    event.delta <= 4 &&
                    !useProjectStore.getState().libraryDragging
                  )
                    attach({ partId: part.id, socketId: socket.id });
                }}
                renderOrder={4}
              >
                <sphereGeometry args={[0.32, 12, 12]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
