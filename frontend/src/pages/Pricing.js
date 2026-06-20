import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

const FREE = ['5 proposals per month','Client Intelligence (3 lookups/mo)','Win Score on every proposal','Smart Pricing suggestions','All 4 tones','PDF download','Hindi & English'];
const PRO = ['Unlimited proposals','Unlimited Client Intelligence','Unlimited Win Score checks','Follow-up Assistant + reminders','Direct email sending','WhatsApp share','Full analytics dashboard','Priority support'];

export default function Pricing() {
  const navigate = useNavigate();
  const C = { background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18 };
  return (
    <div style={{ background: '#07070f', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '5rem 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#7c6af7', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>Pricing</p>
          <h1 style={{ fontFamily: 'Fraunces,serif', fontSize: 'clamp(2rem,5vw,3rem)', fontWeight: 700, color: '#eeedf8', marginBottom: 12 }}>Simple, honest pricing</h1>
          <p style={{ color: '#2a2840', fontSize: 16 }}>Start free. Upgrade when you're ready.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '1.25rem', alignItems: 'start' }}>
          <div style={{ ...C, padding: '2rem' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#2a2840', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Free</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: '1.5rem' }}>
              <span style={{ fontFamily: 'Fraunces,serif', fontSize: '2.8rem', fontWeight: 700, color: '#eeedf8' }}>₹0</span>
              <span style={{ fontSize: 14, color: '#2a2840' }}>/ forever</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: '2rem' }}>
              {FREE.map(f => <div key={f} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, color: '#9b99b8' }}><span style={{ color: '#10b981' }}>✓</span>{f}</div>)}
            </div>
            <button onClick={() => navigate('/signup')} style={{ width: '100%', padding: '13px', borderRadius: 9, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)', color: '#eeedf8', fontWeight: 600, fontSize: 15, cursor: 'pointer', fontFamily: 'Inter,sans-serif', transition: 'all 0.15s' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(255,255,255,0.09)'} onMouseOut={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>Get started free</button>
          </div>
          <div style={{ ...C, padding: '2rem', border: '1px solid rgba(124,106,247,0.35)', background: 'rgba(124,106,247,0.04)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, background: 'linear-gradient(135deg,#7c6af7,#6d5ae0)', padding: '6px', textAlign: 'center', fontSize: 11, fontWeight: 700, color: 'white', letterSpacing: '0.05em' }}>MOST POPULAR</div>
            <div style={{ marginTop: '2.25rem' }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Pro</p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: '1.5rem' }}>
                <span style={{ fontFamily: 'Fraunces,serif', fontSize: '2.8rem', fontWeight: 700, color: '#eeedf8' }}>₹499</span>
                <span style={{ fontSize: 14, color: '#2a2840' }}>/ month</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: '2rem' }}>
                {PRO.map(f => <div key={f} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, color: '#c4b5fd' }}><span style={{ color: '#a78bfa' }}>✦</span>{f}</div>)}
              </div>
              <button style={{ width: '100%', padding: '13px', borderRadius: 9, background: 'rgba(124,106,247,0.2)', border: '1px solid rgba(124,106,247,0.3)', color: '#a78bfa', fontWeight: 600, fontSize: 15, cursor: 'not-allowed', fontFamily: 'Inter,sans-serif' }}>Coming soon 🚀</button>
            </div>
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <p style={{ color: '#2a2840', fontSize: 14, marginBottom: 6 }}>Questions?</p>
          <a href="mailto:hello@proposalcraft.ai" style={{ color: '#a78bfa', fontSize: 14, textDecoration: 'none' }}>hello@proposalcraft.ai</a>
        </div>
      </div>
    </div>
  );
}
