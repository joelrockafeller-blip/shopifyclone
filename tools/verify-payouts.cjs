// Finance and Payouts with money in them (payouts.js; DESIGN.md "Payouts"): empty until the store sells, then a
// payout per payout date with the card fee taken off, statuses that follow the calendar, and a Finance balance
// that matches what has not been paid yet.
const assert = require('node:assert/strict');
const { launch, openAdmin, BASE } = require('./browser.cjs');

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(250); };
  const money = s => Number(String(s).replace(/[^\d.]/g, ''));
  // The cells of a row, by column: the status cell holds a badge of its own, so children are read, not descendants.
  const cellsOf = n => page.evaluate(i => [...document.querySelectorAll('#sectionView .tbl .tr:not(.th)')[i].children].map(c => c.textContent.trim()), n);

  // Nothing sold: both pages stay as live's empty states.
  await go('finance');
  assert.match(await page.textContent('#sectionView'), /Start getting paid/);
  await go('payouts');
  assert.match(await page.textContent('#sectionView'), /Stay on top of your payouts/);
  assert.equal(await page.locator('#sectionView .tbl').count(), 0);

  // One $100 order, ten days ago: 2.9% + 30c comes off and the money has long since landed.
  await page.evaluate(() => Store.addOrders([{ items: [{ product: 'nimbus-arc-lamp', price: 100, qty: 1 }], created: new Date(Date.now() - 10 * 864e5).toISOString(), email: 'a@example.com', name: 'A Buyer', fulfilled: true }]));
  await go('payouts');
  assert.equal(await page.locator('#sectionView .tbl .tr:not(.th)').count(), 1);
  const cells = await cellsOf(0);
  assert.equal(cells[1].trim(), 'Paid');
  assert.equal(money(cells[3]), 100, 'charges');
  assert.equal(money(cells[5]), 3.2, 'fee is 2.9% + 30c');
  assert.equal(money(cells[6]), 96.8, 'what reaches the bank');

  // A sale today has not gone out yet, so it is the balance and the next payout.
  await page.evaluate(() => Store.addOrders([{ items: [{ product: 'nimbus-arc-lamp', price: 50, qty: 1 }], created: new Date().toISOString(), email: 'b@example.com', name: 'B Buyer', fulfilled: false }]));
  await go('payouts');
  const rows = page.locator('#sectionView .tbl .tr:not(.th)');
  assert.equal(await rows.count(), 2, 'one payout per payout date');
  const top = await cellsOf(0);
  assert.equal(top[1].trim(), 'Scheduled', 'two business days out');
  assert.equal(money(top[6]), 48.25, '50 less 2.9% + 30c');
  const kpis = await page.locator('.po-kpi').allTextContents();
  assert.equal(kpis.length, 4);
  assert.match(kpis[1], /^Next payout\$48\.25/);
  assert.match(kpis[2], /•••• 4321$/, 'the bank account it lands in');

  // Finance shows the same money: the balance is what has not been paid out.
  await go('finance');
  assert.equal(money(await page.textContent('.po-big')), 48.25, 'payout balance');
  assert.match(await page.textContent('.po-sub'), /^Next payout \$48\.25 on \w{3}, \w{3} \d+$/);
  assert.equal(await page.locator('.fin-main .tbl .tr:not(.th)').count(), 2);
  assert.match(await page.textContent('.po-paid'), /^\$96\.80 paid out in the last 30 days$/);

  // Every row holds together: total is charges less fees, and Paid rows are dated before today.
  await go('payouts');
  const all = await page.evaluate(() => [...document.querySelectorAll('#sectionView .tbl .tr:not(.th)')].map(r => {
    const c = [...r.children].map(s => s.textContent.trim());
    const n = s => Number(String(s).replace(/[^\d.]/g, ''));
    return { date: Date.parse(c[0]), status: c[1], charges: n(c[3]), fees: n(c[5]), total: n(c[6]) };
  }));
  const todayStart = await page.evaluate(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); });
  all.forEach(p => {
    assert.ok(Math.abs(p.charges - p.fees - p.total) < 0.011, `${p.status}: ${p.charges} − ${p.fees} = ${p.total}`);
    if (p.status === 'Paid') assert.ok(p.date < todayStart, 'paid payouts are in the past');
    else assert.ok(p.date >= todayStart, 'the rest are today or later');
  });
  assert.deepEqual(all.map(p => p.date), [...all.map(p => p.date)].sort((a, b) => b - a), 'newest first');

  // Clearing the made-up orders puts the empty states back.
  await page.evaluate(() => Store.clearFakeOrders());
  await go('finance');
  assert.match(await page.textContent('#sectionView'), /Start getting paid/);

  assert.deepEqual(errors, []);
  console.log('PASS payouts: empty until the store sells, fees off every payout, statuses by date, Finance balance matches');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
