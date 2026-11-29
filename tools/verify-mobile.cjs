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
  // Analytics as the Shopify app draws it (DESIGN.md "Analytics on a phone"): a big title with a chevron, a plus
  // and a ..., three pills with the date one dotted, and one column of cards 16px in from each edge.
  await page.evaluate(() => { location.hash = 'analytics'; });
  await page.waitForSelector('#sectionView .an-grid');
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#sectionView .an-head h1')).fontSize), '26px');
  assert.equal(await page.isVisible('.an-chev'), true, "the title has the app's chevron");
  assert.equal(await page.locator('#sectionView .an-head .an-m').count(), 2, 'plus and ...');
  assert.equal(await page.isVisible('#sectionView .an-head .btn-primary'), false, 'no desktop buttons');
  assert.equal(await page.isVisible('#sectionView .an-sub'), false, 'no "Refreshed" line');
  const pills = await page.locator('.an-pills .pill').allTextContents();
  assert.equal(pills.length, 3);
  assert.match(pills[0], /^Today$/, 'the app says Today whatever the store has sold');
  assert.match(pills[2], /USD/);
  // 16px in from both edges of the page (measured against the page, not the window: a desktop scrollbar takes a
  // few pixels that a phone's overlay one does not).
  const inset = await page.evaluate(() => {
    const c = document.querySelector('#sectionView .an-kpi').getBoundingClientRect();
    const p = document.querySelector('#sectionView').getBoundingClientRect();
    return [Math.round(c.left - p.left), Math.round(p.right - c.right), Math.round(c.height)];
  });
  assert.deepEqual(inset, [16, 16, 84], 'a card is 16px in from each edge and 84px tall');
  assert.equal(await page.locator('#sectionView .an-kpis > *').count(), 4);
  // One column, and the cards stack with a 12px gap.
  const [first, second] = await page.evaluate(() => [...document.querySelectorAll('#sectionView .an-kpi')].slice(0, 2).map(el => el.getBoundingClientRect().top));
  assert.ok(second - first > 84, 'stacked, not side by side');
  // The x labels thin out so they do not run into each other.
  const xs = await page.locator('#sectionView .an-c.wide .an-x').count();
  assert.ok(xs > 1 && xs <= 5, `at most five date labels, got ${xs}`);
  // The funnel stays inside its card.
  const spill = await page.evaluate(() => {
    const f = document.querySelector('#sectionView .an-funnel');
    if (!f) return 0;
    const c = f.closest('.an-c').getBoundingClientRect(), r = f.getBoundingClientRect();
    return Math.round(r.right - c.right);
  });
  assert.ok(spill <= 0, `the funnel does not overflow its card: ${spill}px`);

  // Desktop keeps the 220px sidebar.
  await page.setViewportSize({ width: 1100, height: 900 });
  near(await box('#nav'), [0, 0, 220, 900], 0.5, 'sidebar at 1100');
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-mobile: ok');
})().catch(e => { console.error(e); process.exit(1); });
