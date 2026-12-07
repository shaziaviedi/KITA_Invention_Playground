import { ArrowRight, Lightbulb, Blocks, Waves, RefreshCw } from "lucide-react";
import { NauticalArt } from "../components/ui/NauticalArt";
import { Logo } from "../components/ui/Logo";
import { HeroShowcase } from "../components/home/HeroShowcase";
import { useHomeReveals } from "../components/home/useHomeReveals";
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
const beyond = [
  {
    title: "More tools to try",
    text: "Digital tools and shared physical invention kits give you different ways to experiment at community hubs.",
  },
  {
    title: "People to learn with",
    text: "Local mentors, educators, and other young inventors help you explore unfamiliar skills and work through ideas.",
  },
  {
    title: "Ideas to build on",
    text: "Open-source projects and learning resources let you learn from other people’s inventions and take them somewhere new.",
  },
];
export function HomePage() {
  const home = useHomeReveals();
  const navigate = useProjectStore((s) => s.navigate);
  const hasProject = useProjectStore((s) => s.project.parts.length > 0);
  return (
    <div className="home-page" ref={home}>
      <header className="home-header">
        <Logo />
        <nav aria-label="Main navigation">
          <a href="#playground">
            <NauticalArt kind="ship" />
            Treasure Voyage
          </a>
          <a href="#how-it-works">How it works</a>
        </nav>
      </header>
      <main id="main-content">
        <section className="home-hero" aria-labelledby="hero-heading">
          <div className="hero-copy">
            <h1 id="hero-heading">
              <span className="hero-title-line">Follow your</span>
              <span className="hero-title-line hero-curiosity">
                curiosity <NauticalArt kind="compass" />
              </span>
            </h1>
            <p>
              KITA is an invention playground for ages 11–14. Start with
              something you love, explore an unfamiliar skill, and choose what
              to try next.
            </p>
            <button
              className="button button-primary start-button"
              onClick={() => navigate("build")}
            >
              {hasProject ? "Keep inventing" : "Start inventing"}
            </button>
          </div>
          <section
            className="challenge-feature"
            id="playground"
            aria-labelledby="voyage-heading"
          >
            <div className="challenge-feature-heading">
              <h2 id="voyage-heading">
                <NauticalArt kind="skull" />
                Treasure Voyage
              </h2>
              <p>
                Invent a way to carry stranded treasure through rocks, currents,
                and open sea.
              </p>
            </div>
            <HeroShowcase />
            <button
              className="button button-outline challenge-start"
              onClick={() => navigate("build")}
              aria-label="Build for Treasure Voyage"
            >
              Build your invention
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          </section>
        </section>
        <section
          className="creative-cycle home-reveal"
          id="how-it-works"
          aria-labelledby="cycle-heading"
        >
          <h2 id="cycle-heading">How invention works</h2>
          <div className="cycle-steps">
            {cycle.map(({ title, text, icon: Icon, color }) => (
              <div className="cycle-step" key={title}>
                <div className="cycle-step-title">
                  <Icon
                    className={`cycle-icon ${color}`}
                    size={23}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <h3>{title}</h3>
                </div>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
        <section
          className="beyond-screen home-reveal"
          aria-labelledby="beyond-heading"
        >
          <div className="beyond-introduction">
            <h2 id="beyond-heading">Beyond the screen</h2>
            <p>
              This browser workshop is part of a wider, publicly supported
              network. Wherever you live, whatever your budget or starting
              point, there’s room to make.
            </p>
          </div>
          <div className="beyond-resources">
            {beyond.map(({ title, text }) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="home-footer">
        <span>© KITA</span>
        <span>Keep asking what if</span>
      </footer>
    </div>
  );
}
