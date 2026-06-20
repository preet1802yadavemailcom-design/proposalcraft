const express = require('express');
const Groq = require('groq-sdk');
const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.post('/', async (req, res) => {
  const { clientName, projectType, yourName, daysAgo, proposalSummary } = req.body;
  if (!clientName && !projectType) return res.status(400).json({ error: 'Client or project info required.' });

  const stage = daysAgo <= 3 ? 'gentle nudge' : daysAgo <= 7 ? 'value-add check-in' : 're-engagement (final attempt)';

  const prompt = `Write a short, warm follow-up message for a freelancer to send a client who hasn't replied to a proposal yet.

Details:
- Client: ${clientName || 'the client'}
- Project: ${projectType || 'the proposed project'}
- Freelancer: ${yourName || 'the freelancer'}
- Days since proposal was sent: ${daysAgo || 5}
- Follow-up stage: ${stage}
- Original proposal was about: ${proposalSummary || projectType}

Write 3 short variants for different channels. Respond in EXACTLY this format:

EMAIL:[A short, polite follow-up email body, 60-90 words, no subject line, ends with a soft easy-to-answer question]

WHATSAPP:[An even shorter, more casual WhatsApp message, 30-45 words, friendly tone]

LINKEDIN:[A brief professional LinkedIn message, 40-60 words]

Tone should be ${stage === 're-engagement (final attempt)' ? 'respectful and give them an easy out, not pushy' : 'warm, low-pressure, genuinely helpful'}. Never sound desperate or pushy. Use the real names provided.`;

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
      temperature: 0.7,
    });
    const raw = completion.choices[0]?.message?.content || '';

    const extract = (key, nextKeys) => {
      const pattern = new RegExp(`${key}:\\[?([\\s\\S]*?)\\]?(?=${nextKeys.map(k => k + ':').join('|')}|$)`);
      const m = raw.match(pattern);
      return m ? m[1].trim().replace(/\]$/, '') : '';
    };

    res.json({
      success: true,
      stage,
      email: extract('EMAIL', ['WHATSAPP', 'LINKEDIN']),
      whatsapp: extract('WHATSAPP', ['LINKEDIN']),
      linkedin: extract('LINKEDIN', []),
    });
  } catch (err) {
    console.error('Followup error:', err.message);
    res.status(500).json({ error: 'Could not generate follow-up messages. Please try again.' });
  }
});

module.exports = router;
