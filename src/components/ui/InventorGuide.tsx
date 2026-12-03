import { useState } from "react";
import type { TestRecord } from "../../simulation/types";
import { guideFor, type GuideLevel } from "../../learning/inventorGuide";
export function InventorGuide({ test }: { test: TestRecord }) {
  const [level, setLevel] = useState<GuideLevel>("Nudge");
  return (
    <details className="inventor-guide">
      <summary>Inventor guide</summary>
      <div
        className="guide-levels"
        role="group"
        aria-label="Amount of guidance"
      >
        {(["Nudge", "Clue", "Explain"] as const).map((choice) => (
          <button
            key={choice}
            aria-pressed={choice === level}
            onClick={() => setLevel(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <p aria-live="polite">{guideFor(test)[level]}</p>
    </details>
  );
}
