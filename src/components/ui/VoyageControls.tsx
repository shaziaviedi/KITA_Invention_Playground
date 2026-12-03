import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { useVoyageControls } from "./useVoyageControls";
export function VoyageControls({ active }: { active: boolean }) {
  const { pressed, press } = useVoyageControls(active);
  const directions = [
    ["forward", "Forward", "W / ↑", ArrowUp],
    ["left", "Left", "A / ←", ArrowLeft],
    ["reverse", "Reverse", "S / ↓", ArrowDown],
    ["right", "Right", "D / →", ArrowRight],
  ] as const;
  return (
    <div
      className="voyage-controls"
      role="group"
      aria-label="Invention movement controls"
    >
      {directions.map(([direction, label, key, Icon]) => (
        <button
          key={direction}
          className={`drive-${direction}`}
          disabled={!active}
          aria-label={label}
          aria-pressed={pressed[direction]}
          onPointerDown={(event) => {
            event.preventDefault();
            event.currentTarget.focus();
            event.currentTarget.setPointerCapture(event.pointerId);
            press(direction, true);
          }}
          onPointerUp={() => press(direction, false)}
          onPointerCancel={() => press(direction, false)}
          onLostPointerCapture={() => press(direction, false)}
          onClick={(event) => {
            if (event.detail === 0) press(direction, !pressed[direction]);
          }}
        >
          <Icon size={20} />
          <span>{label}</span>
          <span className="drive-shortcut">{key}</span>
        </button>
      ))}
    </div>
  );
}
