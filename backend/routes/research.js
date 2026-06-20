const express = require('express');
const fetch = require('node-fetch');
const cheerio = require('cheerio');
const Groq = require('groq-sdk');
const router = express.Router();
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

function normalizeUrl(url) {
  url = url.trim();
  if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
  return url;
}

async function scrapeWebsite(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ProposalCraftBot/1.0)' },
      redirect: 'follow'
    });
    clearTimeout(timeout);
    if (!res.ok) throw new Error(`Site returned ${res.status}`);
    const html = await res.text();
    const $ = cheerio.load(html);

    $('script, style, noscript, svg, nav, footer').remove();

    const title = $('title').text().trim();
    const metaDesc = $('meta[name="description"]').attr('content') || '';
    const ogDesc = $('meta[property="og:description"]').attr('content') || '';
    const h1s = $('h1').map((i, el) => $(el).text().trim()).get().slice(0, 5).join(' | ');
    const h2s = $('h2').map((i, el) => $(el).text().trim()).get().slice(0, 8).join(' | ');

    let bodyText = $('body').text().replace(/\s+/g, ' ').trim();
    bodyText = bodyText.slice(0, 4000); // cap for token limits

    return { title, metaDesc: metaDesc || ogDesc, h1s, h2s, bodyText, success: true };
  } catch (err) {
    clearTimeout(timeout);
    return { success: false, error: err.name === 'AbortError' ? 'Website took too long to respond' : err.message };
  }
}

router.post('/', async (req, res) => {
  const { url } = req.body;
  if (!url || !url.trim()) return res.status(400).json({ error: 'Please provide a website URL.' });

  const normalized = normalizeUrl(url);
  const scraped = await scrapeWebsite(normalized);

  if (!scraped.success) {
    return res.status(200).json({
      success: false,
      error: `Could not access this website (${scraped.error}). You can still write the proposal manually — just fill in the context field with what you know about the client.`
    });
  }

  const sourceText = `
Title: ${scraped.title}
Meta description: ${scraped.metaDesc}
Main headings: ${scraped.h1s}
Sub headings: ${scraped.h2s}
Page content excerpt: ${scraped.bodyText}
  `.trim();

  const prompt = `You are a business analyst helping a freelancer understand a potential client before writing a proposal.

Below is scraped content from the client's website (${normalized}). Analyse it and produce a CONCISE client intelligence brief.

WEBSITE CONTENT:
${sourceText}

Produce your analysis in EXACTLY this format (be concise, factual, only state what you can reasonably infer — do not invent specific numbers or facts not supported by the content):

**Business Summary:**
[2-3 sentences: what this business does, who they serve, their apparent positioning]

**Industry & Market Position:**
[1-2 sentences on their industry and how they seem to position themselves — premium/budget/niche/mainstream]

**Likely Pain Points:**
• [Inferred pain point 1 — based on what's missing or weak on their site]
• [Inferred pain point 2]
• [Inferred pain point 3]

**Tone & Brand Voice:**
[1 sentence describing how this business communicates — formal, casual, technical, etc — so the freelancer can match it]

**Personalisation Hook:**
[1-2 sentences suggesting a specific, genuine detail from their site the freelancer could reference in their proposal to prove they did their research]

Important: If the content is too thin or generic to infer something confidently, say so plainly rather than inventing details. Keep the entire response under 220 words.`;

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
      temperature: 0.4,
    });
    const analysis = completion.choices[0]?.message?.content || '';
    res.json({ success: true, url: normalized, title: scraped.title, analysis });
  } catch (err) {
    console.error('Research AI error:', err.message);
    res.status(500).json({ success: false, error: 'Could not analyse the website content. Please try again.' });
  }
});

module.exports = router;
