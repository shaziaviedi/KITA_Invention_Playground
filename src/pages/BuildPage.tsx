import { Onboarding } from "../components/ui/Onboarding";
import { useState } from "react";
import {
  Move,
  Magnet,
  RotateCw,
  Trash2,
  Maximize,
  Box,
  MousePointer2,
  Compass,
  Copy,
} from "lucide-react";
import { WorkspaceHeader } from "../components/ui/WorkspaceHeader";
import { PartsLibrary } from "../components/ui/PartsLibrary";
import { TestPanel } from "../components/ui/TestPanel";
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
      <WorkspaceHeader />
      <div className="workspace-subnav">
        <span>
          <span className="workspace-step active">
            <Box size={15} />
            Build
          </span>
          <button
            className="workspace-step"
            onClick={() => store.navigate("test")}
          >
            <Compass size={15} />
            Explore
          </button>
        </span>
      </div>
      <main className="build-layout" id="main-content">
        <PartsLibrary />
        <section className="build-workspace" aria-label="Invention workspace">
          <div className="workspace-toolbar">
            <div className="tool-group">
              <IconButton
                label="Move selected piece (G)"
                active={store.mode === "translate"}
                onClick={() => store.setMode("translate")}
              >
                <Move size={18} />
              </IconButton>
              <IconButton
                label="Rotate selected piece (R)"
                active={store.mode === "rotate"}
                onClick={() => store.setMode("rotate")}
              >
                <RotateCw size={18} />
              </IconButton>
              <button
                className="snap-toggle"
                aria-pressed={store.autoSnap}
                title="Automatically align nearby compatible sockets"
                onClick={store.toggleAutoSnap}
              >
                <Magnet size={17} />
                Snap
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
            <IconButton
              label="Reset camera view"
              onClick={() => setResetKey((n) => n + 1)}
            >
              <Maximize size={17} />
            </IconButton>
          </div>
          <PlacementBar />
          <div className="build-canvas">
            <BuildScene key={resetKey} />
            {!store.project.parts.length && !store.placementKind && (
              <div className="workspace-empty">
                <h2>What will you make?</h2>
                <p>Choose a piece from the library</p>
                <button
                  className="text-button"
                  onClick={() => setIntroOpen(true)}
                >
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
                ? "Gold joins pieces · Rose links power · Violet locks cargo"
                : "")}
          </div>
          <PartInspector />
          <div className="workspace-status">
            <span>
              <MousePointer2 size={14} />
              Drag to look around · Right-drag to pan · Scroll to zoom
            </span>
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
