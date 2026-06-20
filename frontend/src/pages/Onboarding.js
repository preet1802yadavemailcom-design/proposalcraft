import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ROLES = ['Designer','Developer','Writer','Marketer','Consultant','Photographer/Video','Virtual Assistant','Other'];
const GOALS = ['Win more clients','Save time writing proposals','Look more professional','Price my work better','Stay on top of follow-ups'];

export default function Onboarding() {
  const { user, completeOnboarding } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [role, setRole] = useState('');
  const [goal, setGoal] = useState('');
  const [name, setName] = useState(user?.name || '');

  const C = { background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18 };

  function next() {
    if (step < 2) setStep(s => s + 1);
    else { completeOnboarding({ role, goal }); navigate('/app'); }
  }
  function skip() { completeOnboarding({}); navigate('/app'); }

  const chip = (selected, onClick, label) => (
    <button key={label} onClick={onClick} style={{
      padding: '11px 18px', borderRadius: 11, fontSize: 14, fontWeight: 500, textAlign: 'left',
      cursor: 'pointer', fontFamily: 'Inter,sans-serif', transition: 'all 0.15s', width: '100%',
      border: selected ? '1px solid rgba(124,106,247,0.6)' : '1px solid rgba(255,255,255,0.08)',
      background: selected ? 'rgba(124,106,247,0.15)' : 'rgba(255,255,255,0.02)',
      color: selected ? '#c4b5fd' : '#9b99b8',
    }}>{selected && '✓ '}{label}</button>
  );

  return (
    <div style={{ background: '#07070f', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1.25rem' }}>
      <div style={{ position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)', width: 600, height: 400, background: 'radial-gradient(ellipse,rgba(124,106,247,0.1) 0%,transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}>
        {/* Progress */}
        <div style={{ display: 'flex', gap: 6, marginBottom: '2rem' }}>
          {[0, 1, 2].map(i => <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? '#7c6af7' : 'rgba(255,255,255,0.08)', transition: 'background 0.3s' }} />)}
        </div>

        <div style={{ ...C, padding: '2.25rem' }}>
          {step === 0 && (
            <>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#7c6af7', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Step 1 of 3</p>
              <h1 style={{ fontFamily: 'Fraunces,serif', fontSize: '1.6rem', fontWeight: 700, color: '#eeedf8', marginBottom: 8 }}>What's your name?</h1>
              <p style={{ fontSize: 13, color: '#2a2840', marginBottom: '1.5rem' }}>We'll use this to personalise your proposals automatically.</p>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Priya Sharma" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 9, color: '#eeedf8', padding: '13px 16px', width: '100%', outline: 'none', fontSize: 15, fontFamily: 'Inter,sans-serif' }} />
            </>
          )}
          {step === 1 && (
            <>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#7c6af7', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Step 2 of 3</p>
              <h1 style={{ fontFamily: 'Fraunces,serif', fontSize: '1.6rem', fontWeight: 700, color: '#eeedf8', marginBottom: 8 }}>What kind of work do you do?</h1>
              <p style={{ fontSize: 13, color: '#2a2840', marginBottom: '1.5rem' }}>This helps us tailor project type suggestions for you.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{ROLES.map(r => chip(role === r, () => setRole(r), r))}</div>
            </>
          )}
          {step === 2 && (
            <>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#7c6af7', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Step 3 of 3</p>
              <h1 style={{ fontFamily: 'Fraunces,serif', fontSize: '1.6rem', fontWeight: 700, color: '#eeedf8', marginBottom: 8 }}>What's your main goal?</h1>
              <p style={{ fontSize: 13, color: '#2a2840', marginBottom: '1.5rem' }}>We'll highlight the features that help most.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{GOALS.map(g => chip(goal === g, () => setGoal(g), g))}</div>
            </>
          )}

          <div style={{ display: 'flex', gap: 10, marginTop: '2rem' }}>
            <button onClick={skip} style={{ flex: '0 0 auto', padding: '13px 18px', borderRadius: 9, background: 'transparent', border: '1px solid rgba(255,255,255,0.08)', color: '#2a2840', fontWeight: 500, fontSize: 14, cursor: 'pointer', fontFamily: 'Inter,sans-serif' }}>Skip</button>
            <button onClick={next} disabled={step === 0 && !name.trim()} style={{
              flex: 1, padding: '13px 18px', borderRadius: 9,
              background: (step === 0 && !name.trim()) ? 'rgba(124,106,247,0.3)' : 'linear-gradient(135deg,#7c6af7,#6d5ae0)',
              color: 'white', border: 'none', fontWeight: 700, fontSize: 14, cursor: (step === 0 && !name.trim()) ? 'not-allowed' : 'pointer',
              fontFamily: 'Inter,sans-serif', boxShadow: '0 0 25px rgba(124,106,247,0.25)'
            }}>{step < 2 ? 'Continue →' : 'Get started →'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
