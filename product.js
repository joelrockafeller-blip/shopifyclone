// Product detail page (live: /products/<id> for Nimbus Arc Lamp, 1920x945, 2026-11-28; DESIGN.md "Product page").
// Main column x516 w760, side column x1324 w280. Renders any product in Store, or a blank "Add product" form.
// Editable fields carry data-f; app.js shows the save bar when one changes. ASSUMED: live's editing flow.
(() => {
  const ic = n => `<span class="ic" data-icon="${n}"></span>`;
  const sel = (value, cls = '') => `<button type="button" class="pd-select ${cls}"><span>${value}</span>${ic('select')}</button>`;
  // A select that looks like live's field: the native <select> sits invisibly on top.
  const nsel = (f, value, options) => `<label class="pd-select"><span class="pd-sel-val">${value}</span>${ic('select')}<select class="pd-native" data-f="${f}">${options.map(o => `<option${o === value ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`;
  const field = (f, value, ph = '') => `<label class="pd-select pd-field"><input data-f="${f}" value="${Store.esc(value)}" placeholder="${ph}" /></label>`;
  const pill = (label, extra = '') => `<button type="button" class="pd-pill">${label}${extra ? `<span class="pd-pill-badge">${extra}</span>` : ''}</button>`;
  const toggle = on => `<span class="pd-toggle${on ? ' on' : ''}" role="switch" aria-checked="${on}"></span>`;
  const meta = [['Color', '<span class="pd-swatch"></span>Beige'], ['Light temperature', 'Warm white'], ['Mounting type', 'Tabletop'], ['Power source', 'Rechargeable'], ['Battery type', '<span class="pd-spark">✦</span>Rechargeable']];
  const tags = ['Light color', 'Bulb size', 'Battery size', 'Material', 'Furniture/Fixture material', 'Bulb cap type', 'Bulb type', 'Energy efficiency class', 'Glazing material', 'Lighting features', 'Switch control type'];
  const BADGE = { Active: 'badge-success', Draft: 'badge-info', Archived: 'badge-neutral' };

  window.renderProduct = id => {
    const p = id && Store.product(id);
    const isNew = !p;
    const v = p || { title: '', description: '', price: '', status: 'Active', inventory: 0, category: '', vendor: 'My Store', type: '', image: '' };
    const e = Store.esc;
    const products = Store.get().products;
    const idx = p ? products.indexOf(p) : -1;
    const prev = idx > 0 ? products[idx - 1].id : '', next = idx >= 0 && idx < products.length - 1 ? products[idx + 1].id : '';
    const isLamp = p && p.id === 'nimbus-arc-lamp';
    return `
  <div class="pd-bar" data-product="${p ? p.id : ''}">
    <div class="pd-crumbs"><a class="pd-back" href="#products" aria-label="Back to products">${ic('chevron-left')}</a>
      <a class="pd-crumb" href="#products">${ic('product')}Products</a><span class="pd-crumb-sub"><span>/</span>${isNew ? 'Add product' : e(v.title)}</span></div>
    <div class="lp-actions">${isNew ? '' : `<button class="btn-white b13"><span class="lead" data-icon="view"></span>View as</button><button class="btn-white b13">Preview</button><button class="btn-white b13">Share</button>
      <button class="btn-white b13 more">More actions<span data-icon="chevron-down"></span></button>
      <span class="pd-pager"><a ${prev ? `href="#product/${prev}"` : 'aria-disabled="true"'} aria-label="Previous product" data-icon="chevron-up"></a><a ${next ? `href="#product/${next}"` : 'aria-disabled="true"'} aria-label="Next product" data-icon="chevron-down"></a></span>`}</div>
  </div>
  <div class="pd">
    <div class="pd-main">
      <h1 class="pd-title">${isNew ? 'Add product' : `${e(v.title)} <span class="${BADGE[v.status]}">${v.status}</span>`}</h1>
      <div class="sc pd-card pd-details">
        <label class="pd-label">Title</label><input class="pd-input" data-f="title" value="${e(v.title)}" placeholder="Short sleeve t-shirt" />
        <p class="pd-error" hidden>Title can't be blank</p>
        <label class="pd-label">Description</label>
        <div class="pd-editor"><div class="pd-toolbar">${ic('text-format')}<button class="pd-para">Paragraph${ic('chevron-down')}</button><span class="pd-sep"></span>${['bold', 'italic', 'underline', 'text-color', 'align', 'link', 'image', 'play', 'table', 'list', 'list-num', 'outdent', 'indent', 'clear'].map(n => `<button class="pd-tool" aria-label="${n}" data-icon="${n}"></button>`).join('')}<button class="pd-tool pd-code" aria-label="Show HTML" data-icon="code"></button></div>
          <div class="pd-text" contenteditable="true" data-f="description">${e(v.description)}</div></div>
        <label class="pd-label">Media</label>
        <div class="pd-media">${v.image ? `<img src="${e(v.image)}" alt="${e(v.title)}" /><button type="button" class="pd-rm" aria-label="Remove media">×</button>` : ''}<button type="button" class="pd-add" aria-label="${v.image ? 'Replace media' : 'Add media'}" data-icon="plus"></button>
          <input type="hidden" data-f="image" value="${e(v.image)}" /><input type="file" class="pd-file" accept="image/*" hidden /></div>
        <div class="pd-label-row"><label class="pd-label">Category</label>${isLamp ? '<span class="pd-suggest">1 suggestion</span>' : ''}</div>
        ${isLamp ? sel('Desk Lamps <span class="muted">in Lamps</span>', 'wide') : `<label class="pd-select pd-field wide"><input data-f="category" value="${e(v.category)}" placeholder="Choose a product category" /></label>`}
        <p class="pd-help">Sets tax rates and adds metafields that improve search, filters and selling across channels</p>
      </div>
      <h2 class="pd-h2">Price</h2>
      <div class="sc pd-card pd-price"><label class="pd-money"><span>$</span><input data-f="price" inputmode="decimal" value="${v.price === '' ? '' : Number(v.price).toFixed(2)}" placeholder="0.00" /></label>
        <div class="pd-pills">${pill('Compare-at')}${pill('Unit price')}${pill('Charge tax', 'Yes')}${pill('Cost per item')}<span class="pd-chev">${ic('chevron-down')}</span></div></div>
      <div class="sc pd-card pd-inv"><div class="pd-cardhead"><h3>Inventory</h3><span class="pd-tlabel">Inventory tracked ${toggle(true)}</span></div>
        <div class="pd-loc"><div class="pd-loc-row th"><span>Locations</span><span><u>Unavailable</u></span><span><u>Committed</u></span><span><u>Available</u></span><span><u>On hand</u></span></div>
          <div class="pd-loc-row"><span>Shop location</span><span>0</span><span>0</span><span class="pd-avail">${v.inventory}</span><span><input class="pd-onhand" data-f="inventory" type="number" value="${v.inventory}" aria-label="On hand" /></span></div>
          <a class="pd-loc-foot" href="#">View adjustment history</a></div>
        <div class="pd-pills">${pill('SKU')}${pill('Barcodes')}${pill('Sell when out of stock', 'Off')}<span class="pd-chev">${ic('chevron-down')}</span></div></div>
      <div class="sc pd-card pd-ship"><div class="pd-cardhead"><h3>Shipping</h3><span class="pd-tlabel">Physical product ${toggle(true)}</span></div>
        <div class="pd-ship-row"><span class="pd-strong">Package when shipped alone</span>${sel(`${ic('package')}Store default <span class="dot">·</span><span class="muted">Sample box - 8.6 × 5.4 × 1.6 in, 0 lb</span>`, 'pkg')}</div>
        <div class="pd-ship-row"><span>Packed product size ${ic('info')}</span><span class="pd-dims"><label class="pd-in"><i>L</i><input value="0.0" /></label><b>×</b><label class="pd-in"><i>W</i><input value="0.0" /></label><b>×</b><label class="pd-in"><i>H</i><input value="0.0" /></label>${sel('in', 'unit')}</span></div>
        <div class="pd-ship-row"><span>Weight ${ic('info')}</span><span class="pd-dims"><label class="pd-in wide"><input value="0.0" /></label>${sel('lb', 'unit')}</span></div>
        <div class="pd-pills">${pill('Ships to', '1 market')}${pill('Country of origin')}${pill('HS Code')}<span class="pd-chev">${ic('chevron-down')}</span></div></div>
      <h2 class="pd-h2">Variants</h2>
      <div class="sc pd-card pd-variants"><button class="pd-addopt">${ic('plus-circle')}Add options like size or color</button></div>
      ${isLamp ? `<h2 class="pd-h2">Category metafields <span class="pd-h2-sub">Desk Lamps <span>in Lamps</span></span></h2>
      <div class="pd-suggest-surface"><div class="pd-suggest-head"><span>${ic('sparkle')}1 suggestion available</span><button class="pd-accept">Accept</button></div>
        <div class="sc pd-card pd-meta">${meta.map(([k, m]) => `<div class="pd-meta-row"><span>${k}</span><span class="pd-chip">${m}</span><button class="pd-chip-add" aria-label="Add ${k}" data-icon="plus"></button></div>`).join('')}
          <div class="pd-tags">${tags.map(t => `<button class="pd-tag">+ ${t}</button>`).join('')}</div></div></div>` : ''}
      <div class="pd-h2 pd-h2-row"><h2>Product metafields</h2><span><button class="pd-link-btn">View all</button><button class="btn-tint g">Add definition</button></span></div>
      <div class="sc pd-card pd-pm"><p>No metafields pinned</p><div class="pd-tags"><button class="pd-tag">+ Disclosures</button></div></div>
      <div class="pd-h2 pd-h2-row"><h2>Search engine listing</h2><button class="pd-edit" aria-label="Edit" data-icon="edit"></button></div>
      <div class="sc pd-card pd-seo">${isNew ? '<p class="muted">Add a title and description to see how this product might appear in a search engine listing</p>' : `<p class="s1">My Store</p><p class="s2">https://my-store.myshopify.com › products › ${e(p.id)}</p>
        <p class="s3">${e(v.title)}</p><p class="s4">${e(v.description)}</p><p class="s5">${Store.money(Number(v.price) || 0)} USD</p>`}</div>
      ${isNew ? '' : '<div class="pd-danger"><button class="btn-critical" id="deleteProduct">Delete product</button></div>'}
    </div>
    <aside class="pd-side">
      <label class="pd-label">Status</label>${nsel('status', v.status, ['Active', 'Draft', 'Archived'])}
      <hr />
      <div class="pd-side-head"><h3>Publishing</h3><button aria-label="Manage publishing" data-icon="adjust"></button></div>
      <p class="pd-channels">${ic('channels')}All channels</p>
      <hr />
      <h3>Sales</h3><p class="pd-muted-p">${p && Store.get().orders.some(o => o.items.some(it => it.product === p.id)) ? 'This product has sales in the last 90 days' : 'No recent sales of this product'}</p><a class="pd-blue" href="#analytics">View details</a>
      <hr />
      <div class="pd-side-head"><h3>Product organization ${ic('info')}</h3></div>
      <label class="pd-label">Type</label>${field('type', v.type, 'None')}
      <label class="pd-label">Vendor</label>${field('vendor', v.vendor)}
      <div class="pd-side-head small"><label class="pd-label">Collections</label><button aria-label="Add collection" data-icon="plus-circle"></button></div>
      <div class="pd-chips"><span class="pd-cchip">Home page <button aria-label="Remove" data-icon="x-small"></button></span></div>
      <label class="pd-label">Tags</label>
      <div class="pd-chips"><span class="pd-cchip">${ic('plus-circle')}Add tags</span></div>
      <hr class="tight" />
      <div class="pd-side-head small theme"><label class="pd-label">Theme template</label><button aria-label="Preview template" data-icon="view"></button></div>
      ${sel('Default product')}
    </aside>
  </div>`;
  };
})();
