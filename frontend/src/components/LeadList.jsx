import { useState } from 'react';
import { updateStatus, deleteLead } from '../api';
import NotesModal from './NotesModal';

const STATUSES = ['New', 'Contacted', 'Converted'];

export default function LeadList({ leads, onUpdate, onDelete }) {
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilter] = useState('All');
  const [notesLead, setNotesLead] = useState(null);

  async function handleStatus(lead, status) {
    try {
      const updated = await updateStatus(lead._id, status);
      onUpdate(updated);
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this lead?')) return;
    try {
      await deleteLead(id);
      onDelete(id);
    } catch (err) {
      alert(err.message);
    }
  }

  const filtered = leads.filter(l => {
    const matchSearch =
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'All' || l.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <>
      {/* Filter bar */}
      <div className="filter-bar">
        <input
          id="search-leads"
          placeholder="🔍 Search by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          id="filter-status"
          value={filterStatus}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Source</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Added</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8}>
                    <div className="empty">
                      <span style={{ fontSize: '2rem' }}>📭</span>
                      <p>No leads found</p>
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map(lead => (
                <tr key={lead._id}>
                  <td style={{ fontWeight: 600 }}>{lead.name}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{lead.email}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{lead.phone || '—'}</td>
                  <td>
                    <span className="badge" style={{
                      background: 'var(--surface2)', color: 'var(--text-muted)',
                      borderRadius: '6px', padding: '.2rem .5rem',
                    }}>
                      {lead.source}
                    </span>
                  </td>
                  <td>
                    <select
                      className="status-select"
                      value={lead.status}
                      onChange={e => handleStatus(lead, e.target.value)}
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <button
                      className="icon-btn"
                      title="View / add notes"
                      onClick={() => setNotesLead(lead)}
                    >
                      📝 <span style={{ fontSize: '.7rem', marginLeft: '2px' }}>
                        {lead.notes.length}
                      </span>
                    </button>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '.8rem' }}>
                    {new Date(lead.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric'
                    })}
                  </td>
                  <td>
                    <div className="action-btns">
                      <button
                        className="icon-btn danger"
                        title="Delete lead"
                        onClick={() => handleDelete(lead._id)}
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notes modal */}
      {notesLead && (
        <NotesModal
          lead={notesLead}
          onClose={() => setNotesLead(null)}
          onUpdate={updated => {
            onUpdate(updated);
            setNotesLead(updated);
          }}
        />
      )}
    </>
  );
}
