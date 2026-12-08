import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";

const steps = [
  {
    title: "Choose a part",
    text: "Choose a piece from Parts, or drag one into Build. You can keep building while this guide is open.",
    target: "parts",
  },
  {
    title: "Place and connect",
    text: "Move into Build to see a preview. Bring the piece near a compatible socket to snap it into place, then click or release. Attach to a socket also works without dragging.",
    target: "placement",
  },
  {
    title: "Adjust your invention",
    text: "Select a piece, then use Move or Turn and the handles. Turn 90° is in the inspector; the bin removes the selected piece. Undo brings it back.",
    target: "editing",
  },
  {
    title: "Test your design",
    text: "Add a treasure chest, then choose Start test. A powered propeller needs a connected Power module. Use W A S D, arrow keys, or the onscreen controls during a test.",
    target: "testing",
  },
  {
    title: "Try again",
    text: "Return to Build after testing. Inspect an attempt in Voyage log, change your invention, and try another crossing. You choose what to explore.",
    target: "history",
  },
] as const;

export function Onboarding({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const textId = useId();
  const step = steps[index];
  useEffect(() => {
    const element = dialog.current!;
    const opener = document.activeElement;
    element.show();
    close.current?.focus({ preventScroll: true });
    return () => {
      const restore =
        element.contains(document.activeElement) ||
        document.activeElement === document.body;
      element.close();
      if (restore && opener instanceof HTMLElement && opener.isConnected)
        opener.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (
        event.key !== "Escape" ||
        document.querySelector("dialog[open]:not(.workspace-tour)")
      )
        return;
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    }
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, [onClose]);
  useEffect(() => {
    const target = document.querySelector<HTMLElement>(
      `.build-layout [data-tour-target="${step.target}"]`,
    );
    target?.classList.add("tour-highlight");
    if (target) {
      const top = target.getBoundingClientRect().top;
      const visibleHeight =
        window.innerHeight - (dialog.current?.offsetHeight ?? 0) - 32;
      if (top < 0 || top > visibleHeight)
        target.scrollIntoView({ block: "start", behavior: "instant" });
    }
    return () => target?.classList.remove("tour-highlight");
  }, [step]);
  return (
    <dialog
      ref={dialog}
      className="workspace-tour"
      data-step={step.target}
      aria-modal="false"
      aria-labelledby={titleId}
      aria-describedby={textId}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <div className="tour-heading">
        <h2 id={titleId}>Show me around</h2>
        <button
          ref={close}
          className="icon-button"
          aria-label="Close Show me around"
          onClick={onClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div
        className="tour-step"
        tabIndex={0}
        aria-live="polite"
        aria-atomic="true"
      >
        <h3>{step.title}</h3>
        <p id={textId}>{step.text}</p>
      </div>
      <div className="tour-actions">
        <button
          className="text-button"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          Previous
        </button>
        <span className="tour-progress">
          {index + 1} of {steps.length}
        </span>
        <button
          className="button button-primary"
          onClick={() =>
            index === steps.length - 1 ? onClose() : setIndex(index + 1)
          }
        >
          {index === steps.length - 1 ? "Done" : "Next"}
        </button>
      </div>
    </dialog>
  );
}
