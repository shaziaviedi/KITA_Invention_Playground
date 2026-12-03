import { useId } from "react";
import type { TestRecord } from "../../simulation/types";
import { useProjectStore } from "../../state/useProjectStore";
export function ReflectionEditor({ test }: { test: TestRecord }) {
  const id = useId();
  const reflect = useProjectStore((s) => s.reflect);
  const warning = useProjectStore((s) => s.historyWarning);
  const reflection = test.reflection ?? { noticed: "", nextChange: "" };
  const hasWriting = !!(reflection.noticed || reflection.nextChange);
  return (
    <details className="reflection-editor">
      <summary>
        {hasWriting ? "Your reflection" : "Add a reflection (optional)"}
      </summary>
      <label htmlFor={`${id}-noticed`}>What did you notice?</label>
      <textarea
        id={`${id}-noticed`}
        rows={3}
        maxLength={360}
        value={reflection.noticed}
        onChange={(event) =>
          reflect(test.id, { ...reflection, noticed: event.target.value })
        }
      />
      <label htmlFor={`${id}-change`}>What might you change?</label>
      <textarea
        id={`${id}-change`}
        rows={3}
        maxLength={360}
        value={reflection.nextChange}
        onChange={(event) =>
          reflect(test.id, { ...reflection, nextChange: event.target.value })
        }
      />
      <p className="reflection-save" role={warning ? "alert" : undefined}>
        {warning ??
          (hasWriting
            ? "Saved as you write, in this browser."
            : "A few words are enough. You can leave this blank.")}
      </p>
    </details>
  );
}
