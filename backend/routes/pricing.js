const express = require('express');
const Groq = require('groq-sdk');
const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.post('/', async (req, res) => {
  const { projectType, context, timeline } = req.body;
  if (!projectType) return res.status(400).json({ error: 'Project type is required.' });

  const prompt = `You are a freelance pricing consultant with knowledge of typical freelance market rates as of 2024-2025.

A freelancer is pricing this project:
- Project type: ${projectType}
- Context: ${context || 'not specified'}
- Timeline: ${timeline || 'not specified'}

Provide a realistic pricing estimate. Respond in EXACTLY this format with no extra commentary:

INDIA_LOW:[number in INR, just the number]
INDIA_HIGH:[number in INR, just the number]
GLOBAL_LOW:[number in USD, just the number]
GLOBAL_HIGH:[number in USD, just the number]
HOURLY_INDIA:[number in INR per hour]
HOURLY_GLOBAL:[number in USD per hour]
REASONING:[1-2 sentences explaining what drives this range — complexity, scope, market demand]
NOTE:[1 short sentence flagging this is a general estimate and actual rates vary by experience level, location, and client budget]

Base this on realistic 2024-2025 freelance market knowledge for India and global (US/UK/EU) markets for this type of work. Be reasonable, not inflated.`;

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 350,
      temperature: 0.3,
    });
    const raw = completion.choices[0]?.message?.content || '';

    const num = (key) => { const m = raw.match(new RegExp(`${key}:\\[?(\\d+)\\]?`)); return m ? parseInt(m[1]) : null; };
    const text = (key) => { const m = raw.match(new RegExp(`${key}:\\[?([^\\n\\[\\]]+)\\]?`)); return m ? m[1].trim() : ''; };

    res.json({
      success: true,
      india: { low: num('INDIA_LOW'), high: num('INDIA_HIGH') },
      global: { low: num('GLOBAL_LOW'), high: num('GLOBAL_HIGH') },
      hourly: { india: num('HOURLY_INDIA'), global: num('HOURLY_GLOBAL') },
      reasoning: text('REASONING'),
      note: text('NOTE') || 'This is a general AI estimate. Actual rates vary by experience, location, and client budget.',
    });
  } catch (err) {
    console.error('Pricing error:', err.message);
    res.status(500).json({ error: 'Could not generate pricing estimate. Please try again.' });
  }
});

module.exports = router;
