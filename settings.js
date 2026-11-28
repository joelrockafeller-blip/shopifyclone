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
    </div>`;

  window.renderSettings = page => {
    const item = SETTINGS_ITEMS.find(i => i.page === page) || SETTINGS_ITEMS[0];
    document.querySelectorAll('.st-item').forEach(a => a.classList.toggle('active', a.dataset.page === item.page));
    return { title: item.title, html: item.page === 'settings-general' ? GENERAL() : `<div class="st-col"><div class="st-title"><h1>${item.title}</h1></div><div class="sc st-card st-form"><p>Nothing to show here yet.</p></div></div>` };
  };
})();
