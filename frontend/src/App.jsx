import { useState, useEffect } from 'react';
import './index.css';
import Login from './components/Login';
import LeadForm from './components/LeadForm';
import LeadList from './components/LeadList';
import { getLeads } from './api';

export default function App() {
  const [authed, setAuthed]   = useState(!!localStorage.getItem('crm_token'));
  const [leads, setLeads]     = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authed) fetchLeads();
  }, [authed]);

  async function fetchLeads() {
    setLoading(true);
    try {
      const data = await getLeads();
      setLeads(data);
    } catch (err) {
      if (err.message.includes('401') || err.message.toLowerCase().includes('token')) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('crm_token');
    setAuthed(false);
    setLeads([]);
  }

  function handleAdded(lead)    { setLeads(prev => [lead, ...prev]); }
  function handleUpdate(updated){ setLeads(prev => prev.map(l => l._id === updated._id ? updated : l)); }
  function handleDelete(id)     { setLeads(prev => prev.filter(l => l._id !== id)); }

  if (!authed) return <Login onLogin={() => setAuthed(true)} />;

  const total     = leads.length;
  const newCount  = leads.filter(l => l.status === 'New').length;
  const contacted = leads.filter(l => l.status === 'Contacted').length;
  const converted = leads.filter(l => l.status === 'Converted').length;

  const navItems = [
    { n: '01', label: 'Dashboard' },
    { n: '02', label: 'Leads' },
    { n: '03', label: 'Reports' },
  ];

  return (
    <div className="app-wrap">

      {/* ── Artistic background decorations ── */}
      <div className="art-ring" />
      <span className="art-cross" style={{ top: '30%', left: '3%'  }}>✦</span>
      <span className="art-cross" style={{ top: '65%', right: '4%' }}>✦</span>
      <span className="art-cross" style={{ top: '15%', right: '18%', fontSize: '.8rem' }}>◆</span>
      <span className="art-cross" style={{ top: '80%', left: '12%', fontSize: '.8rem' }}>◆</span>

      {/* ── NAVBAR ── */}
      <nav className="navbar">
        <h1>
          <span className="nav-accent">●</span> Lead <span className="nav-accent">CRM</span>
        </h1>

        {/* Animated numbered nav items (like reference image) */}
        <div className="nav-items" style={{ display: 'flex', gap: '6px' }}>
          {navItems.map(item => (
            <div key={item.n} className="nav-pill">
              <span className="n-num">{item.n}</span>
              {item.label}
            </div>
          ))}
        </div>

        <div className="navbar-right">
          <span>Welcome, Admin</span>
          <button id="logout-btn" className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <main className="main">

        {/* ── STATS — Orange Circles ── */}
        <div className="stats">
          {[
            { num: total,     label: 'Total Leads' },
            { num: newCount,  label: 'New'         },
            { num: contacted, label: 'Contacted'   },
            { num: converted, label: 'Converted'   },
          ].map((s, i) => (
            <div className="stat-card" key={i}>
              <div className="num">{s.num}</div>
              <div className="lbl">{s.label}</div>
            </div>
          ))}
        </div>

        {/* ── ADD LEAD FORM ── */}
        <LeadForm onAdded={handleAdded} />

        {/* ── LEAD TABLE ── */}
        {loading ? (
          <div className="loading">Loading leads…</div>
        ) : (
          <LeadList
            leads={leads}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        )}
      </main>
    </div>
  );
}
