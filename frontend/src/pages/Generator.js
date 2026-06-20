import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { streamProposal, sendEmail, researchClient, scoreProposal, getPricing, getFollowup } from '../utils/api';
import { save, scheduleFollowup } from '../utils/storage';
import { exportPDF } from '../utils/pdf';

const TYPES = ['Logo & Brand Identity Design','Website Design & Development','Mobile App Development','Social Media Management','Content Writing & Copywriting','SEO & Digital Marketing','Video Editing & Production','UI/UX Design','E-commerce Store Setup','Custom Software Development','Photography & Videography','Accounting & Bookkeeping','Virtual Assistant Services','Translation & Localization','Business Consulting','Graphic Design','App UI Design','Email Marketing','Pitch Deck Design','Data Entry & Research'];
const TONES = [{ id:'Professional',e:'💼',d:'Confident' },{ id:'Friendly',e:'😊',d:'Warm' },{ id:'Bold',e:'⚡',d:'Direct' },{ id:'Formal',e:'🏢',d:'Corporate' }];
const QUICK = [
  { l:'🎨 Logo', d:{ yourName:'Priya Sharma Design', clientName:'Raj Autos (Vikram)', projectType:'Logo & Brand Identity Design', budget:'₹35,000', timeline:'2 weeks', context:'New car dealership targeting middle-class families. Need logo, business card, letterhead. Previous designer bailed last minute.', tone:'Friendly' }},
  { l:'💻 Web Dev', d:{ yourName:'DevCraft Studio', clientName:'GreenLeaf Organic', projectType:'E-commerce Store Setup', budget:'$2,500', timeline:'4 weeks', context:'Organic food brand. Needs Shopify + Razorpay, product catalog, order tracking. No tech team in-house.', tone:'Professional' }},
  { l:'📱 Social Media', d:{ yourName:'Meera Content Co.', clientName:'FitZone Gym (Arjun)', projectType:'Social Media Management', budget:'₹20,000/mo', timeline:'3 months', context:'New gym in Bangalore. Targeting college students. 0 social presence. Grand opening in 6 weeks.', tone:'Bold' }},
];
const REFINE = [
  { l:'↺ New version', i:'Write a completely fresh version — different opening, structure, and angle. Do not repeat anything.' },
  { l:'← Shorter', i:'Rewrite as a punchy 180-word version. Same key points, half the words.' },
  { l:'🏢 More formal', i:'Rewrite in formal corporate tone for enterprise clients. Precise and structured.' },
  { l:'⚡ Stronger CTA', i:'Keep the full proposal but rewrite only the last paragraph and call-to-action — make it very direct, urgent, specific.' },
  { l:'💰 Justify price', i:'Rewrite to better justify the price. Add value framing, ROI language, make the investment feel like an obvious yes.' },
];

function ScoreRing({ score }) {
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#f87171';
  const circumference = 2 * Math.PI * 36;
  const offset = circumference - (score / 100) * circumference;
  return (
    <svg width="86" height="86" viewBox="0 0 86 86">
      <circle cx="43" cy="43" r="36" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="7" />
      <circle cx="43" cy="43" r="36" fill="none" stroke={color} strokeWidth="7" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" transform="rotate(-90 43 43)" style={{ transition: 'stroke-dashoffset 1s ease' }} />
      <text x="43" y="40" textAnchor="middle" fontSize="20" fontWeight="700" fill="#eeedf8" fontFamily="Fraunces,serif">{score}</text>
      <text x="43" y="55" textAnchor="middle" fontSize="9" fill="#4a4868" fontFamily="Inter,sans-serif">/100</text>
    </svg>
  );
}

