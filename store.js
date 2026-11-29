// The clone's store data: products, draft orders, orders, discounts, customers. Saved in this browser
// (localStorage) so edits survive a reload. Starts from the dev store's one product. Not on live: our own.
(() => {
  const KEY = 'shopify-clone-store-v1';
  const seed = () => ({
    products: [{ id: 'nimbus-arc-lamp', title: 'Nimbus Arc Lamp', description: 'Fictional rechargeable ambient desk lamp', price: 89, compareAt: '', status: 'Active',
      inventory: 0, category: 'Desk Lamps', vendor: 'My Store', type: '', image: 'assets/nimbus-arc-lamp.png', sku: '', created: '2026-11-16T18:44:00' }],
    drafts: [], orders: [], discounts: [], customers: [],
    nextDraft: 1001, nextOrder: 1001,
    // Store setup pages (setup.js). Seeds match what the dev store shows on live: a Home page collection, the lamp's
    // image, the three default menus and the two default pages.
    collections: [{ id: 'home-page', title: 'Home page', description: '', products: ['nimbus-arc-lamp'], created: '2026-11-16T18:44:00' }],
    giftCards: [],
    files: [{ id: 'f1', name: 'nimbus-arc-lamp.png', url: 'assets/nimbus-arc-lamp.png', alt: '', size: 1740000, type: 'image/png', created: '2026-11-17T10:40:00' }],
    menus: [
      { id: 'main-menu', title: 'Main menu', items: [{ label: 'Home', link: '/' }, { label: 'Catalog', link: '/collections/all' }, { label: 'Contact', link: '/pages/contact' }] },
      { id: 'footer', title: 'Footer menu', items: [{ label: 'Search', link: '/search' }, { label: 'Your Privacy Choices', link: '/pages/data-sharing-opt-out' }] },
      { id: 'customer-account-main-menu', title: 'Customer account main menu', items: [{ label: 'Orders', link: '/account/orders' }, { label: 'Profile', link: '/account/profile' }] },
    ],
    posts: [],
    pages: [
      { id: 'data-sharing-opt-out', title: 'Your Privacy Choices', content: 'As described in our Privacy Policy, we collect personal information when you use our store.', visible: true, updated: '2026-11-16T18:44:00' },
      { id: 'contact', title: 'Contact', content: '', visible: true, updated: '2026-11-16T18:44:00' },
    ],
  });
  let data;
  // Data saved before a list existed gets that list's starting contents.
  try { data = Object.assign(seed(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { data = seed(); }
  const listeners = [];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* private mode: keep in memory */ } listeners.forEach(f => f()); };
  const slugify = t => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product';
  const now = () => new Date().toISOString();
  const money = n => '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const date = iso => { const d = new Date(iso); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' at ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(); };

  const lineTotal = items => items.reduce((t, it) => t + it.price * it.qty, 0);
  const discountFor = (code, subtotal) => {
    const d = code && data.discounts.find(x => x.code.toLowerCase() === code.toLowerCase() && x.status === 'Active');
    return d ? Math.round(subtotal * d.percent) / 100 : 0;
  };
  const ensureCustomer = email => {
    if (!email) return null;
    let c = data.customers.find(x => x.email.toLowerCase() === email.toLowerCase());
    if (!c) { c = { id: 'c' + (data.customers.length + 1), email, name: email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, m => m.toUpperCase()), orders: 0, spent: 0, created: now() }; data.customers.push(c); }
    return c;
  };

  window.Store = {
    get: () => data,
    on: f => listeners.push(f),
    money, esc, date,
    reset() { data = seed(); save(); },
    product: id => data.products.find(p => p.id === id),
    saveProduct(fields, id) {
      if (id) Object.assign(this.product(id), fields);
      else {
        let base = slugify(fields.title), nid = base, n = 2;
        while (this.product(nid)) nid = `${base}-${n++}`;
        data.products.unshift({ id: nid, compareAt: '', inventory: 0, category: '', vendor: 'My Store', type: '', image: '', sku: '', created: now(), ...fields });
        id = nid;
      }
      save();
      return id;
    },
    deleteProduct(id) { data.products = data.products.filter(p => p.id !== id); save(); },
    totals(items, code) { const sub = lineTotal(items); const off = discountFor(code, sub); return { sub, off, total: Math.max(sub - off, 0) }; },
    saveDraft(d) {
      if (d.id) Object.assign(data.drafts.find(x => x.id === d.id), d);
      else { d.id = 'D' + data.nextDraft++; d.created = now(); d.status = 'Open'; data.drafts.unshift(d); }
      save();
      return d.id;
    },
    // Marking a draft as paid turns it into an order, as on live: stock goes down, the customer gets the order.
    markPaid(draftId) {
      const d = data.drafts.find(x => x.id === draftId);
      const t = this.totals(d.items, d.code);
      const c = ensureCustomer(d.email);
      const o = { id: '#' + data.nextOrder++, created: now(), items: d.items, code: d.code, ...t, customer: c ? c.id : null, paid: true, fulfilled: false };
      data.orders.unshift(o);
      d.status = 'Completed'; d.order = o.id;
      d.items.forEach(it => { const p = this.product(it.product); if (p) p.inventory -= it.qty; });
      if (c) { c.orders++; c.spent += t.total; }
      if (d.code) { const disc = data.discounts.find(x => x.code.toLowerCase() === d.code.toLowerCase()); if (disc) disc.used++; }
      save();
      return o.id;
    },
    order: id => data.orders.find(o => o.id === id),
    fulfill(id) { this.order(id).fulfilled = true; save(); },
    customer: id => data.customers.find(c => c.id === id),
    saveDiscount(d) {
      if (data.discounts.some(x => x.code.toLowerCase() === d.code.toLowerCase())) return null;
      data.discounts.unshift({ id: 'disc' + Date.now(), status: 'Active', used: 0, created: now(), ...d });
      save();
      return d.code;
    },
    toggleDiscount(id) { const d = data.discounts.find(x => x.id === id); d.status = d.status === 'Active' ? 'Expired' : 'Active'; save(); },
    deleteDiscount(id) { data.discounts = data.discounts.filter(x => x.id !== id); save(); },
    sales: () => data.orders.reduce((t, o) => t + o.total, 0),
    // Simple lists (collections, giftCards, files, menus, posts, pages): find, add or update, remove.
    item: (list, id) => data[list].find(x => x.id === id),
    put(list, fields, id) {
      if (id && this.item(list, id)) Object.assign(this.item(list, id), fields);
      else {
        let base = slugify(fields.title || fields.name || list), nid = base, n = 2;
        while (this.item(list, nid)) nid = `${base}-${n++}`;
        data[list].unshift({ id: nid, created: now(), ...fields });
        id = nid;
      }
      save();
      return id;
    },
    remove(list, id) { data[list] = data[list].filter(x => x.id !== id); save(); },
    // Mod menu (mod-menu.js): made-up paid orders, flagged `fake`, oldest first so order numbers rise with the date.
    // Each one adds its customer (or counts towards a returning one) but leaves stock alone.
    addOrders(list) {
      list.sort((a, b) => a.created.localeCompare(b.created)).forEach(o => {
        const c = ensureCustomer(o.email);
        if (c.orders === 0 && o.name) { c.name = o.name; c.created = o.created; c.fake = true; }
        const t = this.totals(o.items, '');
        data.orders.push({ id: '#' + data.nextOrder++, created: o.created, items: o.items, code: '', ...t, customer: c.id, paid: true, fulfilled: o.fulfilled, fake: true });
        c.orders++; c.spent += t.total;
      });
      data.orders.sort((a, b) => b.created.localeCompare(a.created));
      save();
    },
    // Shop presets (shops.js, from the mod menu): start a clean store and put a whole made-up shop in it. Orders,
    // customers and drafts go, since their lines point at products that are about to be replaced; the default menus
    // and pages stay, as live's dev store has them, with the shop's own About page added.
    installShop(shop) {
      data = seed();
      data.products = shop.products.map((p, i) => ({
        id: slugify(p.title), title: p.title, description: p.description || '', price: p.price, compareAt: p.compareAt || '',
        status: 'Active', inventory: p.inventory || 0, category: p.category || '', vendor: shop.name, type: p.type || '',
        image: p.image || '', sku: '', created: new Date(Date.now() - (shop.products.length - i) * 864e5).toISOString(),
      }));
      const home = { id: 'home-page', title: 'Home page', description: '', products: data.products.slice(0, 3).map(p => p.id), created: now() };
      data.collections = [home, ...shop.collections.map(c => ({ id: slugify(c.title), title: c.title, description: c.description || '', products: c.products.map(slugify), created: now() }))];
      // Files: the drawn tiles are data URIs and know their own size; a fetched photo is a file on disk, so the
      // Files page is given a sample size for it rather than a figure we would have to guess at load time.
      data.files = data.products.filter(p => p.image).map((p, i) => {
        const drawn = p.image.startsWith('data:');
        return { id: 'f' + (i + 1), name: p.id + (drawn ? '.svg' : '.jpg'), url: p.image, alt: p.title, size: drawn ? p.image.length : 40960, type: drawn ? 'image/svg+xml' : 'image/jpeg', created: p.created };
      });
      data.pages = [...data.pages, ...(shop.pages || []).map(pg => ({ id: slugify(pg.title), title: pg.title, content: pg.content, visible: true, updated: now() }))];
      data.shop = shop.id;
      save();
    },
    clearFakeOrders() {
      data.orders.filter(o => o.fake).forEach(o => { const c = this.customer(o.customer); if (c) { c.orders--; c.spent -= o.total; } });
      data.orders = data.orders.filter(o => !o.fake);
      data.customers = data.customers.filter(c => !(c.fake && c.orders <= 0));
      data.nextOrder = data.orders.reduce((n, o) => Math.max(n, Number(o.id.slice(1)) + 1), 1001);
      save();
    },
    now,
  };
})();
