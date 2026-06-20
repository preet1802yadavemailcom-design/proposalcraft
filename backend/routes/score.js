const express = require('express');
const Groq = require('groq-sdk');
const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.post('/', async (req, res) => {
  const { proposal, formData } = req.body;
  if (!proposal || !proposal.trim()) return res.status(400).json({ error: 'No proposal text provided.' });

  const prompt = `You are an expert proposal editor who has reviewed thousands of freelance proposals and knows what makes clients say yes.

Analyse this proposal and score it honestly across 5 dimensions. Be a strict, fair critic — not a cheerleader.

PROPOSAL:
${proposal}

CONTEXT PROVIDED BY FREELANCER:
Budget mentioned: ${formData?.budget || 'none'}
Timeline mentioned: ${formData?.timeline || 'none'}
Client context given: ${formData?.context ? 'yes, detailed' : 'minimal or none'}

Score each dimension out of 20 (total out of 100). Respond in EXACTLY this format with no extra text:

CLARITY:[score]|[one short reason]
PERSONALIZATION:[score]|[one short reason]
VALUE_PROPOSITION:[score]|[one short reason]
PRICING_CLARITY:[score]|[one short reason]
CALL_TO_ACTION:[score]|[one short reason]
TOP_FIX:[the single most important thing to improve, one sentence]
STRENGTH:[the single best thing about this proposal, one sentence]

Be honest and specific. A generic proposal with no client-specific details should score low on PERSONALIZATION even if well-written. A proposal with vague pricing should score low on PRICING_CLARITY.`;

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 400,
      temperature: 0.3,
    });
    const raw = completion.choices[0]?.message?.content || '';

    const parse = (key) => {
      const m = raw.match(new RegExp(`${key}:\\[?(\\d+)\\]?\\|\\[?([^\\n\\[\\]]+)\\]?`));
      return m ? { score: parseInt(m[1]), reason: m[2].trim() } : { score: 0, reason: '' };
    };
    const parseSingle = (key) => {
      const m = raw.match(new RegExp(`${key}:\\[?([^\\n\\[\\]]+)\\]?`));
      return m ? m[1].trim() : '';
    };

    const dims = {
      clarity: parse('CLARITY'),
      personalization: parse('PERSONALIZATION'),
      valueProposition: parse('VALUE_PROPOSITION'),
      pricingClarity: parse('PRICING_CLARITY'),
      callToAction: parse('CALL_TO_ACTION'),
    };
    const total = Object.values(dims).reduce((s, d) => s + (d.score || 0), 0);

    res.json({
      success: true,
      totalScore: total,
      maxScore: 100,
      dimensions: dims,
      topFix: parseSingle('TOP_FIX'),
      strength: parseSingle('STRENGTH'),
    });
  } catch (err) {
    console.error('Score error:', err.message);
    res.status(500).json({ error: 'Could not score the proposal. Please try again.' });
  }
});

module.exports = router;
