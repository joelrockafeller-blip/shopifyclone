// Shell behaviour: icons, page switching from the sidebar (hash routes), Ctrl K search, product filter.
// Sub-pages live shows under an active item (read from live's sidebar links, 2026-11-28).
const SUBNAV = {
  orders: ['Drafts', 'Shipping labels', 'Abandoned checkouts'],
  products: ['Collections', 'Inventory', 'Purchase orders', 'Transfers', 'Gift cards'],
  customers: ['Segments', 'Companies'],
  growth: ['Attribution', 'Autopilot', 'Campaigns'],
  content: ['Metaobjects', 'Files', 'Menus', 'Blog posts'],
  markets: ['Catalogs', 'Rollouts'],
  finance: ['Credit', 'Payouts', 'Bill Pay'],
  analytics: ['Reports', 'Live View'],
  'online-store': ['Pages', 'Preferences'],
  agentic: ['Knowledge base'],
};
const slug = t => t.toLowerCase().replace(/ /g, '-');
for (const [parent, subs] of Object.entries(SUBNAV)) {
  const li = document.querySelector(`#mainNav [data-page="${parent}"]`).parentElement;
  const html = subs.map(t => `<li class="sub-li" data-parent="${parent}" hidden><a class="nav-item sub" href="#${slug(t)}" data-page="${slug(t)}"><span class="n-ico"></span><span class="n-text">${t}</span></a></li>`).join('');
  li.insertAdjacentHTML('afterend', html);
}
document.querySelectorAll('[data-icon]').forEach(el => { el.insertAdjacentHTML('beforeend', icon(el.dataset.icon, 16)); });
const skChar = document.querySelector('.sidekick .sk-char svg');
document.querySelector('#skFloat .sk-char').innerHTML = skChar.outerHTML.replace('id="skEyes"', 'id="skEyes2"').replace('url(#skEyes)', 'url(#skEyes2)');

const pages = { home: document.getElementById('homeView'), products: document.getElementById('productsView'), section: document.getElementById('sectionView') };
const titles = { home: 'Home', products: 'Products' };
const ALIASES = { content: 'metaobjects' }; // live opens Content on its Metaobjects sub-page
function showPage(page) {
  page = ALIASES[page] || page;
  if (page === 'settings') page = 'settings-general';
  const isSettings = page.startsWith('settings-');
  // Files (like Settings) condenses the sidebar to the icon rail and opens its own folder panel (live).
  document.body.classList.toggle('settings-mode', isSettings || page === 'files');
  document.getElementById('filesPanel').hidden = page !== 'files';
  document.getElementById('settingsPanel').hidden = !isSettings;
  if (isSettings) {
    const st = renderSettings(page);
    for (const [name, el] of Object.entries(pages)) el.hidden = name !== 'section';
    pages.section.innerHTML = st.html;
    pages.section.querySelectorAll('[data-icon]').forEach(el => { if (!el.children.length) el.insertAdjacentHTML('beforeend', icon(el.dataset.icon, 16)); });
    document.querySelectorAll('.nav-item').forEach(a => a.classList.toggle('active', a.dataset.page === 'settings'));
    document.querySelectorAll('.sub-li').forEach(li => { li.hidden = true; });
    document.getElementById('skFloat').hidden = false;
    document.querySelector('.topbar').hidden = true;
    document.title = `My Store · ${st.title} · Shopify`;
    document.getElementById('main').scrollTop = 0;
    return;
  }
  if (page === 'product') page = 'product/nimbus-arc-lamp';
  const [base, param] = page.split('/');
  if (param !== undefined && window.DETAIL && DETAIL[base]) {
    const d = DETAIL[base](param);
    if (d) {
      for (const [name, el] of Object.entries(pages)) el.hidden = name !== 'section';
      pages.section.innerHTML = d.html;
      pages.section.querySelectorAll('[data-icon]').forEach(el => { if (!el.children.length) el.insertAdjacentHTML('beforeend', icon(el.dataset.icon, 16)); });
      pages.section.querySelectorAll('.pd-native').forEach(sl => { const v = sl.closest('.pd-select').querySelector('.pd-sel-val'); if (v && !v.textContent) v.textContent = sl.selectedOptions[0] ? sl.selectedOptions[0].textContent : ''; });
      setNav(d.parent);
      document.getElementById('skFloat').hidden = false;
      document.querySelector('.topbar').hidden = true;
      document.title = `My Store · ${d.title} · Shopify`;
      document.getElementById('main').scrollTop = 0;
      return;
    }
    page = '__missing__';
  }
  const link = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (!link && page && page !== 'home') {
    for (const [name, el] of Object.entries(pages)) el.hidden = name !== 'section';
    pages.section.innerHTML = NOT_FOUND();
    document.querySelectorAll('.nav-item, .m-capsule a').forEach(a => a.classList.remove('active'));
    document.querySelectorAll('.sub-li').forEach(li => { li.hidden = true; });
    document.querySelector('.topbar').hidden = true;
    document.getElementById('skFloat').hidden = false;
    document.title = 'Page not found · Shopify';
    return;
  }
  if (!link) page = 'home';
  const view = pages[page] ? page : 'section';
  for (const [name, el] of Object.entries(pages)) el.hidden = name !== view;
  if (view === 'section') {
    const title = link.querySelector('.n-text').textContent;
    titles[page] = title;
    pages.section.innerHTML = renderSection(page, title);
    pages.section.querySelectorAll('[data-icon]').forEach(el => { if (!el.firstChild || el.firstChild.nodeType === 3 && !el.children.length) el.insertAdjacentHTML('beforeend', icon(el.dataset.icon, 16)); });
  }
  setNav(page);
  document.getElementById('skFloat').hidden = page === 'home';
  document.querySelector('.topbar').hidden = page !== 'home'; // live shows the status bar on Home only
  document.title = `My Store · ${titles[page]} · Shopify`;
  document.getElementById('main').scrollTop = 0;
}
// Highlights a sidebar item (and its section when it is a sub-page) and opens that section's sub-pages.
function setNav(page) {
  document.querySelectorAll('.nav-item, .m-capsule a').forEach(a => a.classList.toggle('active', a.dataset.page === page));
  const parent = Object.keys(SUBNAV).find(k => k === page || SUBNAV[k].map(slug).includes(page));
  document.querySelectorAll('.sub-li').forEach(li => { li.hidden = li.dataset.parent !== parent; });
  if (parent && parent !== page) document.querySelector(`#mainNav [data-page="${parent}"]`).classList.add('active');
}
window.addEventListener('hashchange', () => showPage(location.hash.slice(1)));
renderProductRows();
showPage(location.hash.slice(1) || 'home');


