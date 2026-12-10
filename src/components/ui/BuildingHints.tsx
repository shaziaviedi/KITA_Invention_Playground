import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Lightbulb, X } from "lucide-react";
import {
  BUILDING_TIPS,
  buildingSuggestion,
  type BuildingSuggestion,
} from "../../learning/buildingHints";
import { useProjectStore } from "../../state/useProjectStore";

export function BuildingHints() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [suggestion, setSuggestion] = useState<BuildingSuggestion>({
    index: 0,
  });
  const host = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const id = useId();
  const dismiss = () => {
    setOpen(false);
    trigger.current?.focus();
  };
  useLayoutEffect(() => {
    if (!open) return;
    const position = () => {
      if (!panel.current || !trigger.current) return;
      const width = Math.min(320, window.innerWidth - 32);
      panel.current.style.width = `${width}px`;
      const bounds = trigger.current.getBoundingClientRect();
      const height = panel.current.offsetHeight;
      const top =
        bounds.bottom + 8 + height <= window.innerHeight - 16
          ? bounds.bottom + 8
          : Math.max(16, bounds.top - height - 8);
      panel.current.style.left = `${Math.max(16, Math.min(bounds.right - width, window.innerWidth - width - 16))}px`;
      panel.current.style.top = `${top}px`;
    };
    position();
    close.current?.focus();
    const resize = new ResizeObserver(position);
    if (panel.current) resize.observe(panel.current);
    window.addEventListener("resize", position);
    document.addEventListener("scroll", position, true);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", position);
      document.removeEventListener("scroll", position, true);
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !host.current?.contains(event.target))
        setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape, true);
    };
  }, [open]);
  const tip = BUILDING_TIPS[index];
  return (
    <div
      ref={host}
      className="building-hints"
      onKeyDown={(event) => event.stopPropagation()}
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          setOpen(false);
      }}
    >
      <button
        ref={trigger}
        className="text-button building-hints-open"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-haspopup="dialog"
        onClick={(event) => {
          event.currentTarget.focus();
          if (!open) {
            const state = useProjectStore.getState();
            const latest = state.tests
              .filter((test) => test.projectId === state.project.id)
              .at(-1);
            const next = buildingSuggestion(state.project, latest);
            setSuggestion(next);
            setIndex(next.index);
          }
          setOpen((value) => !value);
        }}
      >
        <Lightbulb size={19} aria-hidden="true" /> Hints
      </button>
      {open && (
        <div
          ref={panel}
          id={id}
          role="dialog"
          aria-labelledby={`${id}-heading`}
          className="camera-help-popover building-hints-popover"
        >
          <div className="camera-help-heading">
            <h2 id={`${id}-heading`}>Building hints</h2>
            <button
              ref={close}
              className="icon-button"
              aria-label="Close building hints"
              onClick={dismiss}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <h3>{tip.title}</h3>
            <p>{tip.text}</p>
            {index === suggestion.index && suggestion.observation && (
              <p>{suggestion.observation}</p>
            )}
          </div>
          <div className="building-hints-navigation">
            <button
              className="button button-outline"
              onClick={() =>
                setIndex(
                  (value) =>
                    (value + BUILDING_TIPS.length - 1) % BUILDING_TIPS.length,
                )
              }
            >
              Previous
            </button>
            <button
              className="button button-outline"
              onClick={() =>
                setIndex((value) => (value + 1) % BUILDING_TIPS.length)
              }
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
