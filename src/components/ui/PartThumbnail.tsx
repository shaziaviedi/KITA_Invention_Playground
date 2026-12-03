import { type CSSProperties } from "react";
import type { PartKind } from "../../state/types";
import { getPartDefinition } from "../../parts/catalog";

export function PartThumbnail({ kind }: { kind: PartKind }) {
  const definition = getPartDefinition(kind);
  const body = "currentColor";
  let shape;
  switch (kind) {
    case "propeller":
      shape = (
        <>
          <g transform="translate(60 40)">
            {[0, 120, 240].map((angle) => (
              <rect
                key={angle}
                x="-7"
                y="-32"
                width="14"
                height="32"
                rx="7"
                transform={`rotate(${angle})`}
                fill={body}
              />
            ))}
          </g>
          <circle cx="60" cy="40" r="10" className="thumbnail-dark" />
          <circle cx="60" cy="40" r="5" className="thumbnail-highlight" />
        </>
      );
      break;
    case "motor":
      shape = (
        <>
          <rect x="33" y="16" width="53" height="48" rx="10" fill={body} />
          <path d="M47 27h24v8H47z" className="thumbnail-dark" />
          <path
            d="m61 40-7 12h8l-3 10 13-17h-9l3-5z"
            className="thumbnail-highlight"
          />
          <circle cx="87" cy="48" r="8" className="thumbnail-drive" />
        </>
      );
      break;
    case "rudder":
      shape = (
        <>
          <path d="M55 6h9v27h-9z" className="thumbnail-dark" />
          <path d="M42 27h35v36L42 72z" fill={body} />
          <path d="M42 27h8v44l-8 1z" fill="currentColor" />
        </>
      );
      break;
    case "cargo-holder":
      shape = (
        <>
          <path d="m22 43 37-17 38 17-37 22z" className="thumbnail-dark" />
          <path d="M22 43V24l38 17v24zM60 41l37-17v19L60 65z" fill={body} />
          <path d="m22 24 37-16 38 16-10 5-28-12-27 12z" fill="currentColor" />
        </>
      );
      break;
    case "treasure":
      shape = (
        <>
          <rect
            x="31"
            y="34"
            width="59"
            height="31"
            rx="5"
            className="thumbnail-dark"
          />
          <path d="M31 34q0-21 29-21t30 21v6H31z" fill={body} />
          <path d="M43 39v26M77 39v26" stroke="currentColor" strokeWidth="6" />
          <rect
            x="56"
            y="33"
            width="9"
            height="13"
            rx="2"
            className="thumbnail-dark"
          />
        </>
      );
      break;
    case "ballast":
      shape = (
        <>
          <path d="m31 27 42-9 17 15-42 10z" fill={body} />
          <path
            d="M31 27v30l17 13V43zM48 43l42-10v26L48 70z"
            fill="currentColor"
          />
          <path d="m49 23 9-2 17 15v27l-10 3V38z" className="thumbnail-dark" />
        </>
      );
      break;
    case "sphere":
      shape = <circle cx="60" cy="40" r="26" fill={body} />;
      break;
    case "cylinder":
      shape = (
        <g transform="rotate(18 60 40)">
          <rect x="42" y="18" width="36" height="46" rx="10" fill={body} />
          <ellipse cx="60" cy="20" rx="18" ry="7" fill="currentColor" />
        </g>
      );
      break;
    case "ring":
      shape = (
        <ellipse
          cx="60"
          cy="40"
          rx="25"
          ry="19"
          fill="none"
          stroke="currentColor"
          strokeWidth="14"
          transform="rotate(-23 60 40)"
        />
      );
      break;
    case "wedge":
      shape = <path d="m30 63 22-49 40 41z" fill={body} />;
      break;
    default: {
      const thin = kind === "platform" || kind === "panel";
      const beam = kind === "beam";
      shape = (
        <g transform={beam ? "translate(-10 10) rotate(-16 60 40)" : ""}>
          <path
            d={beam ? "m17 34 72-8 14 11-72 10z" : "m24 27 42-13 30 19-42 16z"}
            fill={body}
          />
          <path
            d={
              beam
                ? "M17 34v12l14 11V47z"
                : `M24 27v${thin ? 10 : 28}l30 19V49z`
            }
            fill="currentColor"
          />
          <path
            d={
              beam
                ? "m31 47 72-10v12L31 57z"
                : `m54 49 42-16v${thin ? 10 : 28}L54 ${thin ? 59 : 77}z`
            }
            className="thumbnail-side"
          />
          {kind === "buoyant-block" && (
            <path
              d="m37 23 30 21m12-26 9 7"
              stroke="var(--lazuli)"
              strokeWidth="5"
            />
          )}
        </g>
      );
    }
  }
  return (
    <svg
      className="part-thumbnail"
      viewBox="0 0 120 84"
      aria-hidden="true"
      style={{ "--part-color": definition.color } as CSSProperties}
    >
      {shape}
    </svg>
  );
}
