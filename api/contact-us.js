// Vercel serverless function: "Contact us" form → HubSpot form "R&R Contact Us" (EU portal).
const PORTAL = '149907793';
const FORM = '01041a45-495b-4bd8-8f15-947e955c0573';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (body.company) return res.status(200).json({ ok: true }); // honeypot

  const email = String(body.email || '').trim().toLowerCase();
  const firstname = String(body.firstname || '').trim().slice(0, 80);
  const message = String(body.message || '').trim().slice(0, 5000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'A valid email is required' });
  if (!firstname || !message) return res.status(400).json({ error: 'Name and message are required' });
  const page = String(body.page || '').slice(0, 200);

  const r = await fetch(`https://api-eu1.hsforms.com/submissions/v3/integration/submit/${PORTAL}/${FORM}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: [{ name: 'email', value: email }, { name: 'firstname', value: firstname }, { name: 'message', value: message }],
      context: { pageUri: `https://www.restlessreckless.com${page}`, pageName: `Contact us – ${page || 'website'}` }
    })
  });
  if (!r.ok) {
    console.error('HubSpot contact form error', r.status, await r.text());
    return res.status(502).json({ error: 'HubSpot form error' });
  }
  return res.status(200).json({ ok: true });
}
