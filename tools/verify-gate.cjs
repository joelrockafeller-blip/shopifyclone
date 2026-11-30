// The access gate (worker.js). No browser, no server: it imports the Worker's fetch handler and the in-code account
// hashes (gate-accounts.js) and exercises them with stub requests, because the gate lives in the Worker, which
// serve.py never runs. It checks the things that matter: the sign-in page discloses it is a clone and offers no real
// sign-in provider; only a correct username+password is accepted; the cookie is the pair's hash; a forged cookie is
// refused; and no request shape reaches the app without a valid cookie (no browser bypass).
const assert = require('node:assert');
const crypto = require('node:crypto');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');

// A fake test account, injected through the GATE_TEST_HASHES seam -- never a real credential.
const TEST_USER = 'testuser', TEST_PASS = 'test-pass-ABC123';
const TEST_HASH = sha(`${TEST_USER}:${TEST_PASS}`);
const env = () => ({ GATE_TEST_HASHES: TEST_HASH, ASSETS: { fetch: () => new Response('APP', { headers: { 'content-type': 'text/html' } }) } });
const req = (path, opts = {}) => new Request('https://x.workers.dev' + path, opts);
const pg = extra => ({ accept: 'text/html', ...extra });
const login = body => req('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

(async () => {
  const worker = (await import('../worker.js')).default;
  const { ACCOUNT_HASHES } = await import('../gate-accounts.js');

  // The real account list is present and configured (the 42 issued accounts).
  assert.ok(Array.isArray(ACCOUNT_HASHES) && ACCOUNT_HASHES.length >= 1, 'the code carries the account hashes');
  assert.ok(ACCOUNT_HASHES.every(h => /^[a-f0-9]{64}$/.test(h)), 'every account is a 64-hex hash, no plaintext');

  // Unauthed page request -> the sign-in page, which must read as a clone and carry no real SSO.
  let r = await worker.fetch(req('/', { headers: pg() }), env());
  assert.equal(r.status, 200);
  const html = await r.text();
  assert.match(html, /Sign in/, 'the gate shows a sign-in page');
  assert.match(html, /clone/i, 'the gate discloses that it is a clone');
  assert.match(html, /not a way to sign in to a Shopify account/i, 'the gate disclaims being a Shopify login');
  assert.doesNotMatch(html, /accounts\.google|Continue with (Google|Apple|Facebook)|appleid|facebook\.com/i, 'no real sign-in provider');

  // Wrong password / unknown user -> refused.
  assert.equal((await worker.fetch(login({ username: TEST_USER, password: 'wrong' }), env())).status, 401, 'wrong password refused');
  assert.equal((await worker.fetch(login({ username: 'ghost', password: TEST_PASS }), env())).status, 401, 'unknown user refused');

  // Correct pair -> an HttpOnly, Secure cookie equal to the pair's hash.
  r = await worker.fetch(login({ username: TEST_USER, password: TEST_PASS }), env());
  assert.equal((await r.json()).ok, true, 'a correct pair signs in');
  const setCookie = r.headers.get('set-cookie') || '';
  assert.match(setCookie, new RegExp(`reclone_access=${TEST_HASH}`), 'the cookie is the pair hash');
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /Secure/);
  // username is case-insensitive
  assert.equal((await (await worker.fetch(login({ username: 'TestUser', password: TEST_PASS }), env())).json()).ok, true, 'username case-insensitive');

  // The cookie lets the app through; a forged one does not.
  assert.equal(await (await worker.fetch(req('/', { headers: pg({ cookie: 'reclone_access=' + TEST_HASH }) }), env())).text(), 'APP', 'valid cookie serves the app');
  assert.notEqual(await (await worker.fetch(req('/', { headers: pg({ cookie: 'reclone_access=' + 'f'.repeat(64) }) }), env())).text(), 'APP', 'forged cookie rejected');

  // A real issued account's hash also authenticates (proves the shipped list works, not just the test seam).
  assert.equal(await (await worker.fetch(req('/', { headers: pg({ cookie: 'reclone_access=' + ACCOUNT_HASHES[0] }) }), { ASSETS: env().ASSETS })).text(), 'APP', 'a real account hash authenticates');

  // No request shape reaches the app without a valid cookie (the no-bypass property).
  const APP = async res => (await res.text()) === 'APP';
  assert.ok(!(await APP(await worker.fetch(req('/index.html', { headers: pg() }), env()))), 'index.html gated');
  assert.ok(!(await APP(await worker.fetch(req('/app.js', { headers: { accept: '*/*' } }), env()))), 'a script URL gated');
  assert.ok(!(await APP(await worker.fetch(req('/styles.css', { headers: {} }), env()))), 'no-Accept request gated');
  assert.ok(!(await APP(await worker.fetch(req('/assets/icon-512.png', { headers: { accept: 'image/*' } }), env()))), 'an image URL gated');
  assert.equal((await worker.fetch(req('/api/cha-ching', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }), env())).status, 401, 'push endpoint gated when unauthed');
  r = await worker.fetch(req('/', { headers: pg() }), env());
  assert.match(r.headers.get('cache-control') || '', /no-store/, 'the sign-in response is uncacheable');

  console.log('verify-gate: ok (' + ACCOUNT_HASHES.length + ' accounts)');
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
