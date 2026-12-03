import { useSimulationStore } from "../../state/useSimulationStore";
import { useState } from "react";
import {
  Check,
  CloudOff,
  Pencil,
  Undo2,
  Redo2,
  House,
  HelpCircle,
} from "lucide-react";
import { Logo } from "./Logo";
import { IconButton } from "./IconButton";
import { Modal } from "./Modal";
import { useProjectStore } from "../../state/useProjectStore";

export function WorkspaceHeader() {
  const store = useProjectStore();
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(store.project.name);
  const [help, setHelp] = useState(false);
  return (
    <>
      <header className="workspace-header">
        <Logo />
        <div className="project-heading">
          {store.view === "build" ? (
            <h1>Treasure Voyage</h1>
          ) : (
            <span>Treasure Voyage</span>
          )}
          <button
            className="project-name"
            aria-label={`Rename invention: ${store.project.name}`}
            onClick={() => {
              useSimulationStore.getState().pause();
              setName(store.project.name);
              setRenaming(true);
            }}
          >
            {store.project.name}
            <Pencil size={14} />
          </button>
        </div>
        <div className="header-actions">
          <span
            className={`save-status ${store.storageWarning ? "save-error" : ""}`}
            title={
              store.storageWarning ??
              "Saved only in this browser on this device"
            }
          >
            {store.storageWarning ? (
              <CloudOff size={15} />
            ) : (
              <Check size={15} />
            )}
            {store.storageWarning
              ? "Not saved"
              : store.saved
                ? "Saved on this device"
                : "New invention"}
          </span>
          {store.view === "build" && (
            <div className="history-controls">
              <IconButton
                label="Undo (⌘/Ctrl Z)"
                onClick={store.undo}
                disabled={!store.past.length}
              >
                <Undo2 size={18} />
              </IconButton>
              <IconButton
                label="Redo (⌘/Ctrl Shift Z)"
                onClick={store.redo}
                disabled={!store.future.length}
              >
                <Redo2 size={18} />
              </IconButton>
            </div>
          )}
          <IconButton
            label="Building help"
            onClick={() => {
              useSimulationStore.getState().pause();
              setHelp(true);
            }}
          >
            <HelpCircle size={19} />
          </IconButton>
          <IconButton
            label="Back to home"
            onClick={() => store.navigate("home")}
          >
            <House size={19} />
          </IconButton>
        </div>
      </header>
      {renaming && (
        <Modal title="Name your invention" onClose={() => setRenaming(false)}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              store.rename(name);
              setRenaming(false);
            }}
          >
            <label className="field-label" htmlFor="project-name">
              Invention name
            </label>
            <input
              id="project-name"
              className="text-input"
              autoFocus
              maxLength={60}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <button
              className="button button-primary modal-submit"
              type="submit"
            >
              Save name
            </button>
          </form>
        </Modal>
      )}
      {help && (
        <Modal title="Build your way" onClose={() => setHelp(false)}>
          <p>
            Drag a piece from the library, or choose one and click a free spot.
          </p>
          <ul className="help-list">
            <li>
              Gold dots join pieces. Rose dots link power. Violet dots lock
              cargo. Green dots are connected.
            </li>
            <li>
              Click a matching dot or use the attachment menu to connect a
              piece.
            </li>
            <li>
              Move (G), rotate (R), duplicate (Ctrl/⌘ D), or delete a selected
              piece. Undo brings an edit back.
            </li>
            <li>Drag to look around, right-drag to pan, and scroll to zoom.</li>
            <li>
              Use the piece menu and number fields for precise edits. Each
              position unit is 10 cm.
            </li>
          </ul>
          <p>
            Add a treasure chest, then start a test. Use W A S D, arrow keys, or
            the onscreen controls to drive.
          </p>
        </Modal>
      )}
    </>
  );
}
