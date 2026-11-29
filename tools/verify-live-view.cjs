// Live View (live-view.js; DESIGN.md "Live View"): the globe paints land and visitor dots, the cards count what
// the globe shows, an order that lands bursts onto the map and into the feed, and dragging turns the world.
const assert = require('node:assert/strict');
const { launch, openAdmin, BASE } = require('./browser.cjs');

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  const card = page.locator('.mod-card');
  const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(250); };

  // Visitors come from the mod menu.
  await page.keyboard.press('Alt+M');
  await card.waitFor();
  await card.locator('#modVisitors').fill('40');
  await card.locator('#modWobble').uncheck();
  await page.keyboard.press('Alt+M');

  await go('live-view');
  const canvas = page.locator('.lv-canvas');
  await canvas.waitFor();
  const box = await canvas.boundingBox();
  assert.ok(Math.abs(box.width - box.height) <= 1, 'the globe is square');

  // It paints: the sea fills most of the circle and land is drawn on top of it.
  await page.waitForTimeout(500);
  const paint = () => page.evaluate(() => {
    const c = document.querySelector('.lv-canvas'), g = c.getContext('2d');
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let sea = 0, land = 0, dots = 0, drawn = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue;
      drawn++;
      const [r, gr, b] = [d[i], d[i + 1], d[i + 2]];
      if (gr > r + 10 && gr > b + 10) land++;
      else if (b > r + 30 && b > gr + 10) dots++;
      else if (b > r) sea++;
    }
    return { drawn, sea, land, dots, total: c.width * c.height };
  });
  const first = await paint();
  assert.ok(first.drawn > first.total * 0.5, `the ball covers the canvas: ${first.drawn}/${first.total}`);
  assert.ok(first.land > 2000, `land is drawn: ${first.land}px`);
  assert.ok(first.dots > 50, `visitors show on the map: ${first.dots}px`);

  // The cards count the same visitors: 40 of them, spread over countries, biggest first.
  assert.equal(await page.textContent('#lvVisitors'), '40');
  const bars = await page.locator('.lv-bar').count();
  assert.ok(bars >= 3 && bars <= 5, `top locations: ${bars}`);
  const counts = (await page.locator('.lv-bar b').allTextContents()).map(Number);
  assert.deepEqual(counts, [...counts].sort((a, b) => b - a), 'busiest country first');
  assert.ok(counts[0] >= 4, `the busiest country has a real share: ${counts[0]}`);
  assert.match(await page.textContent('.lv-k'), /Sessions/);
  assert.equal(await page.locator('.lv-funnel i').count(), 3, 'carts, checkout, purchased');

  // An order lands: it bursts onto the globe, and shows in the feed and the counts.
  assert.equal(await page.locator('.lv-feed').count(), 0, 'no orders yet today');
  await page.evaluate(() => ShopMod.liveOrder());
  await page.locator('.lv-feed li').first().waitFor();
  await page.waitForTimeout(600);
  assert.equal(await page.textContent('.lv-k .an-kpi:nth-child(4) p'), '1', 'one order today');
  assert.match(await page.textContent('.lv-feed li'), /^\$\d/);
  assert.match(await page.textContent('.lv-feed li em'), /, /, 'the order has a city and country');
  assert.match(await page.textContent('.lv-cb'), /Purchased1/);

  // Dragging turns the globe: what is painted changes, and keeps changing on its own.
  const before = await page.evaluate(() => document.querySelector('.lv-canvas').toDataURL().length);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 260, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  const after = await page.evaluate(() => document.querySelector('.lv-canvas').toDataURL().length);
  assert.notEqual(before, after, 'the globe turned');

  // Leaving the page stops the loop (the markup stays, hidden, but nothing is painted any more).
  await go('home');
  assert.equal(await page.locator('.lv-canvas').isVisible(), false);
  const still = await page.evaluate(() => document.querySelector('.lv-canvas').toDataURL().length);
  await page.waitForTimeout(500);
  assert.equal(await page.evaluate(() => document.querySelector('.lv-canvas').toDataURL().length), still, 'the globe stopped turning');

  assert.deepEqual(errors, []);
  console.log('PASS live view: globe with land and visitors, location and behaviour cards, order burst and feed, drag to turn');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
