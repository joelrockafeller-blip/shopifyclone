// Shop presets (shops.js + the mod menu's "Shop preset" row; DESIGN.md "Shop presets"): picking one of the sixteen
// pressing Set up fills the store with that shop — products with prices, stock, categories and drawn pictures, its
// collections, an About page, the store's name — and, with the box ticked, 25 made-up orders. Installing a preset
// starts from a clean store, so nothing is left over from the one before.
const assert = require('node:assert/strict');
const { launch, openAdmin } = require('./browser.cjs');

(async () => {
  const browser = await launch();
  const { page, errors } = await openAdmin(browser, 1920, 945);
  const card = page.locator('.mod-card');
  const go = async hash => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(150); };
  const toastSays = async re => { await page.waitForFunction(r => new RegExp(r).test(document.getElementById('toast')?.textContent || ''), re.source); };
  const setUp = async () => { const loaded = page.waitForEvent('load'); await card.locator('[data-mod="shop"]').click(); await loaded; await page.waitForSelector('#mainNav'); await card.waitFor(); };

  await page.keyboard.press('Alt+M');
  await card.waitFor();

  // Sixteen kinds of shop, the plant shop first, and orders come with it unless you say otherwise.
  const labels = await card.locator('#modShop option').allTextContents();
  assert.equal(labels.length, 16);
  assert.equal(labels[0], 'Plants & pots');
  ['Watch shop', 'Clothing shop', 'Bakery', 'Sneaker shop', 'Board game shop', 'Art prints', 'Stationery shop'].forEach(l => assert.ok(labels.includes(l), `${l} is in the list`));
  assert.equal(new Set(labels).size, labels.length, 'no two shops share a name');
  assert.equal(await card.locator('#modShop').inputValue(), 'plants');
  assert.equal(await card.locator('#modShopOrders').isChecked(), true);

  // Every one of them installs a whole shop: seven products with prices, stock and a picture, four collections
  // (live's Home page one and the shop's three), none of them empty, a file per picture and an About page.
  const all = await page.evaluate(() => window.Shops.list().map(s => {
    window.Shops.setup(s.id);
    const d = Store.get();
    return {
      id: s.id, name: s.name, products: d.products.length, ids: d.products.map(p => p.id), files: d.files.length,
      sellable: d.products.every(p => p.price > 0 && p.inventory > 0 && p.image.startsWith('data:image/svg+xml') && p.vendor === s.name && p.category),
      collections: d.collections.length, empty: d.collections.filter(c => !c.products.length).length,
      stray: d.collections.some(c => c.products.some(id => !d.products.some(p => p.id === id))),
      about: d.pages.some(p => p.id === 'about' && /made-up/.test(p.content)),
    };
  }));
  assert.equal(all.length, 16);
  all.forEach(s => {
    assert.equal(s.products, 7, `${s.id}: seven products`);
    assert.equal(new Set(s.ids).size, 7, `${s.id}: no two products share a handle`);
    assert.equal(s.sellable, true, `${s.id}: every product is priced, in stock, pictured and filed under a category`);
    assert.equal(s.files, 7, `${s.id}: a file per picture`);
    assert.equal(s.collections, 4, `${s.id}: Home page plus three`);
    assert.equal(s.empty, 0, `${s.id}: no empty collection`);
    assert.equal(s.stray, false, `${s.id}: collections only hold products that exist`);
    assert.equal(s.about, true, `${s.id}: an About page`);
  });
  assert.equal(new Set(all.map(s => s.name)).size, 16, 'every shop has its own store name');
  await page.evaluate(() => Store.reset());

  // A watch shop, catalogue only.
  await card.locator('#modShopOrders').uncheck();
  await card.locator('#modShop').selectOption('watches');
  await setUp();
  await toastSays(/^Watch shop set up · 7 products$/);
  const shop = await page.evaluate(() => Store.get());
  assert.equal(shop.products.length, 7);
  assert.equal(shop.orders.length, 0, 'catalogue only');
  assert.deepEqual(shop.products.map(p => p.id).slice(0, 3), ['harbour-automatic-40', 'field-38-quartz', 'diver-300-steel']);
  assert.equal(shop.products.every(p => p.price > 0 && p.status === 'Active' && p.vendor === 'Northbank Watch Co.'), true);
  assert.equal(shop.products.every(p => p.image.startsWith('data:image/svg+xml')), true, 'every product has its drawn tile');
  assert.equal(shop.products.some(p => p.compareAt), true, 'something is on sale');
  assert.equal(shop.products.every(p => p.inventory > 0), true, 'stock to sell');

  // Its collections (a Home page one like live's dev store, then the shop's own), files and About page.
  assert.deepEqual(shop.collections.map(c => c.id), ['home-page', 'watches', 'straps', 'accessories']);
  assert.equal(shop.collections.find(c => c.id === 'straps').products.length, 2);
  assert.equal(shop.collections.find(c => c.id === 'home-page').products.length, 3);
  assert.equal(shop.files.length, 7);
  assert.equal(shop.files.every(f => f.type === 'image/svg+xml'), true);
  assert.ok(shop.pages.some(p => p.id === 'about' && /made-up watch shop/.test(p.content)));
  assert.equal(shop.shop, 'watches');

  // The store is named after the shop, everywhere "My Store" was.
  assert.equal(await page.textContent('.s-name'), 'Northbank Watch Co.');
  assert.equal(await page.textContent('.store-btn .avatar'), 'NW');
  assert.match(await page.title(), /^Northbank Watch Co\. · /);

  // The admin shows it: seven products with their pictures, the collections, the page.
  await go('products');
  assert.equal(await page.locator('#productsView .tr:not(.th)').count(), 7);
  assert.equal(await page.locator('#productsView img.thumb').count(), 7);
  assert.match(await page.textContent('#productsView'), /Harbour Automatic 40/);
  await go('collections');
  assert.match(await page.textContent('#sectionView'), /Straps/);

  // A plant shop over the top of it, this time with orders: the watch shop goes, the sales arrive.
  await card.locator('#modShop').selectOption('plants');
  await card.locator('#modShopOrders').check();
  await setUp();
  await toastSays(/^Plants & pots set up · 7 products · 25 orders$/);
  const plants = await page.evaluate(() => ({ ...Store.get(), sales: Store.sales() }));
  assert.equal(plants.products.length, 7, 'the watch shop is gone, not added to');
  assert.equal(plants.products[0].id, 'terracotta-dome-pot');
  assert.equal(plants.orders.length, 25);
  assert.equal(plants.orders.every(o => o.fake && o.paid), true);
  assert.ok(plants.sales > 0, `the orders are worth something: ${plants.sales}`);
  assert.ok(plants.customers.length >= 1 && plants.customers.length <= 25);
  assert.equal(plants.orders.every(o => o.items.every(it => plants.products.some(p => p.id === it.product))), true, 'every line points at a product in the shop');
  assert.equal(await page.textContent('.s-name'), 'Fern & Form');

  // Home now has the selling strip, and Orders lists them.
  await go('home');
  await page.locator('.hs-m').first().waitFor();
  assert.match(await page.textContent('.hs-m[data-metric="orders"] .hs-mv'), /^25/);
  await go('orders');
  assert.equal(await page.locator('#sectionView .tr.link').count(), 25);

  // Reset puts live's own dev store back.
  await card.locator('[data-mod="reset"]').click();
  await toastSays(/^Store reset$/);
  assert.deepEqual(await page.evaluate(() => Store.get().products.map(p => p.id)), ['nimbus-arc-lamp']);

  assert.deepEqual(errors, []);
  console.log('PASS shop presets: sixteen kinds, catalogue with pictures and collections, About page, store name, 25 orders, clean install, reset');
  await browser.close();
})().catch(err => { console.error(err); process.exit(1); });
