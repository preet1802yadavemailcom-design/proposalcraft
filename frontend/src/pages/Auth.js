import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Auth({ mode = 'login' }) {
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isLogin = mode === 'login';

  async function submit(e) {
    e.preventDefault(); setError(''); setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const r = isLogin ? login(form.email, form.password) : signup(form.name, form.email, form.password);
    setLoading(false);
    if (r.error) setError(r.error);
    else navigate(isLogin ? '/app' : '/onboarding');
  }

  const I = { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 9, color: '#eeedf8', padding: '13px 16px', width: '100%', outline: 'none', fontSize: 15, fontFamily: 'Inter,sans-serif', transition: 'all 0.15s', display: 'block' };
  const L = { fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.32)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 7 };
  const foc = e => { e.target.style.borderColor = 'rgba(124,106,247,0.5)'; e.target.style.boxShadow = '0 0 0 3px rgba(124,106,247,0.08)'; };
  const blr = e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; e.target.style.boxShadow = 'none'; };

  return (
    <div style={{ background: '#07070f', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 1.25rem' }}>
      <div style={{ position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)', width: 600, height: 400, background: 'radial-gradient(ellipse,rgba(124,106,247,0.09) 0%,transparent 70%)', pointerEvents: 'none' }} />
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10, marginBottom: '2.5rem' }}>
        <div style={{ width: 35, height: 35, borderRadius: 9, background: 'linear-gradient(135deg,#7c6af7,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fraunces,serif', fontWeight: 700, fontSize: 17, color: 'white' }}>P</div>
        <span style={{ fontWeight: 700, fontSize: 16, color: '#eeedf8' }}>ProposalCraft <span style={{ color: '#a78bfa' }}>AI</span></span>
      </Link>
      <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 18, padding: '2.5rem', width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        <h1 style={{ fontSize: '1.55rem', fontWeight: 700, color: '#eeedf8', marginBottom: 8, fontFamily: 'Fraunces,serif' }}>{isLogin ? 'Welcome back' : 'Create account'}</h1>
        <p style={{ fontSize: 14, color: '#2a2840', marginBottom: '2rem' }}>{isLogin ? 'Sign in to save and manage your proposals.' : 'Free forever. No credit card needed.'}</p>
        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {!isLogin && <div><label style={L}>Full name</label><input type="text" value={form.name} required onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Priya Sharma" style={I} onFocus={foc} onBlur={blr} /></div>}
          <div><label style={L}>Email</label><input type="email" value={form.email} required onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="priya@example.com" style={I} onFocus={foc} onBlur={blr} /></div>
          <div><label style={L}>Password</label><input type="password" value={form.password} required minLength={6} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" style={I} onFocus={foc} onBlur={blr} /></div>
          {error && <div style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.18)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#f87171' }}>⚠ {error}</div>}
          <button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', background: loading ? 'rgba(124,106,247,0.4)' : 'linear-gradient(135deg,#7c6af7,#6d5ae0)', color: 'white', border: 'none', borderRadius: 9, fontWeight: 700, fontSize: 15, fontFamily: 'Inter,sans-serif', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 4, boxShadow: loading ? 'none' : '0 0 30px rgba(124,106,247,0.22)' }}>
            {loading ? <><div style={{ width: 15, height: 15, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />{isLogin ? 'Signing in…' : 'Creating…'}</> : (isLogin ? 'Sign in' : 'Create account')}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: 13, color: '#2a2840' }}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <Link to={isLogin ? '/signup' : '/login'} style={{ color: '#a78bfa', textDecoration: 'none', fontWeight: 600 }}>{isLogin ? 'Sign up free' : 'Sign in'}</Link>
        </p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
