import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { RotateCw, View } from "lucide-react";
import { NauticalArt } from "../ui/NauticalArt";
import { useReducedMotion } from "../../utils/useReducedMotion";

const HeroScene = lazy(() =>
  import("../scene/HeroScene").then((m) => ({ default: m.HeroScene })),
);

function SceneFallback({
  failed = false,
  onUnavailable,
}: {
  failed?: boolean;
  onUnavailable?: () => void;
}) {
  useEffect(() => {
    if (failed) onUnavailable?.();
  }, [failed, onUnavailable]);
  return (
    <div className="home-scene-fallback" role="status">
      <NauticalArt kind="chest" />
      <p>
        {failed
          ? "The 3D preview is unavailable. Your adventure can still begin below."
          : "Opening the islands…"}
      </p>
    </div>
  );
}
class ShowcaseBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function HeroShowcase() {
  const host = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [visible, setVisible] = useState(false);
  const [entered, setEntered] = useState(false);
  const [tabVisible, setTabVisible] = useState(!document.hidden);
  const [ready, setReady] = useState(false);
  const [turns, setTurns] = useState(0);
  const [sideView, setSideView] = useState(false);
  const reducedMotion = useReducedMotion();
  const markReady = useCallback(() => setReady(true), []);
  const markUnavailable = useCallback(() => setReady(false), []);
  const turnTreasure = useCallback(() => setTurns((n) => n + 1), []);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (entry.isIntersecting) setEntered(true);
      },
      { threshold: 0 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const update = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  return (
    <div className="home-showcase" ref={host}>
      <div
        className="hero-scene"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const rect = event.currentTarget.getBoundingClientRect();
          pointer.current = {
            x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
            y: ((event.clientY - rect.top) / rect.height) * 2 - 1,
          };
        }}
        onPointerLeave={() => {
          pointer.current = { x: 0, y: 0 };
        }}
      >
        <ShowcaseBoundary
          fallback={<SceneFallback failed onUnavailable={markUnavailable} />}
        >
          <Suspense fallback={<SceneFallback />}>
            {entered ? (
              <HeroScene
                active={visible && tabVisible}
                reducedMotion={reducedMotion}
                pointer={pointer}
                turns={turns}
                sideView={sideView}
                onTurn={turnTreasure}
                onReady={markReady}
                fallback={
                  <SceneFallback failed onUnavailable={markUnavailable} />
                }
              />
            ) : (
              <SceneFallback />
            )}
          </Suspense>
        </ShowcaseBoundary>
      </div>
      <div
        className="showcase-controls"
        role="group"
        aria-label="Adventure preview controls"
      >
        <button
          className="text-button"
          disabled={!ready}
          onClick={turnTreasure}
        >
          <RotateCw size={16} aria-hidden="true" /> Turn treasure
        </button>
        <button
          className="text-button"
          disabled={!ready}
          aria-pressed={sideView}
          onClick={() => setSideView((value) => !value)}
        >
          <View size={16} aria-hidden="true" /> Another angle
        </button>
      </div>
      <p className="showcase-caption">
        Explore the islands, then invent your own way across
      </p>
    </div>
  );
}
