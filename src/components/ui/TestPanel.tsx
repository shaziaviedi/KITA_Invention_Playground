import { NauticalArt } from "./NauticalArt";
import { Play } from "lucide-react";
import { CourseScene } from "../scene/CourseScene";
import { useProjectStore } from "../../state/useProjectStore";
import { useSimulationStore } from "../../state/useSimulationStore";
import { TestLog } from "./TestLog";
export function TestPanel() {
  const navigate = useProjectStore((s) => s.navigate);
  const project = useProjectStore((s) => s.project);
  const hasCargo = project.parts.some((p) => p.kind === "treasure");
  return (
    <aside className="test-panel" aria-label="Course and test log">
      <div className="test-controls" data-tour-target="testing">
        <button
          className="button button-primary test-start"
          disabled={!hasCargo}
          aria-describedby={!hasCargo ? "test-requirement" : undefined}
          onClick={() => void useSimulationStore.getState().start(project)}
        >
          <Play size={16} />
          Start test
        </button>
        {!hasCargo && (
          <p className="availability" id="test-requirement">
            Add a treasure chest to test your invention.
          </p>
        )}
      </div>
      <div className="course-overview">
        <h2 className="voyage-heading">
          <NauticalArt kind="compass" />
          Your crossing
        </h2>
        <div className="course-preview-scene">
          <CourseScene mini />
        </div>
        <button
          className="button button-outline explore-button"
          onClick={() => navigate("test")}
        >
          <NauticalArt kind="compass" />
          Explore the course
        </button>
      </div>
      <TestLog />
    </aside>
  );
}
