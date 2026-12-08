import { useState, useRef, useEffect } from "react";
import { useProjectStore } from "../../state/useProjectStore";
import { attemptTitle, mainObservation } from "../../learning/inventorGuide";
import { AttemptReview } from "./AttemptReview";
import { Modal } from "./Modal";
export function TestLog() {
  const tests = useProjectStore((s) => s.tests);
  const id = useProjectStore((s) => s.project.id);
  const list = useRef<HTMLOListElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const attempts = tests
    .filter((t) => t.projectId === id)
    .slice()
    .sort(
      (a, b) =>
        a.attempt - b.attempt ||
        Date.parse(a.startedAt) - Date.parse(b.startedAt),
    );
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [id, attempts.length]);
  const selectedIndex = attempts.findIndex((test) => test.id === selectedId);
  const selected = attempts[selectedIndex];
  return (
    <section
      className="test-history"
      data-tour-target="history"
      aria-labelledby="test-log-heading"
    >
      <h2 id="test-log-heading">Voyage log</h2>
      {attempts.length ? (
        <ol
          ref={list}
          className="test-log"

          tabIndex={0}
          aria-label="Attempts in chronological order"
        >
          {attempts.map((test) => (
            <li key={test.id}>
              <strong>
                Attempt {test.attempt} · {attemptTitle(test)}
              </strong>
              <p>
                {test.distanceM.toFixed(1)} m · {test.duration.toFixed(1)}s
              </p>
              <p>{mainObservation(test)}</p>
              {(test.reflection?.noticed || test.reflection?.nextChange) && (
                <p className="reflection-excerpt">
                  “
                  {(
                    test.reflection.noticed || test.reflection.nextChange
                  ).slice(0, 140)}
                  ”
                </p>
              )}
              <button
                className="text-button inspect-attempt"
                aria-label={`Inspect attempt ${test.attempt}`}
                onClick={() => setSelectedId(test.id)}
              >
                Inspect attempt
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <p className="history-empty">
          Your crossings and discoveries will appear here.
        </p>
      )}
      {selected && (
        <Modal
          title={`Attempt ${selected.attempt} · ${attemptTitle(selected)}`}
          onClose={() => setSelectedId(null)}
        >
          <p>
            {selected.distanceM.toFixed(1)} m · {selected.duration.toFixed(1)}s
            · {selected.section} · Cargo {selected.cargo}
          </p>
          <AttemptReview
            test={selected}
            previous={attempts[selectedIndex - 1]}
            showBuild
          />
        </Modal>
      )}
    </section>
  );
}
