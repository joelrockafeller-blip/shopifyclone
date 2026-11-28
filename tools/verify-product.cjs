// Product page (Nimbus Arc Lamp) at 1920x945 against live (2026-11-28; DESIGN.md "Product page").
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');
const near = (got, want, tol, label) => { for (let i = 0; i < want.length; i++) assert.ok(Math.abs(got[i] - want[i]) <= tol, `${label}: got ${JSON.stringify(got)}, live ${JSON.stringify(want)}`); };

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  await page.click('#mainNav [data-page="products"]');
  await page.click('#nimbusRow .p-link');
  await page.waitForSelector('.pd');
  await page.evaluate(() => document.fonts.ready);
  const box = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }, sel);
  const all = sel => page.$$eval(sel, es => es.map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }));

  assert.equal(await page.title(), 'My Store · Products · Nimbus Arc Lamp · Shopify');
  assert.ok(await page.isVisible('#mainNav .nav-item.active[data-page="products"]'));
  near(await box('.pd-back .ic'), [240, 20, 20, 20], 1, 'back chevron');
  near(await box('.pd-crumb .ic'), [276, 20, 20, 20], 1, 'crumb icon');
  near(await box('.pd-pager'), [1840, 16, 56, 28], 1, 'pager');
  const btns = await all('.pd-bar .lp-actions > button');
  near(btns[0], [1492.7, 16, 84.2, 28], 1.5, 'View as');
  near(btns[3], [1720.6, 16, 113.4, 28], 1.5, 'More actions');
  near(await box('.pd-title'), [516, 64, 760, 32], 1, 'title');
  near(await box('.pd-title .badge-success'), [741.3, 70, 47.5, 20], 1.5, 'title badge');
  const cards = await all('.pd-main > .pd-card');
  near(cards[0], [516, 125, 760, 704.7], 2, 'details card');
  near(await box('.pd-input'), [532, 167, 728, 30], 1, 'title input');
  near(await box('.pd-editor'), [532, 239, 728, 186], 1.5, 'editor');
  near(await box('.pd-media img'), [532, 473, 238.7, 238.7], 1.5, 'media');
  near(await box('.pd-details .pd-select'), [532, 755.7, 728, 32], 2, 'category');
  near(await box('.pd-main > .pd-h2'), [516, 864.7, 760, 22], 2, 'Price heading');
  near(cards[1], [516, 901.7, 760, 107], 2, 'price card');
  near(cards[2], [516, 1024.7, 760, 248], 3, 'inventory card');
  const side = await all('.pd-side .pd-select');
  near(side[0], [1324, 88, 280, 32], 1.5, 'status');
  near(side[1], [1324, 434, 280, 32], 2, 'type');
  near(side[2], [1324, 506, 280, 32], 2, 'vendor');
  near(side[3], [1324, 757.9, 280, 32], 2, 'theme template');

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-product: ok');
})().catch(e => { console.error(e); process.exit(1); });
