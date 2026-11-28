// Shipping labels, Abandoned checkouts, Segments, Menus and Files at 1920x945 against live (2026-11-28;
// DESIGN.md "More sub-pages").
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');
const near = (got, want, tol, label) => { for (let i = 0; i < want.length; i++) assert.ok(Math.abs(got[i] - want[i]) <= tol, `${label}: got ${JSON.stringify(got)}, live ${JSON.stringify(want)}`); };

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(150); await page.evaluate(() => document.fonts.ready); };
  const box = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }, sel);
  const tx = sel => page.evaluate(s => { const e = document.querySelector(s); const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return [r.x, r.y, r.width].map(v => Math.round(v * 10) / 10); }, sel);
  const xs = sel => page.$$eval(sel, es => es.map(e => { const g = document.createRange(); g.selectNodeContents(e); return Math.round(g.getBoundingClientRect().x); }));

  await go('shipping-labels');
  near(await box('.sl-card'), [599, 89, 934, 471.4], 1.5, 'shipping card');
  near(await tx('.sl-copy h2'), [631, 191.7, 287.6], 2, 'shipping headline');
  near((await tx('.sl-copy li')).slice(0, 2), [631, 264.7], 2, 'first bullet');
  near(await box('.sl-copy .btn-tint'), [631, 430.7, 109.3, 28], 3, 'Calculate rates');
  near(await box('.sl-card img'), [1110, 121, 392, 402], 1.5, 'shipping art');

  await go('abandoned-checkouts');
  near(await box('.ac-card'), [236, 73, 1660, 361.9], 1.5, 'abandoned card');
  near(await tx('.ac-top h2'), [554, 149.9, 379.9], 3, 'abandoned heading');
  near(await box('.ac-top img'), [1429, 129, 125, 116], 2, 'abandoned art');
  near(await box('.ac-foot'), [236, 300.9, 1660, 134], 1.5, 'abandoned footer');
  near(await box('.ac-foot .btn-tint'), [554, 382.9, 98.1, 28], 3, 'Review email');

  await go('segments');
  near(await box('#sectionView .tr.th'), [236, 121, 1660, 31], 1, 'segments header');
  near((await xs('#sectionView .tr.th > span')).slice(1, 5), [278, 967, 1068, 1463], 2, 'segments columns');
  near((await box('#sectionView .tr:not(.th)')).slice(1, 4), [152, 1660, 38], 2, 'segment row');

  await go('menus');
  near(await xs('#sectionView .tr.th > span'), [248, 1072], 1.5, 'menus columns');

  await go('files');
  near(await box('#main'), [300, 4, 1612, 937], 4, 'files main');
  near(await box('#sectionView .files-filter'), [316, 57, 1580, 36], 2, 'files filter');
  near(await box('#sectionView .tr.th'), [316, 105, 1580, 31], 2, 'files header');
  near((await xs('#sectionView .tr.th > span')).slice(2, 5), [402, 741, 1013], 2, 'files columns');
  assert.ok(await page.isVisible('#filesPanel'));

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-subpages: ok');
})().catch(e => { console.error(e); process.exit(1); });
