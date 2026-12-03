import { useProjectStore } from "../../state/useProjectStore";
import { reasonText, type TestRecord } from "../../simulation/types";
function attemptTitle(test: TestRecord) {
  return test.outcome === "success"
    ? "Treasure delivered"
    : test.outcome === "stopped"
      ? "Stopped"
      : reasonText[test.reason!];
}
export function TestLog() {
  const tests = useProjectStore((s) => s.tests);
  const id = useProjectStore((s) => s.project.id);
  const attempts = tests
    .filter((t) => t.projectId === id)
    .slice()
    .reverse();
  return (
    <section className="test-history" aria-labelledby="test-log-heading">
      <h2 id="test-log-heading">Test log</h2>
      {attempts.length ? (
        <ol className="test-log">
          {attempts.map((test) => (
            <li key={test.id}>
              <strong>
                Attempt {test.attempt} · {attemptTitle(test)}
              </strong>
              <p>
                {test.duration.toFixed(1)}s · {Math.round(test.progress * 100)}%
                · {test.distanceM.toFixed(1)} m · {test.section} · Cargo{" "}
                {test.cargo}
              </p>
              <p>
                {test.build.massKg.toFixed(2)} kg ·{" "}
                {(test.build.displacedVolumeM3 * 1000).toFixed(1)} L
                displacement · {test.build.groups}{" "}
                {test.build.groups === 1
                  ? "connected group"
                  : "separate groups"}{" "}
                · {test.build.poweredPropellers} powered{" "}
                {test.build.poweredPropellers === 1
                  ? "propeller"
                  : "propellers"}{" "}
                · {test.build.rudders}{" "}
                {test.build.rudders === 1 ? "rudder" : "rudders"}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="history-empty">No tests yet</p>
      )}
    </section>
  );
}
