// Mod menu (mod-menu.js; DESIGN.md "Mod menu"): Alt+M or typing "mod" opens it; made-up orders (+5, a sales target)
// show in Orders, Customers and Analytics; average size, visitors, badge, store name; clearing removes only its own
// orders; the card remembers where it was dragged.
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  const card = page.locator('.mod-card');
  const toastSays = async re => { await page.waitForFunction(r => new RegExp(r).test(document.getElementById('toast')?.textContent || ''), re.source); await page.waitForTimeout(150); };
  const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(150); };

  // Hidden until Alt+M; typing "mod" toggles it too.
  assert.equal(await card.isVisible(), false);
  await page.keyboard.press('Alt+M');
  await card.waitFor();
  await page.keyboard.press('Alt+M');
  assert.equal(await card.isVisible(), false);
  await page.click('main'); await page.keyboard.type('mod');
  await card.waitFor();

  // +5 orders: paid orders with customers; stock is left alone.
  await card.locator('[data-mod="add5"]').click();
  await toastSays(/^5 orders added$/);
  const s = await page.evaluate(() => ({ orders: Store.get().orders.length, fake: Store.get().orders.every(o => o.fake && o.paid), customers: Store.get().customers.length, stock: Store.product('nimbus-arc-lamp').inventory, ids: Store.get().orders.map(o => o.id) }));
  assert.equal(s.orders, 5); assert.ok(s.fake); assert.ok(s.customers >= 1 && s.customers <= 5); assert.equal(s.stock, 0);
  assert.deepEqual([...s.ids].sort(), ['#1001', '#1002', '#1003', '#1004', '#1005']);
  assert.match(await card.locator('.mod-stats').textContent(), /5 orders \(5 made up\)/);

  // Sales target: $5,000 over 30 days, at about $120 an order.
  await card.locator('#modAov').fill('120');
  await card.locator('#modTarget').fill('5000');
  await card.locator('#modDays').selectOption('30');
  await card.locator('[data-mod="fill"]').click();
  await toastSays(/orders added/);
  const sales = await page.evaluate(() => Store.sales());
  assert.ok(sales >= 5000 && sales < 5000 + 89 * 12 * 2, `sales reach the target: ${sales}`);
  const old = await page.evaluate(() => Math.min(...Store.get().orders.map(o => new Date(o.created))));
  assert.ok(Date.now() - old <= 31 * 864e5, 'orders fall in the last 30 days');

  // They show across the admin: Orders, Customers, Analytics (a sales line, not the flat one).
  await go('orders');
  assert.ok(await page.locator('#sectionView .tr.link').count() > 5);
  await go('customers');
  assert.ok(await page.locator('#sectionView .tr.link').count() >= 1);
  await go('analytics');
  assert.equal(await page.locator('#sectionView .an-c.wide .an-lt').count(), 1);
  assert.match(await page.textContent('#sectionView .an-c.wide .an-big'), /^\$[\d,]+\.\d\d$/);

  // Live visitors, notification badge.
  await card.locator('#modVisitors').fill('42');
  await go('live-view');
  const v = Number(await page.textContent('#lvVisitors'));
  assert.ok(v >= 30 && v <= 54, `visitors near 42: ${v}`);
  await card.locator('#modBadge').fill('3');
  assert.equal(await page.textContent('.bell .badge'), '3');

  // Clear removes only made-up orders; a real paid draft order stays.
  await page.evaluate(() => { const id = Store.saveDraft({ items: [{ product: 'nimbus-arc-lamp', qty: 1, price: 89 }], code: '', email: 'real@example.com' }); Store.markPaid(id); });
  await card.locator('[data-mod="clear"]').click();
  await toastSays(/^Made-up orders cleared$/);
  assert.equal(await page.evaluate(() => Store.get().orders.length), 1);
  assert.equal(await page.evaluate(() => Store.get().orders[0].fake), undefined);
  assert.deepEqual(await page.evaluate(() => Store.get().customers.map(c => c.email)), ['real@example.com']);

  // Store name: the page reloads with the new name everywhere "My Store" was.
  await card.locator('#modName').fill('Nimbus Goods');
  await Promise.all([page.waitForEvent('load'), card.locator('[data-mod="name"]').click()]);
  await page.waitForTimeout(200);
  assert.equal(await page.textContent('.s-name'), 'Nimbus Goods');
  assert.equal(await page.textContent('.store-btn .avatar'), 'NG');
  assert.match(await page.title(), /^Nimbus Goods · /);
  await go('settings-general');
  assert.match(await page.textContent('#sectionView'), /Nimbus Goods/);

  // Remembered: open after the reload, and dragged to a new spot.
  await card.waitFor();
  const head = await card.locator('.mod-head strong').boundingBox();
  await page.mouse.move(head.x + 5, head.y + 5); await page.mouse.down();
  await page.mouse.move(head.x - 600, head.y + 200, { steps: 5 }); await page.mouse.up();
  const moved = await card.boundingBox();
  await page.reload({ waitUntil: 'load' });
  await card.waitFor();
  const again = await card.boundingBox();
  assert.deepEqual([Math.round(again.x), Math.round(again.y)], [Math.round(moved.x), Math.round(moved.y)]);

  // Sellout mode: nothing for the first four seconds (the grace period for locking the phone, asked for on
  // 2026-11-29 -- it used to start at once), the button turns into Stop, then the rush.
  const before = await page.evaluate(() => Store.get().orders.length);
  await card.locator('#modSellout').click();
  assert.equal(await page.evaluate(() => Store.get().orders.length), before, 'nothing lands before the grace period');
  assert.equal(await card.locator('#modSellout').textContent(), 'Stop');
  assert.match(await card.locator('#modSelloutLeft').textContent(), /lock your phone/);
  await page.waitForTimeout(4200);
  assert.equal(await page.evaluate(() => Store.get().orders.length), before + 1, 'the first order lands after 4s');
  assert.match(await card.locator('#modSelloutLeft').textContent(), /to go$/);
  // It has to open as a rush: half a second apart, so a second and a bit in there are three or four of them.
  await page.waitForTimeout(1300);
  const burst = await page.evaluate(() => Store.get().orders.length) - before;
  assert.ok(burst >= 3 && burst <= 4, `the opening burst put ${burst} orders in, expected 3 or 4`);
  await card.locator('#modSellout').click();
  await toastSays(/Sellout mode off/);
  assert.equal(await card.locator('#modSellout').textContent(), 'Sellout mode');
  const stopped = await page.evaluate(() => Store.get().orders.length);
  await page.waitForTimeout(2600);
  assert.equal(await page.evaluate(() => Store.get().orders.length), stopped, 'and nothing arrives once it is stopped');

  assert.deepEqual(errors, []);
  console.log('PASS mod menu: hotkeys, made-up orders and sales target, analytics line, visitors, badge, clear, store name, remembered spot');
  await browser.close();
})().catch(err => { console.error(err); process.exit(1); });