const modal = document.getElementById('searchModal');
const globalSearch = document.getElementById('globalSearch');
const results = document.getElementById('searchResults');
const hint = results.innerHTML;
// Everything the search can find: sidebar pages and the store's product (ASSUMED result layout).
const searchIndex = () => [...document.querySelectorAll('.nav-item[data-page]')].map(a => ({ label: a.querySelector('.n-text').textContent, page: a.dataset.page, kind: 'Page' }))
  .concat(Store.get().products.map(p => ({ label: p.title, page: 'product/' + p.id, kind: 'Product' })))
  .concat(Store.get().orders.map(o => ({ label: 'Order ' + o.id, page: 'order/' + encodeURIComponent(o.id), kind: 'Order' })))
  .concat(Store.get().customers.map(c => ({ label: c.name, page: 'customer/' + c.id, kind: 'Customer' })));
let sel = 0;
function renderResults() {
  const q = globalSearch.value.trim().toLowerCase();
  if (!q) { results.innerHTML = hint; return; }
  const hits = searchIndex().filter(r => r.label.toLowerCase().includes(q)).slice(0, 8);
  sel = Math.min(sel, Math.max(hits.length - 1, 0));
  results.innerHTML = hits.length ? hits.map((r, i) => `<button class="sb-item${i === sel ? ' sel' : ''}" data-go="${r.page}">${r.label}<small>${r.kind}</small></button>`).join('') : `<p class="sb-hint">No results for "${q.replace(/[<>&"]/g, '')}"</p>`;
}
const openSearch = () => { modal.classList.add('open'); globalSearch.value = ''; sel = 0; renderResults(); setTimeout(() => globalSearch.focus(), 0); };
const closeSearch = () => modal.classList.remove('open');
document.getElementById('searchTrigger').addEventListener('click', openSearch);
document.getElementById('mobileSearch').addEventListener('click', e => { e.preventDefault(); openSearch(); });
modal.addEventListener('click', e => { if (e.target === modal) closeSearch(); const b = e.target.closest('[data-go]'); if (b) { closeSearch(); location.hash = b.dataset.go; } });
document.querySelectorAll('.sb-chips button').forEach(c => c.addEventListener('click', () => { globalSearch.value = c.textContent === 'Sales channels' ? 'Online' : c.textContent; renderResults(); globalSearch.focus(); }));
globalSearch.addEventListener('input', () => { sel = 0; renderResults(); });
globalSearch.addEventListener('keydown', e => {
  const items = results.querySelectorAll('.sb-item');
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % Math.max(items.length, 1); renderResults(); }
  if (e.key === 'Enter' && items[sel]) { closeSearch(); location.hash = items[sel].dataset.go; }
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape') closeSearch();
});
document.getElementById('sidekickForm').addEventListener('submit', e => e.preventDefault());
// Sidekick's suggestion (live, user's recording 2026-11-28): every 3s the line fades out (~0.1s) and the next one
// comes in blurred and sharpens (~0.25s) in the same spot. Hidden while the box has text.
{
  const hints = ['Customize my current theme', 'Which theme should I use?', 'What themes are popular?', 'Help me choose a theme'];
  const hint = document.getElementById('sidekickHint'), box = document.getElementById('sidekickInput');
  let n = 0;
  const sync = () => { hint.hidden = box.value !== ''; };
  box.addEventListener('input', sync);
  setInterval(() => {
    if (document.hidden || !hint.offsetParent) return;
    hint.classList.add('out');
    setTimeout(() => { n = (n + 1) % hints.length; hint.textContent = hints[n]; hint.classList.remove('out'); hint.classList.add('in'); requestAnimationFrame(() => requestAnimationFrame(() => hint.classList.remove('in'))); }, 100);
  }, 3000);
}
document.getElementById('helpLink').addEventListener('click', e => e.preventDefault());

// Product page: the breadcrumb shows the product name once the title has scrolled away (live).
document.getElementById('main').addEventListener('scroll', e => {
  const bar = document.querySelector('.pd-bar');
  if (bar) bar.classList.toggle('scrolled', e.target.scrollTop > 40);
});

// Phone: the capsule's menu button opens the sidebar as a drawer; tapping the dimmed page or a link closes it.
document.getElementById('mobileMenu').addEventListener('click', () => document.body.classList.add('m-nav-open'));
document.getElementById('mobileScrim').addEventListener('click', () => document.body.classList.remove('m-nav-open'));
window.addEventListener('hashchange', () => document.body.classList.remove('m-nav-open'));
document.querySelector('.m-sidekick').innerHTML = document.querySelector('.sidekick .sk-char svg').outerHTML.replace('id="skEyes"', 'id="skEyes3"').replace('url(#skEyes)', 'url(#skEyes3)');
