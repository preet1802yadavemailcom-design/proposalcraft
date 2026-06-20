require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));
app.use(express.json({ limit: '2mb' }));

const standardLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 60, message: { error: 'Too many requests. Try again in an hour.' } });
const heavyLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 20, message: { error: 'Too many requests. Try again in an hour.' } });
const emailLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: { error: 'Email limit reached. Try again in an hour.' } });

app.get('/health', (req, res) => res.json({ status: 'ok', version: '5.0.0', ai: 'groq-llama-3.3-70b' }));

app.use('/api/generate', standardLimiter, require('./routes/generate'));
app.use('/api/research', heavyLimiter, require('./routes/research'));
app.use('/api/score', standardLimiter, require('./routes/score'));
app.use('/api/pricing', standardLimiter, require('./routes/pricing'));
app.use('/api/followup', standardLimiter, require('./routes/followup'));
app.use('/api/send-email', emailLimiter, require('./routes/email'));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ ProposalCraft API v5 running on port ${PORT}`));
