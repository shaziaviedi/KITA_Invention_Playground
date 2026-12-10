import { BuildingHints } from "../components/ui/BuildingHints";
import { Onboarding } from "../components/ui/Onboarding";
import { useState } from "react";
import {
  Move,
  Magnet,
  RotateCw,
  Trash2,
  Maximize,
  Copy,
  Link2,
  AlertTriangle,
  MousePointer2,
  HelpCircle,
} from "lucide-react";
import { WorkspaceHeader } from "../components/ui/WorkspaceHeader";
import { PartsLibrary } from "../components/ui/PartsLibrary";
import { TestPanel } from "../components/ui/TestPanel";
import { CameraHelp } from "../components/ui/CameraHelp";
import { IconButton } from "../components/ui/IconButton";
import { Modal } from "../components/ui/Modal";
import { PlacementBar } from "../components/ui/PlacementBar";
import { PartInspector } from "../components/ui/PartInspector";
import { BuildScene } from "../components/scene/BuildScene";
import { useProjectStore } from "../state/useProjectStore";
import { useEditorKeyboard } from "../editor/useEditorKeyboard";

export function BuildPage() {
  const store = useProjectStore();
  const [resetKey, setResetKey] = useState(0);
  const [clearOpen, setClearOpen] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  useEditorKeyboard();
  return (
    <div className="workspace-page">
      <WorkspaceHeader onShowAround={() => setIntroOpen(true)} />
      <main className="build-layout" id="main-content">
        <PartsLibrary />
        <section className="build-workspace" aria-label="Invention workspace">
          <div className="workspace-toolbar">
            <h2 className="workspace-title">Build</h2>
            <div className="tool-group" data-tour-target="editing">
              <button
                className="icon-button edit-mode-button"
                title="Move selected piece (G)"
                aria-pressed={store.mode === "translate"}
                onClick={() => store.setMode("translate")}
              >
                <Move size={18} /> Move
              </button>
              <button
                className="icon-button edit-mode-button"
                title="Rotate selected piece (R)"
                aria-pressed={store.mode === "rotate"}
                onClick={() => store.setMode("rotate")}
              >
                <RotateCw size={18} /> Turn
              </button>
              <button
                className="snap-toggle"
                aria-pressed={store.autoSnap}
                title={
                  store.autoSnap
                    ? "Turn socket snapping off"
                    : "Turn socket snapping on"
                }
                onClick={store.toggleAutoSnap}
              >
                <Magnet size={18} aria-hidden="true" />
                Snap {store.autoSnap ? "on" : "off"}
              </button>
              <IconButton
                label="Duplicate selected piece (⌘/Ctrl D)"
                onClick={store.duplicateSelected}
                disabled={!store.selectedId}
              >
                <Copy size={17} />
              </IconButton>
              <IconButton
                label="Delete selected piece"
                onClick={store.removeSelected}
                disabled={!store.selectedId}
              >
                <Trash2 size={17} />
              </IconButton>
            </div>
            <BuildingHints />
            <div
              className="camera-tools"
              role="group"
              aria-label="Workspace camera"
            >
              <IconButton
                label="Reset view"
                onClick={() => setResetKey((n) => n + 1)}
              >
                <Maximize size={17} />
              </IconButton>
              <CameraHelp placing={!!store.placementKind} />
            </div>
          </div>
          <PlacementBar />
          <div
            className="build-canvas"
            data-tour-target="placement"
            data-placement={store.placementFeedback?.state}
            data-dragging={store.libraryDragging || undefined}
          >
            <BuildScene key={resetKey} />
            {store.placementKind && (
              <p className="workspace-drop-status" role="status">
                {store.placementFeedback?.state === "invalid" ? (
                  <AlertTriangle size={18} />
                ) : store.placementFeedback?.state === "snapped" ? (
                  <Link2 size={18} />
                ) : (
                  <MousePointer2 size={18} />
                )}
                {store.placementFeedback?.message ??
                  (store.libraryDragging
                    ? "Drop your piece in Build"
                    : "Move into Build to preview · Esc cancels")}
              </p>
            )}
            {!store.project.parts.length && !store.placementKind && (
              <div className="workspace-empty">
                <h2>What will you make?</h2>
                <p>Drag a piece here, or choose one from Parts</p>
                <button
                  className="text-button"
                  aria-haspopup="dialog"
                  onClick={() => setIntroOpen(true)}
                >
                  <HelpCircle size={19} aria-hidden="true" />
                  Show me around
                </button>
              </div>
            )}
            <div className="axis-key" aria-hidden="true">
              <span>X</span>
              <span>Y</span>
              <span>Z</span>
            </div>
            <div className="view-label">Grid 5 cm</div>
          </div>
          <div className="editor-feedback" role="status" aria-live="polite">
            {store.editorMessage ||
              (store.project.parts.length
                ? "Cyan joins pieces · Rose links power · Violet locks cargo"
                : "")}
          </div>
          <PartInspector />
          <div className="workspace-status">
            <span>
              {store.project.parts.length} / 100 pieces
              <button
                className="text-button"
                disabled={!store.project.parts.length}
                onClick={() => setClearOpen(true)}
              >
                Reset
              </button>
            </span>
          </div>
        </section>
        <TestPanel />
      </main>
      {introOpen && <Onboarding onClose={() => setIntroOpen(false)} />}
      {clearOpen && (
        <Modal
          title="Reset this invention?"
          className="workspace-popup"
          onClose={() => setClearOpen(false)}
        >
          <p>
            A copy will be kept in your saved inventions. Undo can also bring
            the pieces back.
          </p>
          {store.projectWarning && <p role="alert">{store.projectWarning}</p>}
          <div className="modal-actions">
            <button
              className="button button-outline"
              onClick={() => setClearOpen(false)}
            >
              Keep building
            </button>
            <button
              className="button button-primary"
              onClick={() => {
                if (store.clear()) setClearOpen(false);
              }}
            >
              Reset workspace
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
