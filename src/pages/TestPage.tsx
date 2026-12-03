import { CornerUpLeft, Flag, Play, Box } from "lucide-react";
import { WorkspaceHeader } from "../components/ui/WorkspaceHeader";
import { CourseScene } from "../components/scene/CourseScene";
import { useProjectStore } from "../state/useProjectStore";

export function TestPage() {
  const navigate = useProjectStore((s) => s.navigate);
  const count = useProjectStore((s) => s.project.parts.length);
  return (
    <div className="workspace-page">
      <WorkspaceHeader />
      <main id="main-content" className="testing-layout">
        <div className="testing-top">
          <h1>Explore Treasure Voyage</h1>
          <button
            className="button button-outline"
            onClick={() => navigate("build")}
          >
            <CornerUpLeft size={17} />
            Return to build
          </button>
        </div>
        <p className="preview-notice">
          Course preview only. Your invention stays at the start while testing
          is being built.
        </p>
        <div className="testing-grid">
          <section
            className="test-environment"
            aria-label="3D water obstacle course"
          >
            <CourseScene />
            <div className="course-legend">
              <span>
                <Box size={15} />
                Start ·{" "}
                {count
                  ? `${count} ${count === 1 ? "piece" : "pieces"}`
                  : "No invention yet"}
              </span>
              <span>
                <Flag size={15} />
                Destination
              </span>
            </div>
          </section>
          <aside className="results-panel">
            <button className="button button-primary" disabled>
              <Play size={16} />
              Start test
            </button>
            <p className="availability">Simulation isn’t available yet</p>
            <h2>Test results</h2>
            <p className="results-empty">No results yet</p>
            <div className="reflection-prompt">
              <h3>What could you change?</h3>
              <p>
                How might your invention carry the treasure around those rocks?
              </p>
            </div>
            <button
              className="button button-outline"
              onClick={() => navigate("build")}
            >
              Keep building
            </button>
          </aside>
        </div>
        <p className="course-camera-help">
          Drag to look around · Right-drag to pan · Scroll to zoom
        </p>
      </main>
    </div>
  );
}
