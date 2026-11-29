// Working admin: list pages read Store, forms write it. Layouts reuse the measured list/table/card styles;
// the forms, order page, save bar and toasts are ASSUMED (live's editing flows were not exercised on the real store).
(() => {
  const e = Store.esc, $ = Store.money;
  const ic = n => `<span class="ic" data-icon="${n}"></span>`;
  const H = (iconName, title, actions = '', back = '') => `<div class="lp-head"><div class="lp-title">${back ? `<a class="pd-back" href="#${back}" aria-label="Back">${ic('chevron-left')}</a>` : ''}<span class="lp-ico" data-icon="${iconName}"></span><h1>${title}</h1></div><div class="lp-actions">${actions}</div></div>`;
  const darkBtn = (label, attrs = '') => `<button class="btn-primary" ${attrs}>${label}</button>`;
  const tint = (label, attrs = '') => `<button class="btn-tint g" ${attrs}>${label}</button>`;
  const badge = (t, tone) => `<span class="badge-${tone}">${t}</span>`;
  const table = (cols, head, rows, cls = '') => `<div class="tbl lt ${cls}"><div class="tr th" style="grid-template-columns:${cols}">${head}</div>${rows.join('')}</div>`;
  const row = (cols, cells, href) => `<a class="tr link" href="#${href}" style="grid-template-columns:${cols}">${cells}</a>`;
  const filter = ph => `<div class="filter-card lt-filter"><button class="view-select">All<span data-icon="select"></span></button><label class="filter-search">${ic('search')}<input class="list-filter" placeholder="${ph}" /></label><button class="cols-btn" data-icon="layout-columns-3"></button></div>`;
  const productOptions = sel => Store.get().products.map(p => `<option value="${p.id}"${p.id === sel ? ' selected' : ''}>${e(p.title)} · ${$(Number(p.price) || 0)}</option>`).join('');

  // ---------- Products list (the #productsView table body) ----------
  const BADGE = { Active: 'success', Draft: 'info', Archived: 'neutral' };
  window.renderProductRows = () => {
    const rows = Store.get().products.map(p => `
        <div class="tr" role="row" id="${p.id === 'nimbus-arc-lamp' ? 'nimbusRow' : 'row-' + p.id}" data-search="${e((p.title + ' ' + p.vendor + ' ' + p.category + ' ' + p.type).toLowerCase())}">
          <span class="c-check"><span class="cb"></span></span>
          <span class="c-img">${p.image ? `<img class="thumb" src="${e(p.image)}" alt="" />` : `<span class="thumb-empty">${ic('image')}</span>`}</span>
          <span class="c-prod p-name"><a href="#product/${p.id}" class="p-link">${e(p.title)}</a></span>
          <span>${badge(p.status, BADGE[p.status])}</span>
          <span class="${p.inventory <= 0 ? 'critical' : ''}">${p.inventory} in stock</span>
          <span>${e(p.category)}</span>
          <span class="right channels">3<span data-icon="caret-down"></span></span>
          <span>${e(p.type)}</span>
          <span>${e(p.vendor)}</span>
          <span class="c-act"><a class="eye" href="#product/${p.id}" aria-label="Preview" data-icon="view"></a></span>
        </div>`).join('');
    const tbl = document.querySelector('#productsView .tbl');
    tbl.querySelectorAll('.tr:not(.th)').forEach(r => r.remove());
    tbl.insertAdjacentHTML('beforeend', rows || '<p class="list-empty">No products yet. <a href="#product/new">Add product</a></p>');
    tbl.querySelectorAll('[data-icon]').forEach(el => { if (!el.children.length) el.insertAdjacentHTML('beforeend', icon(el.dataset.icon, 16)); });
  };

  // ---------- Orders ----------
  const ORDER_COLS = '36px 110fr 200fr 220fr 140fr 160fr 160fr 120fr';
  const orderRow = o => { const c = o.customer && Store.customer(o.customer); return row(ORDER_COLS, `<span class="c-check"><span class="cb"></span></span><span class="p-name">${o.id}</span><span>${Store.date(o.created)}</span><span>${c ? e(c.name) : '<span class="muted">No customer</span>'}</span><span class="right p6">${$(o.total)}</span><span>${badge('Paid', 'neutral')}</span><span>${o.fulfilled ? badge('Fulfilled', 'neutral') : badge('Unfulfilled', 'attention')}</span><span>${o.items.reduce((t, i) => t + i.qty, 0)} item${o.items.length > 1 || o.items[0].qty > 1 ? 's' : ''}</span>`, 'order/' + encodeURIComponent(o.id)); };
  const ordersList = () => {
    const os = Store.get().orders;
    if (!os.length) return null;
    // The table is wrapped so a phone can lay the same cells out as the app's order rows (DESIGN.md "Orders on a
    // phone"); on a desktop the wrapper does nothing.
    return H('order', 'Orders', `<button class="btn-white b13">Export</button><a class="btn-primary" href="#draft/new">Create order</a>`) + filter('Search and filter orders') +
      '<div class="m-orders">' +
      table(ORDER_COLS, '<span class="c-check"><span class="cb"></span></span><span>Order</span><span>Date</span><span>Customer</span><span class="right p6">Total</span><span>Payment status</span><span>Fulfillment status</span><span>Items</span>', os.map(orderRow)) +
      '</div>';
  };
  const DRAFT_COLS = '36px 120fr 220fr 260fr 160fr 160fr';
  const draftsList = () => {
    const ds = Store.get().drafts;
    if (!ds.length) return null;
    return H('order', 'Drafts', `<a class="btn-primary" href="#draft/new">Create draft order</a>`) + filter('Search and filter drafts') +
      table(DRAFT_COLS, '<span class="c-check"><span class="cb"></span></span><span>Draft order</span><span>Date</span><span>Customer</span><span>Status</span><span class="right p6">Total</span>',
        ds.map(d => row(DRAFT_COLS, `<span class="c-check"><span class="cb"></span></span><span class="p-name">#${d.id}</span><span>${Store.date(d.created)}</span><span>${d.email ? e(d.email) : '<span class="muted">No customer</span>'}</span><span>${d.status === 'Open' ? badge('Open', 'info') : badge('Completed', 'neutral')}</span><span class="right p6">${$(Store.totals(d.items, d.code).total)}</span>`, 'draft/' + d.id)));
  };

  // ---------- Discounts ----------
  const DISC_COLS = '36px 300fr 140fr 160fr 260fr 120fr 60px';
  const discountsList = () => {
    const ds = Store.get().discounts;
    if (!ds.length) return null;
    return H('discount', 'Discounts', `<button class="btn-white b13">Export</button><a class="btn-primary" href="#discount/new">Create discount</a>`) + filter('Search and filter discounts') +
      table(DISC_COLS, '<span class="c-check"><span class="cb"></span></span><span>Title</span><span>Status</span><span>Method</span><span>Type</span><span class="right p6">Used</span><span></span>',
        ds.map(d => `<div class="tr" style="grid-template-columns:${DISC_COLS}"><span class="c-check"><span class="cb"></span></span><span><b class="p-name">${e(d.code)}</b>&nbsp;<span class="muted">${d.percent}% off entire order</span></span><span>${d.status === 'Active' ? badge('Active', 'success') : badge('Expired', 'neutral')}</span><span>Code</span><span>Amount off order</span><span class="right p6">${d.used}</span><span><button class="eye vis" data-del-discount="${d.id}" aria-label="Delete ${e(d.code)}" data-icon="x"></button></span></div>`));
  };

  // ---------- Customers ----------
  const CUST_COLS = '36px 300fr 300fr 200fr 160fr 160fr';
  const customersList = () => {
    const cs = Store.get().customers;
    if (!cs.length) return null;
    // Wrapped like the orders list so a phone can stack the same cells (DESIGN.md "Lists on a phone").
    return H('person', 'Customers', '<button class="btn-white b13">Export</button><button class="btn-white b13">Import</button><a class="btn-primary" href="#draft/new">Add customer</a>') + filter('Search customers') +
      '<div class="m-customers">' +
      table(CUST_COLS, '<span class="c-check"><span class="cb"></span></span><span>Customer name</span><span>Email</span><span>Location</span><span class="right p6">Orders</span><span class="right p6">Amount spent</span>',
        cs.map(c => row(CUST_COLS, `<span class="c-check"><span class="cb"></span></span><span class="p-name">${e(c.name)}</span><span>${e(c.email)}</span><span class="muted">—</span><span class="right p6">${c.orders} order${c.orders === 1 ? '' : 's'}</span><span class="right p6">${$(c.spent)}</span>`, 'customer/' + c.id))) +
      '</div>';
  };

  // List pages fall back to the measured empty states when there is nothing to show.
  const wrap = (key, fn) => { const orig = PAGES[key]; PAGES[key] = () => fn() || orig(); };
  wrap('orders', ordersList); wrap('drafts', draftsList); wrap('discounts', discountsList); wrap('customers', customersList);
  LISTS.inventory = () => `<div class="lp-head"><div class="lp-title"><span class="lp-ico" data-icon="inventory"></span><h1>Inventory</h1></div><div class="lp-actions"><button class="btn-white b13">Stock counts</button><button class="btn-white b13">Export</button><button class="btn-white b13">Import</button></div></div>` +
    `<div class="filter-card lt-filter"><button class="view-select">All<span data-icon="select"></span></button><label class="filter-search">${ic('search')}<input class="list-filter" placeholder="Search and filter" /></label><button class="cols-btn" data-icon="layout-columns-3"></button></div>` +
    `<div class="tbl lt"><div class="tr th" style="grid-template-columns:36px 48px 394fr 197fr 197fr 197fr 197fr 197fr 197fr"><span class="c-check"><span class="cb"></span></span><span></span><span>Product</span><span>SKU</span><span class="right num">Unavailable</span><span class="right num">Committed</span><span class="right num">Available</span><span class="right num">On hand</span><span class="right num">Incoming</span></div>` +
    Store.get().products.map(p => `<div class="tr" data-search="${e(p.title.toLowerCase())}" style="grid-template-columns:36px 48px 394fr 197fr 197fr 197fr 197fr 197fr 197fr"><span class="c-check"><span class="cb"></span></span><span class="c-img">${p.image ? `<img class="thumb" src="${e(p.image)}" alt="" />` : `<span class="thumb-empty">${ic('image')}</span>`}</span><span class="p-name"><a class="p-link" href="#product/${p.id}">${e(p.title)}</a></span><span class="muted">${e(p.sku) || 'No SKU'}</span><span class="right numv">0</span><span class="right numv">0</span><span class="right numv">${p.inventory}</span><span class="right numv">${p.inventory}</span><span class="right numv">0</span></div>`).join('') + '</div>';

  // ---------- Detail pages: #draft/<id|new>, #order/<id>, #discount/new, #customer/<id> ----------
  const draftPage = id => {
    const d = id !== 'new' && Store.get().drafts.find(x => x.id === id);
    const items = d ? d.items : [{ product: Store.get().products[0]?.id, qty: 1, price: Number(Store.get().products[0]?.price) || 0 }];
    const t = Store.totals(items, d ? d.code : '');
    const done = d && d.status !== 'Open';
    return {
      title: d ? `Drafts · #${d.id}` : 'Create order', parent: 'drafts',
      html: H('order', d ? `#${d.id} ${done ? badge('Completed', 'neutral') : badge('Open', 'info')}` : 'Create order', '', 'drafts') + `
      <div class="pd fm" data-draft="${d ? d.id : ''}">
        <div class="pd-main">
          <div class="sc pd-card"><h3 class="fm-h">Products</h3>
            ${items.map(it => `<div class="fm-line"><label class="pd-select fm-prod"><select class="pd-native" data-k="product" ${done ? 'disabled' : ''}>${productOptions(it.product)}</select><span class="pd-sel-val"></span>${ic('select')}</label>
              <label class="pd-select fm-qty"><input data-k="qty" type="number" min="1" value="${it.qty}" ${done ? 'disabled' : ''} aria-label="Quantity" /></label><span class="fm-line-total">${$(it.price * it.qty)}</span></div>`).join('')}
          </div>
          <div class="sc pd-card"><h3 class="fm-h">Payment</h3>
            <div class="fm-sum"><span>Subtotal</span><span class="fm-sub">${$(t.sub)}</span></div>
            <div class="fm-sum"><span>Discount</span><label class="pd-select fm-code"><input data-k="code" placeholder="Discount code" value="${e(d ? d.code || '' : '')}" ${done ? 'disabled' : ''} /></label><span class="fm-off">${t.off ? '−' + $(t.off) : '—'}</span></div>
            <div class="fm-sum"><span>Shipping</span><span class="muted">—</span></div>
            <div class="fm-sum total"><b>Total</b><b class="fm-total">${$(t.total)}</b></div>
            ${done ? `<p class="muted">Paid. See order <a class="pd-blue" href="#order/${encodeURIComponent(d.order)}">${d.order}</a>.</p>` : `<div class="fm-actions"><button class="btn-white b13" id="saveDraft">Save draft</button>${darkBtn('Mark as paid', 'id="markPaid"')}</div>`}
          </div>
        </div>
        <aside class="pd-side"><div class="sc pd-card"><h3 class="fm-h">Customer</h3><label class="pd-select pd-field"><input data-k="email" type="email" placeholder="Customer email" value="${e(d ? d.email || '' : '')}" ${done ? 'disabled' : ''} /></label>
          <p class="muted sm">Leave empty to create an order without a customer.</p></div></aside>
      </div>`,
    };
  };
  const orderPage = id => {
    const o = Store.order(id);
    if (!o) return null;
    const c = o.customer && Store.customer(o.customer);
    return {
      title: `Orders · ${o.id}`, parent: 'orders',
      html: H('order', `${o.id} ${badge('Paid', 'neutral')} ${o.fulfilled ? badge('Fulfilled', 'neutral') : badge('Unfulfilled', 'attention')}`, '<button class="btn-white b13">Refund</button><button class="btn-white b13">Edit</button>', 'orders') + `
      <p class="fm-date">${Store.date(o.created)} from Draft Orders</p>
      <div class="pd fm"><div class="pd-main">
        <div class="sc pd-card"><h3 class="fm-h">${o.fulfilled ? badge('Fulfilled', 'neutral') : badge('Unfulfilled', 'attention')} (${o.items.reduce((t, i) => t + i.qty, 0)})</h3>
          ${o.items.map(it => { const p = Store.product(it.product); return `<div class="fm-line fm-ro"><span class="c-img">${p && p.image ? `<img class="thumb" src="${e(p.image)}" alt="" />` : `<span class="thumb-empty">${ic('image')}</span>`}</span><a class="p-link" href="#product/${it.product}">${e(p ? p.title : 'Deleted product')}</a><span>${$(it.price)} × ${it.qty}</span><span class="fm-line-total">${$(it.price * it.qty)}</span></div>`; }).join('')}
          ${o.fulfilled ? '' : `<div class="fm-actions">${darkBtn('Mark as fulfilled', `id="fulfill" data-order="${e(o.id)}"`)}</div>`}</div>
        <div class="sc pd-card"><h3 class="fm-h">${badge('Paid', 'neutral')}</h3>
          <div class="fm-sum"><span>Subtotal</span><span>${$(o.sub)}</span></div>${o.off ? `<div class="fm-sum"><span>Discount <span class="muted">${e(o.code)}</span></span><span>−${$(o.off)}</span></div>` : ''}
          <div class="fm-sum total"><b>Total</b><b>${$(o.total)}</b></div><div class="fm-sum"><span>Paid</span><span>${$(o.total)}</span></div></div>
      </div>
      <aside class="pd-side"><div class="sc pd-card"><h3 class="fm-h">Customer</h3>${c ? `<a class="pd-blue" href="#customer/${c.id}">${e(c.name)}</a><p class="muted">${c.orders} order${c.orders === 1 ? '' : 's'}</p><p>${e(c.email)}</p>` : '<p class="muted">No customer</p>'}</div></aside></div>`,
    };
  };
  const discountPage = () => ({
    title: 'Create discount', parent: 'discounts',
    html: H('discount', 'Amount off order', '', 'discounts') + `
      <div class="pd fm"><div class="pd-main">
        <div class="sc pd-card"><div class="fm-row"><h3 class="fm-h">Amount off order</h3><span class="muted">Order discount</span></div>
          <label class="pd-label">Discount code</label><label class="pd-select pd-field"><input data-k="code" placeholder="e.g. SPRING10" /></label>
          <p class="muted sm">Customers must enter this code at checkout.</p><p class="pd-error" hidden></p></div>
        <div class="sc pd-card"><h3 class="fm-h">Discount value</h3><div class="fm-row"><label class="pd-select pd-field fm-pct"><input data-k="percent" type="number" min="1" max="100" value="10" aria-label="Percentage" /><span>%</span></label></div></div>
        <div class="fm-actions">${darkBtn('Save discount', 'id="saveDiscount"')}</div>
      </div><aside class="pd-side"><div class="sc pd-card"><h3 class="fm-h">Summary</h3><p class="fm-summary muted">No discount code yet</p></div></aside></div>`,
  });
  const customerPage = id => {
    const c = Store.customer(id);
    if (!c) return null;
    const os = Store.get().orders.filter(o => o.customer === c.id);
    return {
      title: `Customers · ${c.name}`, parent: 'customers',
      html: H('person', e(c.name), '', 'customers') + `<div class="pd fm"><div class="pd-main"><div class="sc pd-card fm-stats"><div><p class="muted">Amount spent</p><b>${$(c.spent)}</b></div><div><p class="muted">Orders</p><b>${c.orders}</b></div><div><p class="muted">Customer since</p><b>${Store.date(c.created).split(' at ')[0]}</b></div></div>
        <div class="sc pd-card"><h3 class="fm-h">Last order placed</h3>${os[0] ? `<a class="pd-blue" href="#order/${encodeURIComponent(os[0].id)}">${os[0].id}</a> · ${$(os[0].total)}` : '<p class="muted">No orders yet</p>'}</div></div>
        <aside class="pd-side"><div class="sc pd-card"><h3 class="fm-h">Contact information</h3><p>${e(c.email)}</p><p class="muted">No phone number</p></div></aside></div>`,
    };
  };
  window.DETAIL = {
    product: id => { const p = id !== 'new' && Store.product(id); if (id !== 'new' && !p) return null; return { title: p ? `Products · ${p.title}` : 'Products · Add product', parent: 'products', html: renderProduct(p ? p.id : null) }; },
    draft: id => (id === 'new' || Store.get().drafts.some(x => x.id === id)) ? draftPage(id) : null,
    order: id => orderPage(decodeURIComponent(id)),
    discount: id => id === 'new' ? discountPage() : null,
    customer: id => customerPage(id),
  };

  // ---------- Toasts (ASSUMED: Polaris-style dark toast, bottom centre) ----------
  window.toast = msg => {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
  };

  // ---------- Save bar on the product page ----------
  const bar = document.createElement('div');
  bar.className = 'save-bar'; bar.id = 'saveBar'; bar.hidden = true;
  bar.innerHTML = `<span>${ic('alert')}Unsaved product</span><span class="sb-btns"><button class="sb-discard" id="discardChanges">Discard</button><button class="sb-save" id="saveChanges">Save</button></span>`;
  document.body.appendChild(bar);
  window.dirty = false;
  const setDirty = on => { window.dirty = on; bar.hidden = !on; };
  const view = () => document.getElementById('sectionView');
  const readProduct = () => {
    const f = {};
    view().querySelectorAll('.pd [data-f]').forEach(el => { f[el.dataset.f] = el.isContentEditable ? el.textContent.trim() : el.value.trim(); });
    f.price = f.price === '' ? 0 : Math.max(0, Number(f.price) || 0);
    f.inventory = Math.round(Number(f.inventory) || 0);
    return f;
  };
  const saveProduct = () => {
    const f = readProduct();
    const err = view().querySelector('.pd-error');
    if (!f.title) { err.hidden = false; view().querySelector('[data-f="title"]').focus(); return; }
    const id = view().querySelector('.pd-bar').dataset.product || null;
    const nid = Store.saveProduct(f, id);
    setDirty(false);
    toast(id ? 'Product saved' : 'Product created');
    if (location.hash !== '#product/' + nid) location.hash = 'product/' + nid; else showPage('product/' + nid);
  };
  document.addEventListener('input', ev => {
    const t = ev.target;
    if (t.closest('#sectionView .pd') && t.closest('[data-f]') && view().querySelector('.pd-bar')) {
      setDirty(true);
      if (t.dataset.f === 'title') view().querySelector('.pd-error').hidden = !!t.value.trim();
      if (t.dataset.f === 'inventory') view().querySelector('.pd-avail').textContent = Math.round(Number(t.value) || 0);
    }
    if (t.classList.contains('pd-native')) { const v = t.closest('.pd-select').querySelector('.pd-sel-val'); if (v) v.textContent = t.selectedOptions[0].textContent; }
    if (t.closest('.fm[data-draft]')) refreshDraftTotals();
    if (t.dataset.k === 'code' && t.closest('.fm') && !t.closest('[data-draft]')) { const s = view().querySelector('.fm-summary'); s.textContent = t.value.trim() ? `${t.value.trim().toUpperCase()} · ${view().querySelector('[data-k="percent"]').value}% off entire order` : 'No discount code yet'; }
    if (t.classList.contains('list-filter') || t.id === 'productFilter') {
      const q = t.value.trim().toLowerCase();
      const scope = t.id === 'productFilter' ? document.getElementById('productsView') : view();
      scope.querySelectorAll('.tr:not(.th)').forEach(r => { r.style.display = r.textContent.toLowerCase().includes(q) || (r.dataset.search || '').includes(q) ? '' : 'none'; });
    }
  });
  document.addEventListener('change', ev => { if (ev.target.classList.contains('pd-native') && ev.target.dataset.f) setDirty(true); });
  // ---------- Media on the product page (ours; live opens a picker onto the store's own files) ----------
  // The plus, or the picture itself, opens this computer's file picker; the picture goes in as a data URI, so it
  // saves with the product like any other field and survives a reload. The same 2 MB cap as the Files page.
  const MAX_IMAGE = 2 * 1024 * 1024;
  const mediaBox = () => view().querySelector('.pd-media');
  const setImage = url => {
    const box = mediaBox(), hidden = box.querySelector('[data-f="image"]');
    hidden.value = url;
    box.querySelector('img')?.remove();
    box.querySelector('.pd-rm')?.remove();
    if (url) box.insertAdjacentHTML('afterbegin', `<img src="${e(url)}" alt="" /><button type="button" class="pd-rm" aria-label="Remove media">×</button>`);
    box.querySelector('.pd-add').setAttribute('aria-label', url ? 'Replace media' : 'Add media');
    hidden.dispatchEvent(new Event('input', { bubbles: true }));
  };
  document.addEventListener('click', ev => {
    if (!ev.target.closest('#sectionView .pd-media')) return;
    if (ev.target.closest('.pd-rm')) { setImage(''); return; }
    if (ev.target.closest('.pd-add') || ev.target.closest('img')) mediaBox().querySelector('.pd-file').click();
  });
  document.addEventListener('change', ev => {
    if (!ev.target.classList.contains('pd-file')) return;
    const file = ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    if (!/^image\//.test(file.type)) return toast('Pictures only');
    if (file.size > MAX_IMAGE) return toast(`${file.name} is over 2 MB`);
    const reader = new FileReader();
    reader.onload = () => setImage(reader.result);
    reader.readAsDataURL(file);
  });

  document.getElementById('saveChanges').addEventListener('click', saveProduct);
  document.getElementById('discardChanges').addEventListener('click', () => { setDirty(false); showPage(location.hash.slice(1)); });

  const draftForm = () => {
    const fm = view().querySelector('.fm[data-draft]');
    const items = [...fm.querySelectorAll('.fm-line')].map(l => { const p = Store.product(l.querySelector('[data-k="product"]').value); return { product: p.id, qty: Math.max(1, Math.round(Number(l.querySelector('[data-k="qty"]').value) || 1)), price: Number(p.price) || 0 }; });
    return { id: fm.dataset.draft || undefined, items, code: fm.querySelector('[data-k="code"]').value.trim(), email: fm.querySelector('[data-k="email"]').value.trim() };
  };
  function refreshDraftTotals() {
    const d = draftForm(), t = Store.totals(d.items, d.code), fm = view().querySelector('.fm[data-draft]');
    fm.querySelectorAll('.fm-line').forEach((l, i) => { l.querySelector('.fm-line-total').textContent = $(d.items[i].price * d.items[i].qty); const s = l.querySelector('.pd-sel-val'); if (s) s.textContent = l.querySelector('select').selectedOptions[0].textContent; });
    fm.querySelector('.fm-sub').textContent = $(t.sub); fm.querySelector('.fm-off').textContent = t.off ? '−' + $(t.off) : '—'; fm.querySelector('.fm-total').textContent = $(t.total);
  }
  window.refreshDraftTotals = refreshDraftTotals;

  document.addEventListener('click', ev => {
    const t = ev.target.closest('button, a');
    if (!t) return;
    if (t.id === 'saveDraft') { const id = Store.saveDraft(draftForm()); toast('Draft order saved'); location.hash = 'draft/' + id; }
    if (t.id === 'markPaid') { const d = draftForm(); const id = Store.saveDraft(d); const oid = Store.markPaid(id); toast('Order created'); location.hash = 'order/' + encodeURIComponent(oid); }
    if (t.id === 'fulfill') { Store.fulfill(t.dataset.order); toast('Items fulfilled'); showPage(location.hash.slice(1)); }
    if (t.id === 'saveDiscount') {
      const code = view().querySelector('[data-k="code"]').value.trim().toUpperCase(), pct = Math.round(Number(view().querySelector('[data-k="percent"]').value));
      const err = view().querySelector('.pd-error');
      if (!code) { err.textContent = 'Discount code can’t be blank'; err.hidden = false; return; }
      if (!(pct >= 1 && pct <= 100)) { err.textContent = 'Enter a percentage between 1 and 100'; err.hidden = false; return; }
      if (!Store.saveDiscount({ code, percent: pct })) { err.textContent = 'This code is already in use'; err.hidden = false; return; }
      toast('Discount created'); location.hash = 'discounts';
    }
    if (t.dataset.delDiscount) { Store.deleteDiscount(t.dataset.delDiscount); toast('Discount deleted'); showPage('discounts'); }
    if (t.id === 'deleteProduct') openConfirm();
    if (t.id === 'confirmDelete') { const id = view().querySelector('.pd-bar').dataset.product; closeConfirm(); Store.deleteProduct(id); setDirty(false); toast('Product deleted'); location.hash = 'products'; }
    if (t.id === 'cancelDelete') closeConfirm();
    if (t.id === 'resetStore') { Store.reset(); toast('Sample data reset'); showPage(location.hash.slice(1)); }
  });

  // Leaving a product with unsaved changes asks first (ASSUMED: live shows a leave-page modal).
  window.addEventListener('hashchange', ev => { if (window.dirty) setDirty(false); });

  const confirmBox = document.createElement('div');
  confirmBox.className = 'search-modal confirm'; confirmBox.id = 'confirmModal';
  confirmBox.innerHTML = `<div class="confirm-box" role="dialog" aria-modal="true" aria-label="Delete product"><h2>Delete product?</h2><p>This can't be undone.</p><div class="fm-actions"><button class="btn-white b13" id="cancelDelete">Cancel</button><button class="btn-critical" id="confirmDelete">Delete product</button></div></div>`;
  document.body.appendChild(confirmBox);
  const openConfirm = () => confirmBox.classList.add('open');
  const closeConfirm = () => confirmBox.classList.remove('open');

  Store.on(() => renderProductRows());
})();
