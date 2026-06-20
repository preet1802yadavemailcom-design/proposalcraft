import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const loc = useLocation();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const f = () => setScrolled(window.scrollY > 20); window.addEventListener('scroll', f); return () => window.removeEventListener('scroll', f); }, []);

  const lnk = (to, label) => (
    <Link to={to} style={{ fontSize: 13, fontWeight: 500, textDecoration: 'none', padding: '6px 4px', transition: 'color 0.15s', color: loc.pathname === to ? '#c4b5fd' : '#4a4868' }}
      onMouseOver={e => e.currentTarget.style.color = '#eeedf8'} onMouseOut={e => e.currentTarget.style.color = loc.pathname === to ? '#c4b5fd' : '#4a4868'}
    >{label}</Link>
  );

  return (
    <nav style={{ position: 'sticky', top: 0, zIndex: 300, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 1.5rem', background: scrolled ? 'rgba(7,7,15,0.96)' : 'transparent', backdropFilter: scrolled ? 'blur(20px)' : 'none', borderBottom: scrolled ? '1px solid rgba(255,255,255,0.05)' : '1px solid transparent', transition: 'all 0.3s' }}>
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 9 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg,#7c6af7,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Fraunces,serif', fontWeight: 700, fontSize: 16, color: 'white' }}>P</div>
        <span style={{ fontWeight: 700, fontSize: 15, color: '#eeedf8', letterSpacing: '-0.01em' }}>ProposalCraft <span style={{ color: '#a78bfa' }}>AI</span></span>
      </Link>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }} className="navlinks">
        {lnk('/pricing', 'Pricing')}
        {user && lnk('/dashboard', 'Dashboard')}
        {user && lnk('/analytics', 'Analytics')}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
        {user ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, background: 'rgba(124,106,247,0.1)', border: '1px solid rgba(124,106,247,0.2)', borderRadius: 20, padding: '5px 12px 5px 7px' }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'linear-gradient(135deg,#7c6af7,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'white' }}>{(user.name || 'U')[0].toUpperCase()}</div>
              <span style={{ fontSize: 13, fontWeight: 500, color: '#c4b5fd' }}>{user.name.split(' ')[0]}</span>
            </div>
            <button onClick={() => { logout(); navigate('/'); }} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 7, padding: '7px 13px', fontSize: 12, color: '#4a4868', cursor: 'pointer', fontFamily: 'Inter,sans-serif', transition: 'color 0.15s' }} onMouseOver={e => e.currentTarget.style.color = '#eeedf8'} onMouseOut={e => e.currentTarget.style.color = '#4a4868'}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ fontSize: 13, fontWeight: 500, color: '#4a4868', textDecoration: 'none', transition: 'color 0.15s' }} onMouseOver={e => e.currentTarget.style.color = '#eeedf8'} onMouseOut={e => e.currentTarget.style.color = '#4a4868'}>Login</Link>
            <button onClick={() => navigate('/app')} style={{ background: 'linear-gradient(135deg,#7c6af7,#6d5ae0)', color: 'white', border: 'none', borderRadius: 8, padding: '8px 17px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter,sans-serif', transition: 'opacity 0.15s' }} onMouseOver={e => e.currentTarget.style.opacity = '0.85'} onMouseOut={e => e.currentTarget.style.opacity = '1'}>Try free →</button>
          </>
        )}
      </div>
      <style>{`@media(max-width:680px){.navlinks{display:none}}`}</style>
    </nav>
  );
}
