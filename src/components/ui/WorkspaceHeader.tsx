import { useState } from 'react';
import { Check, CloudOff, Pencil, Undo2, Redo2, House, HelpCircle } from 'lucide-react';
import { Logo } from './Logo';
import { IconButton } from './IconButton';
import { Modal } from './Modal';
import { useProjectStore } from '../../state/useProjectStore';
export function WorkspaceHeader() {
  const store = useProjectStore();
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(store.project.name);
  const [help, setHelp] = useState(false);
  return <>
    <header className="workspace-header">
      <Logo />
      <div className="project-heading"><span className="eyebrow">TREASURE VOYAGE</span>
        <button className="project-name" onClick={() => { setName(store.project.name); setRenaming(true); }}>{store.project.name}<Pencil size={13} /></button>
      </div>
      <div className="header-actions">
        <span className={`save-status ${store.storageWarning ? 'save-error' : ''}`} title={store.storageWarning ?? 'Projects are saved only in this browser, on this device.'}>{store.storageWarning ? <CloudOff size={15} /> : <Check size={15} />}{store.storageWarning ? 'Not saved' : store.saved ? 'Saved on this device' : 'New project'}</span>
        {store.view === 'build' && <div className="history-controls"><IconButton label="Undo (⌘/Ctrl Z)" onClick={store.undo} disabled={!store.past.length}><Undo2 size={18} /></IconButton><IconButton label="Redo (⌘/Ctrl Shift Z)" onClick={store.redo} disabled={!store.future.length}><Redo2 size={18} /></IconButton></div>}
        <IconButton label="How to use the playground" onClick={() => setHelp(true)}><HelpCircle size={19} /></IconButton>
        <IconButton label="Back to home" onClick={() => store.navigate('home')}><House size={19} /></IconButton>
      </div>
    </header>
    {renaming && <Modal title="Give your idea a name" onClose={() => setRenaming(false)}><form onSubmit={e => { e.preventDefault(); store.rename(name); setRenaming(false); }}><label className="field-label" htmlFor="project-name">Project name</label><input id="project-name" className="text-input" autoFocus maxLength={60} value={name} onChange={e => setName(e.target.value)} /><button className="button button-primary modal-submit" type="submit">Save name</button></form></Modal>}
    {help && <Modal title="Your idea. Your way." onClose={() => setHelp(false)}><p>Choose any piece from the library to add it. Select a piece in the workspace, then drag its colored handles to move or rotate it.</p><ul className="help-list"><li>Drag the background to orbit. Scroll or pinch to zoom.</li><li>Use Move (G) or Rotate (R) to change the handles.</li><li>Delete removes the selected piece. Undo brings it back.</li><li>Everything saves in this browser when storage is available.</li></ul><p className="note">Testing is a course preview for now. Water physics and test results are coming in a future version.</p></Modal>}
  </>;
}
