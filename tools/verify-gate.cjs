// The access gate (worker.js). Unlike the other verify-*.cjs this one needs no browser and no server: it imports the
// Worker's fetch handler and exercises it with stub requests, because the gate lives in the Worker, which serve.py
// never runs. It checks the honest things that matter: an unconfigured gate is open, a configured one hides the app
// behind a sign-in page that discloses it is a clone and offers no real sign-in provider, a wrong code is refused, a
// right code sets a cookie that is the code's hash (never the code), and that cookie lets the app through.
const assert = require('node:assert');

const env = () => ({ RECLONE_CODES: 'alpha-123, beta-456', ASSETS: { fetch: () => new Response('APP', { headers: { 'content-type': 'text/html' } }) } });
const req = (path, opts = {}) => new Request('https://x.workers.dev' + path, opts);
const page = extra => ({ accept: 'text/html', ...extra });

(async () => {
  const worker = (await import('../worker.js')).default;

  // Unauthed page request -> the sign-in page, which must read as a clone and carry no real SSO.
  let r = await worker.fetch(req('/', { headers: page() }), env());
  assert.equal(r.status, 200, 'unauthed page should return a page');
  const login = await r.text();
  assert.match(login, /Sign in/, 'the gate shows a sign-in page');
  assert.match(login, /clone/i, 'the gate discloses that it is a clone');
  assert.match(login, /not a way to sign in to a Shopify account/i, 'the gate disclaims being a Shopify login');
  assert.doesNotMatch(login, /accounts\.google|Continue with (Google|Apple|Facebook)|appleid|facebook\.com/i, 'the gate offers no real sign-in provider');

  // Wrong code -> refused.
  r = await worker.fetch(req('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 'nope' }) }), env());
  assert.equal(r.status, 401, 'a wrong code is unauthorized');
  assert.equal((await r.json()).ok, false, 'a wrong code does not sign in');

  // Right code -> an HttpOnly, Secure cookie that is the code's SHA-256, not the code.
  r = await worker.fetch(req('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: 'beta-456' }) }), env());
  assert.equal((await r.json()).ok, true, 'a right code signs in');
  const setCookie = r.headers.get('set-cookie') || '';
  assert.match(setCookie, /reclone_access=[a-f0-9]{64}/, 'the cookie holds a 64-hex token');
  assert.match(setCookie, /HttpOnly/, 'the cookie is HttpOnly');
  assert.match(setCookie, /Secure/, 'the cookie is Secure');
  const token = setCookie.match(/reclone_access=([a-f0-9]+)/)[1];
  assert.notEqual(token, 'beta-456', 'the cookie is not the code itself');

  // That cookie lets the app through.
  r = await worker.fetch(req('/', { headers: page({ cookie: 'reclone_access=' + token }) }), env());
  assert.equal(await r.text(), 'APP', 'a valid cookie serves the app');

  // A forged cookie does not.
  r = await worker.fetch(req('/', { headers: page({ cookie: 'reclone_access=' + 'f'.repeat(64) }) }), env());
  assert.notEqual(await r.text(), 'APP', 'a forged cookie is rejected');

  // No codes configured -> the gate is open (so an unconfigured deploy and local dev are never locked out).
  r = await worker.fetch(req('/', { headers: page() }), { ASSETS: env().ASSETS });
  assert.equal(await r.text(), 'APP', 'an unconfigured gate is open');

  console.log('verify-gate: ok');
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
