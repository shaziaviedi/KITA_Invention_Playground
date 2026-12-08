import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ArrowDown, ArrowUp, ArrowRight } from "lucide-react";
import { NauticalArt } from "../components/ui/NauticalArt";
import { Logo } from "../components/ui/Logo";
import {
  ProcessDrawing,
  type InventionMoment,
} from "../components/home/ProcessDrawing";
import {
  useHomeScroll,
  type HomeSceneId,
} from "../components/home/useHomeScroll";
import { useProjectStore } from "../state/useProjectStore";
const HomeWorld = lazy(() =>
  import("../components/scene/home/HomeWorld").then((m) => ({
    default: m.HomeWorld,
  })),
);
class HomeWorldBoundary extends Component<
  { children: ReactNode; onUnavailable: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onUnavailable();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
const moments: { id: InventionMoment; title: string; text: string }[] = [
  { id: "imagine", title: "Imagine", text: "Start with a what if" },
  { id: "build", title: "Build", text: "Give your idea a shape" },
  { id: "test", title: "Test", text: "Find out what happens" },
  { id: "improve", title: "Improve", text: "Try another possibility" },
];
export function HomePage() {
  const { root, slots, motion, reduced } = useHomeScroll();
  const navigate = useProjectStore((s) => s.navigate);
  const hasProject = useProjectStore((s) => s.project.parts.length > 0);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [turns, setTurns] = useState(0);
  const treasureTarget = useRef<HTMLButtonElement>(null);
  const onReady = useCallback(() => setReady(true), []);
  const onUnavailable = useCallback(() => {
    setUnavailable(true);
    setReady(false);
  }, []);
  const turnTreasure = useCallback(() => setTurns((value) => value + 1), []);
  const start = () => navigate("build");
  const startText = hasProject ? "Keep inventing" : "Start inventing";
  function art(id: HomeSceneId, label: string) {
    return (
      <div
        ref={slots[id]}
        className={`home-art art-${id}`}
        role="img"
        aria-label={label}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const rect = event.currentTarget.getBoundingClientRect();
          motion.current.pointer = {
            x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
            y: ((event.clientY - rect.top) / rect.height) * 2 - 1,
          };
        }}
        onPointerLeave={() => {
          motion.current.pointer = { x: 0, y: 0 };
        }}
      >
        {!ready && (
          <div className="home-art-fallback">
            <NauticalArt kind={id === "voyage" ? "ship" : "compass"} />
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="home-page" ref={root}>
      <HomeWorldBoundary onUnavailable={onUnavailable}>
        <Suspense fallback={null}>
          {!unavailable && (
            <HomeWorld
              treasureTarget={treasureTarget}
              motion={motion}
              reduced={reduced}
              turns={turns}
              onReady={onReady}
            />
          )}
        </Suspense>
      </HomeWorldBoundary>

      <header className="home-header">
        <Logo />
        <nav aria-label="Main navigation">
          <a href="#playground">The adventure</a>
          <a href="#how-it-works">The possibilities</a>
          <button className="button button-primary" onClick={start}>
            {startText}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </nav>
      </header>
      <main id="main-content">
        <section
          className="home-opening"
          data-home-section="opening"
          aria-labelledby="home-title"
        >
          <h1 id="home-title">KITA</h1>
          {art(
            "opening",
            "Floating modular pieces: a buoyant block, panel, sphere and propeller",
          )}
          <div className="opening-copy">
            <h2>
              Make room for
              <br />
              your what if
            </h2>
            <p>
              An invention playground for ages 11–14. Start with an idea. See
              where it takes you.
            </p>
            <button className="button button-primary" onClick={start}>
              {startText}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
          <a className="home-scroll-link" href="#playground">
            <ArrowDown size={18} aria-hidden="true" />
            An adventure is waiting
          </a>
        </section>
        <section
          id="playground"
          className="home-adventure"
          data-home-section="voyage"
          aria-labelledby="voyage-heading"
        >
          <h2 id="voyage-heading" className="home-scroll-title">
            Treasure
            <br />
            <span>Voyage</span>
          </h2>
          <div className="adventure-copy">
            <p className="adventure-description home-scroll-title">
              Invent a way to carry stranded treasure through rocks, currents,
              and open sea.
            </p>
            <button
              className="button button-primary"
              onClick={start}
              aria-label="Build for Treasure Voyage"
            >
              Begin your voyage
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="adventure-world">
            {art(
              "voyage",
              "Two tropical islands, docks, rocks, a pirate flag and a treasure chest",
            )}
            <button
              ref={treasureTarget}
              className="home-treasure-target"
              aria-label="Rotate treasure chest"
              hidden={!ready}
              disabled={!ready}
              onClick={turnTreasure}
              onPointerEnter={() => {
                motion.current.treasureActive = true;
              }}
              onPointerLeave={() => {
                motion.current.treasureActive = false;
              }}
              onFocus={() => {
                motion.current.treasureActive = true;
                window.dispatchEvent(new Event("kita-home-frame"));
              }}
              onBlur={() => {
                motion.current.treasureActive = false;
              }}
            />
            <svg
              className="adventure-waves"
              viewBox="0 0 600 280"
              fill="none"
              aria-hidden="true"
            >
              <path d="M20 190 Q70 160 120 190 T220 190 T320 190 T420 190 T520 190 T620 190 M90 225 Q130 205 170 225 T250 225 T330 225 T410 225 T490 225" />
            </svg>
          </div>
          {unavailable && (
            <p className="adventure-unavailable" role="status">
              The 3D scene is unavailable. You can still start inventing.
            </p>
          )}
        </section>
        <div
          id="how-it-works"
          className="home-process"
          aria-label="The invention cycle"
        >
          {moments.map(({ id, title, text }) => (
            <section
              key={id}
              className={`home-moment moment-${id}`}
              data-home-section={id}
              aria-labelledby={`${id}-heading`}
            >
              <div className="moment-copy">
                <h2 id={`${id}-heading`} className="home-scroll-title">
                  {title}
                </h2>
                <p>{text}</p>
              </div>
              <div className="moment-visual">
                <ProcessDrawing moment={id} />
                {art(
                  id,
                  `${title}: an illustration of an idea changing, using the same modular pieces`,
                )}
              </div>
            </section>
          ))}
        </div>
        <section
          className="home-ecosystem"
          data-home-section="ecosystem"
          aria-labelledby="beyond-heading"
        >
          <div className="ecosystem-intro">
            <h2 id="beyond-heading">
              Beyond
              <br />
              the screen
            </h2>
            <p>
              KITA is a publicly supported network. Wherever you live, whatever
              your budget or experience, there’s room to invent.
            </p>
          </div>
          <div className="ecosystem-world">
            {art(
              "ecosystem",
              "Connected modular forms representing tools, people and shared knowledge",
            )}
            <svg
              viewBox="0 0 600 380"
              fill="none"
              className="ecosystem-connections"
              aria-hidden="true"
            >
              <path
                data-draw
                d="M65 84 C210 35 366 35 505 112 S450 326 280 316 S32 210 65 84 Z M65 84 L280 316 L505 112"
              />
            </svg>
          </div>
          <div className="ecosystem-tools">
            <h3>Tools</h3>
            <p>
              Digital workspaces, shared invention kits, and places to make.
            </p>
          </div>
          <div className="ecosystem-people">
            <h3>People</h3>
            <p>Local mentors, educators, and other young inventors.</p>
          </div>
          <div className="ecosystem-knowledge">
            <h3>Knowledge</h3>
            <p>
              Open-source projects and shared resources. Learn from an
              invention, then take it somewhere new.
            </p>
          </div>
        </section>
        <section
          className="home-invitation"
          data-home-section="invitation"
          aria-labelledby="invitation-heading"
        >
          <div>
            <h2 id="invitation-heading">
              Where will your
              <br />
              idea take you?
            </h2>
            <button className="button button-primary" onClick={start}>
              {startText}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
          {art(
            "invitation",
            "A floating propeller and colorful modular pieces",
          )}
        </section>
      </main>
      <footer className="home-footer">
        <span>© KITA</span>
        <a href="#home-title">
          Back to the beginning
          <ArrowUp size={15} aria-hidden="true" />
        </a>
      </footer>
    </div>
  );
}
