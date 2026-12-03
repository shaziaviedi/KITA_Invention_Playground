import { useProjectStore } from "../../state/useProjectStore";
import { getPartDefinition } from "../../parts/catalog";
import { palette } from "../../styles/palette";
import type { InventionPart } from "../../state/types";

export function ConnectionPoints({ part }: { part: InventionPart }) {
  const connections = useProjectStore((s) => s.project.connections);
  const pending = useProjectStore((s) => s.placementKind);
  const targets = useProjectStore((s) => s.placementTargets);
  const attach = useProjectStore((s) => s.placeAtSocket);
  const selected = useProjectStore((s) => s.selectedId === part.id);
  if (!selected && !pending) return null;
  const sourceTypes =
    pending && getPartDefinition(pending).sockets.map((s) => s.kind);
  return (
    <group>
      {getPartDefinition(part.kind).sockets.map((socket) => {
        const occupied = connections.some((c) =>
          [c.a, c.b].some(
            (e) => e.partId === part.id && e.socketId === socket.id,
          ),
        );
        const compatible =
          !pending || (sourceTypes && sourceTypes.includes(socket.kind));
        if (
          pending &&
          !targets.some(
            (target) =>
              target.partId === part.id && target.socketId === socket.id,
          )
        )
          return null;
        const color = occupied
          ? palette.success
          : !compatible
            ? palette.rock
            : socket.kind === "drive"
              ? palette.orchid
              : socket.kind === "cargo"
                ? palette.violet
                : palette.honeycomb;
        return (
          <mesh
            key={socket.id}
            position={socket.position}
            userData={{ socketPoint: true }}
            renderOrder={5}
            onClick={(e) => {
              e.stopPropagation();
              if (pending) attach({ partId: part.id, socketId: socket.id });
            }}
          >
            <sphereGeometry
              args={[pending && compatible && !occupied ? 0.1 : 0.065, 12, 12]}
            />
            <meshBasicMaterial color={color} depthTest={false} />
          </mesh>
        );
      })}
    </group>
  );
}
