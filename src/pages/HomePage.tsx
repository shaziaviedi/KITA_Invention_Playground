import {
  Component,
  Suspense,
  useCallback,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
  type PointerEvent,
} from "react";
import { ArrowDown, ArrowUp, ArrowRight } from "lucide-react";
import { Logo, LogoMark } from "../components/ui/Logo";
import { ShorelineTitle } from "../components/home/ShorelineTitle";
import { HomeLandscape } from "../components/home/HomeLandscape";
import { CycleDrawing } from "../components/home/InventionCycle";
import { CYCLE_STAGES } from "../components/home/cycleLayout";
import {
  useHomeScroll,
  type HomeSceneId,
} from "../components/home/useHomeScroll";
import { useProjectStore } from "../state/useProjectStore";
import { HomeWorld } from "../components/scene/home/HomeWorld";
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
  function moveScenePointer(
    event: PointerEvent<HTMLElement>,
    id: "opening" | "voyage",
  ) {
    if (event.pointerType !== "mouse" || reduced) return;
    const bounds = motion.current.bounds[id];
    if (!bounds?.width) return;
    const pointer =
      id === "voyage" ? motion.current.voyagePointer : motion.current.pointer;
    pointer.x = Math.max(
      -1,
      Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1),
    );
    window.dispatchEvent(new Event("kita-home-frame"));
  }
  function resetScenePointer(id: "opening" | "voyage") {
    const pointer =
      id === "voyage" ? motion.current.voyagePointer : motion.current.pointer;
    pointer.x = 0;
    window.dispatchEvent(new Event("kita-home-frame"));
  }
  function art(id: HomeSceneId, label: string) {
    return (
      <div
        ref={slots[id]}
        className={`home-art art-${id}`}
        role="img"
        aria-label={label}
      />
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
          <a href="#beyond-heading">Beyond the screen</a>
        </nav>
      </header>
      <main id="main-content">
        <section
          className="home-opening"
          data-home-section="opening"
          aria-labelledby="home-title"
          onPointerMove={(event) => moveScenePointer(event, "opening")}
          onPointerLeave={() => resetScenePointer("opening")}
        >
          <HomeLandscape variant="opening" />
          <h1 id="home-title">
            <ShorelineTitle reduced={reduced} />
          </h1>
          {art(
            "opening-title",
            "Modular parts behind the KITA lettering and a ring crossing its foreground edge",
          )}
          {art(
            "opening",
            "Floating modular building parts, including a propeller and power module",
          )}
          {art("opening-details", "A floating buoyant block, beam, and wedge")}
          <div className="opening-copy">
            <p className="brand-expansion">Kids Inventing Together for All</p>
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
        <div className="voyage-approach" aria-hidden="true" />
        <section
          id="playground"
          className="home-adventure"
          data-home-section="voyage"
          aria-labelledby="voyage-heading"
        >
          <HomeLandscape variant="voyage" />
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
            <button className="button voyage-enter" onClick={start}>
              Enter Treasure Voyage
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
          <div
            className="adventure-world"
            onPointerMove={(event) => moveScenePointer(event, "voyage")}
            onPointerLeave={() => resetScenePointer("voyage")}
          >
            {art(
              "voyage",
              "Two tropical islands, docks, rocks, a pirate flag and a treasure chest",
            )}
            <button
              ref={treasureTarget}
              className="home-treasure-target"
              aria-label="Rotate treasure chest"
              data-touched={turns > 0 || undefined}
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
            >
              <svg
                className="treasure-pin"
                viewBox="0 0 36 48"
                aria-hidden="true"
              >
                <path
                  d="M18 45C15 36 3 28 3 18a15 15 0 0 1 30 0c0 10-12 18-15 27Z"
                  fill="var(--astro-dust)"
                  stroke="var(--night)"
                  strokeWidth="2.5"
                />
                <path d="m18 9 8 9-8 9-8-9Z" fill="var(--night)" />
              </svg>
            </button>
          </div>
          {unavailable && (
            <p className="adventure-unavailable" role="status">
              The 3D scene is unavailable. You can still start inventing.
            </p>
          )}
        </section>
        <section className="home-process" aria-labelledby="cycle-heading">
          <div id="how-it-works" className="cycle-presentation">
            <h2 id="cycle-heading">Invention Cycle</h2>
            <p className="sr-only">
              Imagine, Build, Test, Improve, then Imagine again
            </p>
            <div className="cycle-viewport">
              <div className="cycle-world" data-home-cycle>
                <CycleDrawing />
                {CYCLE_STAGES.map(({ id, title, text, x, y }) => (
                  <section
                    key={id}
                    className={`home-moment moment-${id} ${x < 0 ? "moment-left" : "moment-right"}`}
                    style={{ "--stage-x": x, "--stage-y": y } as CSSProperties}
                    data-home-section={id}
                    aria-labelledby={`${id}-heading`}
                  >
                    <div className="moment-copy">
                      <h3 id={`${id}-heading`}>{title}</h3>
                      <p>{text}</p>
                    </div>
                    <div className="moment-visual">
                      {art(
                        id,
                        `${title}: an idea changing through modular pieces`,
                      )}
                    </div>
                  </section>
                ))}
                <LogoMark className="cycle-logo" size={96} label="KITA" />
              </div>
            </div>
          </div>
        </section>
        <section className="home-ecosystem" aria-labelledby="beyond-heading">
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
          <svg
            className="ecosystem-wave"
            preserveAspectRatio="none"
            viewBox="0 0 1200 40"
            fill="none"
            aria-hidden="true"
          >
            <path
              data-divider-draw
              vectorEffect="non-scaling-stroke"
              d="M0 20Q30 2 60 20T120 20T180 20T240 20T300 20T360 20T420 20T480 20T540 20T600 20T660 20T720 20T780 20T840 20T900 20T960 20T1020 20T1080 20T1140 20T1200 20"
            />
          </svg>
          <div className="ecosystem-groups">
            <article className="ecosystem-tools">
              <h3>Tools &amp; places</h3>
              <p>
                Build with digital tools and shared physical kits. Find room to
                experiment at a community invention hub.
              </p>
            </article>
            <article className="ecosystem-people">
              <h3>People</h3>
              <p>
                Explore alongside other young inventors, with local mentors and
                educators to help you keep asking questions.
              </p>
            </article>
            <article className="ecosystem-knowledge">
              <h3>Shared knowledge</h3>
              <p>
                Discover open-source projects, share what you notice, and build
                on each other’s ideas.
              </p>
            </article>
          </div>
        </section>
        <section
          className="home-invitation"
          data-home-section="invitation"
          aria-labelledby="invitation-heading"
        >
          <HomeLandscape variant="closing" />
          <div>
            <h2 id="invitation-heading">
              Where will your
              <br />
              idea take you?
            </h2>
            <button className="home-action-link" onClick={start}>
              {hasProject
                ? "Back to your invention"
                : "Make something of your own"}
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
