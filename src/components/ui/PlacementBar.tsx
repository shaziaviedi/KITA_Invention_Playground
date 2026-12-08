import { SelectControl } from "./SelectControl";
import { RotateCw, X, MousePointer2 } from "lucide-react";
import { getPartDefinition } from "../../parts/catalog";
import { useProjectStore } from "../../state/useProjectStore";
import { endpointKey } from "../../editor/assembly";
import type { SocketEndpoint } from "../../state/types";

export function PlacementBar() {
  const autoSnap = useProjectStore((s) => s.autoSnap);
  const kind = useProjectStore((s) => s.placementKind);
  const parts = useProjectStore((s) => s.project.parts);
  const available = useProjectStore((s) => s.placementTargets);
  const rotate = useProjectStore((s) => s.rotatePlacement);
  const cancel = useProjectStore((s) => s.beginPlacement);
  const add = useProjectStore((s) => s.addPart);
  const attach = useProjectStore((s) => s.placeAtSocket);
  if (!kind) return null;
  const definition = getPartDefinition(kind);
  const targets = available.map((endpoint) => {
    const index = parts.findIndex((part) => part.id === endpoint.partId);
    return {
      endpoint,
      label: `${getPartDefinition(parts[index].kind).name} ${index + 1} — ${endpoint.socketId}`,
    };
  });
  return (
    <div className="placement-bar">
      <span>
        <MousePointer2 size={17} />
        <strong>Place {definition.name}</strong>
      </span>
      <div className="placement-actions">
        <button onClick={rotate} title="Rotate placement 90° (R)">
          <RotateCw size={15} />
          90°
        </button>
        <button onClick={() => add(kind)}>Place on grid</button>
        {autoSnap && !!targets.length && (
          <SelectControl
            aria-label="Attach new part to a free socket"
            value=""
            onChange={(event) =>
              attach(JSON.parse(event.target.value) as SocketEndpoint)
            }
          >
            <option value="" disabled>
              Connect to…
            </option>
            {targets.map((target) => (
              <option
                key={endpointKey(target.endpoint)}
                value={JSON.stringify(target.endpoint)}
              >
                {target.label}
              </option>
            ))}
          </SelectControl>
        )}
        <button onClick={() => cancel(null)} aria-label="Cancel placement">
          <X size={17} />
        </button>
      </div>
      <p>
        {autoSnap
          ? "Bring it near a matching socket to snap. Turquoise fits; peach needs more space."
          : "Snap is off. Place pieces freely; peach needs more space."}
      </p>
    </div>
  );
}
