// The Cloudflare Worker behind the hosted clone. It serves the static files as before and adds one endpoint:
//
//   POST /api/cha-ching  { "total": "$89.00", "item": "Birthday Cake, 8in", "city": "Auckland" }
//
// which asks OneSignal to push "Cha-ching!" to every subscribed device. The REST API key lives in the Worker's
// own secret (ONESIGNAL_REST_KEY), never in the page or the repo, because the site is public.
// DESIGN.md "Phone push".
const APP_ID = 'f81cf6bf-7cde-4baa-94f1-113bcc25a737';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/cha-ching') return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
    // The names of the bindings this deployment can see, so a missing or misnamed secret is easy to spot. Names
    // only — never a value.
    if (!env.ONESIGNAL_REST_KEY) return json({ error: 'No ONESIGNAL_REST_KEY secret on this Worker', bindings: Object.keys(env) }, 501);

    let body = {};
    try { body = await request.json(); } catch { /* an empty body still rings */ }
    // Word for word as the Shopify app writes it (the user's screenshot, 2026-11-29): the title is just
    // "Shopify", and the whole order is one sentence underneath.
    const shop = String(body.shop || 'Your store').slice(0, 48);
    const total = String(body.total || '$0.00').slice(0, 24);
    const channel = String(body.channel || 'Online Store').slice(0, 32);
    const count = Math.max(1, Math.min(999, Math.round(Number(body.items)) || 1));
    const line = `${shop} has a new order for ${count} ${count === 1 ? 'item' : 'items'} totaling ${total} from ${channel}.`;

    const res = await fetch('https://api.onesignal.com/notifications', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Key ${env.ONESIGNAL_REST_KEY}` },
      body: JSON.stringify({
        app_id: APP_ID,
        included_segments: ['Total Subscriptions'],
        headings: { en: 'Shopify' },
        contents: { en: line },
        url: `${url.origin}/#orders`,
        ttl: 900,
      }),
    });
    const sent = await res.json().catch(() => ({}));
    return json({ ok: res.ok, sent }, res.ok ? 200 : 502);
  },
};
