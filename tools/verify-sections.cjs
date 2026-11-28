// Orders, Discounts, Customers and Markets at 1920x945 against live (2026-11-28; DESIGN.md "Section pages"),
// plus a smoke check that every sidebar page renders without errors.
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');
const near = (got, want, tol, label) => { for (let i = 0; i < want.length; i++) assert.ok(Math.abs(got[i] - want[i]) <= tol, `${label}: got ${JSON.stringify(got)}, live ${JSON.stringify(want)}`); };

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForFunction(h => document.querySelector(`.nav-item.active[data-page="${h}"]`), hash); await page.evaluate(() => document.fonts.ready); };
  const box = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }, sel);

  await go('orders');
  near(await box('#sectionView .empty-card'), [236, 73, 1660, 450], 2, 'Orders card');
  near(await box('#sectionView .empty-card img'), [953, 109, 226, 226], 2, 'Orders art');
  near(await box('#sectionView .empty-card h2'), [866, 335, 400, 22], 2, 'Orders heading');
  near(await box('#sectionView .empty-card .btn-primary'), [1017.8, 415, 96.4, 28], 2, 'Create order');
  near(await box('#sectionView .learn'), [984.3, 543, 163.4, 28], 2, 'Learn more');
  assert.equal(await page.title(), 'My Store · Orders · Shopify');

  await go('discounts');
  near(await box('#sectionView .empty-card'), [236, 73, 1660, 420], 2, 'Discounts card');
  near(await box('#sectionView .empty-card img'), [953, 93, 226, 226], 2, 'Discounts art');
  near(await box('#sectionView .lp-actions .btn-primary'), [1782.6, 16, 113.4, 28], 1.5, 'Create discount');

  await go('customers');
  near(await box('#sectionView .segment-box'), [236, 57, 1660, 52], 1, 'segment box');
  near(await box('#sectionView .filter-card'), [236, 125, 1660, 36], 1, 'customer search');
  near(await box('#sectionView .table-empty .ic'), [1056, 230, 20, 20], 2, 'empty icon');
  near(await box('#sectionView .lp-actions .btn-primary'), [1792.8, 16, 103.2, 28], 1.5, 'Add customer');

  await go('markets');
  near(await box('#sectionView .m-surface'), [236, 57, 1660, 174], 2, 'markets surface');
  near(await box('#sectionView .m-th'), [237, 104, 1658, 36.5], 1.5, 'markets header');
  near(await box('#sectionView .badge-success'), [613.4, 153, 47.5, 20], 2, 'markets badge');

  // Inventory and Collections tables (live: filter y73, header y121; header label x positions).
  await go('inventory');
  near(await box('#sectionView .lt-filter'), [236, 73, 1660, 36], 1, 'inventory filter');
  near(await box('#sectionView .lt .th'), [236, 121, 1660, 31], 1, 'inventory header');
  const ix = await page.$$eval('#sectionView .lt .th > span', es => es.slice(2).map(e => { const g = document.createRange(); g.selectNodeContents(e); return Math.round(g.getBoundingClientRect().x); }));
  near(ix, [326, 720, 1017, 1219, 1426, 1627, 1791], 2, 'inventory columns');
  await go('collections');
  const cx = await page.$$eval('#sectionView .lt .th > span', es => es.slice(2).map(e => { const g = document.createRange(); g.selectNodeContents(e); return Math.round(g.getBoundingClientRect().x); }));
  near(cx, [326, 1048, 1110, 1780], 2, 'collection columns');

  // Unknown addresses get live's 404 (art 240px at 716,260).
  await page.evaluate(() => { location.hash = 'no-such-page'; });
  await page.waitForSelector('#sectionView .nf');
  near(await box('#sectionView .nf img'), [716, 260, 240, 240], 3, '404 art');
  assert.equal(await page.title(), 'Page not found · Shopify');

  for (const p of ['attribution', 'autopilot', 'campaigns', 'catalogs', 'rollouts', 'credit', 'payouts', 'bill-pay', 'live-view', 'pages', 'preferences', 'knowledge-base',
    'growth', 'metaobjects', 'finance', 'analytics', 'online-store', 'agentic', 'settings', 'drafts', 'collections', 'reports']) {
    await go(p);
    assert.ok(await page.isVisible('#sectionView'), p + ' renders');
    assert.ok(!(await page.$('#sectionView .nf')) || p === 'preferences', p + ' is not a 404');
  }
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-sections: ok');
})().catch(e => { console.error(e); process.exit(1); });
