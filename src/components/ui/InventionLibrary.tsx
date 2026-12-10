import { useState } from "react";
import { Modal } from "./Modal";
import { useProjectStore } from "../../state/useProjectStore";
export function InventionLibrary({ onClose }: { onClose: () => void }) {
  const project = useProjectStore((s) => s.project);
  const inventions = useProjectStore((s) => s.inventions);
  const warning = useProjectStore((s) => s.projectWarning);
  const [message, setMessage] = useState("");
  const store = useProjectStore.getState;
  return (
    <Modal title="Your inventions" className="workspace-popup" onClose={onClose}>
      <p>Saved in this browser, on this device. Changes save as you build.</p>
      <div className="modal-actions library-actions">
        <button
          className="button button-primary"
          onClick={() =>
            setMessage(
              store().saveInvention()
                ? "Invention saved."
                : "Could not save. Your invention is still open.",
            )
          }
        >
          Save invention
        </button>
        <button
          className="button button-outline"
          onClick={() => {
            if (store().newInvention()) onClose();
          }}
        >
          New invention
        </button>
      </div>
      {warning && (
        <p className="storage-warning" role="alert">
          {warning}
        </p>
      )}
      <p className="library-feedback" role="status">
        {message}
      </p>
      <ul className="invention-list">
        {inventions
          .slice()
          .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
          .map((saved) => (
            <li key={saved.id}>
              <div>
                <strong>{saved.name}</strong>
                <p>
                  {saved.parts.length}{" "}
                  {saved.parts.length === 1 ? "piece" : "pieces"} ·{" "}
                  <time dateTime={saved.updatedAt}>
                    {new Date(saved.updatedAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </time>
                </p>
              </div>
              <button
                className="text-button"
                disabled={saved.id === project.id}
                aria-label={`Load ${saved.name}`}
                onClick={() => {
                  if (store().loadInvention(saved.id)) onClose();
                  else setMessage(store().editorMessage);
                }}
              >
                {saved.id === project.id ? "Open now" : "Load"}
              </button>
            </li>
          ))}
      </ul>
      {!inventions.length && (
        <p>Save this invention to begin your collection.</p>
      )}
    </Modal>
  );
}
