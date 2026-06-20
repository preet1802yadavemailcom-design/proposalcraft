const express = require('express');
const Groq = require('groq-sdk');
const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

router.post('/', async (req, res) => {
  const { yourName, clientName, projectType, budget, timeline, context, tone, instruction, clientResearch } = req.body;
  if (!projectType || !yourName) return res.status(400).json({ error: 'Project type and your name are required.' });

  const researchBlock = clientResearch
    ? `\n\nCLIENT RESEARCH (use this to make the proposal highly specific):\n${clientResearch}\n`
    : '';

  const prompt = `You are an expert freelance proposal writer who has helped thousands of freelancers win high-value clients.

Write a compelling, personalised client proposal:
- Freelancer/Company: ${yourName}
- Client: ${clientName || 'the client'}
- Project Type: ${projectType}
- Budget: ${budget || 'to be discussed'}
- Timeline: ${timeline || 'to be discussed'}
- Client Context: ${context || 'standard project scope'}
- Tone: ${tone || 'Professional'}${researchBlock}

${instruction || ''}

Write the proposal with this EXACT structure:

**Subject:** [Specific, compelling subject line referencing their project]

[Opening — address client by name, show you understand THEIR specific situation in 1-2 sentences${clientResearch ? '. Reference something specific from the client research to prove you did your homework' : ''}]

[Problem understanding — 2-3 sentences showing you deeply get their challenge, reference their actual context]

[Your approach — 2-3 sentences on HOW you will solve it, specific not generic]

**What you will get:**
• [Specific deliverable 1]
• [Specific deliverable 2]
• [Specific deliverable 3]
• [Specific deliverable 4]
• [Specific deliverable 5]

[Why me — 2 confident, relevant sentences about your experience or unique approach]

**Investment:** ${budget || 'to be discussed'} | **Timeline:** ${timeline || 'to be discussed'}

[Clear, specific, easy next step — tell them exactly what to do]

[Warm ${tone || 'Professional'} sign-off]
${yourName}

RULES: Use REAL names. No [placeholders]. 320-420 words total. Tone must genuinely feel ${tone || 'Professional'}. Start directly with Subject:.`;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');

  try {
    const stream = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024,
      stream: true,
      temperature: 0.75,
    });
    for await (const chunk of stream) {
      const text = chunk.choices[0]?.delta?.content || '';
      if (text) res.write(`data: ${JSON.stringify({ text })}\n\n`);
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('Generate error:', err.message);
    res.write(`data: ${JSON.stringify({ error: 'Generation failed. Please try again.' })}\n\n`);
    res.end();
  }
});

module.exports = router;
