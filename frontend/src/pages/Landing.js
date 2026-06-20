import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useTypewriter } from '../hooks/useTypewriter';

const TYPED = ['bad proposals','generic templates','slow follow-ups','missed opportunities','poor pricing'];

const KILLER_FEATURES = [
  { e: '🔍', t: 'Client Intelligence', d: 'Paste a client\'s website. AI reads it and briefs you on their business, positioning, and likely pain points — then personalises your proposal automatically.', color: '#06b6d4' },
  { e: '🎯', t: 'Win Score', d: 'Before you send, get an honest AI quality check across clarity, personalisation, value, pricing, and call-to-action — with a specific fix to improve it.', color: '#f59e0b' },
  { e: '💰', t: 'Smart Pricing', d: 'Not sure what to charge? Get AI-estimated India and global market ranges plus hourly equivalents, based on your project type and scope.', color: '#10b981' },
  { e: '📅', t: 'Follow-up Assistant', d: 'Auto-generate email, WhatsApp, and LinkedIn follow-up messages — and schedule a reminder so no proposal goes cold.', color: '#a855f7' },
];

const FEATURES = [
  { e: '⚡', t: 'Ready in 30 seconds', d: 'Fill 5 fields. Get a complete, client-ready proposal instantly.' },
  { e: '📄', t: 'Branded PDF export', d: 'Download a polished, branded PDF — ready to email or share.' },
  { e: '🌍', t: 'Hindi + English', d: 'Full bilingual support for clients across India and the world.' },
  { e: '💾', t: 'Save & manage history', d: 'Every proposal auto-saved. Search, copy, or resend anytime.' },
  { e: '📊', t: 'Usage analytics', d: 'Track your proposal activity, top project types, and tone trends.' },
  { e: '✉️', t: 'Email & WhatsApp', d: 'Send proposals directly from the app — no copy-pasting required.' },
];

const HOW_STEPS = [
  { n: '01', t: 'Research the client', d: 'Paste their website URL — AI builds a brief automatically.' },
  { n: '02', t: 'Fill the basics', d: 'Name, project type, budget, timeline. Get a smart pricing suggestion if unsure.' },
  { n: '03', t: 'Generate & score', d: 'Watch your proposal stream in real time, then get a Win Score before sending.' },
  { n: '04', t: 'Send & follow up', d: 'Export PDF, email, or WhatsApp it — then schedule a follow-up reminder.' },
];

function useInView() {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: 0.1 });
    if (ref.current) o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return [ref, v];
}
function Anim({ children, delay = 0 }) {
  const [ref, v] = useInView();
  return <div ref={ref} style={{ opacity: v ? 1 : 0, transform: v ? 'translateY(0)' : 'translateY(28px)', transition: `opacity 0.55s ease ${delay}s, transform 0.55s ease ${delay}s` }}>{children}</div>;
}

