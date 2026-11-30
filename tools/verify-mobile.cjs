// Phone frame at 390x844, from live's mobile CSS (2026-11-28; DESIGN.md "Phone frame"), plus the two screens
// built from the user's screenshots of the Shopify app: Analytics (DESIGN.md "Analytics on a phone") and the
// menu sheet the capsule's fourth tab opens (DESIGN.md "Phone menu").
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');
const near = (got, want, tol, label) => { for (let i = 0; i < want.length; i++) assert.ok(Math.abs(got[i] - want[i]) <= tol, `${label}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); };

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 390, 844);
  const box = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(v => Math.round(v * 10) / 10); }, sel);
  assert.equal(await page.isVisible('#nav'), false, 'sidebar hidden below 768px');
  // The page runs the full height now and the capsule floats over it; it used to stop 56px short, which left a
  // dark band under it on a real phone (the user's screenshots, 2026-11-29).
  near(await box('#main'), [0, 0, 390, 844], 0.5, 'the page runs to the bottom of the screen');
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(255, 255, 255)', 'white behind the capsule');
  assert.ok(await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('sectionView')).paddingBottom) >= 96), 'the last card clears the floating controls');
  near(await box('.mfab-search'), [12, 776, 56, 56], 0.5, 'search FAB');
  near(await box('.m-sidekick'), [322, 776, 56, 56], 0.5, 'Sidekick FAB');
  near(await box('.m-capsule'), [76, 776, 238, 56], 0.5, 'nav capsule min(248, 100% - 152)');
  await page.click('.m-capsule [data-page="products"]');
  await page.waitForSelector('#productsView:not([hidden])');
  assert.ok(await page.isVisible('.m-capsule a.active[data-page="products"]'));
  // (The menu button used to slide the desktop sidebar in as a drawer. It opens the app's own sheet now, which is
  // checked further down.)
  // Analytics as the Shopify app draws it (DESIGN.md "Analytics on a phone"): a big title with a chevron, a plus
  // and a ..., three pills with the date one dotted, and one column of cards 16px in from each edge.
  await page.evaluate(() => { location.hash = 'analytics'; });
  await page.waitForSelector('#sectionView .an-grid');
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#sectionView .an-head h1')).fontSize), '26px');
  assert.equal(await page.isVisible('.an-chev'), true, "the title has the app's chevron");
  // The white band has to hold the whole title and span the page: the desktop head is a fixed 28px, so the app's
  // 32px title used to spill out of it and cards showed through beside it (the user's screenshot, 2026-11-29).
  const bar = await page.evaluate(() => {
    const h = document.querySelector('#sectionView .an-head'), t = h.querySelector('h1'), p = h.parentElement;
    const hb = h.getBoundingClientRect(), tb = t.getBoundingClientRect(), pb = p.getBoundingClientRect();
    return { top: Math.round(tb.top - hb.top), bottom: Math.round(hb.bottom - tb.bottom), left: Math.round(hb.left - pb.left), right: Math.round(pb.right - hb.right), opaque: getComputedStyle(h).backgroundColor };
  });
  assert.ok(bar.top >= 0 && bar.bottom >= 0, `the title sits inside the band: ${JSON.stringify(bar)}`);
  assert.deepEqual([bar.left, bar.right], [0, 0], 'the band spans the page');
  assert.equal(bar.opaque, 'rgb(255, 255, 255)');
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

  // The four tabs in the capsule: Home, Orders, Products and the menu (DESIGN.md "Phone menu").
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.m-capsule a')].map(a => a.dataset.page)), ['home', 'orders', 'products']);
  await page.click('.m-capsule [data-page="orders"]');
  await page.waitForTimeout(200);
  assert.match(await page.textContent('#sectionView'), /Orders/);
  await page.click('.m-capsule [data-page="products"]');
  await page.waitForTimeout(200);
  assert.equal(await page.isVisible('#productsView'), true);

  // Orders: the desktop's eight columns stack into the app's order rows (DESIGN.md "Orders on a phone").
  await page.evaluate(() => Store.addOrders([{ items: [{ product: 'nimbus-arc-lamp', price: 65, qty: 1 }], created: new Date().toISOString(), email: 'lily@example.com', name: 'Lily Anderson', fulfilled: false }]));
  await page.evaluate(() => { location.hash = 'orders'; });
  await page.waitForSelector('.m-orders .tr:not(.th)');
  assert.equal(await page.isVisible('.m-orders .tr.th'), false, 'no column heads once the row is stacked');
  const cells = await page.evaluate(() => {
    const r = document.querySelector('.m-orders .tr:not(.th)');
    const cell = i => { const el = r.children[i]; const b = el.getBoundingClientRect(); return { text: el.textContent.trim(), x: Math.round(b.x), y: Math.round(b.y), hidden: getComputedStyle(el).display === 'none' }; };
    return { row: Math.round(r.getBoundingClientRect().width), check: cell(0), id: cell(1), date: cell(2), who: cell(3), total: cell(4), paid: cell(5), ful: cell(6), items: cell(7) };
  });
  assert.equal(cells.check.hidden, true, 'the row checkbox goes');
  assert.match(cells.id.text, /^#\d+$/);
  assert.equal(cells.who.text, 'Lily Anderson');
  assert.equal(cells.total.text, '$65.00');
  assert.equal(cells.ful.text, 'Unfulfilled');
  assert.ok(cells.total.x > cells.id.x, 'the total sits to the right of the number');
  assert.ok(cells.id.y < cells.who.y && cells.who.y < cells.date.y && cells.date.y < cells.items.y, 'number, customer, date, items down the left');
  assert.ok(cells.paid.y > cells.total.y && cells.ful.y > cells.paid.y, 'the badges follow the total down the right');
  assert.ok(cells.row <= 375, `the row fits the screen: ${cells.row}px`);

  // Products and Customers stack the same way, and neither runs off the side any more.
  const stacked = sel => page.evaluate(s => {
    const r = document.querySelector(s);
    const cell = i => { const el = r.children[i]; const b = el.getBoundingClientRect(); return { text: el.textContent.trim(), x: Math.round(b.x), y: Math.round(b.y), hidden: getComputedStyle(el).display === 'none' }; };
    return { width: Math.round(r.getBoundingClientRect().width), cells: [...r.children].map((_, i) => cell(i)) };
  }, sel);
  await page.evaluate(() => { location.hash = 'products'; });
  await page.waitForSelector('#productsView .tr:not(.th)');
  const prod = await stacked('#productsView .tr:not(.th)');
  assert.ok(prod.width <= 375, `the product row fits the screen: ${prod.width}px`);
  assert.equal(prod.cells[0].hidden, true, 'checkbox');
  assert.equal(prod.cells[1].x < prod.cells[2].x, true, 'the picture leads the row');
  assert.match(prod.cells[3].text, /Active|Draft|Archived/);
  assert.ok(prod.cells[3].x > prod.cells[2].x, 'status at the right');
  assert.ok(prod.cells[4].y > prod.cells[2].y, 'stock under the name');
  [5, 6, 7, 8, 9].forEach(i => assert.equal(prod.cells[i].hidden, true, `column ${i} is not shown on a phone`));

  await page.evaluate(() => { location.hash = 'customers'; });
  await page.waitForSelector('.m-customers .tr:not(.th)');
  const cust = await stacked('.m-customers .tr:not(.th)');
  assert.ok(cust.width <= 375, `the customer row fits the screen: ${cust.width}px`);
  assert.equal(cust.cells[3].hidden, true, 'the location we never have');
  assert.match(cust.cells[2].text, /@/);
  assert.ok(cust.cells[2].y > cust.cells[1].y, 'email under the name');
  assert.ok(cust.cells[5].x > cust.cells[1].x && cust.cells[4].y > cust.cells[5].y, 'spent top right, orders under it');

  // The menu button opens the app's black sheet, not the desktop sidebar.
  await page.click('#mobileMenu');
  const sheet = page.locator('#phoneMenu');
  await sheet.waitFor();
  assert.equal(await page.isVisible('#nav'), false, 'the sidebar stays away');
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#phoneMenu')).backgroundColor), 'rgb(0, 0, 0)');
  const labels = await sheet.locator('.mm-item .mm-t').allTextContents();
  assert.deepEqual(labels, ['Home', 'Orders', 'Products', 'Customers', 'Growth', 'Discounts', 'Content', 'Markets', 'Finance', 'Analytics', 'Online Store', 'Agentic']);
  assert.deepEqual(await sheet.locator('.mm-sec').allTextContents(), ['Sales channels']);
  assert.equal(await sheet.locator('.mm-item[data-page="agentic"] .mm-chev').count(), 0, 'Agentic carries no chevron in the app');
  assert.match(await sheet.locator('.mm-foot').textContent(), /Quick sale/);
  // The page you are on sits in its pill with its sub-pages under it.
  assert.equal(await sheet.locator('.mm-item.on').getAttribute('data-page'), 'customers', 'the page you are on');
  assert.equal(await page.isVisible('.mm-item[data-page="customers"] + .mm-subs'), true);
  assert.deepEqual(await sheet.locator('.mm-item[data-page="customers"] + .mm-subs .mm-t').allTextContents(), ['Segments', 'Companies']);
  // A chevron opens another section without leaving the page.
  await sheet.locator('.mm-item[data-page="finance"] .mm-chev').click();
  assert.equal(await page.isVisible('.mm-item[data-page="finance"] + .mm-subs'), true);
  assert.equal(await page.isVisible('#phoneMenu'), true, 'the sheet stays open');
  // The gear opens the mod menu: a phone has no keyboard, so Alt+M is out of reach (DESIGN.md "Phone menu").
  assert.equal(await page.isVisible('.mod-card'), false);
  await sheet.locator('.mm-gear').click();
  await page.waitForSelector('.mod-card');
  assert.equal(await page.isVisible('#phoneMenu'), false, 'the sheet gets out of the way');
  assert.equal(await page.isVisible('#modPush'), true, 'the push switch is there to find');
  assert.equal(await page.isDisabled('#modPush'), true, 'but off on 127.0.0.1, which has no Worker behind it');
  assert.match(await page.textContent('#modPushWhy'), /hosted clone/);
  // The card is taller than a phone, so it has to stay on screen and scroll to its foot (2026-11-29: it did not,
  // and the push switch near the bottom was simply unreachable).
  const card = await page.locator('.mod-card').evaluate(el => ({
    bottom: el.getBoundingClientRect().bottom, vh: innerHeight, scrolls: el.scrollHeight > el.clientHeight + 1,
  }));
  assert.ok(card.bottom <= card.vh + 1, `the mod card ends at ${card.bottom}, past the ${card.vh}px screen`);
  await page.locator('.mod-card').evaluate(el => el.scrollTo(0, el.scrollHeight));
  const push = await page.locator('#modPush').boundingBox();
  assert.ok(push.y >= 0 && push.y + push.height <= card.vh, 'the push switch can be scrolled into view');
  await page.click('.mod-card [data-mod="close"]');
  await page.click('#mobileMenu');
  await sheet.waitFor();

  // Picking a page closes it and goes there.
  await sheet.locator('.mm-item[data-page="analytics"] .mm-row').click();
  await page.waitForTimeout(250);
  assert.equal(await page.isVisible('#phoneMenu'), false);
  assert.equal(await page.evaluate(() => location.hash), '#analytics');

  // Desktop keeps the 220px sidebar.
  await page.setViewportSize({ width: 1100, height: 900 });
  near(await box('#nav'), [0, 0, 220, 900], 0.5, 'sidebar at 1100');
  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-mobile: ok');
})().catch(e => { console.error(e); process.exit(1); });
