import { NauticalArt } from "./NauticalArt";
import { InventionLibrary } from "./InventionLibrary";
import { Onboarding } from "./Onboarding";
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
  FolderOpen,
  Save,
} from "lucide-react";
import { Logo } from "./Logo";
import { IconButton } from "./IconButton";
import { Modal } from "./Modal";
import { useProjectStore } from "../../state/useProjectStore";

export function WorkspaceHeader({
  onShowAround,
}: {
  onShowAround?: () => void;
}) {
  const store = useProjectStore();
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(store.project.name);
  const [help, setHelp] = useState(false);
  const [fileMessage, setFileMessage] = useState("");
  const [libraryOpen, setLibraryOpen] = useState(false);
  return (
    <>
      <header className="workspace-header">
        <Logo />
        <div className="project-heading">
          {store.view === "build" ? (
            <h1 className="voyage-heading">
              <NauticalArt kind="flag" />
              Treasure Voyage
            </h1>
          ) : (
            <span className="voyage-heading">
              <NauticalArt kind="flag" />
              Treasure Voyage
            </span>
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
          <IconButton
            label="Save invention"
            onClick={() =>
              setFileMessage(
                store.saveInvention() ? "Invention saved in this browser." : "",
              )
            }
          >
            <Save size={18} />
          </IconButton>
          <button
            className="inventions-button"
            onClick={() => {
              useSimulationStore.getState().pause();
              store.refreshInventions();
              setLibraryOpen(true);
            }}
          >
            <FolderOpen size={18} />
            Inventions
          </button>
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
          {onShowAround ? (
            <button
              className="text-button workspace-tour-open"
              aria-haspopup="dialog"
              onClick={onShowAround}
            >
              <HelpCircle size={19} aria-hidden="true" /> Show me around
            </button>
          ) : (
            <IconButton
              label="Quick introduction"
              onClick={() => {
                useSimulationStore.getState().pause();
                setHelp(true);
              }}
            >
              <HelpCircle size={19} />
            </IconButton>
          )}
          <IconButton
            label="Back to home"
            onClick={() => store.navigate("home")}
          >
            <House size={19} />
          </IconButton>
        </div>
      </header>
      {store.storageWarning && (
        <div className="storage-warning" role="alert">
          {store.storageWarning}
        </div>
      )}
      {fileMessage && !store.storageWarning && (
        <p className="file-feedback" role="status">
          {fileMessage}
        </p>
      )}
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
      {help && <Onboarding onClose={() => setHelp(false)} />}
      {libraryOpen && (
        <InventionLibrary onClose={() => setLibraryOpen(false)} />
      )}
    </>
  );
}
