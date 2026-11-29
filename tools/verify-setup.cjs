// Store setup pages (setup.js; DESIGN.md "Store setup pages"): collections, inventory, gift cards, files, menus,
// blog posts and pages save, show in their lists, survive a reload and delete. Also the Sidekick suggestion that
// changes every 3 seconds (live, user's recording).
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  const toastSays = async msg => { await page.waitForFunction(m => document.getElementById('toast')?.textContent === m, msg); await page.waitForTimeout(150); };
  const rows = sel => page.$$eval(`#sectionView .tbl .tr:not(.th) ${sel}`, ns => ns.map(n => n.textContent.trim()));
  const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(100); };

  // Sidekick: starts on live's first line, then moves to the next one.
  assert.equal(await page.textContent('#sidekickHint'), 'Customize my current theme');
  await page.waitForFunction(() => document.getElementById('sidekickHint').textContent === 'Which theme should I use?', null, { timeout: 8000 });
  await page.fill('#sidekickInput', 'hello');
  assert.equal(await page.isVisible('#sidekickHint'), false, 'the suggestion hides while the box has text');
  await page.fill('#sidekickInput', '');

  // Collections: the seeded Home page, then a new one with the lamp in it.
  await page.click('#mainNav [data-page="products"]');
  await page.locator('#mainNav [data-page="collections"]').click();
  await page.waitForFunction(() => location.hash === '#collections');
  await page.waitForTimeout(150);
  assert.deepEqual(await rows('.p-name'), ['Home page']);
  await page.click('#sectionView a[href="#collection/new"]');
  await page.click('[data-act="saveCollection"]');
  assert.equal(await page.textContent('.su .pd-error'), "Title can't be blank");
  await page.fill('.su [data-k="title"]', 'Lighting');
  await page.check('[data-product="nimbus-arc-lamp"]');
  await page.click('[data-act="saveCollection"]');
  await toastSays('Collection created');
  assert.equal(await page.evaluate(() => location.hash), '#collection/lighting');
  await go('collections');
  assert.deepEqual(await rows('.p-name'), ['Lighting', 'Home page']);

  // Inventory: typing a new on-hand number saves it to the product.
  await go('inventory');
  await page.fill('[data-stock="nimbus-arc-lamp"]', '25');
  await page.press('[data-stock="nimbus-arc-lamp"]', 'Enter');
  await toastSays('Inventory updated');
  assert.equal(await page.evaluate(() => Store.product('nimbus-arc-lamp').inventory), 25);

  // Gift cards: create one, deactivate it, delete it.
  await go('gift-cards');
  await page.click('#sectionView .empty-card a[href="#gift-card/new"]');
  await page.fill('.su [data-k="value"]', '75');
  await page.fill('.su [data-k="gcode"]', 'WELCOME-75-GIFT');
  await page.click('[data-act="saveGift"]');
  await toastSays('Gift card created');
  assert.match((await rows('.p-name'))[0], /GIFT$/);
  await page.click('[data-act="toggleGift"]');
  assert.match((await rows(''))[0], /Deactivated/);
  await page.click('[data-act="deleteGift"]');
  assert.equal(await page.isVisible('#sectionView .empty-card'), true, 'back to the empty state');

  // Files: upload two, delete one.
  await go('files');
  await page.setInputFiles('#fileUpload', [{ name: 'logo.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64') },
    { name: 'size-guide.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test') }]);
  await toastSays('2 files uploaded');
  assert.equal((await rows('.p-name')).length, 3);
  await page.click('[data-act="deleteFile"]');
  await toastSays('File deleted');
  assert.equal((await rows('.p-name')).length, 2);

  // Menus: edit the main menu (add an item), create a new menu.
  await go('menus');
  await page.click('#sectionView a[href="#menu/main-menu"]');
  await page.click('[data-act="addLine"]');
  await page.fill('.su-line:last-child [data-item="label"]', 'Blog');
  await page.fill('.su-line:last-child [data-item="link"]', '/blogs/news');
  await page.click('[data-act="saveMenu"]');
  await toastSays('Menu saved');
  await go('menus');
  assert.equal((await rows(''))[0], 'Main menuHome, Catalog, Contact, Blog');

  // Blog posts: write a hidden post, then delete it.
  await go('blog-posts');
  await page.click('#sectionView .empty-card a[href="#blog-post/new"]');
  await page.fill('.su [data-k="title"]', 'Our first lamp');
  await page.click('.su [data-k="content"]'); await page.keyboard.type('Made by hand in small batches.');
  await page.check('[name="vis"][value="0"]');
  await page.click('[data-act="saveDoc"]');
  await toastSays('Blog post created');
  await go('blog-posts');
  assert.match((await rows(''))[0], /Our first lamp\s*Hidden\s*Made by hand/);
  await page.click('#sectionView a[href="#blog-post/our-first-lamp"]');
  await page.click('[data-act="delete"]');
  await toastSays('Blog post deleted');

  // Pages: add an About page under Online Store.
  await go('pages');
  await page.click('#sectionView a[href="#page/new"]');
  await page.fill('.su [data-k="title"]', 'About us');
  await page.click('[data-act="saveDoc"]');
  await toastSays('Page created');
  await go('pages');
  assert.deepEqual(await rows('.p-name'), ['About us', 'Your Privacy Choices', 'Contact']);

  // Everything is still there after a reload.
  await page.reload({ waitUntil: 'load' });
  await go('collections');
  assert.deepEqual(await rows('.p-name'), ['Lighting', 'Home page']);
  assert.equal(await page.evaluate(() => Store.get().files.length), 2);

  assert.deepEqual(errors, []);
  console.log('PASS store setup pages: collections, inventory, gift cards, files, menus, blog posts, pages; Sidekick suggestions');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
