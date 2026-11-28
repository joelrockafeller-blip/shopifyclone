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
  const link = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (!link) page = 'home';
  const view = pages[page] ? page : 'section';
  for (const [name, el] of Object.entries(pages)) el.hidden = name !== view;
  if (view === 'section') {
    const title = link.querySelector('.n-text').textContent;
    titles[page] = title;
    pages.section.innerHTML = renderSection(page, title);
    pages.section.querySelectorAll('[data-icon]').forEach(el => { if (!el.firstChild || el.firstChild.nodeType === 3 && !el.children.length) el.insertAdjacentHTML('beforeend', icon(el.dataset.icon, 16)); });
  }
  document.querySelectorAll('.nav-item, .mobile-bar a').forEach(a => a.classList.toggle('active', a.dataset.page === page));
  const parent = Object.keys(SUBNAV).find(k => k === page || SUBNAV[k].map(slug).includes(page));
  document.querySelectorAll('.sub-li').forEach(li => { li.hidden = li.dataset.parent !== parent; });
  if (parent && parent !== page) document.querySelector(`#mainNav [data-page="${parent}"]`).classList.add('active');
  document.getElementById('skFloat').hidden = page === 'home';
  document.querySelector('.topbar').hidden = page !== 'home'; // live shows the status bar on Home only
  document.title = `My Store · ${titles[page]} · Shopify`;
  document.getElementById('main').scrollTop = 0;
}
window.addEventListener('hashchange', () => showPage(location.hash.slice(1)));
showPage(location.hash.slice(1) || 'home');

document.getElementById('productFilter').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  document.getElementById('nimbusRow').style.display = 'nimbus arc lamp desk lamps my store'.includes(q) ? '' : 'none';
});

const modal = document.getElementById('searchModal');
const globalSearch = document.getElementById('globalSearch');
const openSearch = () => { modal.classList.add('open'); setTimeout(() => globalSearch.focus(), 0); };
const closeSearch = () => modal.classList.remove('open');
document.getElementById('searchTrigger').addEventListener('click', openSearch);
document.getElementById('mobileSearch').addEventListener('click', e => { e.preventDefault(); openSearch(); });
modal.addEventListener('click', e => { if (e.target === modal) closeSearch(); });
globalSearch.addEventListener('keydown', e => {
  if (e.key === 'Enter' && /product|nimbus/i.test(e.target.value)) { closeSearch(); location.hash = 'products'; }
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape') closeSearch();
});
document.getElementById('sidekickForm').addEventListener('submit', e => e.preventDefault());
document.getElementById('helpLink').addEventListener('click', e => e.preventDefault());
