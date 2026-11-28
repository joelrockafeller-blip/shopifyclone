// Products list at 1920x945 against live (admin.shopify.com/products, 2026-11-28; DESIGN.md "Products").
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');
const near = (got, want, tol, label) => { for (let i = 0; i < want.length; i++) assert.ok(Math.abs(got[i] - want[i]) <= tol, `${label}: got ${JSON.stringify(got)}, live ${JSON.stringify(want)}`); };

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  await page.click('#mainNav [data-page="products"]');
  await page.waitForSelector('#productsView:not([hidden])');
  await page.evaluate(() => document.fonts.ready);
  const box = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }, sel);
  const textBox = sel => page.evaluate(s => { const e = document.querySelector(s); const rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }, sel);

  // Sub-navigation opens under Products and pushes the rest down 150px.
  const nav = await page.$$eval('#mainNav .nav-item', as => as.filter(a => a.offsetParent).map(a => [a.textContent.trim(), a.getBoundingClientRect().y]));
  assert.deepEqual(nav.slice(2, 9).map(n => n[0]), ['Products', 'Collections', 'Inventory', 'Purchase orders', 'Transfers', 'Gift cards', 'Customers']);
  assert.deepEqual(nav.slice(2, 9).map(n => n[1]), [160, 190, 220, 250, 280, 310, 340]);
  assert.equal(nav.find(n => n[0] === 'Online Store')[1], 588);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('[data-page="collections"]')).color), 'rgb(166, 166, 166)');
  assert.equal(await page.isVisible('.topbar'), false, 'no status bar off Home');

  near(await box('.lp-ico'), [236, 20, 20, 20], 0.5, 'title icon');
  near(await textBox('.lp-title h1'), [264, 22, 53.7, 16], 1, 'title');
  const btns = await page.$$eval('.lp-actions > *', bs => bs.map(b => { const r = b.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
  near(btns[0], [1458.8, 16, 84.2, 28], 1.5, 'View as');
  near(btns[1], [1548.9, 16, 60.9, 28], 1.5, 'Import');
  near(btns[2], [1615.8, 16, 60.9, 28], 1.5, 'Export');
  near(btns[3], [1682.7, 16, 113.4, 28], 1.5, 'More actions');
  near(btns[4], [1802.1, 16, 93.9, 28], 1, 'Add product');
  near(await box('.range'), [236, 57, 128, 68], 0.5, '30 days');
  const heads = await page.$$eval('.m-head', hs => hs.map(h => { const r = h.getBoundingClientRect(); return [r.x, r.y, r.width]; }));
  near(heads[0], [384, 71.2, 158.8], 1, 'metric 1');
  near(heads[1], [834, 71.2, 249.5], 1.5, 'metric 2');
  near(heads[2], [1284, 71.2, 133.6], 1, 'metric 3');
  near(await textBox('.m-val'), [384, 95, 12.9, 16], 1, 'metric value');
  near(await box('.m-bar'), [1284, 113, 50.5, 2], 0.5, 'ABC bar');
  near(await box('.filter-card'), [236, 141, 1660, 36], 0.5, 'filter card');
  near(await box('.tr.th'), [236, 189, 1660, 31], 0.5, 'table head');
  near(await box('#nimbusRow'), [236, 220, 1660, 48], 1, 'row');
  near(await box('#nimbusRow .thumb'), [278, 226, 36, 36], 1, 'thumbnail');
  near(await textBox('#nimbusRow .p-name'), [326, 236, 108.6, 16], 1.2, 'product name');
  near(await box('#nimbusRow .badge-success'), [709, 234, 47.5, 20], 1.2, 'Active badge');
  near(await textBox('#nimbusRow .critical'), [900.5, 236, 58.4, 16], 1.5, 'inventory');
  near(await box('#skFloat'), [882, 879, 376, 50], 1, 'floating Sidekick');
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.critical')).color), 'rgb(206, 31, 24)');

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-products: ok');
})().catch(e => { console.error(e); process.exit(1); });
