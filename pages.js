// Section pages other than Home and Products. Positions are live's at 1920x945 (DESIGN.md "Section pages");
// Growth, Analytics, Metaobjects and Finance are look-alike builds (deep pages, see DESIGN.md).
const CDN = 'https://shopify-assets.shopifycdn.com/shopifycloud/web/assets/v1/vite/client/en/assets/';
const I = (name, extra = '') => `<span class="ic ${extra}" data-icon="${name}"></span>`;
const head = (iconName, title, actions = '') => `
  <div class="lp-head"><div class="lp-title"><span class="lp-ico" data-icon="${iconName}"></span><h1>${title}</h1></div>
  <div class="lp-actions">${actions}</div></div>`;
const white = (label, lead) => `<button class="btn-white b13">${lead ? `<span class="lead" data-icon="${lead}"></span>` : ''}${label}</button>`;
const dark = (label, href = '#') => `<a class="btn-primary" href="${href}">${label}</a>`;
const flatChart = (labels, w = 1300, h = 200) => {
  const step = (w - 60) / (labels.length - 1);
  return `<svg class="chart" viewBox="0 0 ${w} ${h + 30}" preserveAspectRatio="none" aria-hidden="true">
    ${[0, 1, 2].map(i => `<line x1="40" x2="${w}" y1="${10 + i * h / 2}" y2="${10 + i * h / 2}" stroke="#ebebeb"/>`).join('')}
    ${['$10', '$5', '$0'].map((t, i) => `<text x="30" y="${14 + i * h / 2}" text-anchor="end">${t}</text>`).join('')}
    <line x1="50" x2="${w * 0.95}" y1="${10 + h}" y2="${10 + h}" stroke="#13acf0" stroke-width="2"/>
    <line x1="${w * 0.95}" x2="${w - 10}" y1="${10 + h}" y2="${10 + h}" stroke="#13acf0" stroke-width="2" stroke-dasharray="2 4"/>
    ${labels.map((t, i) => `<text x="${50 + i * step}" y="${h + 30}" text-anchor="middle">${t}</text>`).join('')}
  </svg>`;
};

