// Home and the sidebar at 1920x945, against live's numbers (admin.shopify.com, 2026-11-28; DESIGN.md "Shell" and "Home").
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');
const near = (got, want, tol, label) => { for (let i = 0; i < want.length; i++) assert.ok(Math.abs(got[i] - want[i]) <= tol, `${label}: got ${JSON.stringify(got)}, live ${JSON.stringify(want)}`); };

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  await page.evaluate(() => document.fonts.ready);
  const box = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }, sel);
  const textBox = sel => page.evaluate(s => { const e = document.querySelector(s); const rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }, sel);
  const style = (sel, props) => page.evaluate(([s, p]) => { const c = getComputedStyle(document.querySelector(s)); return p.map(k => c[k]); }, [sel, props]);

  // Shell
  assert.equal((await style('body', ['fontFamily']))[0].split(',')[0], 'ShopifyInter');
  assert.equal((await style('body', ['backgroundColor']))[0], 'rgb(10, 10, 10)');
  near(await box('.logo'), [20, 17.5, 21, 24], 0.5, 'logo');
  near(await box('.collapse'), [180, 17, 32, 30], 0.5, 'collapse');
  near(await box('#searchTrigger'), [0, 54, 220, 36], 0.5, 'search pill');
  near(await box('#searchTrigger .s-label'), [46, 62, 42.5, 20], 1, 'Search label');
  near(await box('#searchTrigger kbd'), [162, 62, 34, 20], 1.5, 'Ctrl K');
  const items = await page.$$eval('#mainNav .nav-item', as => as.filter(a => a.offsetParent).map(a => { const r = a.getBoundingClientRect(); const t = a.querySelector('.n-text').getBoundingClientRect(); return [a.textContent.trim(), r.x, r.y, r.width, r.height, t.x, Math.round(t.width * 10) / 10]; }));
  const live = { Home: [100, 36.2], Orders: [130, 41.4], Products: [160, 54.3], Customers: [190, 66.1], Growth: [220, 44.3], Discounts: [250, 60.3], Content: [280, 48.1], Markets: [310, 49.3], Finance: [340, 48.1], Analytics: [370, 56.5], 'Online Store': [438, 74.7], Agentic: [468, 46.5] };
  assert.deepEqual(items.map(i => i[0]), Object.keys(live));
  for (const [name, x, y, w, h, tx, tw] of items) {
    near([x, y, w, h, tx], [12, live[name][0], 198, 30, 46], 0.5, name);
    near([tw], [live[name][1]], 1, name + ' text width');
  }
  near(await box('#mainNav .section-btn'), [12, 412, 115.5, 24], 1.5, 'Sales channels');
  near(await box('.nav-foot .nav-item'), [12, 870, 198, 30], 0.5, 'Settings');
  near(await box('.store-btn'), [14, 900, 93.6, 30], 1.5, 'store button');
  near(await box('.bell'), [180, 900, 28, 30], 0.5, 'bell');
  near(await box('.bell .badge'), [190.7, 904, 14.3, 12], 0.6, 'badge');
  assert.deepEqual(await style('#mainNav .active', ['color']), ['rgb(252, 252, 252)']);
  assert.deepEqual(await style('#mainNav .active .n-text', ['fontWeight', 'fontSize']), ['500', '13px']);

  // Main surface and top bar
  near(await box('#main'), [220, 4, 1696, 937], 0.5, 'main');
  assert.equal((await style('#main', ['borderRadius']))[0], '16px');
  near(await box('.status-pill'), [236, 20, 121.5, 32], 1, 'Ready to sell');
  near(await box('.help a'), [1801.3, 28, 88.7, 15], 1.5, 'phone');

  // Hero, Sidekick, cards
  near(await textBox('.hero .line:last-child'), [838.5, 164.6, 449.1, 34], 1, 'hero line 2');
  near(await textBox('.hero .line:first-child'), [873.3, 131, 379.5, 34], 1, 'hero line 1');
  assert.equal(await page.evaluate(() => document.getElementById('main').clientWidth), 1686, 'main scroller width');
  assert.deepEqual(await style('.hero', ['fontSize', 'fontWeight', 'lineHeight', 'letterSpacing']), ['28px', '500', '33.6px', '-0.7px']);
  near(await box('#sidekickForm'), [753, 227.2, 620, 104], 0.6, 'Sidekick box');
  near(await box('.sk-recents'), [1161.7, 293.2, 82.3, 24], 1.5, 'Recents');
  near(await box('.sk-btn:last-child'), [1333, 291.2, 28, 28], 1, 'voice button');
  const cards = await page.$$eval('.card', cs => cs.map(c => { const r = c.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
  near(cards[0], [597, 403.2, 300, 344], 0.6, 'card 1');
  near(cards[1], [913, 403.2, 300, 344], 0.6, 'card 2');
  near(cards[2], [1229, 403.2, 300, 344], 0.6, 'card 3');
  near(cards[3], [913, 763.2, 300, 344], 0.6, 'card 4');
  near(await box('.card h3'), [612, 558.2, 266, 22.8], 1, 'card title');
  near(await box('.card p'), [616, 586.9, 262, 35.8], 1, 'card body');
  near(await box('.card .btn-white'), [616, 700.2, 106, 28], 1.5, 'Choose theme');
  assert.deepEqual(await style('.card p', ['color', 'lineHeight']), ['rgb(112, 112, 112)', '17.875px']);

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-home: ok');
})().catch(e => { console.error(e); process.exit(1); });
