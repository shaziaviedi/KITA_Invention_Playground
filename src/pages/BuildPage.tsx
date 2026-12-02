import { useState } from 'react';
import { Move, RotateCw, Trash2, Maximize, Box, MousePointer2, X, Compass } from 'lucide-react';
import { WorkspaceHeader } from '../components/ui/WorkspaceHeader';
import { PartsLibrary } from '../components/ui/PartsLibrary';
import { TestPanel } from '../components/ui/TestPanel';
import { IconButton } from '../components/ui/IconButton';
import { Modal } from '../components/ui/Modal';
import { BuildScene } from '../components/scene/BuildScene';
import { useProjectStore } from '../state/useProjectStore';
import { useEditorKeyboard } from '../editor/useEditorKeyboard';
import { getPartDefinition } from '../parts/catalog';
export function BuildPage() {
  const store = useProjectStore();
  const [resetKey, setResetKey] = useState(0);
  const [clearOpen, setClearOpen] = useState(false);
  const [showBrief, setShowBrief] = useState(true);
  const selected = store.project.parts.find(p => p.id === store.selectedId);
  useEditorKeyboard();
  return <div className="workspace-page"><WorkspaceHeader />
    <div className="workspace-subnav"><span><span className="workspace-step active"><Box size={15} />Build</span><button className="workspace-step" onClick={() => store.navigate('test')}><Compass size={15} />Explore</button></span><span>There’s more than one way across.</span></div>
    {store.storageWarning && <div className="storage-warning" role="alert">{store.storageWarning}</div>}
    <main className="build-layout" id="main-content"><PartsLibrary />
      <section className="build-workspace" aria-label="Invention workspace">
        <div className="workspace-toolbar"><div className="tool-group"><IconButton label="Move selected piece (G)" active={store.mode === 'translate'} onClick={() => store.setMode('translate')}><Move size={18} /></IconButton><IconButton label="Rotate selected piece (R)" active={store.mode === 'rotate'} onClick={() => store.setMode('rotate')}><RotateCw size={18} /></IconButton><span className="tool-divider" /><IconButton label="Delete selected piece" onClick={store.removeSelected} disabled={!selected}><Trash2 size={17} /></IconButton></div><span className="workspace-label">YOUR IDEA TAKES SHAPE HERE</span><IconButton label="Reset camera view" onClick={() => setResetKey(n => n + 1)}><Maximize size={17} /></IconButton></div>
        <div className="build-canvas"><BuildScene key={resetKey} resetKey={resetKey} />
          {showBrief && <div className="challenge-brief"><span className="brief-icon">✳</span><div><strong>The treasure is stranded!</strong><p>Invent a way to bring it safely across the sea.</p></div><button className="icon-button" aria-label="Dismiss challenge reminder" onClick={() => setShowBrief(false)}><X size={16} /></button></div>}
          {!store.project.parts.length && <div className="workspace-empty"><span className="empty-plus">+</span><h2>Every idea starts somewhere.</h2><p>Pick a piece from the library.<br />Let’s see where your curiosity takes you.</p></div>}
          <div className="axis-key" aria-hidden="true"><span>X</span><span>Y</span><span>Z</span></div>
          <div className="view-label">3D VIEW <span>·</span> GRID 0.5</div>
        </div>
        {selected && <div className="selected-part-bar"><span><span className="selection-dot" style={{ background: selected.color }} />{getPartDefinition(selected.kind).name} selected</span><div><span className="numeric-label">Nudge</span>{(['x', 'y', 'z'] as const).map((axis, i) => <label key={axis}>{axis.toUpperCase()}<input aria-label={`${axis.toUpperCase()} position`} type="number" min={i === 1 ? 0.1 : -12} max={12} step={0.25} value={Number(selected.position[i].toFixed(2))} onChange={e => { if (!e.target.value) return; const n = e.target.valueAsNumber; if (!Number.isFinite(n)) return; const position = [...selected.position] as [number, number, number]; position[i] = Math.min(12, Math.max(i === 1 ? 0.1 : -12, n)); store.updatePart(selected.id, { position }); }} /></label>)}</div></div>}
        <div className="workspace-status"><span><MousePointer2 size={14} />Drag to orbit <span className="status-separator">·</span> Scroll to zoom</span><span>{store.project.parts.length} / 100 pieces<button className="text-button" disabled={!store.project.parts.length} onClick={() => setClearOpen(true)}>Clear</button></span></div>
      </section><TestPanel />
    </main>
    <footer className="workspace-footer"><span>A work in progress is a great place to be.</span><span>Imagine. Build. Test. Improve. Repeat.</span></footer>
    {clearOpen && <Modal title="Make room for a fresh idea?" onClose={() => setClearOpen(false)}><p>This removes all pieces from your workspace. You can bring them back with Undo.</p><div className="modal-actions"><button className="button button-outline" onClick={() => setClearOpen(false)}>Keep building</button><button className="button button-primary" onClick={() => { store.clear(); setClearOpen(false); }}>Clear workspace</button></div></Modal>}
  </div>;
}