export default function Landing() {
  const navigate = useNavigate();
  const typed = useTypewriter(TYPED);
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.3 });

  useEffect(() => {
    const f = e => setMouse({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    window.addEventListener('mousemove', f);
    return () => window.removeEventListener('mousemove', f);
  }, []);

  const S = { section: { maxWidth: 940, margin: '0 auto', padding: '0 1.5rem' }, card: { background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16 } };
  const btn = (onClick, children, style = {}) => <button onClick={onClick} style={{ cursor: 'pointer', fontFamily: 'Inter,sans-serif', border: 'none', transition: 'all 0.2s', ...style }}>{children}</button>;

  return (
    <div style={{ background: '#07070f', minHeight: '100vh', overflowX: 'hidden' }}>
      <div style={{ position: 'fixed', inset: 0, background: `radial-gradient(ellipse at ${mouse.x * 100}% ${mouse.y * 60}%, rgba(124,106,247,0.11) 0%, transparent 65%)`, pointerEvents: 'none', zIndex: 0, transition: 'background 0.4s' }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Navbar />

        {/* HERO */}
        <section style={{ ...S.section, maxWidth: 820, padding: '5.5rem 1.5rem 4rem', textAlign: 'center' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 100, padding: '6px 16px', marginBottom: '2rem', fontSize: 12, fontWeight: 600, color: '#f59e0b' }}>
            ⚡ Client research, smart pricing, win scoring & follow-ups — all in one tool
          </div>
          <h1 style={{ fontFamily: 'Fraunces,serif', fontSize: 'clamp(2.4rem,7vw,4.4rem)', fontWeight: 700, lineHeight: 1.07, letterSpacing: '-0.03em', color: '#eeedf8', marginBottom: '1.5rem' }}>
            Stop losing clients to<br />
            <span style={{ background: 'linear-gradient(135deg,#a78bfa,#7c6af7,#6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{typed || '\u00a0'}</span>
            <span style={{ color: '#a78bfa', animation: 'blink 1s infinite' }}>|</span>
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#4a4868', lineHeight: 1.75, maxWidth: 540, margin: '0 auto 2.75rem' }}>
            Research the client, generate a personalised proposal, score its quality, price it right, and never forget to follow up. The complete freelance proposal toolkit.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {btn(() => navigate('/app'), 'Generate my first proposal →', { background: 'linear-gradient(135deg,#7c6af7,#6d5ae0)', color: 'white', borderRadius: 11, padding: '16px 34px', fontWeight: 700, fontSize: 16, boxShadow: '0 0 50px rgba(124,106,247,0.4)' })}
            {btn(() => navigate('/pricing'), 'See pricing', { background: 'rgba(255,255,255,0.04)', color: '#9b99b8', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 11, padding: '16px 24px', fontWeight: 500, fontSize: 15 })}
          </div>
          <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', marginTop: '2rem', flexWrap: 'wrap' }}>
            {['No credit card required', '30-second setup', 'Hindi & English'].map(l => <span key={l} style={{ fontSize: 13, color: '#2a2840' }}><span style={{ color: '#10b981' }}>✓</span> {l}</span>)}
          </div>
        </section>

        {/* KILLER FEATURES SHOWCASE */}
        <Anim><section style={{ ...S.section, maxWidth: 980, marginBottom: '6rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#7c6af7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>What makes it different</p>
            <h2 style={{ fontFamily: 'Fraunces,serif', fontSize: 'clamp(1.8rem,4vw,2.6rem)', color: '#eeedf8', lineHeight: 1.2 }}>Four things no other proposal tool does</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1.1rem' }}>
            {KILLER_FEATURES.map(({ e, t, d, color }) => (
              <div key={t} style={{ ...S.card, padding: '1.75rem', border: `1px solid ${color}33`, background: `${color}0a`, transition: 'all 0.2s' }}
                onMouseOver={el => { el.currentTarget.style.transform = 'translateY(-4px)'; el.currentTarget.style.borderColor = `${color}66`; }}
                onMouseOut={el => { el.currentTarget.style.transform = 'translateY(0)'; el.currentTarget.style.borderColor = `${color}33`; }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, marginBottom: '1rem' }}>{e}</div>
                <h3 style={{ fontSize: 15.5, fontWeight: 700, color: '#eeedf8', marginBottom: 8 }}>{t}</h3>
                <p style={{ fontSize: 13, color: '#6b698a', lineHeight: 1.7 }}>{d}</p>
              </div>
            ))}
          </div>
        </section></Anim>

        {/* HOW IT WORKS */}
        <Anim delay={0.1}><section style={{ ...S.section, marginBottom: '6rem', textAlign: 'center' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#7c6af7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>How it works</p>
          <h2 style={{ fontFamily: 'Fraunces,serif', fontSize: 'clamp(1.7rem,4vw,2.5rem)', color: '#eeedf8', marginBottom: '2.5rem', lineHeight: 1.2 }}>From research to follow-up, in one flow</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: '1rem' }}>
            {HOW_STEPS.map(({ n, t, d }) => (
              <div key={n} style={{ ...S.card, padding: '1.5rem', transition: 'all 0.2s' }}
                onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(124,106,247,0.3)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
                onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                <div style={{ fontFamily: 'Fraunces,serif', fontSize: '3rem', fontWeight: 700, color: 'rgba(124,106,247,0.13)', lineHeight: 1, marginBottom: '1rem' }}>{n}</div>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#eeedf8', marginBottom: 7 }}>{t}</h3>
                <p style={{ fontSize: 13, color: '#4a4868', lineHeight: 1.65 }}>{d}</p>
              </div>
            ))}
          </div>
        </section></Anim>

        {/* FEATURES */}
        <Anim delay={0.1}><section style={{ ...S.section, maxWidth: 980, marginBottom: '6rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#7c6af7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Plus everything else</p>
            <h2 style={{ fontFamily: 'Fraunces,serif', fontSize: 'clamp(1.7rem,4vw,2.5rem)', color: '#eeedf8', lineHeight: 1.2 }}>The essentials, done right</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: '1rem' }}>
            {FEATURES.map(({ e, t, d }) => (
              <div key={t} style={{ ...S.card, padding: '1.5rem', display: 'flex', gap: '1rem', transition: 'all 0.2s' }}
                onMouseOver={el => { el.currentTarget.style.borderColor = 'rgba(124,106,247,0.28)'; el.currentTarget.style.background = 'rgba(124,106,247,0.04)'; }}
                onMouseOut={el => { el.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; el.currentTarget.style.background = 'rgba(255,255,255,0.025)'; }}>
                <div style={{ fontSize: 24, flexShrink: 0, marginTop: 2 }}>{e}</div>
                <div><h3 style={{ fontSize: 14, fontWeight: 700, color: '#eeedf8', marginBottom: 6 }}>{t}</h3><p style={{ fontSize: 13, color: '#4a4868', lineHeight: 1.65 }}>{d}</p></div>
              </div>
            ))}
          </div>
        </section></Anim>

        {/* HONEST NOTE instead of fake testimonials */}
        <Anim><section style={{ ...S.section, maxWidth: 700, marginBottom: '6rem' }}>
          <div style={{ background: 'rgba(124,106,247,0.05)', border: '1px solid rgba(124,106,247,0.18)', borderRadius: 18, padding: '2rem', textAlign: 'center' }}>
            <p style={{ fontSize: 13, color: '#6b698a', lineHeight: 1.75 }}>
              Built for World Product Day 2026. Every feature on this page is live and working —
              try it yourself below before taking our word for it.
            </p>
          </div>
        </section></Anim>

        {/* FINAL CTA */}
        <Anim><section style={{ ...S.section, maxWidth: 660, marginBottom: '7rem', textAlign: 'center' }}>
          <div style={{ background: 'rgba(124,106,247,0.05)', border: '1px solid rgba(124,106,247,0.2)', borderRadius: 22, padding: '4rem 2rem', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: '-40%', left: '50%', transform: 'translateX(-50%)', width: 500, height: 300, background: 'radial-gradient(ellipse,rgba(124,106,247,0.14) 0%,transparent 70%)', pointerEvents: 'none' }} />
            <h2 style={{ fontFamily: 'Fraunces,serif', fontSize: 'clamp(1.8rem,5vw,2.9rem)', color: '#eeedf8', marginBottom: '1rem', lineHeight: 1.1 }}>
              Your next client is one<br /><em style={{ fontStyle: 'italic', color: '#a78bfa' }}>proposal away</em>
            </h2>
            <p style={{ color: '#4a4868', marginBottom: '2.25rem', fontSize: '1rem', lineHeight: 1.65, maxWidth: 400, margin: '0 auto 2.25rem' }}>Start free. No account needed. Try Client Intelligence on your next prospect right now.</p>
            {btn(() => navigate('/app'), 'Generate my first proposal →', { background: 'linear-gradient(135deg,#7c6af7,#6d5ae0)', color: 'white', borderRadius: 12, padding: '17px 42px', fontWeight: 700, fontSize: 17, boxShadow: '0 0 60px rgba(124,106,247,0.45)' })}
          </div>
        </section></Anim>

        {/* FOOTER */}
        <footer style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '2rem 1.5rem', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{ width: 25, height: 25, borderRadius: 7, background: 'linear-gradient(135deg,#7c6af7,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fraunces,serif', fontWeight: 700, fontSize: 13, color: 'white' }}>P</div>
            <span style={{ fontWeight: 700, fontSize: 14, color: '#9b99b8' }}>ProposalCraft <span style={{ color: '#a78bfa' }}>AI</span></span>
          </div>
          <p style={{ color: '#1e1c2e', fontSize: 12 }}>Built with ❤️ for freelancers everywhere · World Product Day 2026</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginTop: 12 }}>
            {['Privacy','Terms','Pricing','Contact'].map(l => <a key={l} href="#" style={{ color: '#1e1c2e', textDecoration: 'none', fontSize: 12, transition: 'color 0.15s' }} onMouseOver={e => e.currentTarget.style.color = '#4a4868'} onMouseOut={e => e.currentTarget.style.color = '#1e1c2e'}>{l}</a>)}
          </div>
        </footer>
      </div>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </div>
  );
}
