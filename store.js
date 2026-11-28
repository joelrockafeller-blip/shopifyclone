// The clone's store data: products, draft orders, orders, discounts, customers. Saved in this browser
// (localStorage) so edits survive a reload. Starts from the dev store's one product. Not on live: our own.
(() => {
  const KEY = 'shopify-clone-store-v1';
  const seed = () => ({
    products: [{ id: 'nimbus-arc-lamp', title: 'Nimbus Arc Lamp', description: 'Fictional rechargeable ambient desk lamp', price: 89, compareAt: '', status: 'Active',
      inventory: 0, category: 'Desk Lamps', vendor: 'My Store', type: '', image: 'assets/nimbus-arc-lamp.png', sku: '', created: '2026-11-16T18:44:00' }],
    drafts: [], orders: [], discounts: [], customers: [],
    nextDraft: 1001, nextOrder: 1001,
  });
  let data;
  try { data = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch { data = seed(); }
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
  };
})();
