import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { getByUser, getFollowupsByUser } from '../utils/storage';

export default function Analytics() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [proposals, setProposals] = useState([]);
  const [followups, setFollowups] = useState([]);

  useEffect(() => { if (!user) { navigate('/login'); return; } setProposals(getByUser(user.id)); setFollowups(getFollowupsByUser(user.id)); }, [user]);

  const C = { background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14 };

  // By project type
  const byType = {};
  proposals.forEach(p => { const t = p.projectType || 'Other'; byType[t] = (byType[t] || 0) + 1; });
  const typeEntries = Object.entries(byType).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxType = Math.max(...typeEntries.map(e => e[1]), 1);

  // By tone
  const byTone = {};
  proposals.forEach(p => { const t = p.tone || 'Professional'; byTone[t] = (byTone[t] || 0) + 1; });

  // Last 7 days activity
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d; });
  const dayLabels = days.map(d => d.toLocaleDateString('en', { weekday: 'short' }));
  const dayCounts = days.map(d => proposals.filter(p => new Date(p.createdAt).toDateString() === d.toDateString()).length);
  const maxDay = Math.max(...dayCounts, 1);

  const completedFollowups = followups.filter(f => f.done).length;
  const totalWords = proposals.reduce((s, p) => s + (p.text ? p.text.trim().split(/\s+/).length : 0), 0);
  const avgWords = proposals.length ? Math.round(totalWords / proposals.length) : 0;

  const toneColors = { Professional: '#7c6af7', Friendly: '#10b981', Bold: '#f59e0b', Formal: '#06b6d4' };

  return (
    <div style={{ background: '#07070f', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 980, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: 'clamp(1.4rem,4vw,1.9rem)', fontWeight: 700, color: '#eeedf8', marginBottom: 6 }}>Analytics</h1>
          <p style={{ color: '#2a2840', fontSize: 14 }}>Your proposal activity at a glance</p>
        </div>

        {proposals.length === 0 ? (
          <div style={{ ...C, padding: '4rem 2rem', textAlign: 'center' }}>
            <div style={{ fontSize: 44, marginBottom: '1rem' }}>📊</div>
            <h3 style={{ fontSize: 17, fontWeight: 600, color: '#eeedf8', marginBottom: 8 }}>No data yet</h3>
            <p style={{ color: '#2a2840', fontSize: 13, marginBottom: '1.5rem' }}>Generate a few proposals to see your analytics here.</p>
            <button onClick={() => navigate('/app')} style={{ background: 'linear-gradient(135deg,#7c6af7,#6d5ae0)', color: 'white', border: 'none', borderRadius: 9, padding: '12px 24px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>Generate a proposal →</button>
          </div>
        ) : (
          <>
            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              {[['Total proposals', proposals.length, '📄'], ['Avg. word count', avgWords, '✍️'], ['Follow-ups sent', completedFollowups, '📅'], ['Days active', new Set(proposals.map(p => new Date(p.createdAt).toDateString())).size, '🔥']].map(([l, v, icon]) => (
                <div key={l} style={{ ...C, padding: '1.25rem' }}>
                  <div style={{ fontSize: 20, marginBottom: 8 }}>{icon}</div>
                  <div style={{ fontFamily: 'Fraunces,serif', fontSize: '1.8rem', fontWeight: 700, color: '#a78bfa', lineHeight: 1 }}>{v}</div>
                  <div style={{ fontSize: 11.5, color: '#2a2840', marginTop: 6 }}>{l}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: '1.25rem' }}>
              {/* Activity chart */}
              <div style={{ ...C, padding: '1.5rem' }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#eeedf8', marginBottom: '1.25rem' }}>Last 7 days activity</p>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 120 }}>
                  {dayCounts.map((c, i) => (
                    <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: '100%', height: 90, display: 'flex', alignItems: 'flex-end' }}>
                        <div style={{ width: '100%', height: `${(c / maxDay) * 100}%`, minHeight: c > 0 ? 4 : 0, background: c > 0 ? 'linear-gradient(180deg,#a78bfa,#7c6af7)' : 'rgba(255,255,255,0.04)', borderRadius: '4px 4px 0 0', transition: 'height 0.5s ease' }} />
                      </div>
                      <span style={{ fontSize: 10, color: '#2a2840' }}>{dayLabels[i]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* By project type */}
              <div style={{ ...C, padding: '1.5rem' }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#eeedf8', marginBottom: '1.25rem' }}>Top project types</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {typeEntries.map(([type, count]) => (
                    <div key={type}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
                        <span style={{ color: '#9b99b8' }}>{type}</span><span style={{ color: '#a78bfa', fontWeight: 700 }}>{count}</span>
                      </div>
                      <div style={{ height: 5, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${(count / maxType) * 100}%`, background: 'linear-gradient(90deg,#7c6af7,#a78bfa)', borderRadius: 3, transition: 'width 0.6s ease' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tone breakdown */}
              <div style={{ ...C, padding: '1.5rem', gridColumn: '1 / -1' }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#eeedf8', marginBottom: '1.25rem' }}>Tone usage</p>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  {Object.entries(byTone).map(([tone, count]) => (
                    <div key={tone} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 100, padding: '8px 16px' }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: toneColors[tone] || '#7c6af7' }} />
                      <span style={{ fontSize: 12.5, color: '#9b99b8' }}>{tone}</span>
                      <span style={{ fontSize: 12.5, fontWeight: 700, color: '#eeedf8' }}>{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
