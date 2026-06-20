import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { getByUser, remove, getFollowupsByUser, markFollowupDone, removeFollowup } from '../utils/storage';
import { exportPDF } from '../utils/pdf';

function ago(iso) { const d = Date.now() - new Date(iso).getTime(), m = Math.floor(d / 60000), h = Math.floor(m / 60), dy = Math.floor(h / 24); return dy > 0 ? `${dy}d ago` : h > 0 ? `${h}h ago` : m > 0 ? `${m}m ago` : 'Just now'; }
function dueIn(iso) { const d = new Date(iso).getTime() - Date.now(), days = Math.ceil(d / 86400000); if (days < 0) return 'Overdue'; if (days === 0) return 'Today'; if (days === 1) return 'Tomorrow'; return `In ${days} days`; }

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [proposals, setProposals] = useState([]);
  const [followups, setFollowups] = useState([]);
  const [selected, setSelected] = useState(null);
  const [copied, setCopied] = useState(false);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('proposals');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    setProposals(getByUser(user.id));
    setFollowups(getFollowupsByUser(user.id));
  }, [user]);

  function del(id) { remove(id); setProposals(getByUser(user.id)); if (selected?.id === id) setSelected(null); }
  function copy(t) { navigator.clipboard.writeText(t).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); }
  function doneF(id) { markFollowupDone(id); setFollowups(getFollowupsByUser(user.id)); }
  function delF(id) { removeFollowup(id); setFollowups(getFollowupsByUser(user.id)); }

  const filtered = proposals.filter(p => (p.clientName || '').toLowerCase().includes(search.toLowerCase()) || (p.projectType || '').toLowerCase().includes(search.toLowerCase()));
  const pendingFollowups = followups.filter(f => !f.done);
  const C = { background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14 };
  const I = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, color: '#eeedf8', padding: '10px 14px', width: '100%', outline: 'none', fontSize: 14, fontFamily: 'Inter,sans-serif' };

  return (
    <div style={{ background: '#07070f', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem', flexWrap: 'wrap', gap: 12 }}>
          <div><h1 style={{ fontSize: 'clamp(1.4rem,4vw,1.9rem)', fontWeight: 700, color: '#eeedf8', marginBottom: 6 }}>Dashboard</h1><p style={{ color: '#2a2840', fontSize: 14 }}>Proposals and follow-up reminders, all in one place</p></div>
          <button onClick={() => navigate('/app')} style={{ background: 'linear-gradient(135deg,#7c6af7,#6d5ae0)', color: 'white', border: 'none', borderRadius: 9, padding: '11px 22px', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'Inter,sans-serif', boxShadow: '0 0 20px rgba(124,106,247,0.22)' }}>+ New proposal</button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          {[{ l: 'Total proposals', v: proposals.length }, { l: 'This month', v: proposals.filter(p => new Date(p.createdAt).getMonth() === new Date().getMonth()).length }, { l: 'Pending follow-ups', v: pendingFollowups.length }, { l: 'Generated', v: user?.count || 0 }].map(({ l, v }) => (
            <div key={l} style={{ ...C, padding: '1rem 1.5rem', flex: '1 1 120px' }}>
              <div style={{ fontFamily: 'Fraunces,serif', fontSize: '1.9rem', fontWeight: 700, color: '#a78bfa', lineHeight: 1 }}>{v}</div>
              <div style={{ fontSize: 12, color: '#2a2840', marginTop: 6 }}>{l}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          {[['proposals', '📄 Proposals'], ['followups', `📅 Follow-ups ${pendingFollowups.length ? `(${pendingFollowups.length})` : ''}`]].map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} style={{ background: 'none', border: 'none', borderBottom: tab === id ? '2px solid #7c6af7' : '2px solid transparent', color: tab === id ? '#c4b5fd' : '#4a4868', fontSize: 13, fontWeight: 600, padding: '10px 4px', cursor: 'pointer', fontFamily: 'Inter,sans-serif', marginBottom: -1 }}>{label}</button>
          ))}
        </div>

        {tab === 'followups' && (
          <div>
            {followups.length === 0 ? (
              <div style={{ ...C, padding: '3rem 2rem', textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: '0.75rem' }}>📅</div>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: '#eeedf8', marginBottom: 6 }}>No follow-ups scheduled</h3>
                <p style={{ color: '#2a2840', fontSize: 13 }}>Use the Follow-up Assistant on the generator page after sending a proposal.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {followups.map(f => (
                  <div key={f.id} style={{ ...C, padding: '1rem 1.25rem', opacity: f.done ? 0.5 : 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: f.done ? '#4a4868' : dueIn(f.dueDate) === 'Overdue' ? '#f87171' : '#c084fc', background: f.done ? 'rgba(255,255,255,0.04)' : 'rgba(168,85,247,0.12)', border: `1px solid ${f.done ? 'rgba(255,255,255,0.08)' : 'rgba(168,85,247,0.25)'}`, borderRadius: 100, padding: '2px 10px' }}>{f.done ? '✓ Done' : dueIn(f.dueDate)}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#eeedf8' }}>{f.clientName || 'Client'}</span>
                      </div>
                      <p style={{ fontSize: 12, color: '#2a2840' }}>{f.projectType} · Scheduled {ago(f.createdAt)}</p>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {!f.done && <button onClick={() => doneF(f.id)} style={{ fontSize: 11, padding: '6px 12px', borderRadius: 6, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', color: '#34d399', cursor: 'pointer', fontFamily: 'Inter,sans-serif', fontWeight: 600 }}>✓ Mark done</button>}
                      <button onClick={() => delF(f.id)} style={{ fontSize: 11, padding: '6px 12px', borderRadius: 6, background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.15)', color: '#f87171', cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'proposals' && (
          proposals.length === 0 ? (
            <div style={{ ...C, padding: '4rem 2rem', textAlign: 'center' }}>
              <div style={{ fontSize: 48, marginBottom: '1rem' }}>📄</div>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: '#eeedf8', marginBottom: 8 }}>No proposals yet</h3>
              <p style={{ color: '#2a2840', marginBottom: '1.5rem', fontSize: 14 }}>Generate your first proposal to see it here.</p>
              <button onClick={() => navigate('/app')} style={{ background: 'linear-gradient(135deg,#7c6af7,#6d5ae0)', color: 'white', border: 'none', borderRadius: 9, padding: '12px 24px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>Generate first proposal →</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: selected ? '310px 1fr' : '1fr', gap: '1.25rem', alignItems: 'start' }}>
              <div>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search proposals…" style={{ ...I, marginBottom: '1rem' }} onFocus={e => e.target.style.borderColor = 'rgba(124,106,247,0.4)'} onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.07)'} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {filtered.map(p => (
                    <div key={p.id} onClick={() => setSelected(selected?.id === p.id ? null : p)}
                      style={{ ...C, padding: '1rem 1.25rem', cursor: 'pointer', transition: 'all 0.15s', borderColor: selected?.id === p.id ? 'rgba(124,106,247,0.4)' : 'rgba(255,255,255,0.07)', background: selected?.id === p.id ? 'rgba(124,106,247,0.06)' : 'rgba(255,255,255,0.025)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                        <span style={{ fontSize: 11, fontWeight: 600, background: 'rgba(124,106,247,0.12)', border: '1px solid rgba(124,106,247,0.2)', borderRadius: 100, padding: '2px 9px', color: '#a78bfa' }}>{(p.projectType || '').split(' ').slice(0, 3).join(' ')}</span>
                        <span style={{ fontSize: 11, color: '#1e1c2e' }}>{ago(p.createdAt)}</span>
                      </div>
                      <p style={{ fontSize: 14, fontWeight: 600, color: '#eeedf8', marginBottom: 3 }}>{p.clientName || 'No client'}</p>
                      <p style={{ fontSize: 12, color: '#2a2840' }}>{p.budget}{p.budget && p.timeline ? ' · ' : ''}{p.timeline}</p>
                      <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                        {[['Copy', () => copy(p.text)], ['↓ PDF', () => exportPDF(p.text, p)], ['Delete', () => del(p.id)]].map(([label, fn]) => (
                          <button key={label} onClick={e => { e.stopPropagation(); fn(); }} style={{ fontSize: 11, padding: '4px 9px', borderRadius: 5, background: label === 'Delete' ? 'rgba(239,68,68,0.05)' : 'rgba(255,255,255,0.03)', border: `1px solid ${label === 'Delete' ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.07)'}`, color: label === 'Delete' ? '#f87171' : '#4a4868', cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>{label}</button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {selected && (
                <div style={{ ...C, overflow: 'hidden', position: 'sticky', top: 80 }}>
                  <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(124,106,247,0.05)' }}>
                    <div><p style={{ fontSize: 14, fontWeight: 600, color: '#eeedf8' }}>{selected.clientName || 'Proposal'}</p><p style={{ fontSize: 11, color: '#2a2840' }}>{selected.projectType} · {ago(selected.createdAt)}</p></div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => exportPDF(selected.text, selected)} style={{ padding: '7px 12px', borderRadius: 7, fontSize: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#9b99b8', cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>↓ PDF</button>
                      <button onClick={() => copy(selected.text)} style={{ padding: '7px 14px', borderRadius: 7, fontSize: 12, fontWeight: 600, background: copied ? 'rgba(16,185,129,0.15)' : 'rgba(124,106,247,0.2)', border: copied ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(124,106,247,0.3)', color: copied ? '#10b981' : '#c4b5fd', cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>{copied ? '✓ Copied!' : 'Copy'}</button>
                    </div>
                  </div>
                  <div style={{ padding: '1.5rem', fontSize: 14, lineHeight: 1.85, color: '#c9c7e8', whiteSpace: 'pre-wrap', maxHeight: '70vh', overflowY: 'auto' }}>{selected.text}</div>
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}
