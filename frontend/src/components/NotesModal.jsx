import { useState } from 'react';
import { addNote } from '../api';

export default function NotesModal({ lead, onClose, onUpdate }) {
  const [text, setText]     = useState('');
  const [loading, setLoading] = useState(false);

  async function handleAdd() {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const updated = await addNote(lead._id, text.trim());
      onUpdate(updated);
      setText('');
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  function fmt(dateStr) {
    return new Date(dateStr).toLocaleString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>📝 Notes — {lead.name}</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="notes-list">
          {lead.notes.length === 0 && (
            <p style={{ color: 'var(--text-muted)', fontSize: '.85rem' }}>No notes yet.</p>
          )}
          {[...lead.notes].reverse().map(n => (
            <div key={n._id} className="note-item">
              <p>{n.text}</p>
              <span>{fmt(n.createdAt)}</span>
            </div>
          ))}
        </div>

        <div className="note-input-row">
          <input
            id="note-input"
            placeholder="Add a note or follow-up…"
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
          />
          <button
            id="add-note-btn"
            className="btn btn-primary"
            onClick={handleAdd}
            disabled={loading || !text.trim()}
          >
            {loading ? '…' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
