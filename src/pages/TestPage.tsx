import { NauticalArt } from "../components/ui/NauticalArt";
import { AttemptReview } from "../components/ui/AttemptReview";
import { useState } from "react";
import { CornerUpLeft, Play, RotateCcw, Pause } from "lucide-react";
import { WorkspaceHeader } from "../components/ui/WorkspaceHeader";
import { CameraHelp } from "../components/ui/CameraHelp";
import { CourseScene } from "../components/scene/CourseScene";
import type { CourseCameraMode } from "../components/scene/course/cameraMath";
import { hasPlacedTreasure, useProjectStore } from "../state/useProjectStore";
import { useSimulationStore } from "../state/useSimulationStore";
import { VoyageControls } from "../components/ui/VoyageControls";
import { PHYSICS } from "../simulation/constants";
import { reasonText } from "../simulation/types";
export function TestPage() {
  const navigate = useProjectStore((s) => s.navigate);
  const hasCargo = useProjectStore(hasPlacedTreasure);
  const status = useSimulationStore((s) => s.status);
  const snapshot = useSimulationStore((s) => s.snapshot);
  const tests = useProjectStore((s) => s.tests);
  const requestId = useSimulationStore((s) => s.request?.id);
  const attempt = tests.find((test) => test.id === requestId);
  const previous = attempt
    ? tests
        .filter(
          (test) =>
            test.projectId === attempt.projectId &&
            test.attempt < attempt.attempt,
        )
        .sort((a, b) => b.attempt - a.attempt)[0]
    : undefined;
  const error = useSimulationStore((s) => s.error);
  const [cameraMode, setCameraMode] = useState<CourseCameraMode>(
    status === "idle" ? "overview" : "follow",
  );
  const [resetKey, setResetKey] = useState(0);
  const start = async () => {
    await useSimulationStore.getState().start();
    if (!useSimulationStore.getState().treasureReminder) {
      setCameraMode("follow");
      setResetKey((n) => n + 1);
    }
  };
  const returnToBuild = () => {
    useSimulationStore.getState().stop();
    navigate("build");
  };
  const result = snapshot?.result;
  const resultTitle =
    result?.outcome === "success"
      ? "Treasure delivered!"
      : result?.outcome === "failure"
        ? reasonText[result.reason!]
        : result
          ? "Test stopped"
          : "";
  const viewTitle =
    status === "idle"
      ? "Explore course"
      : status === "loading"
        ? "Preparing test"
        : status === "error"
          ? "Test unavailable"
          : result
            ? "Test results"
            : status === "paused"
              ? "Test paused"
              : "Test in progress";
  return (
    <div className="workspace-page">
      <WorkspaceHeader />
      <main
        id="main-content"
        className={`testing-layout${snapshot && !result ? " is-testing" : ""}`}
      >
        <div className="testing-top">
          <h1 className="voyage-heading">
            <NauticalArt kind="compass" />
            {viewTitle}
          </h1>
          <button className="button button-outline" onClick={returnToBuild}>
            <CornerUpLeft size={17} />
            Return to build
          </button>
        </div>
        {status === "idle" && (
          <p className="preview-notice">
            Look around freely. Exploring won’t start a test.
          </p>
        )}
        <div
          className="course-camera-controls"
          role="group"
          aria-label="Course camera"
        >
          {(["follow", "orbit", "overview"] as const).map((mode) => (
            <button
              key={mode}
              aria-pressed={cameraMode === mode}
              onClick={() => setCameraMode(mode)}
            >
              {mode === "follow"
                ? "Follow invention"
                : mode === "orbit"
                  ? "Orbit"
                  : "Whole course"}
            </button>
          ))}
          <div
            className="camera-tools"
            role="group"
            aria-label="Course view tools"
          >
            <button
              aria-label="Reset view"
              onClick={() => setResetKey((n) => n + 1)}
            >
              <RotateCcw size={17} />
              Reset view
            </button>
            <CameraHelp following={cameraMode === "follow"} />
          </div>
        </div>
        <div className="testing-grid">
          <section
            className="test-environment"
            aria-label="3D water obstacle course"
          >
            <CourseScene cameraMode={cameraMode} resetKey={resetKey} />
          </section>
          <aside
            className="results-panel voyage-panel"
            aria-label="Test controls and status"
          >
            <button
              className="button button-primary"
              aria-disabled={!hasCargo || status === "loading"}
              aria-describedby={!hasCargo ? "course-test-requirement" : undefined}
              disabled={status === "loading"}
              onClick={(event) => {
                event.currentTarget.focus();
                void start();
              }}
            >
              {status === "idle" ? <Play size={16} /> : <RotateCcw size={16} />}
              {status === "loading"
                ? "Preparing…"
                : status === "idle"
                  ? "Start Test"
                  : status === "error"
                    ? "Try test again"
                    : "Restart test"}
            </button>
            {!hasCargo && (
              <p className="availability" id="course-test-requirement">
                Add a treasure chest in Build first.
              </p>
            )}
            {status === "loading" && <p role="status">Preparing the water…</p>}
            {error && <p role="alert">{error}</p>}
            {snapshot && (
              <>
                <div className="voyage-status">
                  <p
                    className="voyage-timer"
                    aria-label={result ? "Test duration" : "Time remaining"}
                  >
                    {result
                      ? snapshot.elapsed.toFixed(1)
                      : Math.max(
                          0,
                          Math.ceil(PHYSICS.timeLimit - snapshot.elapsed),
                        )}
                    s <span>{result ? "tested" : "remaining"}</span>
                  </p>
                  <label htmlFor="voyage-progress">
                    Course {Math.round(snapshot.progress * 100)}%
                  </label>
                  <progress
                    id="voyage-progress"
                    value={snapshot.progress}
                    max={1}
                  />
                  <p>{snapshot.section}</p>
                  <p>Cargo {snapshot.cargo}</p>
                  <p>{snapshot.movement}</p>
                </div>
                <div role="status" aria-live="polite">
                  {status === "paused" ? (
                    <p>Paused</p>
                  ) : (
                    result && (
                      <>
                        <h2 className="voyage-heading">
                          {result?.outcome === "success" && (
                            <NauticalArt kind="chest" />
                          )}
                          {resultTitle}
                        </h2>
                        <p>
                          {snapshot.elapsed.toFixed(1)}s ·{" "}
                          {Math.round(snapshot.progress * 100)}% of course
                        </p>
                        <p>Added to your test log</p>
                      </>
                    )
                  )}
                </div>
                {result && attempt && (
                  <AttemptReview test={attempt} previous={previous} />
                )}
                {!result && (
                  <button
                    className="button button-outline"
                    onClick={() =>
                      status === "paused"
                        ? useSimulationStore.getState().resume()
                        : useSimulationStore.getState().pause()
                    }
                  >
                    {status === "paused" ? (
                      <Play size={16} />
                    ) : (
                      <Pause size={16} />
                    )}
                    {status === "paused" ? "Resume test" : "Pause test"}
                  </button>
                )}
                {!result && <VoyageControls active={status === "running"} />}
                {!result && (
                  <p className="control-help">
                    Hold to drive. With a keyboard, use W A S D or arrow keys.
                    Activate a focused movement button to keep it pressed.
                  </p>
                )}
              </>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
