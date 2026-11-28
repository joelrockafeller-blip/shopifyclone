// Phone frame at 390x844, from live's mobile CSS (2026-11-28; DESIGN.md "Phone frame").
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');
const near = (got, want, tol, label) => { for (let i = 0; i < want.length; i++) assert.ok(Math.abs(got[i] - want[i]) <= tol, `${label}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 390, 844);
  const box = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }, sel);
  assert.equal(await page.isVisible('#nav'), false, 'sidebar hidden below 768px');
  near(await box('#main'), [0, 0, 390, 788], 0.5, 'main stops at the 56px nav-bar reserve');
  near(await box('.mfab-search'), [12, 776, 56, 56], 0.5, 'search FAB');
  near(await box('.m-sidekick'), [322, 776, 56, 56], 0.5, 'Sidekick FAB');
  near(await box('.m-capsule'), [76, 776, 238, 56], 0.5, 'nav capsule min(248, 100% - 152)');
  await page.click('.m-capsule [data-page="products"]');
  await page.waitForSelector('#productsView:not([hidden])');
  assert.ok(await page.isVisible('.m-capsule a.active[data-page="products"]'));
  await page.click('#mobileMenu');
  await page.waitForFunction(() => getComputedStyle(document.getElementById('main')).scale === '0.925', null, { timeout: 3000 });
  near(await box('#nav'), [0, 0, 343.2, 844], 0.5, 'drawer min(360, 88vw)');
  await page.click('#mobileScrim', { position: { x: 20, y: 400 } });
  assert.equal(await page.isVisible('#nav'), false, 'scrim closes the drawer');
  // Desktop keeps the 220px sidebar.
  await page.setViewportSize({ width: 1100, height: 900 });
  near(await box('#nav'), [0, 0, 220, 900], 0.5, 'sidebar at 1100');
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-mobile: ok');
})().catch(e => { console.error(e); process.exit(1); });
