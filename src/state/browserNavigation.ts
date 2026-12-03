import type { View } from "./types";
import { useProjectStore } from "./useProjectStore";
export function viewFromHash(hash: string): View {
  return hash === "#/build" ? "build" : hash === "#/test" ? "test" : "home";
}
export function connectBrowserNavigation() {
  let readingLocation = false;
  const read = () => {
    if (
      !["", "#/", "#/build", "#/test", "#playground", "#how-it-works"].includes(
        window.location.hash,
      )
    )
      return;
    const view = viewFromHash(window.location.hash);
    if (useProjectStore.getState().view === view) return;
    readingLocation = true;
    useProjectStore.getState().navigate(view);
    readingLocation = false;
  };
  read();
  const unsubscribe = useProjectStore.subscribe((state, previous) => {
    if (readingLocation || state.view === previous.view) return;
    window.history.pushState(
      null,
      "",
      state.view === "home" ? "#/" : `#/${state.view}`,
    );
  });
  window.addEventListener("popstate", read);
  window.addEventListener("hashchange", read);
  return () => {
    unsubscribe();
    window.removeEventListener("popstate", read);
    window.removeEventListener("hashchange", read);
  };
}
