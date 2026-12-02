import { Compass, CornerUpLeft, Flag, Info, Play, FlaskConical, Box } from 'lucide-react';
import { WorkspaceHeader } from '../components/ui/WorkspaceHeader';
import { CourseScene } from '../components/scene/CourseScene';
import { useProjectStore } from '../state/useProjectStore';
export function TestPage() {
  const navigate = useProjectStore(s => s.navigate);
  const count = useProjectStore(s => s.project.parts.length);
  return <div className="workspace-page"><WorkspaceHeader /><main id="main-content" className="testing-layout">
    <div className="testing-top"><div><span className="eyebrow">A NEW PERSPECTIVE</span><h1>Meet your sea of possibilities.</h1></div><button className="button button-outline" onClick={() => navigate('build')}><CornerUpLeft size={17} />Return to Build</button></div>
    <div className="preview-notice"><Info size={19} /><p><strong>You’re exploring the course.</strong> Water physics and obstacle interactions aren’t connected yet. Your invention stays at the starting island; this preview won’t produce test results.</p><span className="preview-badge">COURSE PREVIEW</span></div>
    <div className="testing-grid"><section className="test-environment" aria-label="3D water obstacle course"><div className="environment-heading"><span><Compass size={17} />Treasure Voyage</span><span className="preview-badge">PREVIEW ONLY</span></div><CourseScene /><div className="course-legend"><span><Box size={15} />Start island · {count ? `Your invention (${count} pieces)` : 'No invention yet'}</span><span><Flag size={15} />Destination</span></div><span className="course-orbit-note">Drag to explore · Scroll to zoom</span></section>
      <aside className="results-panel"><div className="panel-heading"><span className="section-icon violet"><FlaskConical size={20} /></span><div><h2>Your next discovery</h2><p>Every experiment is a beginning.</p></div></div><div className="test-state"><span className="eyebrow">TEST STATUS</span><h3>Not started</h3><p>Simulation isn’t available in this version.</p></div><button className="button button-primary" disabled><Play size={16} />Start test</button><div className="progress-label"><span>Course progress</span><span>—</span></div><div className="inactive-progress" aria-label="No test progress; simulation unavailable" /><div className="results-empty"><FlaskConical size={30} strokeWidth={1.3} /><h3>Discovery awaits.</h3><p>No results yet. When testing is ready, this is where you’ll see what happened and find ideas for your next try.</p></div><div className="reflection-prompt"><span className="eyebrow">WHILE YOU’RE HERE…</span><p>What might help your invention carry the treasure around those rocks?</p></div><button className="button button-outline" onClick={() => navigate('build')}>Keep shaping your idea</button></aside>
    </div>
  </main><footer className="workspace-footer"><span>Curiosity is your compass.</span><span>Imagine. Build. Test. Improve. Repeat.</span></footer></div>;
}
