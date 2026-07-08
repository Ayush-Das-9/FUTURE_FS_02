import { useState } from 'react';
import { createLead } from '../api';

const SOURCES = ['Website', 'Referral', 'Social Media', 'Email', 'Cold Call', 'Other'];

export default function LeadForm({ onAdded }) {
  const [form, setForm]     = useState({ name: '', email: '', phone: '', source: 'Other' });
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const lead = await createLead(form);
      onAdded(lead);
      setForm({ name: '', email: '', phone: '', source: 'Other' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card">
      <h2>➕ Add New Lead</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label>Name *</label>
            <input id="lead-name" name="name" placeholder="Full name"
              value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Email *</label>
            <input id="lead-email" name="email" type="email" placeholder="email@example.com"
              value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input id="lead-phone" name="phone" placeholder="+91 9876543210"
              value={form.phone} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Source</label>
            <select id="lead-source" name="source" value={form.source} onChange={handleChange}>
              {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ justifyContent: 'flex-end' }}>
            <label style={{ visibility: 'hidden' }}>_</label>
            <button id="add-lead-btn" className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Adding…' : 'Add Lead'}
            </button>
          </div>
        </div>
        {error && <p className="error-msg" style={{ marginTop: '.5rem' }}>{error}</p>}
      </form>
    </div>
  );
}
