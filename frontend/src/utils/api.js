const BASE = process.env.REACT_APP_API_URL || 'http://localhost:4000';

export async function streamProposal(data, onChunk, onDone, onError) {
  try {
    const res = await fetch(`${BASE}/api/generate`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (!res.ok) { const e = await res.json(); throw new Error(e.error || 'Server error'); }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      for (const line of decoder.decode(value).split('\n')) {
        if (!line.startsWith('data: ')) continue;
        const d = line.slice(6);
        if (d === '[DONE]') { onDone?.(); return; }
        try { const p = JSON.parse(d); if (p.error) throw new Error(p.error); if (p.text) onChunk(p.text); } catch (e) { if (e.message.includes('JSON')) continue; throw e; }
      }
    }
    onDone?.();
  } catch (err) { onError?.(err.message || 'Something went wrong.'); }
}

export async function sendEmail(data) {
  const res = await fetch(`${BASE}/api/send-email`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  return res.json();
}

export async function researchClient(url) {
  const res = await fetch(`${BASE}/api/research`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
  return res.json();
}

export async function scoreProposal(proposal, formData) {
  const res = await fetch(`${BASE}/api/score`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ proposal, formData }) });
  return res.json();
}

export async function getPricing(projectType, context, timeline) {
  const res = await fetch(`${BASE}/api/pricing`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectType, context, timeline }) });
  return res.json();
}

export async function getFollowup(data) {
  const res = await fetch(`${BASE}/api/followup`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
  return res.json();
}
