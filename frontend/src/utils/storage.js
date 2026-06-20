const PKEY = 'pc_proposals_v5';
const FKEY = 'pc_followups_v5';

export function save(userId, data) {
  const all = getAllP();
  const entry = { id: Date.now().toString(), userId, createdAt: new Date().toISOString(), ...data };
  all.unshift(entry); localStorage.setItem(PKEY, JSON.stringify(all.slice(0, 300))); return entry;
}
export function getByUser(userId) { return getAllP().filter(p => p.userId === userId); }
export function remove(id) { localStorage.setItem(PKEY, JSON.stringify(getAllP().filter(p => p.id !== id))); }
function getAllP() { try { return JSON.parse(localStorage.getItem(PKEY) || '[]'); } catch { return []; } }

// Follow-up scheduling (local reminders)
export function scheduleFollowup(userId, data) {
  const all = getAllF();
  const entry = { id: Date.now().toString(), userId, createdAt: new Date().toISOString(), done: false, ...data };
  all.unshift(entry); localStorage.setItem(FKEY, JSON.stringify(all.slice(0, 200))); return entry;
}
export function getFollowupsByUser(userId) { return getAllF().filter(f => f.userId === userId); }
export function markFollowupDone(id) {
  const all = getAllF().map(f => f.id === id ? { ...f, done: true } : f);
  localStorage.setItem(FKEY, JSON.stringify(all));
}
export function removeFollowup(id) { localStorage.setItem(FKEY, JSON.stringify(getAllF().filter(f => f.id !== id))); }
function getAllF() { try { return JSON.parse(localStorage.getItem(FKEY) || '[]'); } catch { return []; } }