export default function Generator() {
  const { user, increment } = useAuth();
  const navigate = useNavigate();
  const outRef = useRef(null);
  const scoreRef = useRef(null);

  const [form, setForm] = useState({ yourName: user?.name || '', clientName: '', projectType: '', budget: '', timeline: '', context: '', tone: 'Professional' });
  const [proposal, setProposal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [words, setWords] = useState(0);
  const [emailTo, setEmailTo] = useState('');
  const [emailStatus, setEmailStatus] = useState('');
  const [emailSending, setEmailSending] = useState(false);
  const [showEmail, setShowEmail] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  const [clientUrl, setClientUrl] = useState('');
  const [researching, setResearching] = useState(false);
  const [research, setResearch] = useState(null);
  const [researchError, setResearchError] = useState('');
  const [showResearch, setShowResearch] = useState(false);

  const [scoring, setScoring] = useState(false);
  const [scoreData, setScoreData] = useState(null);

  const [pricingLoading, setPricingLoading] = useState(false);
  const [pricingData, setPricingData] = useState(null);
  const [showPricing, setShowPricing] = useState(false);

  const [followupLoading, setFollowupLoading] = useState(false);
  const [followupData, setFollowupData] = useState(null);
  const [showFollowup, setShowFollowup] = useState(false);
  const [followupScheduled, setFollowupScheduled] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function runResearch() {
    if (!clientUrl.trim()) return;
    setResearching(true); setResearchError(''); setResearch(null);
    const r = await researchClient(clientUrl);
    setResearching(false);
    if (r.success) { setResearch(r); setShowResearch(true); }
    else setResearchError(r.error || 'Could not research this client.');
  }

  async function generate(instruction = '') {
    if (!form.projectType) { setError('Please select a project type.'); return; }
    if (!form.yourName.trim()) { setError('Please enter your name or company.'); return; }
    setError(''); setLoading(true); setProposal(''); setSaved(false); setEmailStatus(''); setScoreData(null); setFollowupData(null); setFollowupScheduled(false);
    setTimeout(() => outRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    let full = '';
    await streamProposal({ ...form, instruction, clientResearch: research?.analysis || '' },
      chunk => { full += chunk; setProposal(full); setWords(full.trim().split(/\s+/).length); },
      () => { setLoading(false); if (user) { save(user.id, { ...form, text: full }); increment(); setSaved(true); } },
      err => { setError(err); setLoading(false); }
    );
  }

  async function runScore() {
    if (!proposal) return;
    setScoring(true); setScoreData(null);
    const r = await scoreProposal(proposal, form);
    setScoring(false);
    if (r.success) { setScoreData(r); setTimeout(() => scoreRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 100); }
    else setError(r.error || 'Could not score proposal.');
  }

  async function runPricing() {
    if (!form.projectType) { setError('Select a project type first to get pricing suggestions.'); return; }
    setPricingLoading(true); setPricingData(null);
    const r = await getPricing(form.projectType, form.context, form.timeline);
    setPricingLoading(false);
    if (r.success) { setPricingData(r); setShowPricing(true); }
    else setError(r.error || 'Could not get pricing.');
  }

  async function runFollowup() {
    setFollowupLoading(true); setFollowupData(null);
    const r = await getFollowup({ clientName: form.clientName, projectType: form.projectType, yourName: form.yourName, daysAgo: 4, proposalSummary: form.projectType });
    setFollowupLoading(false);
    if (r.success) { setFollowupData(r); setShowFollowup(true); }
    else setError(r.error || 'Could not generate follow-up.');
  }

  function scheduleReminder() {
    if (!user) { navigate('/signup'); return; }
    scheduleFollowup(user.id, { clientName: form.clientName, projectType: form.projectType, dueDate: new Date(Date.now() + 4 * 86400000).toISOString(), email: followupData?.email, whatsapp: followupData?.whatsapp });
    setFollowupScheduled(true);
  }

  function copy() { navigator.clipboard.writeText(proposal).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500); }); }
  async function handlePDF() { setPdfLoading(true); try { await exportPDF(proposal, form); } catch { setError('PDF failed. Try again.'); } setPdfLoading(false); }
  function whatsapp() { const txt = encodeURIComponent(`Hi ${form.clientName || ''},\n\n${proposal.slice(0, 1500)}${proposal.length > 1500 ? '...' : ''}`); window.open(`https://wa.me/?text=${txt}`, '_blank'); }
  async function handleEmail() {
    setEmailSending(true); setEmailStatus('');
    const sub = (proposal.match(/\*\*Subject:\*\*\s*(.+)/) || [])[1]?.trim() || `Proposal from ${form.yourName}`;
    const r = await sendEmail({ to: emailTo, subject: sub, proposal, senderName: form.yourName });
    setEmailSending(false);
    setEmailStatus(r.success ? '✓ Sent!' : `✗ ${r.error}`);
  }

  const C = { background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14 };
  const I = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 8, color: '#eeedf8', padding: '11px 14px', width: '100%', outline: 'none', fontSize: 14, fontFamily: 'Inter,sans-serif', transition: 'all 0.15s' };
  const L = { fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.28)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 6 };
  const foc = e => { e.target.style.borderColor = 'rgba(124,106,247,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(124,106,247,0.07)'; };
  const blr = e => { e.target.style.borderColor = 'rgba(255,255,255,0.07)'; e.target.style.boxShadow = 'none'; };
  const ab = (onClick, children, s = {}, disabled = false) => <button onClick={onClick} disabled={disabled} style={{ cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: 'Inter,sans-serif', border: 'none', transition: 'all 0.15s', ...s }}>{children}</button>;

  return (
    <div style={{ background: '#07070f', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '2.5rem 1.25rem 6rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: 'clamp(1.4rem,4vw,2rem)', fontWeight: 700, color: '#eeedf8', marginBottom: 6 }}>Generate your proposal</h1>
          <p style={{ color: '#2a2840', fontSize: 14 }}>Research the client, craft the perfect proposal, and score it before you send.</p>
        </div>

        {/* KILLER FEATURE 1: CLIENT INTELLIGENCE */}
        <div style={{ ...C, padding: '1.5rem', marginBottom: '1.25rem', border: '1px solid rgba(6,182,212,0.2)', background: 'rgba(6,182,212,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.9rem' }}>
            <span style={{ fontSize: 18 }}>🔍</span>
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#eeedf8' }}>Client Intelligence</p>
              <p style={{ fontSize: 11, color: '#2a2840' }}>Paste their website — AI reads it and personalises your proposal automatically</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input value={clientUrl} onChange={e => setClientUrl(e.target.value)} placeholder="e.g. clientcompany.com" style={{ ...I, flex: 1, minWidth: 200 }} onFocus={foc} onBlur={blr} onKeyDown={e => e.key === 'Enter' && runResearch()} />
            {ab(runResearch, researching ? <><span style={{ display: 'inline-block', width: 12, height: 12, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', verticalAlign: 'middle', marginRight: 6 }} />Researching…</> : '🔍 Research client', { padding: '11px 20px', borderRadius: 8, fontSize: 13, fontWeight: 600, background: researching ? 'rgba(6,182,212,0.3)' : 'linear-gradient(135deg,#06b6d4,#0891b2)', color: 'white', whiteSpace: 'nowrap' }, researching || !clientUrl.trim())}
          </div>
          {researchError && <div style={{ marginTop: 10, fontSize: 12, color: '#f87171', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 7, padding: '8px 12px' }}>⚠ {researchError}</div>}
          {research && (
            <div style={{ marginTop: 12 }}>
              <button onClick={() => setShowResearch(s => !s)} style={{ background: 'none', border: 'none', color: '#22d3ee', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter,sans-serif', padding: 0, marginBottom: showResearch ? 8 : 0 }}>
                {showResearch ? '▲ Hide' : '▼ Show'} client brief — "{research.title}" {showResearch ? '' : '(applied to proposal ✓)'}
              </button>
              {showResearch && (
                <div style={{ background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.15)', borderRadius: 9, padding: '1rem', fontSize: 12.5, color: '#9b99b8', lineHeight: 1.75, whiteSpace: 'pre-wrap' }}>
                  {research.analysis}
                </div>
              )}
              <p style={{ fontSize: 10.5, color: '#1e1c2e', marginTop: 8 }}>✓ This research will automatically inform your generated proposal below.</p>
            </div>
          )}
        </div>

        {/* Quick fill */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#2a2840', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Quick fill:</span>
          {QUICK.map(q => ab(() => setForm(f => ({ ...f, ...q.d })), q.l, { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 7, padding: '6px 13px', fontSize: 12, color: '#4a4868' }))}
        </div>

        {/* Form */}
        <div style={{ ...C, padding: '1.75rem', marginBottom: '1.25rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div><label style={L}>Your name / company *</label><input value={form.yourName} onChange={e => set('yourName', e.target.value)} placeholder="e.g. Priya Sharma / PS Design" style={I} onFocus={foc} onBlur={blr} /></div>
            <div><label style={L}>Client name / company</label><input value={form.clientName} onChange={e => set('clientName', e.target.value)} placeholder="e.g. Vikram / Zestify" style={I} onFocus={foc} onBlur={blr} /></div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={L}>Project type *</label>
            <select value={form.projectType} onChange={e => set('projectType', e.target.value)} style={{ ...I, appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%232a2840' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center', paddingRight: 36, cursor: 'pointer' }} onFocus={foc} onBlur={blr}>
              <option value="" style={{ background: '#13121a' }}>Select project type…</option>
              {TYPES.map(t => <option key={t} style={{ background: '#13121a' }}>{t}</option>)}
            </select>
          </div>

          {/* Budget + Killer Feature 3 trigger */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: '1rem', marginBottom: '0.5rem' }}>
            <div><label style={L}>Budget</label><input value={form.budget} onChange={e => set('budget', e.target.value)} placeholder="₹50,000 or $2,000" style={I} onFocus={foc} onBlur={blr} /></div>
            <div><label style={L}>Timeline</label><input value={form.timeline} onChange={e => set('timeline', e.target.value)} placeholder="2 weeks, 1 month" style={I} onFocus={foc} onBlur={blr} /></div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            {ab(runPricing, pricingLoading ? 'Calculating…' : '💰 Not sure what to charge? Get smart pricing', { background: 'none', border: 'none', color: '#34d399', fontSize: 12, fontWeight: 600, padding: 0, cursor: 'pointer' }, pricingLoading)}
          </div>

          {/* KILLER FEATURE 3: SMART PRICING result */}
          {showPricing && pricingData && (
            <div style={{ marginBottom: '1.25rem', background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.18)', borderRadius: 10, padding: '1.1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#eeedf8' }}>💰 Smart Pricing Suggestion</p>
                <button onClick={() => setShowPricing(false)} style={{ background: 'none', border: 'none', color: '#2a2840', cursor: 'pointer', fontSize: 16 }}>×</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 10, marginBottom: 10 }}>
                <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '0.7rem' }}>
                  <p style={{ fontSize: 10, color: '#2a2840', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>India market</p>
                  <p style={{ fontSize: 15, fontWeight: 700, color: '#34d399' }}>₹{pricingData.india.low?.toLocaleString()} – ₹{pricingData.india.high?.toLocaleString()}</p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '0.7rem' }}>
                  <p style={{ fontSize: 10, color: '#2a2840', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>Global market</p>
                  <p style={{ fontSize: 15, fontWeight: 700, color: '#34d399' }}>${pricingData.global.low?.toLocaleString()} – ${pricingData.global.high?.toLocaleString()}</p>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '0.7rem' }}>
                  <p style={{ fontSize: 10, color: '#2a2840', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 4 }}>Hourly equivalent</p>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#34d399' }}>₹{pricingData.hourly.india}/hr · ${pricingData.hourly.global}/hr</p>
                </div>
              </div>
              <p style={{ fontSize: 11.5, color: '#6b698a', lineHeight: 1.6, marginBottom: 6 }}>{pricingData.reasoning}</p>
              <p style={{ fontSize: 10.5, color: '#1e1c2e', fontStyle: 'italic' }}>ℹ {pricingData.note}</p>
              {ab(() => set('budget', `₹${pricingData.india.low?.toLocaleString()} - ₹${pricingData.india.high?.toLocaleString()}`), 'Use this range →', { marginTop: 8, background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399', borderRadius: 6, padding: '5px 12px', fontSize: 11, fontWeight: 600 })}
            </div>
          )}

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={L}>Client context & project details</label>
            <textarea value={form.context} onChange={e => set('context', e.target.value)} placeholder="e.g. New coffee shop targeting millennials. Premium but approachable. Bad experience with last designer. Needs logo + social kit. Launch in 4 weeks." style={{ ...I, minHeight: 96, resize: 'vertical' }} onFocus={foc} onBlur={blr} />
            <p style={{ fontSize: 11, color: '#1e1c2e', marginTop: 5 }}>More context = more personalised = higher close rate</p>
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={L}>Tone</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
              {TONES.map(({ id, e, d }) => (
                <button key={id} onClick={() => set('tone', id)} style={{ padding: '8px 16px', borderRadius: 100, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter,sans-serif', transition: 'all 0.15s', border: form.tone === id ? '1px solid rgba(124,106,247,0.6)' : '1px solid rgba(255,255,255,0.07)', background: form.tone === id ? 'rgba(124,106,247,0.18)' : 'rgba(255,255,255,0.02)', color: form.tone === id ? '#c4b5fd' : '#4a4868' }}>
                  {e} {id} <span style={{ fontSize: 11, opacity: 0.6 }}>· {d}</span>
                </button>
              ))}
            </div>
          </div>
          {error && <div style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.18)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#f87171', marginBottom: '1rem' }}>⚠ {error}</div>}
          {ab(() => generate(), loading ? <><span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite', verticalAlign: 'middle', marginRight: 8 }} />Crafting your proposal…</> : '✦ Generate proposal', { width: '100%', padding: '15px 24px', background: loading ? 'rgba(124,106,247,0.4)' : 'linear-gradient(135deg,#7c6af7,#6d5ae0)', color: 'white', borderRadius: 10, fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: loading ? 'none' : '0 0 30px rgba(124,106,247,0.28)' }, loading)}
        </div>

        {/* Output */}
        {(proposal || loading) && (
          <div ref={outRef} style={{ ...C, overflow: 'hidden', marginBottom: '1.25rem' }}>
            <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, background: 'rgba(124,106,247,0.05)' }}>
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: '#eeedf8' }}>Your proposal {saved ? '· ✓ Saved' : ''}</p>
                {words > 0 && <p style={{ fontSize: 11, color: '#2a2840' }}>{words} words</p>}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {!user && proposal && ab(() => navigate('/signup'), '🔒 Login to save', { padding: '6px 12px', borderRadius: 7, fontSize: 11, fontWeight: 600, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#f59e0b' })}
                {ab(handlePDF, pdfLoading ? '…' : '📄 PDF', { padding: '7px 13px', borderRadius: 7, fontSize: 12, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#9b99b8', opacity: !proposal ? 0.4 : 1 }, !proposal)}
                {ab(whatsapp, '💬 WhatsApp', { padding: '7px 13px', borderRadius: 7, fontSize: 12, background: 'rgba(37,211,102,0.08)', border: '1px solid rgba(37,211,102,0.2)', color: '#25D366', opacity: !proposal ? 0.4 : 1 }, !proposal)}
                {ab(() => setShowEmail(e => !e), '✉️ Email', { padding: '7px 13px', borderRadius: 7, fontSize: 12, background: showEmail ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.04)', border: `1px solid ${showEmail ? 'rgba(99,102,241,0.35)' : 'rgba(255,255,255,0.08)'}`, color: showEmail ? '#a5b4fc' : '#9b99b8', opacity: !proposal ? 0.4 : 1 }, !proposal)}
                {ab(copy, copied ? '✓ Copied!' : 'Copy', { padding: '7px 14px', borderRadius: 7, fontSize: 12, fontWeight: 600, background: copied ? 'rgba(16,185,129,0.15)' : 'rgba(124,106,247,0.2)', border: copied ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(124,106,247,0.3)', color: copied ? '#10b981' : '#c4b5fd', opacity: !proposal ? 0.4 : 1 }, !proposal)}
              </div>
            </div>

            {showEmail && proposal && (
              <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(99,102,241,0.04)', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <input value={emailTo} onChange={e => setEmailTo(e.target.value)} placeholder="client@email.com" type="email" style={{ ...I, flex: 1, minWidth: 200, padding: '9px 14px', fontSize: 13 }} onFocus={foc} onBlur={blr} />
                {ab(handleEmail, emailSending ? 'Sending…' : 'Send', { padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600, background: 'linear-gradient(135deg,#6366f1,#7c6af7)', color: 'white', opacity: !emailTo ? 0.5 : 1 }, !emailTo || emailSending)}
                {emailStatus && <span style={{ fontSize: 12, color: emailStatus.startsWith('✓') ? '#10b981' : '#f87171' }}>{emailStatus}</span>}
              </div>
            )}

            <div style={{ padding: '1.75rem', fontSize: 14, lineHeight: 1.9, color: '#c9c7e8', whiteSpace: 'pre-wrap', minHeight: 220, position: 'relative' }}>
              {loading && !proposal && (
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 36, height: 36, border: '2px solid rgba(124,106,247,0.15)', borderTopColor: '#7c6af7', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                  <p style={{ fontSize: 13, color: '#2a2840' }}>Writing your proposal…</p>
                </div>
              )}
              {proposal}{loading && proposal && <span style={{ animation: 'blink 0.7s infinite', color: '#7c6af7' }}>▋</span>}
            </div>

            {proposal && !loading && (
              <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '1rem 1.5rem' }}>
                <p style={{ fontSize: 11, color: '#1e1c2e', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Refine this proposal</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {REFINE.map(({ l, i }) => ab(() => generate(i), l, { padding: '7px 14px', borderRadius: 7, fontSize: 12, fontWeight: 500, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', color: '#4a4868' }))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* KILLER FEATURE 2: WIN SCORE trigger */}
        {proposal && !loading && (
          <div style={{ ...C, padding: '1.5rem', marginBottom: '1.25rem', border: '1px solid rgba(245,158,11,0.2)', background: 'rgba(245,158,11,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 18 }}>🎯</span>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#eeedf8' }}>Win Score</p>
                  <p style={{ fontSize: 11, color: '#2a2840' }}>AI-scored quality check before you hit send</p>
                </div>
              </div>
              {!scoreData && ab(runScore, scoring ? 'Analysing…' : '🎯 Score this proposal', { padding: '10px 20px', borderRadius: 8, fontSize: 13, fontWeight: 600, background: scoring ? 'rgba(245,158,11,0.3)' : 'linear-gradient(135deg,#f59e0b,#d97706)', color: 'white' }, scoring)}
            </div>

            {scoreData && (
              <div ref={scoreRef} style={{ marginTop: '1.25rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                <div style={{ flexShrink: 0, textAlign: 'center' }}>
                  <ScoreRing score={scoreData.totalScore} />
                  <p style={{ fontSize: 10, color: '#2a2840', marginTop: 6 }}>Proposal strength</p>
                </div>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 12 }}>
                    {Object.entries(scoreData.dimensions).map(([key, val]) => {
                      const label = { clarity: 'Clarity', personalization: 'Personalisation', valueProposition: 'Value proposition', pricingClarity: 'Pricing clarity', callToAction: 'Call to action' }[key];
                      const pct = (val.score / 20) * 100;
                      const color = val.score >= 15 ? '#10b981' : val.score >= 10 ? '#f59e0b' : '#f87171';
                      return (
                        <div key={key}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 3 }}>
                            <span style={{ color: '#9b99b8' }}>{label}</span><span style={{ color, fontWeight: 700 }}>{val.score}/20</span>
                          </div>
                          <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 2, transition: 'width 0.6s ease' }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 8, padding: '0.7rem 0.9rem', marginBottom: 8 }}>
                    <p style={{ fontSize: 11, color: '#34d399', fontWeight: 600 }}>✓ Strength: {scoreData.strength}</p>
                  </div>
                  <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)', borderRadius: 8, padding: '0.7rem 0.9rem' }}>
                    <p style={{ fontSize: 11, color: '#fbbf24', fontWeight: 600 }}>→ Top fix: {scoreData.topFix}</p>
                  </div>
                  <p style={{ fontSize: 10, color: '#1e1c2e', marginTop: 8, fontStyle: 'italic' }}>ℹ This is an AI-generated quality assessment, not a guaranteed response prediction.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* KILLER FEATURE 4: FOLLOW-UP ASSISTANT */}
        {proposal && !loading && (
          <div style={{ ...C, padding: '1.5rem', border: '1px solid rgba(168,85,247,0.2)', background: 'rgba(168,85,247,0.03)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 18 }}>📅</span>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#eeedf8' }}>Follow-up Assistant</p>
                  <p style={{ fontSize: 11, color: '#2a2840' }}>Never let a proposal go cold — pre-write your follow-up now</p>
                </div>
              </div>
              {!followupData && ab(runFollowup, followupLoading ? 'Writing…' : '📅 Prepare follow-up', { padding: '10px 20px', borderRadius: 8, fontSize: 13, fontWeight: 600, background: followupLoading ? 'rgba(168,85,247,0.3)' : 'linear-gradient(135deg,#a855f7,#9333ea)', color: 'white' }, followupLoading)}
            </div>

            {followupData && (
              <div style={{ marginTop: '1.25rem' }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  <span style={{ fontSize: 11, background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.25)', borderRadius: 100, padding: '3px 10px', color: '#c084fc', fontWeight: 600 }}>Stage: {followupData.stage}</span>
                </div>
                {[['✉️ Email', followupData.email], ['💬 WhatsApp', followupData.whatsapp], ['💼 LinkedIn', followupData.linkedin]].map(([label, text]) => text && (
                  <div key={label} style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 9, padding: '0.9rem', marginBottom: 8 }}>
                    <p style={{ fontSize: 11.5, fontWeight: 700, color: '#c084fc', marginBottom: 6 }}>{label}</p>
                    <p style={{ fontSize: 12.5, color: '#9b99b8', lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>{text}</p>
                  </div>
                ))}
                {!followupScheduled
                  ? ab(scheduleReminder, '🔔 Schedule reminder (4 days from now)', { marginTop: 8, padding: '9px 18px', borderRadius: 8, fontSize: 12.5, fontWeight: 600, background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.3)', color: '#c084fc' })
                  : <p style={{ marginTop: 8, fontSize: 12, color: '#10b981', fontWeight: 600 }}>✓ Reminder scheduled — find it on your Dashboard</p>}
              </div>
            )}
          </div>
        )}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </div>
  );
}
