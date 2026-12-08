import { useEffect } from "react";
import { useProjectStore } from "../state/useProjectStore";
export function useEditorKeyboard() {
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target.isContentEditable
      )
        return;
      if (document.querySelector("dialog[open]:not(.workspace-tour)")) return;
      const store = useProjectStore.getState();
      if (store.view !== "build") return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "d") {
        event.preventDefault();
        store.duplicateSelected();
      } else if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "z"
      ) {
        event.preventDefault();
        if (event.shiftKey) store.redo();
        else store.undo();
      } else if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        store.removeSelected();
      } else if (event.key === "Escape") {
        store.beginPlacement(null);
        store.select(null);
      } else if (event.key.toLowerCase() === "g") store.setMode("translate");
      else if (event.key.toLowerCase() === "r") {
        if (store.placementKind) store.rotatePlacement();
        else store.setMode("rotate");
      }
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, []);
}
