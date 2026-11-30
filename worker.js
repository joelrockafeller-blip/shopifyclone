// The Cloudflare Worker behind the hosted clone. It serves the static files as before and adds one endpoint:
//
//   POST /api/cha-ching  { "shop": "HoH Fashion", "items": 2, "total": "$70.49", "channel": "Online Store" }
//   POST /api/sellout     { "shop": "HoH Fashion", "orders": [{ "items": 2, "total": "$70.49" }, ...] }
//
// which ask OneSignal to push one order, or a whole run of them, to every subscribed device. Sellout mode goes
// through the second one because the page cannot be trusted to keep time: iOS suspends a backgrounded tab's
// timers, so a run driven from the phone froze as soon as the screen went off (the user saw it stop after three).
// The Worker holds the request open and paces the run itself. The REST API key lives in the Worker's
// own secret (ONESIGNAL_REST_KEY), never in the page or the repo, because the site is public.
// DESIGN.md "Phone push".
const APP_ID = 'f81cf6bf-7cde-4baa-94f1-113bcc25a737';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
const wait = ms => new Promise(r => setTimeout(r, ms));

// One sentence, word for word as the Shopify app writes it (the user's screenshot, 2026-11-29): the title is just
// "Shopify", and the whole order is one sentence underneath.
const sentence = (shop, items, total, channel) => {
  const count = Math.max(1, Math.min(999, Math.round(Number(items)) || 1));
  return `${shop} has a new order for ${count} ${count === 1 ? 'item' : 'items'} totaling ${total} from ${channel}.`;
};

async function push(env, origin, line) {
  const res = await fetch('https://api.onesignal.com/notifications', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Key ${env.ONESIGNAL_REST_KEY}` },
    body: JSON.stringify({
      app_id: APP_ID,
      included_segments: ['Total Subscriptions'],
      headings: { en: 'Shopify' },
      contents: { en: line },
      url: `${origin}/#orders`,
      ttl: 900,
    }),
  });
  const sent = await res.json().catch(() => ({}));
  const errors = (sent && sent.errors) || [];
  const why = Array.isArray(errors) ? errors.join(', ') : String(errors);
  return { ok: res.ok && !why, status: res.status, sent };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const api = url.pathname === '/api/cha-ching' || url.pathname === '/api/sellout';
    if (!api) return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
    // The names of the bindings this deployment can see, so a missing or misnamed secret is easy to spot. Names
    // only — never a value.
    if (!env.ONESIGNAL_REST_KEY) return json({ error: 'No ONESIGNAL_REST_KEY secret on this Worker', bindings: Object.keys(env) }, 501);

    let body = {};
    try { body = await request.json(); } catch { /* an empty body still rings */ }
    // Word for word as the Shopify app writes it (the user's screenshot, 2026-11-29): the title is just
    // "Shopify", and the whole order is one sentence underneath.
    const shop = String(body.shop || 'Your store').slice(0, 48);
    const channel = String(body.channel || 'Online Store').slice(0, 32);

    // A whole run, paced here. The gap and the orders come from the page, which built them before it handed the
    // run over, so the store on the phone and the notifications say the same thing. The request stays open for
    // the length of the run -- the page does not wait on it.
    if (url.pathname === '/api/sellout') {
      const orders = Array.isArray(body.orders) ? body.orders.slice(0, 60) : [];
      if (!orders.length) return json({ error: 'No orders to send' }, 400);
      const gap = Math.max(250, Math.min(5000, Math.round(Number(body.gap)) || 750));
      // The grace period before the first one is held here too, not on the page: it is there so the phone can be
      // locked, and a page that has just been backgrounded cannot be relied on to fire anything.
      const delay = Math.max(0, Math.min(15000, Math.round(Number(body.delay)) || 0));
      let rang = 0; let why = '';
      for (let i = 0; i < orders.length; i++) {
        await wait(i ? gap : delay);
        const o = orders[i] || {};
        const r = await push(env, url.origin, sentence(shop, o.items, String(o.total || '$0.00').slice(0, 24), channel));
        if (r.ok) rang++;
        else if (!why) why = ((r.sent.errors || [])[0]) || `OneSignal said ${r.status}`;
      }
      return json({ ok: rang > 0, rang, of: orders.length, why });
    }

    const total = String(body.total || '$0.00').slice(0, 24);
    const line = sentence(shop, body.items, total, channel);

    const one = await push(env, url.origin, line);
    return json({ ok: one.ok, sent: one.sent }, one.status === 200 ? 200 : 502);
  },
};
