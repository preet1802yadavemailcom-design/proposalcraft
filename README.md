# ProposalCraft AI v5.0 — ADVANCED 🚀
**Client Intelligence · Win Score · Smart Pricing · Follow-up Assistant**

---

## ⚠️ HONEST NOTE BEFORE YOU DEMO

Be transparent with judges about what these features actually are:

- **Client Intelligence**: Real website scraping + real AI analysis. Genuinely reads the client's site and gives a research brief. This is real and works.
- **Win Score**: A genuine AI quality critique (clarity, personalization, value prop, pricing clarity, CTA) — NOT a "probability of response" claim. It's an honest editor, not a magic predictor. Present it as "AI proposal quality score," not "guaranteed response rate."
- **Smart Pricing**: AI's general knowledge-based estimate of market rates — NOT live market data from an API. Present it as "AI-estimated pricing guide," not "real-time market data."
- **Follow-up Assistant**: Real AI-generated messages + local reminder scheduling (no actual calendar/push notifications — that would need more infra).

This honesty will actually help you with judges — overclaiming gets caught in Q&A, while a confident accurate pitch ("AI-powered quality scoring," "AI market estimate") builds trust.

---

## WHAT'S NEW IN 

1. 🔍 **Client Intelligence** — paste a URL, get a business brief, auto-feeds into proposal generation
2. 🎯 **Win Score** — 5-dimension AI quality score (0-100) with specific top fix
3. 💰 **Smart Pricing** — India + global rate suggestions with hourly equivalents
4. 📅 **Follow-up Assistant** — auto-generated email/WhatsApp/LinkedIn follow-ups + reminder scheduling
5. 👋 **3-step onboarding** flow for new signups
6. 📊 **Analytics dashboard** — activity charts, project type breakdown, tone usage
7. ✅ Removed fake testimonials — replaced with honest "try it yourself" framing

---

## DEPLOYMENT — STEP BY STEP

### PART 1 — Groq API Key (2 min)
1. **console.groq.com** → Sign up → API Keys → Create
2. Copy key (`gsk_...`)

### PART 2 — Gmail App Password (5 min)
1. **myaccount.google.com** → Security → Enable 2-Step Verification
2. Security → App Passwords → Generate for "Mail"
3. Copy 16-char password

### PART 3 — Backend on Railway (5 min)
```bash
cd backend
git init && git add . && git commit -m "ProposalCraft Backend v5"
git remote add origin https://github.com/YOU/proposalcraft-backend.git
git push -u origin main
```
1. railway.app → New Project → Deploy from GitHub → select repo
2. Variables tab, add:
   ```
   GROQ_API_KEY=gsk_xxxxx
   GMAIL_USER=you@gmail.com
   GMAIL_APP_PASS=xxxx xxxx xxxx xxxx
   FRONTEND_URL=*
   PORT=4000
   ```
3. Copy the Railway URL it gives you

### PART 4 — Frontend on Vercel (5 min)
```bash
cd frontend
git init && git add . && git commit -m "ProposalCraft Frontend v5"
git remote add origin https://github.com/YOU/proposalcraft-frontend.git
git push -u origin main
```
1. vercel.com/new → Import repo
2. Environment Variables: `REACT_APP_API_URL` = your Railway URL
3. Deploy

### PART 5 — Update Railway FRONTEND_URL
Go back to Railway → Variables → set `FRONTEND_URL` to your Vercel URL → auto-redeploys

### PART 6 — Novus.ai (MANDATORY for prize!)
1. novus.ai → sign up → create project → copy script
2. Paste into `frontend/public/index.html` where marked
3. Commit + push → Vercel auto-redeploys
4. Screenshot the Novus dashboard

---

## TESTING CHECKLIST

- [ ] Landing page loads, animations work
- [ ] Signup → Onboarding flow → lands on /app
- [ ] Paste a real company URL into Client Intelligence — verify it scrapes and analyses
- [ ] Generate a proposal — verify streaming works
- [ ] Click "Score this proposal" — verify Win Score renders with ring chart
- [ ] Click "Get smart pricing" — verify India/Global ranges appear
- [ ] Click "Prepare follow-up" — verify 3 message variants generate
- [ ] Schedule a reminder — check it appears in Dashboard → Follow-ups tab
- [ ] PDF download works
- [ ] WhatsApp share opens correctly
- [ ] Email sending works (test with your own email)
- [ ] Analytics page shows charts after a few proposals
- [ ] Mobile responsive check

---

## DEMO SCRIPT FOR JUDGES (follow this flow!)

1. **Land on homepage** — show the 4 killer features section
2. **Sign up** — show the 3-step onboarding
3. **Paste a real client website URL** into Client Intelligence — show the AI brief generate live
4. **Fill the form** — mention budget is unsure, click "Get smart pricing", apply the suggestion
5. **Generate proposal** — watch it stream, note how it references the client research
6. **Click "Score this proposal"** — show the ring score + dimension breakdown + top fix
7. **Export PDF** — show the branded output
8. **Click "Prepare follow-up"** — show the 3 channel variants, schedule a reminder
9. **Go to Dashboard** — show the Follow-ups tab with the scheduled reminder
10. **Go to Analytics** — show the activity chart and breakdowns

This flow directly matches what the judges said they want to see.

---

## PROJECT STRUCTURE

```
proposalcraft5/
├── backend/
│   ├── server.js              ← Mounts all routes
│   ├── routes/
│   │   ├── generate.js        ← Main proposal streaming (Groq)
│   │   ├── research.js        ← Client Intelligence (scrape + analyse)
│   │   ├── score.js           ← Win Score (5-dimension critique)
│   │   ├── pricing.js         ← Smart Pricing estimates
│   │   ├── followup.js        ← Follow-up message generator
│   │   └── email.js           ← Gmail sending
│   └── package.json
└── frontend/
    ├── public/index.html      ← Novus.ai script goes here
    └── src/
        ├── App.js             ← 7 routes
        ├── pages/
        │   ├── Landing.js     ← Killer features showcase
        │   ├── Generator.js   ← All 4 features integrated
        │   ├── Onboarding.js  ← 3-step flow
        │   ├── Auth.js
        │   ├── Dashboard.js   ← Proposals + Follow-ups tabs
        │   ├── Analytics.js   ← Charts
        │   └── Pricing.js
        ├── components/Navbar.js
        ├── context/AuthContext.js
        ├── hooks/useTypewriter.js
        └── utils/
            ├── api.js         ← All 6 API endpoints
            ├── pdf.js
            └── storage.js     ← Proposals + Follow-ups localStorage
```

---

## SUBMISSION CHECKLIST

- [x] New project (started during hackathon)
- [x] Working deployed URL
- [x] Real AI (Groq Llama 3.3 70B, streaming)
- [x] 4 advanced killer features, all functional
- [x] Onboarding flow
- [x] Analytics dashboard
- [x] Secure backend (API keys hidden)
- [ ] **Novus.ai installed** ← do this before submitting!
- [ ] **2-3 min Loom demo** following the script above
- [ ] **Submit on Devpost** by June 20, 5 PM GMT

---

Built for freelancers everywhere · World Product Day 2026 ❤️
