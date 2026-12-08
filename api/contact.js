// Vercel serverless function: receives contact / trip-notify forms and emails them.
// Set these in Vercel → Project → Settings → Environment Variables:
//   RESEND_API_KEY  – from resend.com (free tier is fine)
//   CONTACT_TO      – where enquiries go, e.g. hello@yourdomain.com
//   CONTACT_FROM    – a sender on a domain verified in Resend, e.g. "R&R Club <trips@yourdomain.com>"
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (body.company) return res.status(200).json({ ok: true }); // honeypot

  const email = String(body.email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'A valid email is required' });

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  const from = process.env.CONTACT_FROM || 'R&R Adventure Club <onboarding@resend.dev>';
  if (!key || !to) return res.status(503).json({ error: 'Form not configured yet' });

  const fields = ['name', 'email', 'topic', 'destination', 'group', 'dates', 'region', 'activities', 'level', 'message', 'page'];
  const rows = fields.filter(f => body[f]).map(f => `<tr><td style="padding:4px 12px 4px 0;color:#8a6a50"><b>${f}</b></td><td>${esc(body[f]).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const subject = `[R&R Club] ${body.topic || 'Enquiry'}${body.destination ? ' – ' + body.destination : ''} from ${body.name || email}`;

  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: to.split(',').map(s => s.trim()), reply_to: email, subject, html: `<table style="font-family:sans-serif;font-size:15px">${rows}</table>` })
  });
  if (!r.ok) return res.status(502).json({ error: 'Email provider error' });
  return res.status(200).json({ ok: true });
}
