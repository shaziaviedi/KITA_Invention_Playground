import { Play, Compass } from "lucide-react";
import { CourseScene } from "../scene/CourseScene";
import { useProjectStore } from "../../state/useProjectStore";

export function TestPanel() {
  const navigate = useProjectStore((s) => s.navigate);
  const tests = useProjectStore((s) => s.tests);
  const chronological = [...tests].sort(
    (a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt),
  );
  return (
    <aside className="test-panel" aria-label="Course and test log">
      <div className="test-controls">
        <button
          className="button button-primary test-start"
          disabled
          aria-describedby="test-unavailable"
        >
          <Play size={16} />
          Start test
        </button>
        <p className="availability" id="test-unavailable">
          Testing is coming next. Explore the course for now.
        </p>
      </div>
      <div className="course-overview">
        <h2>Treasure Voyage</h2>
        <div className="course-preview-scene">
          <CourseScene mini />
        </div>
        <button
          className="button button-outline explore-button"
          onClick={() => navigate("test")}
        >
          <Compass size={17} />
          Explore the course
        </button>
      </div>
      <section className="test-history" aria-labelledby="test-log-heading">
        <h2 id="test-log-heading">Test log</h2>
        {chronological.length ? (
          <ol className="test-log">
            {chronological.map((test) => (
              <li key={test.id}>
                <time dateTime={test.startedAt}>
                  {new Date(test.startedAt).toLocaleTimeString([], {
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </time>
                <strong>
                  {test.outcome === "completed"
                    ? "Test completed"
                    : "Test stopped"}
                </strong>
                <p>{test.notes}</p>
              </li>
            ))}
          </ol>
        ) : (
          <p className="history-empty">No tests yet</p>
        )}
      </section>
    </aside>
  );
}
