// The access gate (worker.js). Unlike the other verify-*.cjs this one needs no browser and no server: it imports the
// Worker's fetch handler and exercises it with stub requests, because the gate lives in the Worker, which serve.py
// never runs. It checks the honest things that matter: an unconfigured gate is open, a configured one hides the app
// behind a sign-in page that discloses it is a clone and offers no real sign-in provider, only an issued
// username+password pair gets in, the cookie is the pair's hash (never the password), and a forged cookie is refused.
const assert = require('node:assert');

// Fake pairs, never a real issued account -- no real credential belongs in the repo.
const SECRET = 'testuser:test-pass-ABC123\nother:second-pass-XYZ789';
const env = () => ({ RECLONE_USERS: SECRET, ASSETS: { fetch: () => new Response('APP', { headers: { 'content-type': 'text/html' } }) } });
const req = (path, opts = {}) => new Request('https://x.workers.dev' + path, opts);
const page = extra => ({ accept: 'text/html', ...extra });
const login = body => req('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

(async () => {
  const worker = (await import('../worker.js')).default;

  // Unauthed page request -> the sign-in page, which must read as a clone and carry no real SSO.
  let r = await worker.fetch(req('/', { headers: page() }), env());
  assert.equal(r.status, 200, 'unauthed page should return a page');
  const html = await r.text();
  assert.match(html, /Sign in/, 'the gate shows a sign-in page');
  assert.match(html, /clone/i, 'the gate discloses that it is a clone');
  assert.match(html, /not a way to sign in to a Shopify account/i, 'the gate disclaims being a Shopify login');
  assert.doesNotMatch(html, /accounts\.google|Continue with (Google|Apple|Facebook)|appleid|facebook\.com/i, 'the gate offers no real sign-in provider');

  // Right username, wrong password -> refused.
  r = await worker.fetch(login({ username: 'testuser', password: 'wrong' }), env());
  assert.equal(r.status, 401, 'a wrong password is unauthorized');
  assert.equal((await r.json()).ok, false, 'a wrong password does not sign in');

  // A username that was never issued -> refused.
  r = await worker.fetch(login({ username: 'ghost', password: 'test-pass-ABC123' }), env());
  assert.equal(r.status, 401, 'an unknown username is unauthorized');

  // A correct pair -> an HttpOnly, Secure cookie that is the pair's SHA-256, not the password.
  r = await worker.fetch(login({ username: 'testuser', password: 'test-pass-ABC123' }), env());
  assert.equal((await r.json()).ok, true, 'a correct pair signs in');
  const setCookie = r.headers.get('set-cookie') || '';
  assert.match(setCookie, /reclone_access=[a-f0-9]{64}/, 'the cookie holds a 64-hex token');
  assert.match(setCookie, /HttpOnly/, 'the cookie is HttpOnly');
  assert.match(setCookie, /Secure/, 'the cookie is Secure');
  const token = setCookie.match(/reclone_access=([a-f0-9]+)/)[1];
  assert.ok(!token.includes('test-pass-ABC123'), 'the cookie is not the password');

  // Username match is case-insensitive.
  r = await worker.fetch(login({ username: 'TestUser', password: 'test-pass-ABC123' }), env());
  assert.equal((await r.json()).ok, true, 'the username is case-insensitive');

  // That cookie lets the app through; a forged one does not.
  r = await worker.fetch(req('/', { headers: page({ cookie: 'reclone_access=' + token }) }), env());
  assert.equal(await r.text(), 'APP', 'a valid cookie serves the app');
  r = await worker.fetch(req('/', { headers: page({ cookie: 'reclone_access=' + 'f'.repeat(64) }) }), env());
  assert.notEqual(await r.text(), 'APP', 'a forged cookie is rejected');

  // No accounts configured -> the gate is open (so an unconfigured deploy and local dev are never locked out).
  r = await worker.fetch(req('/', { headers: page() }), { ASSETS: env().ASSETS });
  assert.equal(await r.text(), 'APP', 'an unconfigured gate is open');

  console.log('verify-gate: ok');
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
