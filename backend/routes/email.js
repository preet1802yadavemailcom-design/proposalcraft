const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

router.post('/', async (req, res) => {
  const { to, subject, proposal, senderName } = req.body;
  if (!to || !proposal) return res.status(400).json({ error: 'Email and proposal are required.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return res.status(400).json({ error: 'Invalid email address.' });

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASS }
    });

    const subjectLine = subject || `Proposal from ${senderName || 'ProposalCraft AI'}`;
    const htmlProposal = proposal
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');

    await transporter.sendMail({
      from: `"${senderName || 'ProposalCraft AI'}" <${process.env.GMAIL_USER}>`,
      to, subject: subjectLine, text: proposal,
      html: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:620px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e8e6ff;">
          <div style="background:linear-gradient(135deg,#7c6af7,#6d5ae0);padding:20px 28px;">
            <h2 style="color:white;margin:0;font-size:17px;font-weight:700;">📄 ProposalCraft AI</h2>
          </div>
          <div style="padding:28px;line-height:1.8;font-size:15px;color:#1a1a2e;">${htmlProposal}</div>
          <div style="background:#f7f6ff;padding:16px 28px;border-top:1px solid #e8e6ff;">
            <p style="color:#9b99b8;font-size:12px;margin:0;">Sent via <a href="https://proposalcraft.ai" style="color:#7c6af7;text-decoration:none;">ProposalCraft AI</a></p>
          </div>
        </div>`
    });

    res.json({ success: true, message: 'Email sent!' });
  } catch (err) {
    console.error('Email error:', err.message);
    res.status(500).json({ error: 'Failed to send email. Check Gmail App Password setup.' });
  }
});

module.exports = router;
