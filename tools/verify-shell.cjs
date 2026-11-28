// The admin shell as drafted (not yet measured against live; DESIGN.md "Status"): the sidebar's pages, Home and
// Products switching, the product filter and Ctrl K search. Replace these with live's numbers as screens are measured.
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser);

  const labels = await page.$$eval('#mainNav .nav-item', bs => bs.filter(b => b.offsetParent).map(b => b.textContent.trim()));
  assert.deepEqual(labels, ['Home', 'Orders', 'Products', 'Customers', 'Growth', 'Discounts', 'Content', 'Markets',
    'Finance', 'Analytics', 'Online Store', 'Agentic']);
  assert.equal(await page.isVisible('#homeView'), true, 'Home shows first');
  assert.equal(await page.isVisible('#productsView'), false);

  await page.click('#mainNav [data-page="products"]'); await page.waitForSelector('#productsView:not([hidden])');
  assert.equal(await page.isVisible('#productsView'), true, 'Products opens');
  assert.equal(await page.isVisible('#homeView'), false);
  assert.equal(await page.textContent('#mainNav .active'), 'Products');

  await page.fill('#productFilter', 'zzz');
  assert.equal(await page.isVisible('#nimbusRow'), false, 'filter hides a non-match');
  await page.fill('#productFilter', 'nimbus');
  assert.equal(await page.isVisible('#nimbusRow'), true, 'filter keeps a match');

  await page.click('#mainNav [data-page="home"]');
  await page.keyboard.press('Control+k');
  await page.waitForSelector('#searchModal.open');
  // Live (2026-11-28): 648x480 box centred in the window, radius 24, scrim rgba(0,0,0,.71); chips at y305.5.
  const sb = await page.evaluate(() => { const r = document.querySelector('.search-box').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  assert.deepEqual(sb, [636, 232.5, 648, 480]);
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.search-box')).borderRadius), '24px');
  const chip = await page.evaluate(() => { const r = document.querySelector('.sb-chips button').getBoundingClientRect(); return [r.x, r.y, Math.round(r.width * 10) / 10]; });
  assert.ok(Math.abs(chip[0] - 648) <= 1 && Math.abs(chip[1] - 305.5) <= 1 && Math.abs(chip[2] - 47.2) <= 0.5, 'Apps chip ' + chip);
  await page.fill('#globalSearch', 'products');
  await page.keyboard.press('Enter'); await page.waitForSelector('#productsView:not([hidden])');
  assert.equal(await page.isVisible('#productsView'), true, 'search jumps to Products');
  assert.equal(await page.isVisible('#searchModal.open'), false, 'search closes');

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-shell: ok');
})().catch(e => { console.error(e); process.exit(1); });
