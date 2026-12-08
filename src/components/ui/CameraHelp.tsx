import { useEffect, useId, useRef, useState } from "react";
import { CircleHelp, X } from "lucide-react";

export function CameraHelp({
  following = false,
  placing = false,
}: {
  following?: boolean;
  placing?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !host.current?.contains(event.target))
        setOpen(false);
    };
    const dismissEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissEscape);
    };
  }, [open]);
  return (
    <div
      className="camera-help"
      ref={host}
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
        className="icon-button"
        aria-label="Camera help"
        title="Camera help"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <CircleHelp size={19} aria-hidden="true" />
      </button>
      {open && (
        <div
          className="camera-help-popover"
          id={id}
          role="region"
          aria-label="Camera controls help"
        >
          <div className="camera-help-heading">
            <h2>Camera controls</h2>
            <button
              className="icon-button"
              aria-label="Close camera help"
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
              }}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
          {placing ? (
            <p>
              Place your piece, or press Esc to cancel. Then drag to look
              around.
            </p>
          ) : following ? (
            <p>
              The camera follows your invention. Choose Orbit or Whole course to
              look around freely.
            </p>
          ) : (
            <dl>
              <div>
                <dt>Drag</dt>
                <dd>Rotate the camera</dd>
              </div>
              <div>
                <dt>Right-drag</dt>
                <dd>Pan the camera</dd>
              </div>
              <div>
                <dt>Scroll</dt>
                <dd>Zoom in or out</dd>
              </div>
            </dl>
          )}
          <p>
            <strong>Reset view</strong> returns to the default angle for this
            view.
          </p>
        </div>
      )}
    </div>
  );
}
