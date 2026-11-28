// Settings > General at 1920x945 against live (2026-11-28; DESIGN.md "Settings").
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');
const near = (got, want, tol, label) => { for (let i = 0; i < want.length; i++) assert.ok(Math.abs(got[i] - want[i]) <= tol, `${label}: got ${JSON.stringify(got)}, live ${JSON.stringify(want)}`); };

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  await page.click('.nav-foot .nav-item');
  await page.waitForSelector('#settingsPanel:not([hidden])');
  await page.evaluate(() => document.fonts.ready);
  const box = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }, sel);
  const tbox = sel => page.evaluate(s => { const e = document.querySelector(s); const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return [r.x, r.y, r.width].map(v => Math.round(v * 10) / 10); }, sel);

  assert.equal(await page.title(), 'My Store · General · Shopify');
  // Condensed rail and settings menu
  near(await box('.nav'), [0, 0, 60, 945], 0.5, 'rail');
  near(await box('#mainNav [data-page="home"] .n-ico'), [20, 105, 20, 20], 1, 'rail home icon');
  near(await box('.nav-foot .nav-item'), [14, 828, 32, 30], 1, 'rail settings');
  near(await box('.st-item.active'), [61, 157, 239, 28], 1.5, 'General link');
  near(await box('.st-item.active .ic'), [81, 161, 20, 20], 1, 'General icon');
  near(await tbox('.st-item.active span:last-child'), [107, 163, 48.3], 1.5, 'General text');
  near(await tbox('.st-store b'), [81, 108, 51.1], 1.5, 'store name');
  near(await box('#main'), [300, 4, 1612, 937], 4, 'main');
  // Content column
  near(await box('.st-avatar.lg'), [708, 64, 32, 32], 1.5, 'title avatar');
  near(await box('.st-steps'), [708, 109, 784, 153], 2, 'steps card');
  near(await box('.st-steps-rows'), [708, 157, 784, 105], 2, 'steps rows');
  const h2 = await page.$$eval('.st-h2', hs => hs.map(h => { const g = document.createRange(); g.selectNodeContents(h); return Math.round(g.getBoundingClientRect().y); }));
  near(h2, [295, 458, 667], 3, 'section headings');
  const cards = await page.$$eval('.st-card', cs => cs.map(c => { const r = c.getBoundingClientRect(); return [r.y, r.height]; }));
  near(cards[0], [350, 72], 3, 'business card');
  near(cards[1], [494, 137], 3, 'contact card');
  near(cards[2], [703, 72], 3, 'defaults card');
  near(await box('.st-form .pd-select'), [724, 829, 752, 30], 3, 'backup region');
  assert.ok(!(await page.content()).includes('gmail'), 'no real account details');

  // Every settings page renders, and the menu's search box stays where live has it.
  for (const slug of await page.$$eval('.st-item', as => as.map(a => a.dataset.page))) {
    await page.evaluate(h => { location.hash = h; }, slug);
    await page.waitForFunction(h => document.querySelector(`.st-item.active[data-page="${h}"]`), slug);
    assert.ok(await page.isVisible('#sectionView .st-col h1'), slug + ' title');
    const sb = await page.evaluate(() => { const r = document.querySelector('.st-search input').getBoundingClientRect(); return Math.round(r.x); });
    assert.ok(sb >= 105 && sb <= 110, slug + ': settings search moved to x' + sb);
  }

  await page.click('.st-back');
  await page.waitForSelector('#settingsPanel', { state: 'hidden' });
  near(await box('.nav'), [0, 0, 220, 945], 0.5, 'sidebar restored');
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-settings: ok');
})().catch(e => { console.error(e); process.exit(1); });
