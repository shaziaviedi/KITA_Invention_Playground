import { FlaskConical, Play, History, Compass, Info } from 'lucide-react';
import { CourseScene } from '../scene/CourseScene';
import { useProjectStore } from '../../state/useProjectStore';
export function TestPanel() {
  const navigate = useProjectStore(s => s.navigate);
  const tests = useProjectStore(s => s.tests);
  return <aside className="test-panel" aria-labelledby="test-panel-heading"><div className="panel-heading"><span className="section-icon violet"><FlaskConical size={19} /></span><div><h2 id="test-panel-heading">The proving ground</h2><p>Every try teaches you something.</p></div></div>
    <button className="button button-primary test-start" disabled aria-describedby="test-unavailable"><Play size={16} />Start test</button>
    <p className="availability" id="test-unavailable"><Info size={14} />Testing is being built. Explore the course for now.</p>
    <div className="course-preview"><div className="course-preview-scene"><CourseScene mini /></div><div className="course-preview-caption"><div><span className="eyebrow">THE CHALLENGE</span><h3>Treasure Voyage</h3></div><WavesIcon /></div></div>
    <button className="button button-outline explore-button" onClick={() => navigate('test')}><Compass size={17} />Explore the course</button>
    <div className="test-history"><h3><History size={17} />Your discoveries<span>{tests.length}</span></h3><div className="history-empty"><div className="empty-history-icon"><FlaskConical size={25} strokeWidth={1.4} /></div><strong>A little unknown. A lot to discover.</strong><p>Your real test results will live here<br />once simulation is available.</p></div></div>
    <div className="encouragement">“What if?” is always a good place to start.</div>
  </aside>;
}
function WavesIcon() { return <span aria-hidden="true" className="course-waves">≈</span>; }
