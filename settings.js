// Settings (live: /settings/general, 1920x945, 2026-11-28; DESIGN.md "Settings").
// Opening Settings condenses the sidebar to a 60px icon rail and shows the settings menu at x61-300.
// The owner's name and email are placeholders (never the real account's).
(() => {
  const ic = n => `<span class="ic" data-icon="${n}"></span>`;
  const ITEMS = [['General', 'store'], ['Plan', 'plan'], ['Billing', 'receipt-dollar'], ['Users', 'person-lock'], ['Payments', 'payment'], ['Checkout', 'cart'],
    ['Customer accounts', 'person'], ['Shipping and delivery', 'delivery'], ['Taxes and duties', 'tax'], ['Locations', 'location'], ['Apps', 'apps'], ['Sales channels', 'channels'],
    ['Domains', 'domain'], ['Customer events', 'cursor'], ['Notifications', 'notification'], ['Metafields and metaobjects', 'metafields'], ['Languages', 'language'],
    ['Customer privacy', 'lock'], ['Policies', 'contract']];
  const slug = t => 'settings-' + t.toLowerCase().replace(/ /g, '-');
  window.SETTINGS_ITEMS = ITEMS.map(([t]) => ({ title: t, page: slug(t) }));

  document.body.insertAdjacentHTML('beforeend', `
  <div class="st-panel" id="settingsPanel" hidden>
    <div class="st-head"><a class="st-back" href="#home" aria-label="Back">${ic('chevron-left')}</a><span>Settings</span></div>
    <label class="st-search"><span class="ic" data-icon="search"></span><input placeholder="Search settings" /></label>
    <div class="st-store"><div><b>My Store</b><span>my-store.myshopify.com</span></div><span class="st-avatar">MS</span></div>
    <nav class="st-list">${ITEMS.map(([t, i]) => `<a class="st-item" href="#${slug(t)}" data-page="${slug(t)}">${ic(i)}<span>${t}</span></a>`).join('')}</nav>
    <div class="st-user"><span class="st-avatar sm">SO</span><div><b>Store owner</b><span>owner@example.com</span></div></div>
  </div>`);

  const row = (iconName, title, sub, right = ic('chevron-right')) => `<div class="st-row">${iconName}<div><p>${title}</p>${sub ? `<p class="muted">${sub}</p>` : ''}</div><span class="st-row-end">${right}</span></div>`;
  const more = `<button class="st-more" aria-label="More">•••</button>`;

  const GENERAL = () => `
    <div class="st-col">
      <div class="st-title"><span class="st-avatar lg">MS</span><h1>My Store</h1><span class="st-health"><i></i>Establishing seller health</span></div>
      <div class="sc st-steps"><div class="st-steps-head"><span>${ic('lock')}2 steps to unlock good seller health</span><button>View benefits</button></div>
        <div class="sc st-steps-rows">${row('<span class="st-dash"></span>', 'Add business details')}<hr />${row('<span class="st-dash"></span>', 'Fulfill your first order')}</div></div>
      <h2 class="st-h2">Business details</h2><p class="st-desc">The business entity used for financial products, markets, apps and taxes in this store</p>
      <div class="sc st-card">${row('<img class="st-flag" src="https://shopify-assets.shopifycdn.com/shopifycloud/web/assets/v1/vite/client/en/assets/us-1864410817d5.svg" alt="" />', 'My Store - entity', 'United States', more)}</div>
      <h2 class="st-h2">Store contact details</h2>
      <div class="sc st-card">${row(ic('store'), 'My Store', 'owner@example.com · No phone number')}<hr class="in" />${row(ic('location'), 'Store address', 'New York 10040, United States')}</div>
      <h2 class="st-h2">Store defaults</h2>
      <div class="sc st-card">${row('', 'Currency display', 'To manage the currencies customers see, go to <u>Markets</u>', `<span class="st-badge">US Dollar (USD $)</span>${more}`)}</div>
      <div class="sc st-card st-form"><p>Backup Region</p><button class="pd-select"><span>United States</span>${ic('select')}</button><p class="muted sm">Sets the region for customers outside your markets</p>
        <p class="st-gap">Unit system</p><button class="pd-select"><span>Imperial system</span>${ic('select')}</button>
        <p class="st-gap">Default weight unit</p><button class="pd-select"><span>Pound (lb)</span>${ic('select')}</button>
        <p class="st-gap">Time zone</p><button class="pd-select"><span>(GMT-05:00) Eastern Time (US &amp; Canada)</span>${ic('select')}</button></div>
      <div class="sc st-card st-form"><p><b>Sample data</b></p><p class="muted sm">Products, orders, discounts and customers you add are kept in this browser. Reset to the starting store.</p><button class="btn-critical st-gap" id="resetStore">Reset sample data</button></div>
    </div>`;

  // Other settings pages: look-alikes built from live's section and card structure (2026-11-28; DESIGN.md
  // "Settings pages"). Account details (bills, domains, account URLs) are placeholders.
  const card = rows => `<div class="sc st-card">${rows.join('<hr class="in" />')}</div>`;
  const nav = (title, sub, action = ic('chevron-right')) => row('', title, sub, action);
  const btn = t => `<button class="btn-tint g">${t}</button>`;
  const h2 = (t, d) => `<h2 class="st-h2">${t}</h2>${d ? `<p class="st-desc">${d}</p>` : ''}`;
  const tableCard = (cols, head, rows) => `<div class="sc st-card st-table"><div class="st-tr th" style="grid-template-columns:${cols}">${head.map(h => `<span>${h}</span>`).join('')}</div>${rows.map(r => `<div class="st-tr" style="grid-template-columns:${cols}">${r.map(c => `<span>${c}</span>`).join('')}</div>`).join('')}</div>`;
  const PAGES_ST = {
    'settings-plan': () => `${h2('Plan details')}<div class="sc st-card st-plan"><div class="st-plan-top"><div><p class="muted">Current plan</p><h3>Basic</h3></div><div class="st-price"><b>$39</b><span>USD/month</span></div></div>
      <div class="st-plan-trial"><b>$1</b> for your first month. Billed monthly after that.</div><ul class="st-feats"><li>${ic('check')}Discounted shipping labels</li><li>${ic('check')}Unlimited products</li><li>${ic('check')}24/7 support</li></ul>${btn('Change plan')}</div>
      <p class="st-legal">View and manage your store's <u>terms of service</u> and <u>privacy policy</u>.</p>`,
    'settings-billing': () => `${card([nav('Billing profile', 'Payment method, billing currency and address'), nav('Charges', 'Subscription, apps and shipping charges')])}
      ${h2('Bills')}<div class="sc st-card st-table"><div class="st-tabs"><span class="on">All</span><span>Paid</span><span>Unpaid</span></div>
      <div class="st-tr th" style="grid-template-columns:36px 1fr 1fr 2fr 1fr 1fr"><span></span><span>Bill number</span><span>Date issued</span><span>Bill reason</span><span>Bill total</span><span>Status</span></div>
      <div class="st-tr" style="grid-template-columns:36px 1fr 1fr 2fr 1fr 1fr"><span><span class="cb"></span></span><span>100001</span><span>Nov 20, 2026</span><span>Billing cycle ended</span><span>$1.09</span><span><span class="badge-success">Paid</span></span></div></div>`,
    'settings-users': () => `${h2('Store owner')}${card([row('<span class="st-avatar sm">SO</span>', 'Store owner', 'owner@example.com', '')])}
      ${h2('Staff', 'Give staff their own logins and control what they can see and do.')}${card([`<div class="st-empty"><p>No staff yet</p>${btn('Add staff')}</div>`])}
      ${h2('Login services')}${card([nav('Collaborators', 'Partners and developers who help run your store')])}`,
    'settings-payments': () => `${h2('Shopify Payments')}<div class="sc st-card st-pay"><ul class="st-feats"><li>${ic('check')}Let buyers check out fast with Shop Pay</li><li>${ic('check')}Sell in many currencies and get paid in yours</li><li>${ic('check')}Get funding, credit and a business account for payouts</li></ul>${btn('Activate Shopify Payments')}</div>
      ${h2('Supported payment methods')}${card([nav('Additional payment methods', 'Apple Pay, Google Pay and other wallets and local methods')])}
      ${h2('Manual payment methods')}${card([nav('Add manual payment method', 'Cash on delivery, bank deposit and money orders')])}
      ${h2('Payment settings')}${card([nav('Payment capture method', 'Capture payment automatically at checkout'), nav('Payment method customizations', 'Hide, reorder or rename payment methods'), nav('Gift card expiration', 'Gift cards never expire')])}`,
    'settings-checkout': () => `${h2('Configurations')}${card([nav('My Store configuration', 'Applies to all markets', `<span class="badge-success">Active</span>${ic('chevron-right')}`)])}
      ${h2('Customer contact method', 'Choose how customers get in touch when they check out')}<div class="sc st-card st-form"><label class="st-radio on">Phone number or email</label><p class="muted sm">An SMS-enabled plan is needed to send texts.</p><label class="st-radio">Email</label>
        <label class="st-check on">Show a link for customers to track their order with the Shop app</label><label class="st-check">Require customers to sign in before checkout</label></div>
      ${h2('Customer information')}${card([nav('Full name', '', `<span class="muted">Require first and last name</span>${ic('select')}`), nav('Company name', '', `<span class="muted">Don't include</span>${ic('select')}`), nav('Address line 2 (apartment, unit, etc.)', '', `<span class="muted">Optional</span>${ic('select')}`), nav('Shipping address phone number', '', `<span class="muted">Optional</span>${ic('select')}`)])}`,
    'settings-customer-accounts': () => `${h2('Customer accounts')}${card([nav('Customer accounts are on', 'Customers sign in with a one-time code', `<span class="badge-success">On</span>${ic('chevron-right')}`)])}
      ${h2('Configurations')}${card([nav('Configurations', 'Apps, branding and features for checkout and customer accounts', btn('Customize')), nav('Order actions', 'Let customers buy again, return or cancel', btn('Manage')), nav('Authentication', 'Sign-in methods and account access', btn('Manage')), nav('Store credit', 'Let customers see and spend store credit', ''), nav('URL', 'Share this link wherever customers should reach their account', btn('Manage'))])}
      <p class="st-legal">https://shopify.com/my-store/account</p>`,
    'settings-shipping-and-delivery': () => `${h2('Shipping')}<div class="sc st-card st-table"><div class="st-tr th" style="grid-template-columns:1fr 1fr"><span>Market</span><span>Options</span></div><div class="st-tr" style="grid-template-columns:1fr 1fr"><span>United States</span><span class="muted">1 shipping rate</span></div></div>
      ${card([nav('Shipping labels', 'Buy discounted labels and choose preferred carriers'), nav('Package sizes', 'Set package sizes for accurate shipping rates')])}
      ${h2('Delivery methods')}${card([nav('Local delivery', 'Deliver orders to customers nearby'), nav('Pickup in store', 'Let customers pick up orders')])}`,
    'settings-taxes-and-duties': () => `${card([row(ic('tax'), 'Shopify Tax', 'Works out sales tax at checkout', '<span class="badge-success">Active</span>')])}
      ${h2('Regions')}<div class="sc st-card st-table"><div class="st-tsearch">${ic("search")}Search</div><div class="st-tr th" style="grid-template-columns:2fr 1fr"><span>Region</span><span>Collecting</span></div><div class="st-tr" style="grid-template-columns:2fr 1fr"><span>United States</span><span>—</span></div></div>
      ${h2('Duties and import taxes')}${card([nav('Collect duties and import taxes at checkout', 'Available with Shopify Payments', btn('Set up'))])}`,
    'settings-locations': () => `${h2('Locations', 'Places where you stock, sell or fulfil products')}${tableCard('1fr 160px', ['Location', 'Status'], [['Shop location', '<span class="badge-success">Active</span>']])}
      ${h2('Point of Sale')}${card([row(ic('store'), 'Point of Sale', 'Sell in person and keep inventory in sync', btn('Open'))])}`,
    'settings-apps': () => `${h2('Apps')}<div class="sc st-card st-table"><div class="st-tabs"><span class="on">Installed</span><span>More views</span></div>${'<div class="st-tr th" style="grid-template-columns:2fr 1fr 80px"><span>App</span><span>Activity</span><span>Actions</span></div>'}<div class="st-empty"><p>No apps installed</p></div></div>`,
    'settings-sales-channels': () => `${h2('Sales channels')}<div class="sc st-card st-table"><div class="st-tabs"><span class="on">Installed</span><span>More views</span></div><div class="st-tr th" style="grid-template-columns:2fr 80px"><span>App</span><span>Actions</span></div>
      ${['Online Store', 'Shop', 'Agentic'].map(n => `<div class="st-tr" style="grid-template-columns:2fr 80px"><span>${n}</span><span>•••</span></div>`).join('')}</div>`,
    'settings-domains': () => `<div class="sc st-card st-promo"><div><h3>Get a custom domain</h3><p>Give your store a branded web address. Terms apply.</p></div><span class="st-domain">.com</span></div>
      ${card([nav('Change to a new myshopify.com domain', '')])}
      ${tableCard('2fr 1fr 80px', ['Domain', 'Status', 'Actions'], [['my-store.myshopify.com', '<span class="badge-success">Connected</span>', '•••']])}`,
    'settings-customer-events': () => `<div class="sc st-card st-empty big"><h3>This is where you'll manage your pixels</h3><p>Collect customer events with app pixels or custom pixels.</p><span>${btn('Add custom pixel')}${btn('Explore pixel apps')}</span></div>`,
    'settings-notifications': () => `${card([nav('Sender email', 'owner@example.com')])}
      ${card([nav('Customer notifications', 'Tell customers about order and account events'), nav('Staff notifications', 'Tell staff about new orders'), nav('Fulfillment request notification', 'Tell your fulfillment service when an order is marked for fulfillment')])}
      ${card([nav('Webhooks', 'Send XML or JSON notifications about store events to a URL')])}`,
    'settings-metafields-and-metaobjects': () => `${h2('Metafield definitions')}${card(['Products', 'Variants', 'Collections', 'Customers', 'Orders', 'Draft orders', 'Locations', 'Pages', 'Blogs', 'Blog posts', 'Markets', 'Companies', 'Company locations', 'Selling plans', 'Shop'].map((n, i) => nav(n, '', `<span class="muted">${i === 0 ? 4 : 0}</span>${ic('chevron-right')}`)))}
      ${h2('Metaobject definitions')}${card([nav('Metaobjects', '', `<span class="muted">4</span>${ic('chevron-right')}`)])}`,
    'settings-languages': () => `<p class="st-desc first">Translating your store helps shoppers in other countries buy from you.</p>
      ${tableCard('1fr 1fr 1fr 80px', ['Language', 'Status', 'Domains', 'Actions'], [['English <span class="muted">Default</span>', '<span class="badge-success">Published</span>', '1 domain', '•••']])}
      ${card([row(ic('language'), 'Shopify Translate &amp; Adapt', '4.4 ★ · Free', btn('Install'))])}
      <p class="st-legal">To change your account language, go to your account settings.</p>`,
    'settings-customer-privacy': () => `${h2('Privacy')}${card([nav('Cookie banner', 'Ask visitors for consent to cookies'), nav('Data sharing opt-out page', 'Let customers opt out of data sharing'), nav('Privacy policy', 'Set in Policies')])}`,
    'settings-policies': () => `${h2('Written policies', 'Policies are linked in the footer of checkout and can be added to your online store menu.')}
      ${card(['Return and refund policy', 'Privacy policy', 'Terms of service', 'Shipping policy', 'Contact information', 'Legal notice'].map(n => nav(n, '')))}`,
  };

  window.renderSettings = page => {
    const item = SETTINGS_ITEMS.find(i => i.page === page) || SETTINGS_ITEMS[0];
    document.querySelectorAll('.st-item').forEach(a => a.classList.toggle('active', a.dataset.page === item.page));
    return { title: item.title, html: item.page === 'settings-general' ? GENERAL() : `<div class="st-col"><div class="st-title"><h1>${item.title}</h1></div>${PAGES_ST[item.page] ? PAGES_ST[item.page]() : ''}</div>` };
  };
})();
