// Product detail page (live: /products/<id> for Nimbus Arc Lamp, 1920x945, 2026-11-28; DESIGN.md "Product page").
// Main column x516 w760, side column x1324 w280. Store data is the dev store's own product.
(() => {
  const CDN = 'https://shopify-assets.shopifycdn.com/shopifycloud/web/assets/v1/vite/client/en/assets/';
  const ic = n => `<span class="ic" data-icon="${n}"></span>`;
  const sel = (value, cls = '') => `<button type="button" class="pd-select ${cls}"><span>${value}</span>${ic('select')}</button>`;
  const pill = (label, extra = '') => `<button type="button" class="pd-pill">${label}${extra ? `<span class="pd-pill-badge">${extra}</span>` : ''}</button>`;
  const toggle = on => `<span class="pd-toggle${on ? ' on' : ''}" role="switch" aria-checked="${on}"></span>`;
  const meta = [['Color', '<span class="pd-swatch"></span>Beige'], ['Light temperature', 'Warm white'], ['Mounting type', 'Tabletop'], ['Power source', 'Rechargeable'], ['Battery type', '<span class="pd-spark">✦</span>Rechargeable']];
  const tags = ['Light color', 'Bulb size', 'Battery size', 'Material', 'Furniture/Fixture material', 'Bulb cap type', 'Bulb type', 'Energy efficiency class', 'Glazing material', 'Lighting features', 'Switch control type'];

  window.renderProduct = () => `
  <div class="pd-bar">
    <div class="pd-crumbs"><a class="pd-back" href="#products" aria-label="Back to products">${ic('chevron-left')}</a>
      <a class="pd-crumb" href="#products">${ic('product')}Products</a><span class="pd-crumb-sub"><span>/</span>Nimbus Arc Lamp</span></div>
    <div class="lp-actions"><button class="btn-white b13"><span class="lead" data-icon="view"></span>View as</button><button class="btn-white b13">Preview</button><button class="btn-white b13">Share</button>
      <button class="btn-white b13 more">More actions<span data-icon="chevron-down"></span></button>
      <span class="pd-pager"><button aria-label="Previous product" data-icon="chevron-up"></button><button aria-label="Next product" data-icon="chevron-down"></button></span></div>
  </div>
  <div class="pd">
    <div class="pd-main">
      <h1 class="pd-title">Nimbus Arc Lamp <span class="badge-success">Active</span></h1>
      <div class="sc pd-card pd-details">
        <label class="pd-label">Title</label><input class="pd-input" value="Nimbus Arc Lamp" />
        <label class="pd-label">Description</label>
        <div class="pd-editor"><div class="pd-toolbar">${ic('text-format')}<button class="pd-para">Paragraph${ic('chevron-down')}</button><span class="pd-sep"></span>${['bold', 'italic', 'underline', 'text-color', 'align', 'link', 'image', 'play', 'table', 'list', 'list-num', 'outdent', 'indent', 'clear'].map(n => `<button class="pd-tool" aria-label="${n}" data-icon="${n}"></button>`).join('')}<button class="pd-tool pd-code" aria-label="Show HTML" data-icon="code"></button></div>
          <div class="pd-text" contenteditable="true">Fictional rechargeable ambient desk lamp</div></div>
        <label class="pd-label">Media</label>
        <div class="pd-media"><img src="assets/nimbus-arc-lamp.png" alt="Nimbus Arc Lamp" /><button class="pd-add" aria-label="Add media" data-icon="plus"></button></div>
        <div class="pd-label-row"><label class="pd-label">Category</label><span class="pd-suggest">1 suggestion</span></div>
        ${sel('Desk Lamps <span class="muted">in Lamps</span>', 'wide')}
        <p class="pd-help">Sets tax rates and adds metafields that improve search, filters and selling across channels</p>
      </div>
      <h2 class="pd-h2">Price</h2>
      <div class="sc pd-card pd-price"><label class="pd-money"><span>$</span><input value="89.00" /></label>
        <div class="pd-pills">${pill('Compare-at')}${pill('Unit price')}${pill('Charge tax', 'Yes')}${pill('Cost per item')}<span class="pd-chev">${ic('chevron-down')}</span></div></div>
      <div class="sc pd-card pd-inv"><div class="pd-cardhead"><h3>Inventory</h3><span class="pd-tlabel">Inventory tracked ${toggle(true)}</span></div>
        <div class="pd-loc"><div class="pd-loc-row th"><span>Locations</span><span><u>Unavailable</u></span><span><u>Committed</u></span><span><u>Available</u></span><span><u>On hand</u></span></div>
          <div class="pd-loc-row"><span>Shop location</span><span>0</span><span>0</span><span>0</span><span>0</span></div>
          <a class="pd-loc-foot" href="#">View adjustment history</a></div>
        <div class="pd-pills">${pill('SKU')}${pill('Barcodes')}${pill('Sell when out of stock', 'Off')}<span class="pd-chev">${ic('chevron-down')}</span></div></div>
      <div class="sc pd-card pd-ship"><div class="pd-cardhead"><h3>Shipping</h3><span class="pd-tlabel">Physical product ${toggle(true)}</span></div>
        <div class="pd-ship-row"><span class="pd-strong">Package when shipped alone</span>${sel(`${ic('package')}Store default <span class="dot">·</span><span class="muted">Sample box - 8.6 × 5.4 × 1.6 in, 0 lb</span>`, 'pkg')}</div>
        <div class="pd-ship-row"><span>Packed product size ${ic('info')}</span><span class="pd-dims"><label class="pd-in"><i>L</i><input value="0.0" /></label><b>×</b><label class="pd-in"><i>W</i><input value="0.0" /></label><b>×</b><label class="pd-in"><i>H</i><input value="0.0" /></label>${sel('in', 'unit')}</span></div>
        <div class="pd-ship-row"><span>Weight ${ic('info')}</span><span class="pd-dims"><label class="pd-in wide"><input value="0.0" /></label>${sel('lb', 'unit')}</span></div>
        <div class="pd-pills">${pill('Ships to', '1 market')}${pill('Country of origin')}${pill('HS Code')}<span class="pd-chev">${ic('chevron-down')}</span></div></div>
      <h2 class="pd-h2">Variants</h2>
      <div class="sc pd-card pd-variants"><button class="pd-addopt">${ic('plus-circle')}Add options like size or color</button></div>
      <h2 class="pd-h2">Category metafields <span class="pd-h2-sub">Desk Lamps <span>in Lamps</span></span></h2>
      <div class="pd-suggest-surface"><div class="pd-suggest-head"><span>${ic('sparkle')}1 suggestion available</span><button class="pd-accept">Accept</button></div>
        <div class="sc pd-card pd-meta">${meta.map(([k, v]) => `<div class="pd-meta-row"><span>${k}</span><span class="pd-chip">${v}</span><button class="pd-chip-add" aria-label="Add ${k}" data-icon="plus"></button></div>`).join('')}
          <div class="pd-tags">${tags.map(t => `<button class="pd-tag">+ ${t}</button>`).join('')}</div></div></div>
      <div class="pd-h2 pd-h2-row"><h2>Product metafields</h2><span><button class="pd-link-btn">View all</button><button class="btn-tint g">Add definition</button></span></div>
      <div class="sc pd-card pd-pm"><p>No metafields pinned</p><div class="pd-tags"><button class="pd-tag">+ Disclosures</button></div></div>
      <div class="pd-h2 pd-h2-row"><h2>Search engine listing</h2><button class="pd-edit" aria-label="Edit" data-icon="edit"></button></div>
      <div class="sc pd-card pd-seo"><p class="s1">My Store</p><p class="s2">https://caudx9-if.myshopify.com › products › nimbus-arc-lamp</p>
        <p class="s3">Nimbus Arc Lamp</p><p class="s4">Fictional rechargeable ambient desk lamp</p><p class="s5">$89.00 USD</p></div>
    </div>
    <aside class="pd-side">
      <label class="pd-label">Status</label>${sel('Active')}
      <hr />
      <div class="pd-side-head"><h3>Publishing</h3><button aria-label="Manage publishing" data-icon="adjust"></button></div>
      <p class="pd-channels">${ic('channels')}All channels</p>
      <hr />
      <h3>Sales</h3><p class="pd-muted-p">No recent sales of this product</p><a class="pd-blue" href="#analytics">View details</a>
      <hr />
      <div class="pd-side-head"><h3>Product organization ${ic('info')}</h3></div>
      <label class="pd-label">Type</label>${sel('<span class="muted">None</span>')}
      <label class="pd-label">Vendor</label>${sel('My Store')}
      <div class="pd-side-head small"><label class="pd-label">Collections</label><button aria-label="Add collection" data-icon="plus-circle"></button></div>
      <div class="pd-chips"><span class="pd-cchip">Home page <button aria-label="Remove" data-icon="x-small"></button></span></div>
      <label class="pd-label">Tags</label>
      <div class="pd-chips"><span class="pd-cchip">${ic('plus-circle')}Add tags</span></div>
      <hr class="tight" />
      <div class="pd-side-head small theme"><label class="pd-label">Theme template</label><button aria-label="Preview template" data-icon="view"></button></div>
      ${sel('Default product')}
    </aside>
  </div>`;
})();
