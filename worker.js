// The Cloudflare Worker behind the hosted Shopify clone.
//
// Access gate: Codex's member gateway (server/gateway.js + the MemberDirectory Durable Object in server/directory.js),
// the same system the DraftKings and Rainbet clones use, so all the clones lock the same way. Only the operator's
// issued accounts (server/members.json, PBKDF2-salted, never served) get in; sessions live server-side in the Durable
// Object, the cookie is `__Host-reclone` (a random session token, not a password), there is rate-limiting and CSRF
// (Origin) checks, and `run_worker_first` means the gateway runs before any static file -- no request shape reaches
// the clone without a valid session. It is NOT a Shopify login (the page says it is a clone; no real Google/Shopify
// sign-in). DESIGN.md "Access gate".
//
// Phone push: /api/cha-ching and /api/sellout stay (DESIGN.md "Phone push"), but now behind the same session -- an
// outsider cannot ring the phone. Everything else is delegated to the member gateway.
import { memberSite } from './server/gateway.js';
export { MemberDirectory } from './server/directory.js';

const PRODUCT = 'shopify';
const COOKIE = '__Host-reclone';
const APP_ID = 'f81cf6bf-7cde-4baa-94f1-113bcc25a737';

// The login page serves these without a session (its own stylesheet/script/icon).
const loginAssets = new Set(['/member-password.js', '/assets/favicon.svg']);
const site = memberSite(PRODUCT, loginAssets);

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const wait = ms => new Promise(r => setTimeout(r, ms));

// Is this request a signed-in member? Ask the same Durable Object the gateway uses (its 'check' action validates the
// session token), so push is behind exactly the same lock as the rest of the site.
async function signedIn(request, env) {
  const token = (request.headers.get('Cookie') || '').split(';').map(v => v.trim()).find(v => v.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1) || '';
  if (!/^[a-f0-9]{64}$/.test(token)) return false;
  const dir = env.MEMBERS.get(env.MEMBERS.idFromName('accounts'));
  const r = await dir.fetch('https://directory.internal/', { method: 'POST', body: JSON.stringify({ product: PRODUCT, action: 'check', token }) });
  return r.ok;
}

const sentence = (shop, items, total, channel) => {
  const count = Math.max(1, Math.min(999, Math.round(Number(items)) || 1));
  return `${shop} has a new order for ${count} ${count === 1 ? 'item' : 'items'} totaling ${total} from ${channel}.`;
};
async function push(env, origin, line) {
  const res = await fetch('https://api.onesignal.com/notifications', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Key ${env.ONESIGNAL_REST_KEY}` },
    body: JSON.stringify({ app_id: APP_ID, included_segments: ['Total Subscriptions'], headings: { en: 'Shopify' }, contents: { en: line }, url: `${origin}/#orders`, ttl: 900 }),
  });
  const sent = await res.json().catch(() => ({}));
  const errors = (sent && sent.errors) || [];
  const why = Array.isArray(errors) ? errors.join(', ') : String(errors);
  return { ok: res.ok && !why, status: res.status, sent };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Phone push: same session lock as the site, then the existing behaviour.
    if (url.pathname === '/api/cha-ching' || url.pathname === '/api/sellout') {
      if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
      if (!(await signedIn(request, env))) return json({ error: 'Sign in first' }, 401);
      if (!env.ONESIGNAL_REST_KEY) return json({ error: 'No ONESIGNAL_REST_KEY secret on this Worker', bindings: Object.keys(env) }, 501);
      let body = {};
      try { body = await request.json(); } catch { /* empty body still rings */ }
      const shop = String(body.shop || 'Your store').slice(0, 48);
      const channel = String(body.channel || 'Online Store').slice(0, 32);
      if (url.pathname === '/api/sellout') {
        const orders = Array.isArray(body.orders) ? body.orders.slice(0, 60) : [];
        if (!orders.length) return json({ error: 'No orders to send' }, 400);
        const gap = Math.max(250, Math.min(5000, Math.round(Number(body.gap)) || 750));
        const delay = Math.max(0, Math.min(15000, Math.round(Number(body.delay)) || 0));
        let rang = 0; let why = '';
        for (let i = 0; i < orders.length; i++) {
          await wait(i ? gap : delay);
          const o = orders[i] || {};
          const r = await push(env, url.origin, sentence(shop, o.items, String(o.total || '$0.00').slice(0, 24), channel));
          if (r.ok) rang++; else if (!why) why = ((r.sent.errors || [])[0]) || `OneSignal said ${r.status}`;
        }
        return json({ ok: rang > 0, rang, of: orders.length, why });
      }
      const line = sentence(shop, body.items, String(body.total || '$0.00').slice(0, 24), channel);
      const one = await push(env, url.origin, line);
      return json({ ok: one.ok, sent: one.sent }, one.status === 200 ? 200 : 502);
    }

    // Everything else: the member gateway (sign-in page, session, and the gated static site).
    return site.fetch(request, env, ctx);
  },
};
