import { useState } from "react";
import { Modal } from "./Modal";
const steps = [
  {
    title: "Choose your pieces",
    text: "Choose a part, then click a free spot in the workspace. You can also drag it in.",
    action: "Try choosing",
    kind: "select",
  },
  {
    title: "Make a connection",
    text: "Matching sockets join pieces. Cyan joins structure, rose links power, and violet secures cargo.",
    action: "Try connecting",
    kind: "connect",
  },
  {
    title: "Move and rotate",
    text: "G moves linked pieces together; R rotates them. Detach a piece to move it alone. Turn Snap off for precise placement.",
    action: "Try a turn",
    kind: "transform",
  },
  {
    title: "Turn power into movement",
    text: "Connect a power module to a propeller. The propeller pushes in the direction it faces. A rudder can help you steer through water.",
    kind: "power",
  },
  {
    title: "Try your invention",
    text: "Add treasure, then choose Start test. Use W A S D, arrow keys, or the onscreen buttons to drive.",
    kind: "test",
  },
  {
    title: "Notice what happened",
    text: "Inspect an attempt in the test log. The optional Inventor guide offers a question, a clue, or an explanation.",
    kind: "review",
  },
  {
    title: "Try another idea",
    text: "Return to Build. Write down a thought if you like, change something, and test again. You decide what to explore.",
    kind: "improve",
  },
] as const;
function Demo({
  kind,
  active,
  title,
}: {
  kind: (typeof steps)[number]["kind"];
  active: boolean;
  title: string;
}) {
  return (
    <figure className="intro-demo">
      <svg
        viewBox="0 0 400 180"
        role="img"
        aria-label={`${title}: practice illustration`}
      >
        {kind === "select" && (
          <>
            <rect
              x="22"
              y="48"
              width="72"
              height="72"
              rx="4"
              fill="var(--surface-raised)"
              stroke={active ? "var(--selection)" : "none"}
              strokeWidth="3"
            />
            <rect x="40" y="66" width="36" height="36" fill="var(--jade)" />
            <path
              d="M130 84h60m-12-12 12 12-12 12"
              stroke="var(--interactive)"
              strokeWidth="3"
              fill="none"
            />
            <path
              d="M225 136h145M240 38v112M280 38v112M320 38v112M225 96h145"
              stroke="var(--surface-raised)"
              strokeWidth="2"
            />
            {active && (
              <rect x="267" y="67" width="46" height="46" fill="var(--jade)" />
            )}
          </>
        )}
        {kind === "connect" && (
          <>
            <rect x="70" y="58" width="94" height="70" fill="var(--jade)" />
            <g
              className="demo-piece"
              transform={`translate(${active ? -48 : 0} 0)`}
            >
              <rect x="212" y="58" width="94" height="70" fill="var(--peach)" />
              <circle
                cx="212"
                cy="93"
                r="7"
                fill={active ? "var(--selection)" : "var(--interactive)"}
              />
            </g>
            <circle
              cx="164"
              cy="93"
              r="7"
              fill={active ? "var(--selection)" : "var(--interactive)"}
            />
            {!active && (
              <path
                d="M176 93h24"
                stroke="var(--interactive)"
                strokeWidth="3"
                strokeDasharray="4 5"
              />
            )}
          </>
        )}
        {kind === "transform" && (
          <>
            <path
              d="M96 133V52m-10 12 10-12 10 12M96 133h90m-12-10 12 10-12 10"
              stroke="var(--interactive)"
              strokeWidth="3"
              fill="none"
            />
            <g
              className="demo-piece"
              transform={`rotate(${active ? -35 : 0} 245 94)`}
            >
              <rect
                x="200"
                y="67"
                width="90"
                height="54"
                fill="var(--violet)"
              />
              <circle cx="245" cy="94" r="4" fill="var(--off-white)" />
            </g>
            <path
              d="M287 45q39 23 18 60m0-16v16h16"
              stroke="var(--interactive)"
              strokeWidth="3"
              fill="none"
            />
          </>
        )}
        {kind === "power" && (
          <>
            <rect x="60" y="54" width="88" height="76" fill="var(--violet)" />
            <text x="104" y="157" textAnchor="middle">
              Power module
            </text>
            <path d="M148 92h108" stroke="var(--orchid)" strokeWidth="5" />
            <circle cx="148" cy="92" r="7" fill="var(--orchid)" />
            <g transform="translate(285 92)">
              <path
                d="M0-42C28-44 16-6 0 0C-28 2-16-42 0-42M42 0C44 28 6 16 0 0C-2-28 42-16 42 0M0 42C-28 44-16 6 0 0C28-2 16 42 0 42M-42 0C-44-28-6-16 0 0C2 28-42 16-42 0"
                fill="var(--peach)"
              />
              <circle r="8" fill="var(--honeycomb)" />
            </g>
            <text x="285" y="157" textAnchor="middle">
              Propeller
            </text>
          </>
        )}
        {kind === "test" && (
          <>
            <path d="M58 120h284" stroke="var(--ocean)" strokeWidth="12" />
            <path
              d="M70 120V45h48v40H70M330 120V45h-48v40h48"
              fill="var(--jade)"
              stroke="var(--interactive)"
              strokeWidth="3"
            />
            <path d="m183 62 45 28-45 28Z" fill="var(--honeycomb)" />
            <path d="M145 145h110" stroke="var(--violet)" strokeWidth="2" />
          </>
        )}
        {kind === "review" && (
          <>
            <path
              d="M55 83q60-65 120 0-60 65-120 0Z"
              fill="none"
              stroke="var(--jade)"
              strokeWidth="5"
            />
            <circle cx="115" cy="83" r="16" fill="var(--honeycomb)" />
            <path
              d="M230 48h105v66h-62l-28 20v-20h-15Z"
              fill="var(--surface-raised)"
            />
            <path
              d="M250 70h65m-65 20h45"
              stroke="var(--violet)"
              strokeWidth="4"
            />
          </>
        )}
        {kind === "improve" && (
          <>
            <rect x="62" y="62" width="50" height="60" fill="var(--jade)" />
            <rect x="112" y="62" width="50" height="60" fill="var(--peach)" />
            <path
              d="M180 94h40m-10-10 10 10-10 10"
              stroke="var(--interactive)"
              strokeWidth="3"
              fill="none"
            />
            <rect x="257" y="40" width="50" height="45" fill="var(--peach)" />
            <rect x="257" y="85" width="50" height="60" fill="var(--jade)" />
          </>
        )}
      </svg>
      <figcaption>Practice illustration</figcaption>
    </figure>
  );
}
export function Onboarding({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState(false);
  const step = steps[index];
  const change = (next: number) => {
    setIndex(next);
    setActive(false);
  };
  return (
    <Modal title="Build your way" onClose={onClose}>
      <h3 aria-live="polite">{step.title}</h3>
      <Demo kind={step.kind} active={active} title={step.title} />
      <p>{step.text}</p>
      {"action" in step && (
        <button
          className="text-button intro-try"
          onClick={() => setActive((value) => !value)}
        >
          {active ? "Try again" : step.action}
        </button>
      )}
      <div className="modal-actions intro-actions">
        <button
          className="button button-outline"
          disabled={index === 0}
          onClick={() => change(index - 1)}
        >
          Back
        </button>
        <button
          className="button button-primary"
          onClick={() =>
            index === steps.length - 1 ? onClose() : change(index + 1)
          }
        >
          {index === steps.length - 1 ? "Back to building" : "Next"}
        </button>
        <button className="text-button" onClick={onClose}>
          Skip introduction
        </button>
      </div>
      <details className="intro-shortcuts">
        <summary>More building controls</summary>
        <p>
          Duplicate: Ctrl/⌘ D · Delete: Backspace/Delete · Undo: Ctrl/⌘ Z ·
          Redo: Ctrl/⌘ Shift Z · Cancel placement: Escape
        </p>
        <p>
          Drag to orbit, right-drag to pan, and scroll to zoom. Use the
          component menu and number fields for keyboard editing.
        </p>
      </details>
    </Modal>
  );
}