// Analytics with sales (ours, ASSUMED look): daily totals for the last 30 days as a line on the flat chart's grid.
const salesChart = (orders, w, h, average = false) => {
  const days = 30, end = new Date(); end.setHours(0, 0, 0, 0);
  const sums = Array(days).fill(0), counts = Array(days).fill(0);
  orders.forEach(o => { const d = new Date(o.created); d.setHours(0, 0, 0, 0); const i = days - 1 - Math.round((end - d) / 864e5); if (i >= 0 && i < days) { sums[i] += o.total; counts[i]++; } });
  const buckets = average ? sums.map((v, i) => counts[i] ? v / counts[i] : 0) : sums;
  const top = Math.max(...buckets, 1), nice = 10 ** Math.floor(Math.log10(top)), max = Math.ceil(top / nice) * nice;
  const x = i => 50 + i * (w - 60) / (days - 1), y = v => 10 + h - v / max * h;
  const label = i => { const d = new Date(end); d.setDate(d.getDate() - (days - 1 - i)); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  const short = v => v >= 1000 ? '$' + (v / 1000).toFixed(v >= 10000 ? 0 : 1) + 'K' : '$' + Math.round(v);
  return `<svg class="chart" viewBox="0 0 ${w} ${h + 30}" preserveAspectRatio="none" aria-hidden="true">
    ${[0, 1, 2].map(i => `<line x1="40" x2="${w}" y1="${10 + i * h / 2}" y2="${10 + i * h / 2}" stroke="#ebebeb"/>`).join('')}
    ${[max, max / 2, 0].map((t, i) => `<text x="30" y="${14 + i * h / 2}" text-anchor="end">${short(t)}</text>`).join('')}
    <path d="M${x(0)} ${10 + h} ${buckets.map((v, i) => `L${x(i)} ${y(v)}`).join(' ')} L${x(days - 1)} ${10 + h}Z" fill="rgba(19, 172, 240, .08)"/>
    <polyline points="${buckets.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="#13acf0" stroke-width="2" stroke-linejoin="round"/>
    ${[0, 5, 10, 15, 20, 25, 29].map(i => `<text x="${x(i)}" y="${h + 30}" text-anchor="middle">${label(i)}</text>`).join('')}
  </svg>`;
};
const THEMES = [['Horizon', '#2f3a40', '#d9d4cc'], ['Tinker', '#3b2f26', '#efe9e1'], ['Dwell', '#7a6455', '#f3eee7'], ['Savor', '#c4161c', '#f6f2ee'], ['Atelier', '#5b4636', '#faf8f5']];
const PAGES = {
  // Online Store: live draws this inside an embedded app frame that can't be measured; look-alike from screenshots.
  'online-store': () => `<div class="lp-head"><div class="lp-title"><img class="os-appicon" src="https://cdn.shopify.com/s/files/applications/650f1a14fa979ec5c74d063e968411d4_512x512.png?v=1688746271" alt="" width="18" height="18" /><h1>Online Store</h1></div>
    <div class="lp-actions"><button class="btn-white b13"><span class="lead" data-icon="lock"></span>Private<span data-icon="chevron-down"></span></button>${white('Preview store')}<button class="btn-white b13 icon-only" aria-label="More">•••</button></div></div>
    <div class="os">
      <div class="os-theme"><div class="os-bar">Welcome to our store</div>
        <div class="os-nav"><b>My Store</b><span class="on">Home</span><span>Catalog</span><span>Contact</span><span class="os-nav-ic">${I('search')}${I('person')}${I('cart')}</span></div>
        <div class="os-hero"><div class="os-sun"></div><div class="os-hills"></div><p>Browse our latest products</p><span class="os-shop">Shop all</span></div>
        <div class="os-foot"><div><h2>my-store.myshopify.com</h2><p>Horizon · Added: Nov 16 at 6:44 pm</p></div>
          <button class="os-launch">${I('store')}Add business details to launch store${I('chevron-right')}</button>
          <span class="os-edit"><button class="btn-white b13">Edit theme</button><button class="os-dots" aria-label="More">•••</button></span></div></div>
      <div class="sc os-roll"><div><h3>Schedule changes to your online store</h3><p>Plan theme changes for launches, limited-time events or A/B tests, and release them together with discounts, catalogs and checkout updates. <b>Learn more</b></p><button class="btn-tint g">Try Rollouts</button></div><div class="os-roll-art"><span class="os-clock">00 : 00</span></div></div>
      <div class="os-disc"><h2>Discover themes</h2><span><button class="btn-tint g">Visit Theme Store</button><button class="btn-tint g">Import<span data-icon="chevron-down"></span></button><button class="btn-tint g"><span data-icon="plus"></span>New</button></span></div>
      <div class="os-grid">${THEMES.map(([n, a, b]) => `<div class="os-card"><div class="os-thumb" style="--a:${a};--b:${b}"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="os-meta"><div><b>${n}</b><span>by Shopify</span></div><button class="btn-tint g">Add</button></div></div>`).join('')}
        <div class="os-card"><div class="sc os-more"><h3>Explore more themes</h3><p>Browse professionally designed free and paid themes</p><button class="btn-tint g">Visit Theme Store</button></div></div></div>
      <p class="os-learn">Learn more about <u>themes</u></p>
    </div>`,

  orders: () => `${head('order', 'Orders')}
    <div class="empty-card" style="--pt:36px;--pb:80px">
      <img src="${CDN}empty-state-orders-2a761ed3313c.svg" alt="" width="226" height="226" />
      <h2>Your orders will show here</h2>
      <p>This is where you'll fulfil orders, take payments and follow each order's progress.</p>
      ${dark('Create order', '#drafts').replace('btn-primary', 'btn-primary b600')}
    </div>
    <a class="learn" href="#">Learn more about orders</a>`,

  discounts: () => `${head('discount', 'Discounts', `<button class="btn-tint">Export</button>${dark('Create discount')}`)}
    <div class="empty-card" style="--pt:20px;--pb:64px">
      <img src="${CDN}empty-state-discount-8a97f868909a.svg" alt="" width="226" height="226" />
      <h2>Manage discounts and promotions</h2>
      <p>Set up discount codes and automatic discounts that apply at checkout. Discounts also work with compare-at prices.</p>
      ${dark('Create discount').replace('btn-primary', 'btn-primary b600')}
    </div>
    <a class="learn" href="#">Learn more about discounts</a>`,

  customers: () => `${head('person', 'Customers', white('Export') + white('Import') + dark('Add customer'))}
    <div class="segment-box"><input placeholder="Describe your segment" aria-label="Describe your segment" /><button class="seg-toggle" aria-label="Show editor" data-icon="chevron-down"></button></div>
    <div class="filter-card"><label class="filter-search">${I('search')}<input placeholder="Search customers" /></label><button class="cols-btn" aria-label="Edit columns" data-icon="layout-columns-3"></button></div>
    <div class="table-empty">${I('search')}<h2>No customers match this segment criteria</h2><p>Try editing the segment to view matching customers</p></div>`,

  markets: () => `${head('markets', 'Markets', white('Graph view', 'graph') + dark('Create market'))}
    <div class="m-surface">
      <div class="m-filters"><button class="m-iconbtn" aria-label="Show markets tree" data-icon="sidebar-expand"></button>
        <label class="m-search">${I('search')}<input placeholder="Search in all markets" /></label>
        <button class="m-iconbtn" aria-label="Filter" data-icon="filter"></button><button class="m-iconbtn" aria-label="Sort" data-icon="sort"></button></div>
      <div class="m-row m-th"><span>Market ${I('arrow-up', 'tiny')}</span><span>Status</span><span>Includes</span><span>Customizations</span><span></span></div>
      <div class="m-row"><span class="m-name">${I('globe')}United States</span><span><span class="badge-success">Active</span></span><span class="m-inc"><img src="${CDN}us-1864410817d5.svg" alt="" width="22" height="16.5" />United States</span><span><button class="m-iconbtn" aria-label="Shipping" data-icon="truck"></button></span><span></span></div>
      <div class="m-row m-cta"><span class="m-name">${I('globe-plus')}Create International Market <span class="m-plus" data-icon="plus"></span></span><span></span><span></span><span></span><span class="right"><button class="m-iconbtn" aria-label="Dismiss" data-icon="x"></button></span></div>
    </div>`,

  metaobjects: () => `${head('content', 'Metaobjects', white('Manage') + dark('Add definition'))}
    <div class="mo-grid">
      <div class="mo-card"><h3>Available on storefront</h3><p>4 entries</p><span class="mo-dot"></span></div>
      <div class="mo-card"><h3>Web pages</h3><p>0 entries</p></div>
      <div class="mo-card mo-recent"><h3>Recent entries</h3>
        ${[['Rechargeable', 'Power source'], ['Tabletop', 'Mounting type'], ['Warm white', 'Light temperature']].map(([a, b]) => `<div class="mo-entry">${I('metaobject')}<span>${a}</span><span class="mo-type">${b}</span></div>`).join('')}
        <div class="mo-entry"><span class="mo-dot sm"></span><span>Beige</span><span class="mo-type">Color</span></div>
        <a class="mo-all" href="#">View all 6 entries</a></div>
      <div class="mo-card"><h3>Active</h3><p>6 entries</p><span class="mo-dot"></span></div>
      <div class="mo-card"><h3>Draft</h3><p>0 entries</p></div>
    </div>
    <div class="filter-card"><button class="view-select">Custom<span data-icon="select"></span></button><label class="filter-search">${I('search')}<input placeholder="Searching in metaobject definitions..." /></label><button class="cols-btn" data-icon="layout-columns-3"></button><button class="cols-btn" data-icon="view"></button></div>
    <div class="table-empty"><h2>No definitions found</h2><p>Try changing the filters or search term</p></div>`,

  finance: () => `<div class="fin-top">${white('Pay bills')}<button class="btn-white b13 more">Documents<span data-icon="chevron-down"></span></button></div>
    <div class="fin">
      <div class="fin-main">
        <h1 class="fin-title">Finance</h1>
        <h2 class="fin-h2">Payout balance ${I('info', 'muted')}</h2>
        <div class="sc fin-bal"><div><p class="fin-amt">$0.00</p><a class="fin-link" href="#payouts">View payouts</a></div>
          <div class="fin-cur"><span><img src="${CDN}us-1864410817d5.svg" alt="" width="20" height="16" />USD</span><b>$0.00</b></div></div>
        <div class="sc fin-empty"><img src="${CDN}empty-state-finance-dc5ec072d1d1.png" alt="" width="237" height="158" />
          <h2>Start getting paid</h2><p>Turn on Shopify Payments to take card payments, and open a Shopify Balance account for payouts and business spending.</p>${dark('Activate Shopify Payments')}</div>
        <div class="fin-legal"><p>Shopify is a commerce company, not a bank. Banking services are provided by partner banks and payment companies.</p>
          <p>Balance rewards are variable and may change. They are paid monthly into your Balance account.</p>
          <p>Learn more about <a href="#">Shopify Finance</a></p></div>
      </div>
      <aside class="fin-side"><h2>Taxes</h2><a class="fin-row" href="#">Set up tax collection${I('chevron-right')}</a>
        <h2>Tools</h2><a class="fin-tool" href="#"><b>Install Bill Pay</b><span>Schedule and pay bills to any vendor</span></a></aside>
    </div>`,

  growth: () => `${head('gauge', 'Growth')}
    <div class="gr-banner"><div><h2>Run your marketing on autopilot</h2><p>Campaign Autopilot promotes your products on the top channels and keeps tuning the plan while you stay in control.</p>
      <div class="gr-btns">${dark('Get started')}<button class="btn-tint g">Learn more</button></div></div>
      <img src="${CDN}autopilot-automatic-campaigns-c92427ca4838.png" alt="" /><button class="gr-x" aria-label="Dismiss" data-icon="x"></button></div>
    <div class="gr-bar"><h2>Marketing performance</h2><div><button class="btn-tint g pill">${I('calendar16')}Last 30 days${I('chevron-down')}</button><a class="gr-link" href="#">View details</a></div></div>
    <div class="sc gr-card"><h3>Sales attributed to marketing</h3><p class="big">$0.00 <span>—</span></p>
      ${flatChart(['Oct 29', 'Oct 31', 'Nov 2', 'Nov 4', 'Nov 6', 'Nov 8', 'Nov 10', 'Nov 12', 'Nov 14', 'Nov 16', 'Nov 18', 'Nov 20', 'Nov 22', 'Nov 24', 'Nov 26'], 1620, 220)}
      <div class="legend"><span><i></i>Oct 29 – Nov 28, 2026</span><span><i class="alt"></i>Sep 28 – Oct 28, 2026</span></div></div>
    <div class="sc gr-card short"><h3>Sessions by traffic type</h3><p class="nodata">No data for this date range</p></div>
    <h2 class="gr-sec">Campaign Autopilot</h2>`,

  analytics: () => `${head('chart-vertical', 'Analytics <span class="an-sub">Refreshed today at 5:14 AM</span>', `<button class="btn-white b13 icon-only" aria-label="More">•••</button><button class="btn-white b13 more">Try targets<span data-icon="chevron-down"></span></button>${dark('New exploration')}`)}
    <div class="an-pills"><button class="btn-tint g pill">${I('calendar16')}${Store.get().orders.length ? 'Last 30 days' : 'Today'}${I('chevron-down')}</button><button class="btn-tint g pill">${I('calendar16')}Nov 27, 2026${I('chevron-down')}</button><button class="btn-tint g pill">$ USD $</button></div>
    <div class="an-kpis">${[['Gross sales', Store.money(Store.get().orders.reduce((t, o) => t + o.sub, 0))], ['Returning customer rate', '—'], ['Orders fulfilled', String(Store.get().orders.filter(o => o.fulfilled).length)], ['Orders', String(Store.get().orders.length)]].map(([a, b]) => `<div class="sc an-kpi"><h3>${a}</h3><p>${b}</p><span class="spark"></span></div>`).join('')}</div>
    <div class="an-row1"><div class="sc an-chart"><h3>Total sales over time</h3><p class="big">${Store.money(Store.sales())}</p>
      ${Store.get().orders.length ? salesChart(Store.get().orders, 1060, 220) : flatChart(['12 AM', '2 AM', '4 AM', '6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM'], 1060, 220)}
      <div class="legend">${Store.get().orders.length ? '<span><i></i>Last 30 days</span>' : '<span><i></i>Nov 28, 2026</span><span><i class="alt"></i>Nov 27, 2026</span>'}</div></div>
      <div class="sc an-break"><h3>Total sales breakdown</h3>${(() => { const os = Store.get().orders, g = os.reduce((t, o) => t + o.sub, 0), d = os.reduce((t, o) => t + o.off, 0); const v = { 'Gross sales': g, Discounts: -d, 'Net sales': g - d, 'Total sales': g - d }; return ['Gross sales', 'Discounts', 'Sales reversals', 'Net sales', 'Shipping charges', 'Return fees', 'Taxes', 'Total sales'].map(t => `<div class="an-line"><a href="#">${t}</a><b>${(v[t] || 0) < 0 ? '−' + Store.money(-v[t]) : Store.money(v[t] || 0)}</b><span>—</span></div>`); })().join('')}</div></div>
    <div class="an-row2"><div class="sc an-small"><h3>Total sales by sales channel</h3><p class="nodata">No data for this date range</p></div>
      ${(() => { const os = Store.get().orders; return os.length ? `<div class="sc an-small"><h3>Average order value over time</h3><p class="big">${Store.money(Store.sales() / os.length)}</p>${salesChart(os, 560, 90, true)}</div>` : `<div class="sc an-small"><h3>Average order value over time</h3><p class="big">—</p>${flatChart(['12 AM', '3 AM', '6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM'], 560, 90)}</div>`; })()}
      <div class="sc an-small"><h3>Total sales by product</h3>${(() => { const by = {}; Store.get().orders.forEach(o => o.items.forEach(it => { by[it.product] = (by[it.product] || 0) + it.price * it.qty; })); const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5); return top.length ? top.map(([id, v]) => `<div class="an-line"><a href="#product/${id}">${Store.esc((Store.product(id) || { title: 'Deleted product' }).title)}</a><b>${Store.money(v)}</b><span></span></div>`).join('') : '<p class="nodata">No data for this date range</p>'; })()}</div></div>`,
};

// Sub-pages and channels we have not studied get a plain page with their own title (ASSUMED look-alike).
const SIMPLE_ICONS = { 'online-store': 'product', agentic: 'product', settings: 'settings' };
// Products sub-pages that reuse live's table (no metrics strip; filter card y73, header row y121).
const listTable = (cols, head, rows) => `
  <div class="filter-card lt-filter"><button class="view-select">All<span data-icon="select"></span></button><label class="filter-search">${I('search')}<input placeholder="Search and filter" /></label><button class="cols-btn" aria-label="Edit columns" data-icon="layout-columns-3"></button></div>
  <div class="tbl lt"><div class="tr th" style="grid-template-columns:${cols}">${head}</div>${rows.map(r => `<div class="tr" style="grid-template-columns:${cols}">${r}</div>`).join('')}</div>`;
const CB = '<span class="c-check"><span class="cb"></span></span>';
const LISTS = {
  collections: () => head('collection', 'Collections', dark('Add collection')) + listTable('36px 48px 392fr 392fr 400fr 392fr',
    `${CB}<span></span><span>Title</span><span class="right p6">Products</span><span>Conditions</span><span class="right p30">Sales channels</span>`,
    [`${CB}<span class="c-img"><span class="thumb-empty">${I('image')}</span></span><span class="p-name">Home page</span><span class="right p6">1</span><span></span><span class="right p30">1</span>`]),
  inventory: () => head('inventory', 'Inventory', white('Stock counts') + white('Export') + white('Import')) + listTable('36px 48px 394fr 197fr 197fr 197fr 197fr 197fr 197fr',
    `${CB}<span></span><span>Product</span><span>SKU</span><span class="right num">Unavailable</span><span class="right num">Committed</span><span class="right num">Available</span><span class="right num">On hand</span><span class="right num">Incoming</span>`,
    [`${CB}<span class="c-img"><img class="thumb" src="assets/nimbus-arc-lamp.png" alt="" /></span><span class="p-name">Nimbus Arc Lamp</span><span class="muted">No SKU</span>${'<span class="right numv">0</span>'.repeat(5)}`]),
};

// Empty-state sub-pages (live, 2026-11-28): art file, card top padding so the art lands at live's y, our own copy.
const EMPTIES = {
  drafts: ['order', 'Drafts', 'Create draft order', 'empty-state-orders-e08317223bd1.svg', 226, 36, 'Create orders and invoices by hand', 'Take orders by phone, email invoices to customers and collect payment with draft orders.', 'Learn more about creating draft orders'],
  'gift-cards': ['gift', 'Gift cards', 'Create gift card', 'empty-state-gift-cards-3c9e695f598a.svg', 226, 36, 'Start selling gift cards', 'Sell gift card products, or create gift cards and send them straight to customers.', 'Learn more about gift cards'],
  transfers: ['transfer', 'Transfers', 'Create transfer', 'empty-state-transfers-4dff0f6084a1.svg', 226, 36, 'Move inventory between locations', 'Move stock between your business locations and keep track of it.', 'Learn more about transfers'],
  'purchase-orders': ['receipt-dollar', 'Purchase orders', 'Create purchase order', 'empty-state-purchase-e6201a3ffbbe.svg', 226, 36, 'Manage your purchase orders', 'Track and receive stock you order from suppliers.', 'Learn more about purchase orders'],
  companies: ['store', 'Companies', 'Add company', 'empty-state-company-cecba1b2fb21.svg', 148, 36, 'Bring customization to your B2B business', 'Everything for B2B in one place. Add a company, then give it custom pricing, payment terms and permissions for each location.', 'Learn more about companies'],
  'blog-posts': ['content', 'Blog posts', 'Create blog post', 'empty-state-article-list-4bc34ecbc6e7.svg', 226, 36, 'Write a blog post', 'Share news, guides and stories with your customers.', 'Learn more about blog posts'],
};
for (const [key, [iconName, title, cta, art, size, pt, h, p, learn]] of Object.entries(EMPTIES)) {
  PAGES[key] = () => `${head(iconName, title, key === 'gift-cards' ? white('Export') + dark(cta) : dark(cta))}
    <div class="empty-card" style="--pt:${pt}px;--pb:80px">
      <img src="${CDN}${art}" alt="" width="${size}" height="${size}" />
      <h2>${h}</h2><p>${p}</p>${dark(cta).replace('btn-primary', 'btn-primary b600')}
    </div>
    <a class="learn" href="#">${learn}</a>`;
}

// More sub-pages read from live (2026-11-28; DESIGN.md "More sub-pages").
const searchOnly = ph => `<div class="filter-card lt-filter"><label class="filter-search so">${I('search')}<input placeholder="${ph}" /></label><button class="cols-btn" aria-label="Sort" data-icon="sort"></button></div>`;
const rowsTable = (cols, headHtml, rows, h) => `<div class="tbl lt"><div class="tr th" style="grid-template-columns:${cols}">${headHtml}</div>${rows.map(r => `<div class="tr" style="grid-template-columns:${cols};height:${h}px">${r}</div>`).join('')}</div>`;
Object.assign(PAGES, {
  'shipping-labels': () => `${head('package', 'Shipping labels')}
    <div class="sc sl-card"><div class="sl-copy"><h2>Everything you need to ship, included in your plan</h2>
      <ul>${[['discount', 'Discounted shipping labels from major carriers'], ['channels', 'Orders from every sales channel in one place'], ['order-batches', 'Pick, pack and ship many orders at once'], ['barcode', 'Scan items to check them before they ship'], ['shield-check-mark', 'Insurance included with every label']].map(([i, t]) => `<li>${I(i)}${t}</li>`).join('')}</ul>
      <button class="btn-tint g">Calculate rates</button></div>
      <img src="${CDN}empty-state-shipping-box-us-b98420e14399.png" alt="" width="392" height="402" /></div>
    <a class="learn" href="#">Learn more about buying shipping labels</a>`,
  'abandoned-checkouts': () => `${head('cart-abandoned', 'Abandoned checkouts <button class="btn-white b13 ac-filter">Incomplete<span data-icon="chevron-down"></span></button>')}
    <div class="sc ac-card"><div class="ac-top"><div><h2>Abandoned checkouts will show here</h2><p>See when customers add items to their cart but don't check out. You can also email customers a link back to their cart.</p></div>
      <img src="${CDN}abandoned-checkouts-empty-230c58195d01.svg" alt="" width="125" height="116" /></div>
      <div class="ac-foot"><h3>Recover sales with your abandoned checkout email</h3><p>An automated email is already set up for you. Review it and adjust the design, wording or recipients.</p><button class="btn-tint g">Review email</button></div></div>
    <a class="learn" href="#">Learn more about abandoned checkouts</a>`,
  segments: () => `${head('person-segment', 'Segments', dark('Create segment'))}${searchOnly('Search and filter')}
    ${rowsTable('36px 395fr 395fr 395fr 395fr 44px', `${CB}<span>Name</span><span class="right p6">% of customers</span><span>Last activity ${I('arrow-down')}</span><span>Created by</span><span></span>`,
      ['Customers who have purchased at least once', 'Email subscribers', 'Abandoned checkouts in the last 30 days', 'Customers who have purchased more than once', "Customers who haven't purchased"].map(n => `${CB}<span class="p-name">${n}</span><span class="right p6">0%</span><span>Created on Nov 16, 2026</span><span class="seg-by"><img src="${CDN}shopify-logo-6949ae594c2c.svg" alt="" width="20" height="20" />Shopify</span><span><button class="eye vis" aria-label="Actions" data-icon="menu-horizontal"></button></span>`), 38)}`,
  menus: () => `${head('content', 'Menus', white('URL redirects') + dark('Create menu'))}${searchOnly('Search and filter')}
    ${rowsTable('830fr 830fr', `<span class="pl12">Menu ${I('arrow-down')}</span><span>Menu items</span>`,
      [['Main menu', 'Home, Catalog, Contact'], ['Footer menu', 'Search, Your Privacy Choices'], ['Customer account main menu', 'Orders, Profile']].map(([a, b]) => `<span class="p-name pl12">${a}</span><span>${b}</span>`), 33)}`,
  files: () => `<div class="lp-head"><div class="lp-title"><span class="lp-ico" data-icon="file"></span><h1>Files</h1></div>
    <div class="lp-actions"><button class="btn-white b13 icon-only" aria-label="More">•••</button><button class="btn-white b13"><span class="lead" data-icon="folder-add"></span>New folder</button><a class="btn-primary" href="#files"><span data-icon="plus"></span>Files</a></div></div>
    <div class="filter-card files-filter"><button class="view-select">All<span data-icon="select"></span></button><label class="filter-search">${I('search')}<input placeholder="Search and filter" /></label><button class="cols-btn" data-icon="layout-columns-3"></button></div>
    ${rowsTable('36px 44px 339fr 272fr 272fr 272fr 272fr 72px', `${CB}<span></span><span>File name</span><span>Alt text</span><span>Date added ${I('arrow-down')}</span><span class="right p6">Size</span><span>References</span><span></span>`,
      [`${CB}<span class="c-img"><img class="thumb sm" src="assets/nimbus-arc-lamp.png" alt="" /></span><span class="p-name">nimbus-arc-lamp<span class="ext">.png</span></span><span></span><span>Nov 17 at 10:40 am</span><span class="right p6">1.66 MB</span><span>1 product${I('caret-down')}</span><span></span>`], 44)}`,
});

// Last sub-pages (live screenshots 2026-11-28; DESIGN.md "Last sub-pages"). Look-alike tier except the art,
// which is live's own file where one could be read.
const REPORTS = [['Sessions by location', 'Acquisition'], ['Sessions by referrer', 'Acquisition'], ['Sessions by social referrer', 'Acquisition'], ['Sessions over time', 'Acquisition'], ['Visitors over time', 'Acquisition'], ['Visitors right now', 'Acquisition'],
  ['Bounce rate over time', 'Behavior'], ['Checkout conversion rate over time', 'Behavior'], ['Conversion rate breakdown', 'Behavior'], ['Conversion rate over time', 'Behavior'], ['Customer behavior', 'Behavior'], ['Product recommendation conversions over time', 'Behavior'],
  ['Product recommendations with low engagement', 'Behavior'], ['Search conversions over time', 'Behavior'], ['Searches by search query', 'Behavior'], ['Searches with no clicks', 'Behavior'], ['Searches with no results', 'Behavior'], ['Sessions by device type', 'Behavior'],
  ['Sessions by landing page', 'Behavior'], ['Shop Campaign ROAS', 'Behavior'], ['Storefront agent assisted sessions', 'Behavior'], ['Storefront agent conversations and feedback', 'Behavior']];
const kpi = (a, b) => `<div class="sc an-kpi"><h3>${a}</h3><p>${b}</p><span class="spark"></span></div>`;
Object.assign(PAGES, {
  attribution: () => `${head('gauge', 'Attribution <button class="btn-white b13 ac-filter">Performance<span data-icon="select"></span></button>')}
    <div class="an-pills"><button class="btn-tint g pill">${I('calendar16')}Last 30 days${I('chevron-down')}</button><button class="btn-tint g pill">${I('calendar16')}Sep 28 – Oct 28, 2026${I('chevron-down')}</button>
      <span class="grow"></span><button class="btn-tint g pill">Last non-direct click${I('select')}</button><button class="btn-tint g pill">Marketing traffic${I('select')}</button></div>
    <div class="an-kpis">${kpi('Total sales', '$0.00') + kpi('Orders', '0') + kpi('Average order value', '—') + kpi('Sessions', '0')}</div>
    <div class="sc an-wide"><div class="an-wide-h"><h3>Top performing marketing channels</h3><a href="#">View all</a></div><p class="nodata">No data for this date range</p></div>
    <div class="sc an-wide"><div class="an-wide-h"><h3>Top performing marketing campaigns</h3><a href="#">View all</a></div><p class="nodata">No data for this date range</p></div>`,
  autopilot: () => `${head('gauge', 'Campaign Autopilot')}
    <div class="ap"><div class="ap-warn">${I('info')}<div><b>Complete your store setup to use Autopilot</b><p>Autopilot can't run campaigns yet. Finish the setup steps first, including removing your store password. <u>Set up with Sidekick</u></p></div></div>
      <div class="ap-grid"><div><h2>Autopilot is analyzing your store's <b>catalog, pricing, profit margins,</b> and <b>sales</b> history to find performance trends and new opportunities to grow.</h2>
        <h3>${I('clock-revert')}Activity</h3><ol class="ap-log"><li class="day">Today</li><li>Analyzing your sales in the last 30 days<span>5:59 AM</span></li><li>Analyzing your store's catalog and inventory<span>5:59 AM</span></li><li class="on">Autopilot is initializing<span>5:59 AM</span></li></ol></div>
        <aside class="ap-side"><h3>Configuration</h3><p>${I('globe')}Regions<span class="chip">United States</span></p><p>${I('language')}Languages<span class="chip">English</span></p>
          <p class="r"><span class="chip">+ Target return on ad spend</span></p><p class="r"><span class="chip">+ Customer acquisition cost</span></p><p>${I('lock')}Permissions<span class="chip">Manual approval${I('select')}</span></p>
          <h3 class="mt">Connect to a channel ${I('info')}<span class="grow"></span>${I('plus')}</h3></aside></div></div>`,
  campaigns: () => `${head('gauge', 'Campaigns')}
    <div class="sc ac-card cp-card"><div class="ac-top"><div><h2>Centralize your campaign tracking</h2><p>Create campaigns to measure how marketing drives your goals. Record online and offline touchpoints, add activity from many channels and follow the results.</p>
      <div class="gr-btns">${dark('Create campaign')}<button class="btn-tint g">Learn more</button></div></div><div class="cp-art"><span></span><i></i></div></div>
      <div class="ac-foot"><h3>Generate traffic with marketing apps</h3><p>Grow your audience on social platforms, collect leads with newsletter sign-ups and add chat.</p><button class="btn-tint g">Browse marketing apps</button></div></div>`,
  catalogs: () => `${head('markets', 'Catalogs', '<button class="btn-tint" disabled>Export</button><button class="btn-tint" disabled>Import</button>' + dark('Create catalog'))}
    <div class="empty-card" style="--pt:20px;--pb:28px"><img src="${CDN}empty-state-catalog-35a29b528192.svg" alt="" width="226" height="226" />
      <h2>Personalize buying with catalogs</h2><p>Offer custom products and prices to different customers with catalogs.</p>${dark('Create catalog').replace('btn-primary', 'btn-primary b600')}</div>
    <p class="learn plain">Learn more about <u>catalogs</u></p>`,
  rollouts: () => `${head('rollout', 'Rollouts')}
    <div class="ro"><div class="ro-copy"><h2>Schedule and test changes<br />to your online store</h2><p>Plan changes to themes, discounts, catalogs and checkout for launches, limited-time events or A/B tests. <b>Learn more</b></p>
      ${dark(`${'<span data-icon="plus"></span>'}Create rollout`)}<ul><li>${I('calendar16')}Schedule updates to go live on your store</li><li>${I('clock-revert')}Run limited-time events that switch back on their own</li><li>${I('chart-vertical')}Try changes on a test audience to see what works</li></ul></div>
      <div class="ro-art"><img src="${CDN}vesna-home-a-d0f8a6bf362d.webp" alt="" /><div class="ro-bars"><span class="a">Launch</span><span class="b">Event</span><span class="c">Treatment</span><span class="d">Control</span></div></div></div>`,
  credit: () => `<div class="cr"><h1 class="fin-title">Shopify Credit</h1>
    <div class="sc cr-card"><div><h2>Up to 3% cashback and two convenient ways to pay</h2><p>Pay your full statement balance each month at no cost, or spread it over up to 10 months for a fee. Earn cashback on eligible spending.¹</p>
      <div class="cr-wait"><p>Join the waitlist to hear when your business can apply. See the <u>eligibility requirements</u>.</p>${dark('Join waitlist')}</div></div>
      <div class="cr-cards"><img src="${CDN}credit-card-animation-back-f8aef7b6d56c.svg" alt="" width="157" height="240" /><img src="${CDN}credit-card-animation-front-dccf3405769c.svg" alt="" width="154" height="240" /></div></div>
    <p class="cr-legal">¹ Shopify Credit is a pay-in-full card by default. Terms, fees and eligibility apply; see the program terms for details.</p></div>`,
  payouts: () => `${head('bank', 'Payouts')}
    <div class="sc po-card"><div><h2>Stay on top of your payouts</h2><p>Once you start making sales, your payouts and transaction details will show here.</p>
      <p class="po-k">${I('sparkle')}Keep learning</p><div class="po-chips"><button class="pd-pill">How payouts work</button><button class="pd-pill">Understand fees and refunds</button><button class="pd-pill">Make your first sale</button><button class="pd-pill">Get paid faster</button><button class="pd-pill">Set payout schedule</button></div></div>
      <div class="po-art"><i class="c1"></i><i class="c2"></i><i class="c3"></i><span></span></div></div>`,
  'bill-pay': () => `<div class="bp"><h1 class="fin-title">Install app</h1><div class="sc bp-card"><div class="bp-app"><span class="bp-ico">${I('receipt-dollar')}</span><div><b>Bill Pay</b><p>Melio</p></div></div>
    <p class="bp-need">This app needs access to:</p><div class="bp-perm">${[['View staff and contributor data', 'Store owner, staff members'], ['View and edit store data', 'Staff accounts']].map(([a, b]) => `<div><div><b>${a}</b><p>${b}</p></div>${I('chevron-down')}</div>`).join('')}</div>
    <p class="bp-why">Why do apps need data access? Check the developer's <u>privacy policy</u>.</p></div>
    <div class="bp-actions"><button class="btn-tint g">Cancel</button>${dark('Install')}</div></div>`,
  reports: () => `${head('chart-vertical', 'Reports', dark('New exploration'))}
    <div class="filter-card lt-filter"><label class="filter-search so">${I('search')}<input placeholder="Search reports" /></label><button class="cols-btn" data-icon="sort"></button></div>
    ${rowsTable('580fr 196fr 196fr 196fr 40px', '<span class="pl12">Name</span><span>Category</span><span>Last viewed ' + I('arrow-down') + '</span><span>Created by</span><span></span>',
      REPORTS.map(([n, c]) => `<span class="pl12 rp-name">${n}</span><span>${c}</span><span></span><span>Shopify</span><span>${I('bookmark')}</span>`), 30)}`,
  'live-view': () => `${head('chart-vertical', 'Live View <span class="lv-now"><i></i>Just now</span>', '<label class="lv-search">' + I('search') + '<input placeholder="Search location" /></label>')}
    <div class="lv"><div class="lv-left"><div class="lv-k">${(() => { // Visitors come from the mod menu (mod-menu.js); sales and orders are today's.
        const v = window.ShopMod ? ShopMod.visitors() : 0, day = new Date().toDateString(), today = Store.get().orders.filter(o => new Date(o.created).toDateString() === day);
        return kpi('Visitors right now', `<span id="lvVisitors">${v}</span>`) + kpi('Total sales', Store.money(today.reduce((t, o) => t + o.total, 0))) + kpi('Sessions', String(v * 3 + today.length * 4)) + kpi('Orders', String(today.length)); })()}</div>
      <div class="sc lv-card"><h3>Customer behavior</h3><div class="lv-cb"><p>Active carts<b>0</b></p><p>Checking out<b>0</b></p><p>Purchased<b>0</b></p></div></div>
      <div class="sc lv-card"><h3>Sessions by location</h3><p class="nodata">No data for this date range</p></div><div class="sc lv-card"><h3>New vs returning customers</h3><p class="nodata">No data for this date range</p></div></div>
      <div class="lv-globe"><div class="globe"></div><div class="legend"><span><i class="o"></i>Orders</span><span><i></i>Visitors right now</span></div></div></div>`,
  pages: () => `${head('product', 'Pages', dark('Add page'))}
    <div class="pg-warn">${I('info')}<b>Store access is restricted</b> Only visitors with the password can see your online store.<button class="btn-tint">Manage access</button></div>
    <div class="filter-card lt-filter pg-filter"><button class="view-select">All<span data-icon="select"></span></button><label class="filter-search">${I('search')}<input placeholder="Search and filter" /></label><button class="cols-btn" data-icon="layout-columns-3"></button></div>
    ${rowsTable('36px 330fr 300fr 430fr 300fr', `${CB}<span>Title</span><span>Visibility</span><span>Content</span><span class="right p6">Updated ${I('arrow-down')}</span>`,
      [['Your Privacy Choices', 'As described in our Privacy Policy, we collect…'], ['Contact', '']].map(([t, c]) => `${CB}<span class="p-name">${t}</span><span><span class="badge-success">Visible</span></span><span class="muted">${c}</span><span class="right p6">Nov 16 at 6:44 pm</span>`), 30)}`,
  agentic: () => `${head('product', 'Agentic', '<button class="btn-white b13 icon-only" aria-label="More">•••</button>')}
    <div class="ag"><div><h2>Your store isn't eligible for Shopify Catalog yet, but AI agents may still show your products</h2>
      <h3>Get ready for Agentic Storefronts</h3><div class="sc ag-steps"><div class="done">${I('check')}<div><b>Make sure catalog access is enabled</b><p>Let AI agents find your products</p></div></div><div>${I('clock-revert')}<div><b>Update policies</b><p>Update your policies so AI agents can read them</p></div><button class="btn-tint g">Review</button></div></div>
      <p class="ag-terms">By selling on these sales channels, you agree to the Agentic Storefronts <u>Supplemental Terms</u>.</p></div>
      <aside class="ag-side"><h3>Channels ${I('adjust')}</h3>${['ChatGPT', 'Meta AI and Muse', 'Microsoft Copilot', 'Shop', 'Other channels'].map(c => `<p>${I('channels')}${c}</p>`).join('')}
        <h3 class="mt">Sources</h3><p>Knowledge Base<span>2 of 2 published</span></p><p>Shopify Catalog<span class="warn">Ineligible</span></p></aside></div>`,
  // Live's own 404 (unknown admin addresses, and Online Store > Preferences in this store).
  preferences: () => NOT_FOUND(),
});
const NOT_FOUND = () => `<div class="nf"><img src="${CDN}error-404-816fa4ed252d.svg" alt="" width="240" height="240" /><div><h1>There's no page at this address</h1><p>Check the URL and try again, or use the search bar to find what you need.</p></div></div>`;
window.NOT_FOUND = NOT_FOUND;

window.renderSection = (page, title, iconName) => {
  const body = LISTS[page] ? LISTS[page]() : PAGES[page] ? PAGES[page]() : `${head(iconName || SIMPLE_ICONS[page] || 'home', title)}
    <div class="empty-card" style="--pt:40px;--pb:64px"><h2>${title}</h2><p>Nothing to show here yet.</p></div>`;
  return body;
};
