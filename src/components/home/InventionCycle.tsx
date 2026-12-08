import { CYCLE_STAGES } from "./cycleLayout";

export function CycleDrawing() {
  return (
    <svg className="cycle-path" fill="none" aria-hidden="true">
      {CYCLE_STAGES.map(({ id }, index) => (
        <g key={id}>
          <path data-cycle-draw={index} vectorEffect="non-scaling-stroke" />
          <path data-cycle-head={index} vectorEffect="non-scaling-stroke" />
        </g>
      ))}
    </svg>
  );
}
