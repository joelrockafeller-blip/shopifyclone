// The phone menu sheet (the Shopify iOS app; the user's screenshot 2026-11-29; DESIGN.md "Phone menu").
// The capsule's ☰ used to slide the desktop sidebar in as a drawer. The app does something else: a black sheet
// over the whole screen listing the same sections at phone size, the open one in a dark pill with its sub-pages
// under it, then "Sales channels", and a row at the bottom with a gear, "Quick sale" and a close button.
//
// The list is built from the sidebar itself, so the two can never drift apart; only the look is the app's.
(() => {
  const nav = document.getElementById('mainNav');
  // app.js's own map of sub-pages (a top-level const, so it is read by name rather than off window).
  const SUBS = typeof SUBNAV === 'undefined' ? {} : SUBNAV;
  const sheet = document.createElement('div');
  sheet.className = 'm-menu';
  sheet.id = 'phoneMenu';
  sheet.hidden = true;
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-label', 'Menu');

  // Agentic carries no chevron in the app, so the sheet does not give it one either.
  const NO_CHILDREN = ['agentic'];
  const rows = () => [...nav.children].map(li => {
    if (li.querySelector('.section-btn')) {
      const label = li.querySelector('.section-btn').firstChild.textContent.trim();
      return label === 'Apps' ? '' : `<p class="mm-sec">${label}${icon('chevron-right', 16)}</p>`;
    }
    const a = li.querySelector('a.nav-item:not(.sub)');
    if (!a) return '';
    const page = a.dataset.page, subs = SUBS[page] || [];
    const disabled = a.getAttribute('aria-disabled') === 'true';
    const has = subs.length && !NO_CHILDREN.includes(page);
    const ico = a.querySelector('.n-ico[data-icon]');
    const art = ico ? icon(ico.dataset.icon, 24) : a.querySelector('.n-mask-wrap').outerHTML;
    return `<div class="mm-item" data-page="${page}"${disabled ? ' aria-disabled="true"' : ''}>
        <a class="mm-row" ${disabled ? 'aria-disabled="true"' : `href="#${page}"`}><span class="mm-ico">${art}</span><span class="mm-t">${a.querySelector('.n-text').textContent}</span></a>
        ${has ? `<button class="mm-chev"${disabled ? ' disabled aria-disabled="true"' : ''} aria-label="Show ${a.querySelector('.n-text').textContent} pages">${icon('chevron-down', 20)}</button>` : ''}
      </div>
      ${has ? `<div class="mm-subs" hidden>${subs.map(t => `<a class="mm-row mm-sub" href="#${t.toLowerCase().replace(/ /g, '-')}"><span class="mm-t">${t}</span></a>`).join('')}</div>` : ''}`;
  }).join('');

  const draw = () => {
    sheet.innerHTML = `<div class="mm-grip"></div><div class="mm-list">${rows()}</div>
      <div class="mm-foot"><button class="mm-round mm-gear" aria-label="Mod menu">${icon('settings', 20)}</button>
        <button class="mm-sale">${icon('channels', 20)}Quick sale</button>
        <button class="mm-round mm-close" aria-label="Close">${icon('x', 20)}</button></div>`;
    const page = (location.hash.slice(1) || 'home');
    // The page you are on sits in a pill with its own sub-pages open under it, as in the app.
    const parent = sheet.querySelector(`.mm-item[data-page="${page}"]`) ||
      sheet.querySelector(`.mm-item[data-page="${Object.keys(window.SUBNAV || {}).find(k => (SUBNAV[k] || []).some(t => t.toLowerCase().replace(/ /g, '-') === page)) || '\u0000'}"]`);
    if (parent && parent.getAttribute('aria-disabled') !== 'true') {
      parent.classList.add('on');
      const subs = parent.nextElementSibling;
      if (subs && subs.classList.contains('mm-subs')) { subs.hidden = false; parent.querySelector('.mm-chev')?.classList.add('open'); }
    }
    sheet.querySelector(`.mm-sub[href="#${page}"]`)?.classList.add('on');
  };

  const open = () => { draw(); sheet.hidden = false; document.body.classList.add('m-menu-open'); };
  const close = () => { sheet.hidden = true; document.body.classList.remove('m-menu-open'); };

  sheet.addEventListener('click', ev => {
    if (ev.target.closest('.mm-item[aria-disabled="true"]')) { ev.preventDefault(); return; }
    const chev = ev.target.closest('.mm-chev');
    if (chev) {
      const subs = chev.closest('.mm-item').nextElementSibling;
      if (subs && subs.classList.contains('mm-subs')) { subs.hidden = !subs.hidden; chev.classList.toggle('open', !subs.hidden); }
      return;
    }
    // The gear is how the mod menu is reached on a phone, where there is no Alt+M to press.
    if (ev.target.closest('.mm-gear')) { close(); window.ShopMod?.open(); return; }
    if (ev.target.closest('.mm-close') || ev.target.closest('.mm-row')) close();
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !sheet.hidden) close(); });

  document.body.append(sheet);
  const button = document.getElementById('mobileMenu');
  // Replaces app.js's drawer: the button is swapped for a copy of itself so the old listener goes with it.
  const fresh = button.cloneNode(true);
  button.replaceWith(fresh);
  fresh.addEventListener('click', () => (sheet.hidden ? open() : close()));
  window.PhoneMenu = { open, close, isOpen: () => !sheet.hidden };
})();
