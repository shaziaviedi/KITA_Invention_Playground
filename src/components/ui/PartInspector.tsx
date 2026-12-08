import { SelectControl } from "./SelectControl";
import { useEffect, useState } from "react";
import { Link2, Unlink, Zap, RotateCw, X } from "lucide-react";
import { getPartDefinition, METERS_PER_UNIT } from "../../parts/catalog";
import { useProjectStore } from "../../state/useProjectStore";
import { poweredPropeller } from "../../editor/assembly";
import type { Vec3 } from "../../state/types";

function TransformField({
  label,
  value,
  step,
  onCommit,
}: {
  label: string;
  value: number;
  step: number;
  onCommit: (value: number) => void;
}) {
  const rounded = Number(value.toFixed(3));
  const [draft, setDraft] = useState(String(rounded));
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (!focused) setDraft(String(rounded));
  }, [rounded, focused]);
  return (
    <input
      type="number"
      aria-label={label}
      step={step}
      value={draft}
      onFocus={() => setFocused(true)}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={(event) => {
        const text = event.currentTarget.value;
        if (text.trim() && Number.isFinite(Number(text)))
          onCommit(Number(text));
        setFocused(false);
        setDraft(String(rounded));
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") {
          event.currentTarget.value = String(rounded);
          setDraft(String(rounded));
          event.currentTarget.blur();
        }
      }}
    />
  );
}
export function PartInspector() {
  const project = useProjectStore((s) => s.project);
  const selectedId = useProjectStore((s) => s.selectedId);
  const mode = useProjectStore((s) => s.mode);
  const select = useProjectStore((s) => s.select);
  const update = useProjectStore((s) => s.updatePart);
  const setProperties = useProjectStore((s) => s.setProperties);
  const disconnect = useProjectStore((s) => s.disconnectSelected);
  const part = project.parts.find((p) => p.id === selectedId);
  const definition = part && getPartDefinition(part.kind);
  const links = project.connections.filter(
    (c) => c.a.partId === selectedId || c.b.partId === selectedId,
  );
  const motor = part && poweredPropeller(part.id, project);
  function transform(
    field: "position" | "rotation",
    axis: number,
    value: number,
  ) {
    if (!part) return;
    const next = [...part[field]] as Vec3;
    next[axis] = field === "rotation" ? (value * Math.PI) / 180 : value;
    update(part.id, { [field]: next });
  }
  if (!project.parts.length) return null;
  return (
    <section className="part-inspector" aria-label="Piece properties">
      <div className="inspector-heading">
        <h2>{definition?.name ?? "Select a piece"}</h2>
        <SelectControl
          aria-label="Select an existing component"
          value={selectedId ?? ""}
          onChange={(event) => select(event.target.value || null)}
        >
          <option value="">Select a piece</option>
          {project.parts.map((p, index) => (
            <option key={p.id} value={p.id}>
              {getPartDefinition(p.kind).name} {index + 1}
            </option>
          ))}
        </SelectControl>
      </div>
      {part && definition && (
        <>
          <div className="selected-piece-actions">
            <button
              className="button button-outline"
              onClick={() =>
                update(part.id, {
                  rotation: [
                    part.rotation[0],
                    part.rotation[1] + Math.PI / 2,
                    part.rotation[2],
                  ],
                })
              }
            >
              <RotateCw size={16} /> Turn 90°
            </button>
            <button className="text-button" onClick={() => select(null)}>
              <X size={16} /> Deselect
            </button>
          </div>
          <p className="settings-note">
            {mode === "rotate"
              ? "Drag a ring to turn linked pieces together"
              : "Drag an arrow to move linked pieces together"}
          </p>
          <details className="transform-details">
            <summary>Fine adjustments</summary>
            <div className="inspector-transforms">
              {(["position", "rotation"] as const).map((field) => (
                <fieldset key={field}>
                  <legend>
                    {field === "position"
                      ? "Position · 10 cm units"
                      : "Rotation · degrees"}
                  </legend>
                  {["X", "Y", "Z"].map((axis, i) => (
                    <label key={axis}>
                      {axis}
                      <TransformField
                        key={`${part.id}-${field}-${axis}`}
                        label={`${axis} ${field}${field === "rotation" ? " in degrees" : ""}`}
                        value={
                          field === "rotation"
                            ? (part.rotation[i] * 180) / Math.PI
                            : part.position[i]
                        }
                        step={field === "rotation" ? 15 : 0.25}
                        onCommit={(value) => transform(field, i, value)}
                      />
                    </label>
                  ))}
                </fieldset>
              ))}
            </div>
          </details>
          <div className="connection-summary">
            <span>
              <Link2 size={15} />
              {links.length} {links.length === 1 ? "connection" : "connections"}
            </span>
            {!!links.length && (
              <button className="text-button" onClick={disconnect}>
                <Unlink size={13} />
                Detach piece
              </button>
            )}
          </div>
          {!!links.length && (
            <ul className="connection-list">
              {links.map((link) => {
                const endpoint = link.a.partId === part.id ? link.b : link.a;
                const other = project.parts.find(
                  (p) => p.id === endpoint.partId,
                )!;
                return (
                  <li key={link.id}>
                    <button onClick={() => select(other.id)}>
                      {getPartDefinition(other.kind).name} ·{" "}
                      {endpoint.socketId === "drive"
                        ? "power"
                        : endpoint.socketId}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {definition.functional.role === "cargo" && (
            <p className="cargo-status">
              {links.some((link) => link.kind === "cargo")
                ? "Treasure secured"
                : "Connect to a cargo holder to secure the treasure"}
            </p>
          )}
          <details className="property-details" key={part.id}>
            <summary>Part properties</summary>
            <dl className="component-facts">
              <div>
                <dt>Mass</dt>
                <dd>{Math.round(definition.mass * 1000)} g</dd>
              </div>
              <div>
                <dt>Volume</dt>
                <dd>{(definition.volume * 1000).toFixed(2)} L</dd>
              </div>
              <div>
                <dt>Material</dt>
                <dd>{definition.material.name}</dd>
              </div>
              <div>
                <dt>Size</dt>
                <dd>
                  {definition.size
                    .map((n) => Number((n * METERS_PER_UNIT * 100).toFixed(1)))
                    .join(" × ")}{" "}
                  cm
                </dd>
              </div>
            </dl>
            {definition.functional.role === "power" && (
              <div className="functional-settings">
                <label>
                  <input
                    type="checkbox"
                    checked={part.properties.enabled}
                    onChange={(event) =>
                      setProperties(part.id, { enabled: event.target.checked })
                    }
                  />
                  Power enabled
                </label>
                <label>
                  Power · {Math.round(part.properties.powerLevel * 100)}%
                  <input
                    aria-label="Power level"
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={part.properties.powerLevel}
                    onChange={(event) =>
                      setProperties(part.id, {
                        powerLevel: Number(event.target.value),
                      })
                    }
                  />
                </label>
                <p>Connect a propeller to the rose dot</p>
              </div>
            )}
            {definition.functional.role === "thrust" && (
              <p className="power-status">
                <Zap size={15} />
                {motor
                  ? "Power connected"
                  : "Connect to an enabled power module"}
              </p>
            )}
            {definition.functional.role === "steering" && (
              <div className="functional-settings">
                <label>
                  Steering ·{" "}
                  {Math.round((part.properties.steeringAngle * 180) / Math.PI)}°
                  <input
                    type="range"
                    aria-label="Rudder steering angle"
                    min="-45"
                    max="45"
                    step="5"
                    value={(part.properties.steeringAngle * 180) / Math.PI}
                    onChange={(event) =>
                      setProperties(part.id, {
                        steeringAngle:
                          (Number(event.target.value) * Math.PI) / 180,
                      })
                    }
                  />
                </label>
              </div>
            )}
            {["power", "thrust", "steering"].includes(
              definition.functional.role,
            ) && (
              <p className="settings-note">
                Settings apply when you start a test.
              </p>
            )}
          </details>
        </>
      )}
    </section>
  );
}
