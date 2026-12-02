import { Lightbulb, Blocks, Waves, RefreshCw, Sparkles, Compass, MoveUpRight, Heart, MousePointer2 } from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { HeroScene } from '../components/scene/HeroScene';
import { useProjectStore } from '../state/useProjectStore';
const cycle = [
  { title: 'Imagine', text: 'Start with a “what if?”', icon: Lightbulb, color: 'honey' },
  { title: 'Build', text: 'Give your idea a shape.', icon: Blocks, color: 'jade' },
  { title: 'Test', text: 'See what you discover.', icon: Waves, color: 'violet' },
  { title: 'Improve', text: 'Try a new possibility.', icon: RefreshCw, color: 'peach' },
];
export function HomePage() {
  const navigate = useProjectStore(s => s.navigate);
  const hasProject = useProjectStore(s => s.project.parts.length > 0);
  return <div className="home-page">
    <header className="home-header"><Logo /><nav aria-label="Main navigation"><a href="#playground" className="nav-current">The playground</a><a href="#how-it-works">How it works</a></nav><span className="header-note"><span className="tiny-spark">✳</span> A space for your big ideas</span></header>
    <main id="main-content">
      <section className="home-hero" id="playground" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <span className="eyebrow hero-eyebrow"><span className="small-star">✳</span> HELLO, FUTURE INVENTOR.</span>
          <h1 id="hero-heading">A little curiosity.<br />A world of<br /><span className="possibility">possibility.<svg viewBox="0 0 340 15" aria-hidden="true"><path d="M3 10 Q170 -3 337 8" /></svg></span></h1>
          <p>You don’t need to have all the answers.<br className="desktop-break" /> Just an idea, and a little room to play.</p>
          <button className="button button-primary start-button" onClick={() => navigate('build')}><Sparkles size={19} />{hasProject ? 'Keep inventing' : 'Start inventing'}</button>
          <span className="hero-footnote">No instructions. No perfect answers. Just you.</span>
        </div>
        <div className="challenge-art">
          <div className="art-topline"><span className="challenge-pill"><Compass size={15} /> YOUR FIRST CHALLENGE</span><span className="art-spark" aria-hidden="true">✦</span></div>
          <div className="hero-scene"><HeroScene /></div>
          <div className="floating-note note-one">A treasure. A sea.<br />Your bright idea.<svg viewBox="0 0 70 45" aria-hidden="true"><path d="M1 1Q2 32 60 30M49 22l13 9-13 10" /></svg></div>
          <div className="art-bottom"><div><span className="eyebrow">MAKE SOMETHING. MAKE IT YOURS.</span><h2>Treasure Voyage</h2><p>The treasure is stranded! Can you invent a way<br className="desktop-break" /> to bring it safely across the sea?</p></div><span className="challenge-stamp" aria-hidden="true"><Waves size={29} /></span></div>
          <span className="art-corner" aria-hidden="true"><MoveUpRight size={21} /></span>
        </div>
      </section>
      <section className="creative-cycle" id="how-it-works" aria-labelledby="cycle-heading">
        <div className="cycle-intro"><span className="eyebrow">THERE’S NO ONE WAY.</span><h2 id="cycle-heading">That’s the whole idea.</h2><p>Make, discover, change your mind.<br />Great ideas go around a few times.</p></div>
        <div className="cycle-steps">{cycle.map(({ title, text, icon: Icon, color }, i) => <div className="cycle-step" key={title}><div className={`cycle-icon ${color}`}><Icon size={23} strokeWidth={1.7} /></div><h3>{title}</h3><p>{text}</p>{i < 3 && <span className="cycle-connector" aria-hidden="true">···</span>}</div>)}</div>
      </section>
      <div className="belong-note"><Heart size={15} /><span>For curious minds. All kinds.</span><span className="belong-divider" /><span>You’re an inventor already. You just might not know it yet.</span></div>
    </main>
    <footer className="home-footer"><span>© {new Date().getFullYear()} KITA · Made for possibility.</span><span><MousePointer2 size={13} /> An early playground. A whole lot ahead.</span></footer>
  </div>;
}
