// Vercel serverless function: monthly newsletter sign-ups → HubSpot.
//
// Set these in Vercel → Project → Settings → Environment Variables (any one setup works):
//
//   Option A (recommended): a HubSpot private app token
//     HUBSPOT_TOKEN            – private app token with scope crm.objects.contacts.write
//                                (+ communication_preferences.write if you set HUBSPOT_SUBSCRIPTION_ID)
//     HUBSPOT_BUSINESS_UNIT    – optional, internal value of the "Business unit" option for R&R
//                                (e.g. rr_adventure_club) so subscribers stay separate from other brands
//     HUBSPOT_SUBSCRIPTION_ID  – optional, ID of the "R&R monthly newsletter" subscription type,
//                                so HubSpot records the opt-in for marketing email
//
//   Option B: a HubSpot form (no token needed)
//     Default: portal 149907793, form "R&R Newsletter Sign-up" (no setup needed).
//     Override with HUBSPOT_PORTAL_ID / HUBSPOT_FORM_ID.
//
// The HubSpot tracking script on every page also captures this form as a fallback
// if "Collect data from website forms" is switched on in HubSpot.
const ok = (res, body = { ok: true }) => res.status(200).json(body);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (body.company) return ok(res); // honeypot

  const email = String(body.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'A valid email is required' });
  if (body.consent !== 'yes') return res.status(400).json({ error: 'Please tick the box to subscribe' });
  const firstname = String(body.firstname || '').trim().slice(0, 80);
  const source = String(body.source || 'Website').slice(0, 60);
  const page = String(body.page || '').slice(0, 200);

  const token = process.env.HUBSPOT_TOKEN;
  if (token) {
    const hs = (path, method, payload) => fetch(`https://api.hubapi.com${path}`, {
      method, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    const props = { email, ...(firstname && { firstname }), hs_lead_status: 'NEW' };
    if (process.env.HUBSPOT_BUSINESS_UNIT) props.business_unit = process.env.HUBSPOT_BUSINESS_UNIT;

    let r = await hs('/crm/v3/objects/contacts', 'POST', { properties: { ...props, lifecyclestage: 'subscriber' } });
    if (r.status === 409) {
      // Already in HubSpot: update the existing contact instead (never downgrade its lifecycle stage).
      const { hs_lead_status, ...keep } = props;
      r = await hs(`/crm/v3/objects/contacts/${encodeURIComponent(email)}?idProperty=email`, 'PATCH', { properties: keep });
    }
    if (!r.ok && r.status === 400 && props.business_unit) {
      // Business unit option not created yet: save the contact without it.
      delete props.business_unit;
      r = await hs('/crm/v3/objects/contacts', 'POST', { properties: { ...props, lifecyclestage: 'subscriber' } });
      if (r.status === 409) r = { ok: true };
    }
    if (!r.ok) return res.status(502).json({ error: 'HubSpot error' });

    const sub = process.env.HUBSPOT_SUBSCRIPTION_ID;
    if (sub) {
      await hs('/communication-preferences/v3/subscribe', 'POST', {
        emailAddress: email, subscriptionId: sub, legalBasis: 'CONSENT_WITH_NOTICE',
        legalBasisExplanation: `Ticked "Yes, email me the monthly R&R newsletter" (${source}) on ${page || 'rrclub website'}`
      }).catch(() => {});
    }
    return ok(res);
  }

  const portal = process.env.HUBSPOT_PORTAL_ID || '149907793';
  const form = process.env.HUBSPOT_FORM_ID || '3b51095f-95b5-479a-a0dd-7ea2b4ce17cd';
  if (portal && form) {
    const r = await fetch(`https://api-eu1.hsforms.com/submissions/v3/integration/submit/${portal}/${form}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields: [{ name: 'email', value: email }, ...(firstname ? [{ name: 'firstname', value: firstname }] : [])],
        context: { pageUri: `https://www.restlessreckless.com${page}`, pageName: `Newsletter – ${source}` },
        legalConsentOptions: { consent: { consentToProcess: true, text: 'Yes, email me the monthly R&R newsletter. Unsubscribe anytime.' } }
      })
    });
    if (!r.ok) return res.status(502).json({ error: 'HubSpot form error' });
    return ok(res);
  }

  return res.status(503).json({ error: 'Newsletter not configured yet' });
}
