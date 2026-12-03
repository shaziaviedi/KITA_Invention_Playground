import { Lightbulb, Blocks, Waves, RefreshCw } from "lucide-react";
import { Logo } from "../components/ui/Logo";
import { HeroScene } from "../components/scene/HeroScene";
import { useProjectStore } from "../state/useProjectStore";

const cycle = [
  {
    title: "Imagine",
    text: "Start with a what if",
    icon: Lightbulb,
    color: "honey",
  },
  {
    title: "Build",
    text: "Give your idea a shape",
    icon: Blocks,
    color: "jade",
  },
  {
    title: "Test",
    text: "Find out what happens",
    icon: Waves,
    color: "violet",
  },
  {
    title: "Improve",
    text: "Try another possibility",
    icon: RefreshCw,
    color: "peach",
  },
];
export function HomePage() {
  const navigate = useProjectStore((s) => s.navigate);
  const hasProject = useProjectStore((s) => s.project.parts.length > 0);
  return (
    <div className="home-page">
      <header className="home-header">
        <Logo />
        <nav aria-label="Main navigation">
          <a href="#playground">The playground</a>
          <a href="#how-it-works">How it works</a>
        </nav>
      </header>
      <main id="main-content">
        <section
          className="home-hero"
          id="playground"
          aria-labelledby="hero-heading"
        >
          <div className="hero-copy">
            <h1 id="hero-heading">
              Your next idea
              <br />
              starts <span>here</span>
            </h1>
            <p>
              Invent something that’s yours. Choose your pieces, try a new
              shape, and see where it takes you.
            </p>
            <button
              className="button button-primary start-button"
              onClick={() => navigate("build")}
            >
              {hasProject ? "Keep inventing" : "Start inventing"}
            </button>
            <p className="hero-footnote">
              You don’t need experience. Just curiosity.
            </p>
          </div>
          <div className="challenge-feature">
            <div className="challenge-feature-heading">
              <h2>Treasure Voyage</h2>
              <p>
                The treasure is stranded. Can you bring it safely across the
                sea?
              </p>
            </div>
            <div className="hero-scene">
              <HeroScene />
            </div>
            <p className="challenge-caption">
              A sea to cross. Your own way across it.
            </p>
          </div>
        </section>
        <section
          className="creative-cycle"
          id="how-it-works"
          aria-labelledby="cycle-heading"
        >
          <h2 id="cycle-heading">Make it your way</h2>
          <div className="cycle-steps">
            {cycle.map(({ title, text, icon: Icon, color }) => (
              <div className="cycle-step" key={title}>
                <Icon
                  className={`cycle-icon ${color}`}
                  size={28}
                  strokeWidth={1.7}
                />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="home-footer">
        <span>© {new Date().getFullYear()} KITA</span>
        <span>Made for curious minds</span>
      </footer>
    </div>
  );
}
