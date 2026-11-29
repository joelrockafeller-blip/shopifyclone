// The working admin: add/edit/delete a product, put a picture of your own on one, create a discount, a draft order
// paid into an order, fulfil it, and check that stock, customers, search and the saved data follow
// (DESIGN.md "Working admin").
const assert = require('node:assert/strict');
const { launch, openAdmin, BASE } = require('./browser.cjs');

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  const text = sel => page.textContent(sel);
  const toastSays = async msg => { await page.waitForFunction(m => document.getElementById('toast')?.textContent === m, msg); };

  // Add a product
  await page.click('#mainNav [data-page="products"]');
  await page.click('#addProduct');
  await page.waitForSelector('.pd-bar');
  assert.equal(await page.title(), 'My Store · Products · Add product · Shopify');
  assert.equal(await page.isVisible('#saveBar'), false, 'no save bar before an edit');
  await page.fill('[data-f="price"]', '49.5');
  assert.ok(await page.isVisible('#saveBar'), 'save bar after an edit');
  await page.click('#saveChanges');
  assert.ok(await page.isVisible('.pd-error'), 'blank title is refused');
  await page.fill('[data-f="title"]', 'Desk Fan');
  await page.fill('[data-f="inventory"]', '12');
  await page.selectOption('[data-f="status"]', 'Draft');
  await page.click('#saveChanges');
  await toastSays('Product created');
  await page.waitForFunction(() => location.hash === '#product/desk-fan');
  assert.match(await text('.pd-title'), /Desk Fan\s*Draft/);
  assert.equal(await page.isVisible('#saveBar'), false);

  // It shows in the list, filters, and survives a reload
  await page.click('.pd-back');
  assert.equal(await page.locator('#productsView .tr:not(.th)').count(), 2);
  await page.fill('#productFilter', 'fan');
  assert.equal(await page.locator('#productsView .tr:not(.th):visible').count(), 1);
  await page.reload();
  await page.waitForSelector('#row-desk-fan', { state: 'attached' });
  assert.match(await text('#row-desk-fan'), /12 in stock/);

  // Edit the price
  await page.goto(BASE + '#product/desk-fan');
  await page.fill('[data-f="price"]', '60');
  await page.click('#saveChanges');
  await toastSays('Product saved');
  assert.match(await text('.pd-seo'), /\$60\.00 USD/);

  // Search finds it
  await page.keyboard.press('Control+k');
  await page.fill('#globalSearch', 'desk fan');
  assert.match(await text('#searchResults'), /Desk Fan\s*Product/);
  await page.keyboard.press('Escape');

  // Discount
  await page.goto(BASE + '#discounts');
  await page.waitForSelector('#sectionView .empty-card');
  await page.goto(BASE + '#discount/new');
  await page.fill('[data-k="code"]', 'save10');
  await page.click('#saveDiscount');
  await toastSays('Discount created');
  await page.waitForSelector('#sectionView .tr:not(.th)');
  assert.match(await text('#sectionView .tr:not(.th)'), /SAVE10\s*10% off entire order\s*Active/);

  // Draft order -> paid order
  await page.goto(BASE + '#draft/new');
  await page.selectOption('[data-k="product"]', 'desk-fan');
  await page.fill('[data-k="qty"]', '2');
  await page.fill('[data-k="code"]', 'SAVE10');
  await page.fill('[data-k="email"]', 'jane.doe@example.com');
  assert.equal(await text('.fm-sub'), '$120.00');
  assert.equal(await text('.fm-off'), '−$12.00');
  assert.equal(await text('.fm-total'), '$108.00');
  await page.click('#markPaid');
  await toastSays('Order created');
  await page.waitForFunction(() => decodeURIComponent(location.hash) === '#order/#1001');
  assert.match(await text('#sectionView .lp-title'), /#1001\s*Paid\s*Unfulfilled/);
  await page.click('#fulfill');
  await toastSays('Items fulfilled');
  assert.match(await text('#sectionView .lp-title'), /Fulfilled/);

  await page.goto(BASE + '#orders');
  assert.match(await text('#sectionView .tr:not(.th)'), /#1001.*Jane Doe\s*\$108\.00\s*Paid\s*Fulfilled\s*2 items/s);
  await page.goto(BASE + '#drafts');
  assert.match(await text('#sectionView .tr:not(.th)'), /#D1001.*Completed/s);
  await page.goto(BASE + '#customers');
  assert.match(await text('#sectionView .tr:not(.th)'), /Jane Doe\s*jane\.doe@example\.com.*1 order\s*\$108\.00/s);
  await page.goto(BASE + '#inventory');
  assert.match(await text('#sectionView .tr[data-search="desk fan"]'), /Desk Fan.*10/s);
  assert.equal(await page.inputValue('#sectionView .tr[data-search="desk fan"] [data-stock]'), '10', 'on hand (now an editable field, setup.js)');
  await page.goto(BASE + '#discounts');
  assert.match(await text('#sectionView .tr:not(.th)'), /SAVE10.*Amount off order1$/s);

  // Delete the product
  await page.goto(BASE + '#product/desk-fan');
  await page.click('#deleteProduct');
  await page.click('#confirmDelete');
  await toastSays('Product deleted');
  await page.waitForFunction(() => location.hash === '#products');
  assert.equal(await page.locator('#productsView .tr:not(.th)').count(), 1);

  // Media: a picture of your own on a product, swapped and taken off again (DESIGN.md "Product media").
  // A 1x1 PNG stands in for a photo; it goes in as a data URI and saves with the product.
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  await page.goto(BASE + '#product/nimbus-arc-lamp');
  await page.waitForSelector('.pd-media');
  assert.equal(await page.locator('.pd-media img').count(), 1, 'the lamp has its own picture');
  const before = await page.getAttribute('.pd-media img', 'src');
  await page.setInputFiles('.pd-media .pd-file', { name: 'my-photo.png', mimeType: 'image/png', buffer: png });
  await page.waitForFunction(() => document.querySelector('.pd-media img').src.startsWith('data:image/png'));
  assert.ok(await page.isVisible('#saveBar'), 'swapping the picture is an unsaved change');
  assert.notEqual(await page.getAttribute('.pd-media img', 'src'), before);
  await page.click('#saveChanges');
  await toastSays('Product saved');
  assert.match(await page.evaluate(() => Store.product('nimbus-arc-lamp').image), /^data:image\/png/);
  await page.goto(BASE + '#products');
  assert.match(await page.getAttribute('#productsView img.thumb', 'src'), /^data:image\/png/, 'the list shows it too');

  // Taking it off leaves the empty media box, and that saves as well.
  await page.goto(BASE + '#product/nimbus-arc-lamp');
  await page.waitForSelector('.pd-media');
  await page.locator('.pd-rm').click();
  assert.equal(await page.locator('.pd-media img').count(), 0);
  await page.click('#saveChanges');
  await toastSays('Product saved');
  assert.equal(await page.evaluate(() => Store.product('nimbus-arc-lamp').image), '');

  // Reset brings back the starting store
  await page.goto(BASE + '#settings-general');
  await page.click('#resetStore');
  await toastSays('Sample data reset');
  await page.goto(BASE + '#orders');
  assert.ok(await page.isVisible('#sectionView .empty-card'), 'orders empty again');

  assert.deepEqual(errors, []);
  await browser.close();
  console.log('verify-working: ok');
})().catch(e => { console.error(e); process.exit(1); });
