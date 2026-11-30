// The Cloudflare Worker behind the hosted clone. It serves the static files and adds:
//
//   POST /api/cha-ching  { "shop": "HoH Fashion", "items": 2, "total": "$70.49", "channel": "Online Store" }
//   POST /api/sellout     { "shop": "HoH Fashion", "orders": [{ "items": 2, "total": "$70.49" }, ...] }
//     -> ask OneSignal to push one order, or a whole run of them, to every subscribed device. Sellout mode goes
//        through the second one because the page cannot be trusted to keep time: iOS suspends a backgrounded tab's
//        timers, so a run driven from the phone froze as soon as the screen went off. The Worker holds the request
//        open and paces the run itself. The REST key lives in a Worker secret (ONESIGNAL_REST_KEY). DESIGN.md
//        "Phone push".
//
//   POST /api/login  { "username": "...", "password": "..." }   and   POST /api/logout
//     -> the access gate (user's request, 2026-11-30, the way the DraftKings/Rainbet clones do it). The clone is a
//        private demo; the operator issues a fixed set of accounts and only those get in. It is NOT a Shopify login
//        and captures nobody's Shopify/Google/etc. credentials: the page says plainly that it is a clone and an
//        issued account, there are no real sign-in providers, and the only thing it checks is one of the operator's
//        own issued username+password pairs. The pairs live in a Worker secret (RECLONE_USERS, one `username:password`
//        per line or comma-separated), never in the page or the repo, so the check is server-side and the secret
//        never reaches the browser. A matching pair sets a cookie holding only the SHA-256 of `username:password`, so
//        the cookie cannot be turned back into the password. The gate is FAIL CLOSED: with no RECLONE_USERS set,
//        nobody gets in (the site shows the sign-in page and no account works) -- there is no open state to slip
//        through, which is the whole point. Set the secret and the operator's accounts work; clear it and the site
//        locks (recover by re-setting it in the dashboard; the clone is static, so nothing is lost). Local dev
//        through serve.py never runs this Worker, so it is ungated regardless. DESIGN.md "Access gate".
const APP_ID = 'f81cf6bf-7cde-4baa-94f1-113bcc25a737';
const COOKIE = 'reclone_access';
const MONTH = 60 * 60 * 24 * 30;

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- Access gate ----------
async function sha256(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// The issued accounts, parsed from the secret: one `username:password` per line (commas also allowed). The username
// is matched case-insensitively; the password exactly. A password may itself contain ':' -- only the first ':'
// splits the pair.
function usersOf(env) {
  const out = [];
  for (const raw of String(env.RECLONE_USERS || '').split(/[\n,]/)) {
    const line = raw.trim(); if (!line) continue;
    const i = line.indexOf(':'); if (i < 1) continue;
    out.push({ username: line.slice(0, i).trim().toLowerCase(), password: line.slice(i + 1) });
  }
  return out;
}
const tokenFor = u => sha256(`${u.username}:${u.password}`);
function cookie(header, name) {
  for (const part of String(header || '').split(';')) {
    const i = part.indexOf('='); if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}
async function authed(request, env) {
  const users = usersOf(env);
  if (!users.length) return false;                      // no accounts configured -> nobody in (fail closed)
  const have = cookie(request.headers.get('cookie'), COOKIE);
  if (!have) return false;
  const want = await Promise.all(users.map(tokenFor));
  return want.includes(have);
}

// The login page itself: self-contained (inline CSS, no external script), Shopify-styled but honest. It states on
// its face that it is a clone and an issued account, and offers no real sign-in provider -- just the issued code.
function loginPage(bad) {
  const glyph = 'https://shopify-assets.shopifycdn.com/shopifycloud/web/assets/v1/vite/client/en/assets/shopify-glyph-color-2026-65613845c170.svg';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>Sign in</title>
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg" />
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  html, body { height: 100%; margin: 0; }
  body { background: #0a0a0a; color: #1a1a1a; font: 15px/1.5 -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    display: grid; place-items: center; padding: 24px; }
  .wrap { width: 100%; max-width: 400px; }
  .brand { display: flex; align-items: center; gap: 9px; margin: 0 0 20px 2px; }
  .brand img { width: 30px; height: 30px; }
  .brand span { color: #f5f5f5; font-weight: 700; font-size: 20px; letter-spacing: -.02em; }
  .card { background: #fff; border-radius: 16px; padding: 28px 28px 24px; box-shadow: 0 1px 2px rgba(0,0,0,.3); }
  h1 { font-size: 22px; font-weight: 700; margin: 0 0 4px; letter-spacing: -.02em; }
  .sub { color: #5a5a5a; font-size: 13.5px; margin: 0 0 20px; }
  label { display: block; font-size: 13px; font-weight: 600; margin: 14px 0 6px; }
  input[type=text], input[type=password] { width: 100%; height: 42px; border: 1px solid #8a8a8a; border-radius: 10px;
    padding: 0 12px; font-size: 15px; background: #fff; color: #1a1a1a; }
  input:focus { outline: 2px solid #1a1a1a; outline-offset: -1px; border-color: #1a1a1a; }
  .remember { display: flex; align-items: center; gap: 8px; margin: 12px 0 2px; font-size: 13.5px; color: #3a3a3a; }
  .remember input { width: 16px; height: 16px; accent-color: #1a1a1a; }
  button { width: 100%; height: 44px; margin-top: 18px; border: 0; border-radius: 10px; background: #1a1a1a; color: #fff;
    font-size: 15px; font-weight: 600; cursor: pointer; }
  button:hover { background: #000; }
  .err { color: #b42318; font-size: 13px; margin-top: 12px; min-height: 16px; }
  .note { color: #8a8a8a; font-size: 12px; text-align: center; margin: 16px 6px 0; line-height: 1.45; }
</style></head>
<body>
  <div class="wrap">
    <div class="brand"><img src="${glyph}" alt="" /><span>Shopify</span></div>
    <form class="card" id="f" autocomplete="off">
      <h1>Sign in</h1>
      <p class="sub">Shopify admin <b>clone</b> &mdash; sign in with the account you were issued.</p>
      <label for="u">Username</label>
      <input id="u" type="text" autocapitalize="none" autocorrect="off" spellcheck="false" />
      <label for="c">Password</label>
      <input id="c" type="password" autocomplete="off" />
      <label class="remember"><input id="r" type="checkbox" /> Remember my username</label>
      <button type="submit">Sign in</button>
      <div class="err" id="e">${bad ? 'That username or password was not recognized.' : ''}</div>
    </form>
    <p class="note">This is a self-hosted demo clone of the Shopify admin for an issued group of users.
      It is not Shopify, and it is not a way to sign in to a Shopify account.</p>
  </div>
  <script>
    try { var s = localStorage.getItem('reclone_user'); if (s) { document.getElementById('u').value = s; document.getElementById('r').checked = true; } } catch (e) {}
    document.getElementById('f').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var u = document.getElementById('u').value.trim(), c = document.getElementById('c').value, e = document.getElementById('e');
      try { if (document.getElementById('r').checked) localStorage.setItem('reclone_user', u); else localStorage.removeItem('reclone_user'); } catch (x) {}
      e.textContent = '';
      try {
        var res = await fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username: u, password: c }) });
        var out = await res.json().catch(function () { return {}; });
        if (out.ok) location.replace('/'); else e.textContent = out.why || 'That username or password was not recognized.';
      } catch (x) { e.textContent = 'Could not reach the server. Try again.'; }
    });
  </script>
</body></html>`;
}

// ---------- Phone push ----------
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

    // --- the access gate's own endpoints (always reachable, so a locked-out operator can still sign in) ---
    if (url.pathname === '/api/login') {
      if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
      const users = usersOf(env);
      if (!users.length) return json({ ok: false, why: 'No accounts are configured yet.' }, 503); // fail closed
      let body = {};
      try { body = await request.json(); } catch { /* empty body -> no match */ }
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '');
      const match = users.find(u => u.username === username && u.password === password);
      if (!match) return json({ ok: false, why: 'That username or password was not recognized.' }, 401);
      const token = await tokenFor(match);
      return new Response(JSON.stringify({ ok: true }), {
        headers: {
          'content-type': 'application/json',
          'set-cookie': `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${MONTH}`,
        },
      });
    }
    if (url.pathname === '/api/logout') {
      return new Response(JSON.stringify({ ok: true }), {
        headers: {
          'content-type': 'application/json',
          'set-cookie': `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`,
        },
      });
    }

    // --- gate EVERYTHING else (there is no other way to the clone) ---
    // Every path other than /api/login and /api/logout above is behind this check: the app's HTML, every script,
    // style and image, and the push endpoints. Nothing calls env.ASSETS before it passes, so there is no request a
    // browser can craft -- a direct asset URL, a missing Accept header, a deep link, JS disabled -- that returns
    // any of the clone without a valid cookie. The cookie is the SHA-256 of a real username:password pair and cannot
    // be forged. The only unauthed responses are the sign-in page itself and a bare 401, both uncacheable.
    if (!(await authed(request, env))) {
      const wantsPage = request.method === 'GET' && (request.headers.get('accept') || '').includes('text/html');
      const headers = { 'cache-control': 'no-store' };
      if (wantsPage) return new Response(loginPage(false), { status: 200, headers: { ...headers, 'content-type': 'text/html; charset=utf-8' } });
      return new Response('Unauthorized', { status: 401, headers });
    }

    const api = url.pathname === '/api/cha-ching' || url.pathname === '/api/sellout';
    if (!api) return env.ASSETS.fetch(request);

    // --- phone push (only reachable once signed in) ---
    if (request.method !== 'POST') return json({ error: 'POST only' }, 405);
    if (!env.ONESIGNAL_REST_KEY) return json({ error: 'No ONESIGNAL_REST_KEY secret on this Worker', bindings: Object.keys(env) }, 501);

    let body = {};
    try { body = await request.json(); } catch { /* an empty body still rings */ }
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
