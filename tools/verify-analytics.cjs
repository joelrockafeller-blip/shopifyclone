// Analytics (DESIGN.md "Analytics"): live's 24 cards at live's positions (1920x945, read 2026-11-28), titles with the
// dotted underline, the empty store's look, and the cards filling in from orders.
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');

// [title, x, y, width, height] from live (page y, scroll 0).
const LIVE = [['Gross sales', 236, 102, 403, 74], ['Returning customer rate', 655, 102, 403, 74], ['Orders fulfilled', 1074, 102, 403, 74], ['Orders', 1493, 102, 403, 74],
  ['Total sales over time', 236, 192, 1101, 389], ['Total sales breakdown', 1353, 192, 543, 389],
  ['Total sales by sales channel', 236, 597, 543, 254], ['Average order value over time', 795, 597, 543, 254], ['Total sales by product', 1353, 597, 543, 254],
  ['Sessions over time', 236, 867, 543, 344], ['Conversion rate over time', 795, 867, 543, 344], ['Conversion rate breakdown', 1353, 867, 543, 344],
  ['Sessions by device type', 236, 1227, 543, 344], ['Sessions by location', 795, 1227, 543, 344], ['Total sales by social referrer', 1353, 1227, 543, 344],
  ['Customer cohort analysis', 236, 1587, 1101, 389], ['Sessions by landing page', 1353, 1587, 543, 389],
  ['Sessions by social referrer', 236, 1992, 543, 344], ['Total sales by referrer', 795, 1992, 543, 344], ['Performance by marketing channel', 1353, 1992, 543, 344],
  ['Sessions by referrer', 236, 2352, 543, 344], ['Total sales by POS location', 795, 2352, 543, 344], ['Products by sell-through rate', 1353, 2352, 543, 344],
  ['POS staff sales total', 236, 2712, 543, 344]];

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  await page.evaluate(() => { location.hash = 'analytics'; }); await page.waitForTimeout(300);
  const cards = await page.evaluate(() => [...document.querySelectorAll('#sectionView .an-kpi, #sectionView .an-c')].map(c => {
    const r = c.getBoundingClientRect(), t = c.querySelector('.an-t span'), tr = t.getBoundingClientRect();
    return [t.textContent, Math.round(r.x), Math.round(r.y + document.getElementById('main').scrollTop), Math.round(r.width), Math.round(r.height), Math.round(tr.x - r.x), Math.round(tr.y - r.y), getComputedStyle(t).borderBottom];
  }));
  assert.deepEqual(cards.map(c => c.slice(0, 5)), LIVE, 'cards at live positions');
  cards.forEach(c => { assert.deepEqual(c.slice(5, 7), [16, 18], c[0] + ' title spot'); assert.equal(c[7], '2px dotted rgb(221, 221, 221)', c[0] + ' underline'); });

  // Inside the cards (live's spots, ±1px): text tops relative to their card.
  const textAt = (name, text) => page.evaluate(([name, text]) => {
    const c = [...document.querySelectorAll('#sectionView .an-c, #sectionView .an-kpi')].find(x => x.querySelector('.an-t').textContent.trim() === name), cr = c.getBoundingClientRect();
    const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim() === text) { const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); return [Math.round(r.x - cr.x), Math.round(r.y - cr.y)]; }
  }, [name, text]);
  const near = (got, want, what) => assert.ok(Math.abs(got[0] - want[0]) <= 1 && Math.abs(got[1] - want[1]) <= 1, `${what}: ${got} vs live ${want}`);
  near(await textAt('Gross sales', '$0.00'), [16, 41], 'KPI value');
  near(await textAt('Total sales over time', '$0.00'), [16, 42], 'big value');
  near(await textAt('Total sales over time', '$10'), [21, 77], 'y label');
  near(await textAt('Total sales over time', '$0'), [25, 295], 'y label');
  near(await textAt('Total sales over time', '12 AM'), [45, 317], 'x label');
  near(await textAt('Total sales over time', '10 PM'), [1021, 317], 'x label');
  near(await textAt('Average order value over time', '9 PM'), [469, 184], 'x label');
  near(await textAt('Conversion rate over time', '100%'), [21, 77], 'y label');
  near(await textAt('Conversion rate over time', '12 AM'), [56, 248], 'x label');
  near(await textAt('Total sales breakdown', 'Gross sales'), [22, 57], 'breakdown row');
  near(await textAt('Conversion rate breakdown', 'Reached checkout'), [298, 88], 'funnel column');
  near(await textAt('Conversion rate breakdown', 'Completed checkout'), [433, 88], 'funnel column');
  near(await textAt('Products by sell-through rate', 'Nimbus Arc Lamp · Default Title · None'), [16, 47], 'sell-through label');
  near(await textAt('Performance by marketing channel', '$0'), [26, 165], 'marketing $0');

  // The title bar stays at the top while the page scrolls; its line shows once scrolled.
  await page.evaluate(() => { document.getElementById('main').scrollTop = 1500; });
  await page.waitForFunction(() => document.querySelector('.an-head').classList.contains('scrolled'));
  assert.deepEqual(await page.evaluate(() => { const h = document.querySelector('.an-head'), r = h.getBoundingClientRect(); return [Math.round(r.y), Math.round(r.height), h.classList.contains('scrolled')]; }), [4, 52, true]);
  await page.evaluate(() => { document.getElementById('main').scrollTop = 0; }); await page.waitForTimeout(200);

  // Empty store: live's empty look.
  assert.equal(await page.locator('#sectionView .an-none').count(), 11, 'the 11 cards live shows as No data');
  assert.match(await page.textContent('.an-sub'), /^Refreshed today at \d{1,2}:\d\d [AP]M$/);
  assert.equal((await page.textContent('.an-dot')).trim(), 'Today');
  assert.equal(await page.locator('.an-cohort tbody tr').count(), 9, 'All cohorts + 8 months');

  // Hover (live): guide line, dots, and the dark tooltip with today's and yesterday's rows for an hour already past.
  const tipText = () => page.evaluate(() => { const t = document.querySelector('.an-tip'); return t.classList.contains('on') ? [...t.querySelectorAll('p')].map(p => p.textContent).join(' | ') : ''; });
  const big = await page.locator('.an-plot').first().boundingBox();
  await page.mouse.move(big.x + big.width * 1 / 23, big.y + 60); await page.waitForTimeout(400);
  assert.match(await tipText(), /^Total sales \| \w{3} \d+, \d{4}, 1:00 AM \| \$0\.00 \| \w{3} \d+, \d{4}, 1:00 AM \| \$0\.00$/);
  assert.equal(await page.locator('.an-plot').first().locator('.an-cross').count(), 1);
  assert.equal(await page.locator('.an-plot').first().locator('.an-pt').count(), 2);
  const tipBox = await page.locator('.an-tip').boundingBox();
  assert.deepEqual([Math.round(tipBox.width), Math.round(tipBox.height)], [196, 128], 'live tooltip size');
  assert.ok(Math.abs(tipBox.x - (big.x + big.width / 23 + 24)) <= 2, 'tooltip 24px right of the mouse');
  await page.mouse.move(5, 5); await page.waitForTimeout(400);
  assert.equal(await tipText(), '', 'tooltip hides when the mouse leaves');

  // Orders fill it in, and the line rises from zero when the page opens (Polaris Viz load spring).
  await page.evaluate(() => Store.addOrders(Array.from({ length: 40 }, (_, i) => ({ items: [{ product: 'nimbus-arc-lamp', price: 89, qty: 1 }], created: new Date(Date.now() - i * 6 * 36e5).toISOString(), email: `buyer${i % 25}@example.com`, name: `Buyer ${i % 25}`, fulfilled: true }))));
  // The line is a smooth path now (live's curve), so its top comes from the box it draws in, in viewBox units.
  const lineTop = () => page.evaluate(() => Math.round(document.querySelector('.an-lt').getBBox().y));
  await page.evaluate(() => showPage('analytics')); await page.waitForTimeout(40);
  const early = await lineTop();
  await page.waitForTimeout(1200);
  const settled = await lineTop();
  assert.ok(early > settled + 50, `the line rises into place: ${early} then ${settled}`);
  assert.equal((await page.textContent('.an-dot')).trim(), 'Last 30 days');
  assert.equal(await page.textContent('#sectionView .an-c.wide .an-big'), '$3,560.00');
  assert.equal(await page.locator('#sectionView .an-none').count(), 2, 'only the two POS cards stay empty');
  assert.match(await page.textContent('.an-kpi:nth-child(2) .an-v'), /^\d+(\.\d)?%$/, 'returning customer rate');
  assert.equal(await page.locator('.an-kpi .an-spark').count(), 4, 'sparklines show the trend');

  // Keyboard: arrow keys walk the points.
  await page.focus('.an-plot');
  await page.keyboard.press('End'); await page.keyboard.press('ArrowLeft');
  assert.equal(await page.evaluate(() => document.querySelector('.an-plot').dataset.at), '28');
  assert.match(await tipText(), /^Total sales \| \w{3} \d+, \d{4} \| \$[\d,]+\.\d\d$/);
  await page.keyboard.press('Escape');

  // Bars: hovering one fades the others and shows its value.
  // Scrolling hides any tooltip; let the scroll land before hovering.
  await page.evaluate(() => { document.getElementById('main').scrollTop = 1100; });
  await page.waitForFunction(() => document.querySelector('.an-head').classList.contains('scrolled')); await page.waitForTimeout(300);
  const devices = page.locator('.an-c', { has: page.locator('.an-t', { hasText: 'Sessions by device type' }) });
  const bar = await devices.locator('.an-bar').nth(1).boundingBox();
  await page.mouse.move(bar.x + 30, bar.y + 6); await page.waitForTimeout(400);
  assert.match(await tipText(), /^Sessions by device type \| Desktop \| [\d,]+$/);
  assert.equal(await devices.locator('.an-bar').first().evaluate(n => getComputedStyle(n).opacity), '0.3');

  // A live order (mod menu) redraws in place: same scroll spot, one more order.
  const before = await page.evaluate(() => [document.getElementById('main').scrollTop, Store.get().orders.length]);
  await page.evaluate(() => ShopMod.liveOrder()); await page.waitForTimeout(300);
  assert.deepEqual(await page.evaluate(() => [document.getElementById('main').scrollTop, Store.get().orders.length]), [before[0], before[1] + 1]);
  assert.equal(await page.textContent('.an-kpi:nth-child(4) .an-v'), String(before[1] + 1));

  assert.deepEqual(errors, []);
  console.log('PASS analytics: 24 cards at live positions, dotted titles, empty look, hover tooltips, motion, keyboard, bars, live orders');
  await browser.close();
})().catch(err => { console.error(err); process.exit(1); });
