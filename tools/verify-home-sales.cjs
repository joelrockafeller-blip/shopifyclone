// Home with sales (home-sales.js; DESIGN.md "Home with sales"): with no orders the new-store Home stays as live's;
// once the store has sold, the topbar carries the range · channel strip, four metrics with sparklines and Live
// visitors, the hero greets by time of day, "Fulfill orders" sits under Sidekick and Orders gets a sidebar count.
// Hovering a metric drops live's 643 x 457 card, centred under the four metrics, with a smooth line for the period
// and the previous one dashed. The date picker and channel menu change what the strip reads.
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  const strip = page.locator('.hs-strip'), pop = page.locator('.hs-pop');

  // Nothing sold yet: live's new-store Home, no strip, no card, no Orders count.
  assert.equal(await strip.locator('.hs-m').count(), 0, 'no metrics before the first sale');
  assert.equal(await page.locator('.topbar.selling').count(), 0);
  assert.equal(await page.locator('#mainNav [data-page="orders"] .n-badge').count(), 0);
  assert.doesNotMatch(await page.textContent('#homeView .hero'), /Good (morning|afternoon|evening)/);

  // 40 orders at $89 over the last ten days, the six newest not fulfilled yet.
  await page.evaluate(() => Store.addOrders(Array.from({ length: 40 }, (_, i) => ({ items: [{ product: 'nimbus-arc-lamp', price: 89, qty: 1 }], created: new Date(Date.now() - i * 6 * 36e5).toISOString(), email: `buyer${i % 25}@example.com`, name: `Buyer ${i % 25}`, fulfilled: i >= 6 }))));
  await strip.locator('.hs-m').first().waitFor();

  // The strip: "Last 30 days · All channels", four metrics with sparklines, Live visitors.
  assert.equal(await page.locator('.topbar.selling').count(), 1);
  assert.equal((await strip.locator('.hs-date').textContent()).trim(), 'Last 30 days');
  assert.equal((await strip.locator('.hs-chan').textContent()).trim(), 'All channels');
  assert.deepEqual(await strip.locator('.hs-ml').allTextContents(), ['Sessions', 'Total sales', 'Orders', 'Conversion rate']);
  assert.equal(await strip.locator('.hs-spark').count(), 4, 'a sparkline under every metric');
  assert.equal(await strip.locator('.hs-live').count(), 1);
  const value = k => page.textContent(`.hs-m[data-metric="${k}"] .hs-mv`);
  assert.match(await value('sales'), /^\$3,560/, '40 orders at $89');
  assert.equal((await value('orders')).trim(), '40');
  assert.match(await value('conv'), /^\d+(\.\d)?%/);
  assert.match(await value('sessions'), /^[\d,]+/);

  // The hero greets, the fulfil task appears, and Orders carries the same count.
  assert.match(await page.textContent('#homeView .hero'), /Good (morning|afternoon|evening)!/);
  assert.match(await page.textContent('.hs-task'), /Fulfill orders\s*6/);
  assert.equal(await page.textContent('#mainNav [data-page="orders"] .n-badge'), '6');

  // Hovering Total sales drops live's card, centred under the four metrics.
  await strip.locator('.hs-m[data-metric="sales"]').hover();
  await page.locator('.hs-pop.on').waitFor();
  await page.waitForTimeout(400);
  assert.equal(await pop.locator('.hs-pt').textContent(), 'Total sales over time');
  assert.equal(await pop.locator('.hs-pv').textContent(), '$3,560.00');
  const box = await pop.boundingBox(), metrics = await strip.locator('.hs-metrics').boundingBox();
  assert.deepEqual([Math.round(box.width), Math.round(box.height)], [643, 457], 'live card size');
  assert.ok(Math.abs(box.x + box.width / 2 - (metrics.x + metrics.width / 2)) <= 2, 'centred under the metrics');

  // A smooth line for the period, the previous one dashed, and both in the legend.
  const d = await pop.locator('.an-lt').getAttribute('d');
  assert.ok(d && d.startsWith('M') && d.includes('C'), 'the line curves between points');
  assert.equal(await pop.locator('.an-ly[stroke-dasharray]').count(), 1, 'the previous period is dashed');
  assert.equal(await pop.locator('.an-legend span').count(), 2);

  // Moving to another metric swaps the card; Escape closes it.
  await strip.locator('.hs-m[data-metric="orders"]').hover();
  await page.waitForTimeout(300);
  assert.equal(await pop.locator('.hs-pt').textContent(), 'Orders over time');
  await page.keyboard.press('Escape');
  assert.equal(await pop.isVisible(), false);

  // The date picker: presets on the left, Apply changes what the strip reads.
  await strip.locator('.hs-date').click();
  const picker = page.locator('.hs-dp');
  await picker.waitFor();
  assert.equal(await picker.locator('.hs-cal').count(), 2, 'two months');
  assert.equal(await picker.locator('.hs-apply').isDisabled(), true, 'nothing changed yet');
  await picker.locator('.hs-pre', { hasText: 'Yesterday' }).click();
  await picker.locator('.hs-apply').click();
  assert.equal(await picker.isVisible(), false);
  assert.equal((await strip.locator('.hs-date').textContent()).trim(), 'Yesterday');

  // Yesterday is read by the hour: 24 points in the card.
  await strip.locator('.hs-m[data-metric="sessions"]').hover();
  await page.locator('.hs-pop.on').waitFor();
  assert.equal(await pop.locator('.an-x').count(), 8, 'hourly labels');
  await page.keyboard.press('Escape');

  // The channel menu.
  await strip.locator('.hs-chan').click();
  const menu = page.locator('.hs-menu');
  await menu.waitFor();
  assert.deepEqual((await menu.locator('[data-chan]').allTextContents()).map(t => t.trim()), ['All channels', 'Online Store']);
  await menu.locator('[data-chan="Online Store"]').click();
  assert.equal(await menu.isVisible(), false);
  assert.equal((await strip.locator('.hs-chan').textContent()).trim(), 'Online Store');

  // Clearing the orders puts the new-store Home back.
  await page.evaluate(() => Store.clearFakeOrders());
  await page.waitForTimeout(150);
  assert.equal(await strip.locator('.hs-m').count(), 0);
  assert.doesNotMatch(await page.textContent('#homeView .hero'), /Good (morning|afternoon|evening)/);

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('PASS home with sales: strip, metrics and sparklines, greeting and fulfil task, hover card at live size, curved line, date picker, channel menu');
})().catch(e => { console.error(e); process.exit(1); });
