import { connectBrowserNavigation } from "./state/browserNavigation";
import { useSimulationStore } from "./state/useSimulationStore";
import { lazy, Suspense, useEffect, useRef } from "react";
import { HomePage } from "./pages/HomePage";
import { useProjectStore } from "./state/useProjectStore";
const BuildPage = lazy(() =>
  import("./pages/BuildPage").then((m) => ({ default: m.BuildPage })),
);
const TestPage = lazy(() =>
  import("./pages/TestPage").then((m) => ({ default: m.TestPage })),
);
export default function App() {
  const view = useProjectStore((s) => s.view);
  const previous = useRef(view);
  useEffect(connectBrowserNavigation, []);
  useEffect(() => {
    const titles = {
      home: "The Invention Playground",
      build: "Build · Treasure Voyage",
      test: "Treasure Voyage",
    };
    document.title = `KITA — ${titles[view]}`;
    if (previous.current === "test" && view !== "test")
      useSimulationStore.getState().stop();
    if (view !== previous.current) {
      window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        const main = document.querySelector<HTMLElement>("main");
        main?.setAttribute("tabindex", "-1");
        main?.focus({ preventScroll: true });
      });
      previous.current = view;
    }
  }, [view]);
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to playground content
      </a>
      <Suspense
        fallback={
          <main id="main-content" className="page-loading" role="status">
            Opening your playground…
          </main>
        }
      >
        {view === "home" ? (
          <HomePage />
        ) : view === "build" ? (
          <BuildPage />
        ) : (
          <TestPage />
        )}
      </Suspense>
    </>
  );
}
