import React, { createContext, useContext, useState, useEffect } from 'react';
const Ctx = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { try { const u = localStorage.getItem('pc_user'); if (u) setUser(JSON.parse(u)); } catch (e) {} setLoading(false); }, []);
  function signup(name, email, password, profile = {}) {
    const users = JSON.parse(localStorage.getItem('pc_users') || '[]');
    if (users.find(u => u.email === email)) return { error: 'Email already registered' };
    const u = { id: Date.now().toString(), name, email, password, createdAt: new Date().toISOString(), count: 0, onboarded: false, profile };
    users.push(u); localStorage.setItem('pc_users', JSON.stringify(users));
    const { password: _, ...safe } = u; localStorage.setItem('pc_user', JSON.stringify(safe)); setUser(safe);
    return { success: true };
  }
  function login(email, password) {
    const users = JSON.parse(localStorage.getItem('pc_users') || '[]');
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) return { error: 'Invalid email or password' };
    const { password: _, ...safe } = found; localStorage.setItem('pc_user', JSON.stringify(safe)); setUser(safe);
    return { success: true };
  }
  function logout() { localStorage.removeItem('pc_user'); setUser(null); }
  function increment() {
    if (!user) return;
    const updated = { ...user, count: (user.count || 0) + 1 };
    setUser(updated); localStorage.setItem('pc_user', JSON.stringify(updated));
    syncUsers(updated);
  }
  function completeOnboarding(profile) {
    if (!user) return;
    const updated = { ...user, onboarded: true, profile: { ...user.profile, ...profile } };
    setUser(updated); localStorage.setItem('pc_user', JSON.stringify(updated));
    syncUsers(updated);
  }
  function syncUsers(updated) {
    const users = JSON.parse(localStorage.getItem('pc_users') || '[]');
    const i = users.findIndex(u => u.id === updated.id);
    if (i > -1) { users[i] = { ...users[i], ...updated, password: users[i].password }; localStorage.setItem('pc_users', JSON.stringify(users)); }
  }
  return <Ctx.Provider value={{ user, loading, signup, login, logout, increment, completeOnboarding }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
