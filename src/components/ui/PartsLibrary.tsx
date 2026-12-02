import { useState } from 'react';
import { Plus, Shapes, Search } from 'lucide-react';
import { PARTS } from '../../parts/catalog';
import type { PartCategory } from '../../state/types';
import { useProjectStore } from '../../state/useProjectStore';
export function PartsLibrary() {
  const [category, setCategory] = useState<PartCategory>('All parts');
  const [query, setQuery] = useState('');
  const add = useProjectStore(s => s.addPart);
  const count = useProjectStore(s => s.project.parts.length);
  const filtered = PARTS.filter(p => (category === 'All parts' || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase()));
  return <aside className="parts-library" aria-labelledby="parts-heading"><div className="panel-heading"><span className="section-icon"><Shapes size={19} /></span><div><h2 id="parts-heading">Your building blocks</h2><p>Small pieces. Big possibilities.</p></div></div>
    <div className="search-field"><Search size={16} /><input aria-label="Find a part" placeholder="Find a part…" value={query} onChange={e => setQuery(e.target.value)} /></div>
    <div className="category-tabs" aria-label="Part categories">{(['All parts', 'Shapes', 'Surfaces'] as const).map(c => <button key={c} aria-pressed={category === c} className={category === c ? 'selected' : ''} onClick={() => setCategory(c)}>{c}</button>)}</div>
    <div className="part-grid">{filtered.map(part => <button className="part-card" key={part.kind} onClick={() => add(part.kind)} disabled={count >= 100} aria-label={`Add ${part.name}`}><span className={`part-illustration part-${part.kind}`} style={{ '--part-color': part.color } as React.CSSProperties}><i /></span><span className="part-card-label">{part.name}<Plus size={14} /></span><span className="part-description">{part.description}</span></button>)}</div>
    {!filtered.length && <p className="empty-search">No pieces found. Try another name.</p>}
    <div className="library-note"><LightbulbIcon /><p>{count >= 100 ? 'Your workspace has 100 pieces. Remove one to make room for another.' : 'Click a piece to add it. There’s no right combination.'}</p></div>
  </aside>;
}
function LightbulbIcon() { return <span aria-hidden="true" className="library-spark">✳</span>; }
