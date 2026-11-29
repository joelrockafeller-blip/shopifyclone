// Store setup pages made working (user's request, 2026-11-28): Collections, Inventory, Gift cards, Files, Menus,
// Blog posts and Pages read and write Store like actions.js does for orders. List layouts reuse live's measured
// tables; the edit forms are ASSUMED (same card and field styles as the product and draft order forms).
(() => {
  const e = Store.esc, $ = Store.money;
  const ic = n => `<span class="ic" data-icon="${n}"></span>`;
  const H = (iconName, title, actions = '', back = '') => `<div class="lp-head"><div class="lp-title">${back ? `<a class="pd-back" href="#${back}" aria-label="Back">${ic('chevron-left')}</a>` : ''}<span class="lp-ico" data-icon="${iconName}"></span><h1>${title}</h1></div><div class="lp-actions">${actions}</div></div>`;
  const link = (label, href) => `<a class="btn-primary" href="#${href}">${label}</a>`;
  const filter = ph => `<div class="filter-card lt-filter"><button class="view-select">All<span data-icon="select"></span></button><label class="filter-search">${ic('search')}<input class="list-filter" placeholder="${ph}" /></label><button class="cols-btn" data-icon="layout-columns-3"></button></div>`;
  const table = (cols, head, rows) => `<div class="tbl lt"><div class="tr th" style="grid-template-columns:${cols}">${head}</div>${rows.join('')}</div>`;
  const row = (cols, cells, href) => `<a class="tr link" href="#${href}" style="grid-template-columns:${cols}">${cells}</a>`;
  const CB = '<span class="c-check"><span class="cb"></span></span>';
  const thumb = src => src ? `<img class="thumb" src="${e(src)}" alt="" />` : `<span class="thumb-empty">${ic('image')}</span>`;
  const visible = v => v ? '<span class="badge-success">Visible</span>' : '<span class="badge-neutral">Hidden</span>';
  const day = iso => Store.date(iso);
  const excerpt = (t, n = 60) => { t = String(t || '').trim(); return t.length > n ? t.slice(0, n) + '…' : t; };
  const field = (label, k, value = '', attrs = '') => `<label class="pd-label">${label}</label><input class="pd-input" data-k="${k}" value="${e(value)}" ${attrs} />`;
  const editor = (k, value = '') => `<div class="pd-editor"><div class="pd-text su-text" contenteditable="true" data-k="${k}">${e(value)}</div></div>`;
  const actions = (saveId, deleteId) => `<div class="fm-actions">${deleteId ? `<button class="btn-critical" data-act="delete" data-id="${e(deleteId)}">Delete</button><span class="grow"></span>` : ''}<button class="btn-primary" data-act="${saveId}">Save</button></div>`;
  const form = (kind, id, main, side = '') => `<div class="pd fm su" data-kind="${kind}" data-id="${e(id || '')}"><div class="pd-main">${main}<p class="pd-error" hidden></p></div><aside class="pd-side">${side}</aside></div>`;
  const view = () => document.getElementById('sectionView');
  const val = k => { const el = view().querySelector(`.su [data-k="${k}"]`); return el ? (el.isContentEditable ? el.innerText.trim() : el.value.trim()) : ''; };
  const fail = msg => { const err = view().querySelector('.su .pd-error'); err.textContent = msg; err.hidden = false; };
  const emptyCta = (html, href) => html.replace(/class="btn-primary( b600)?" href="#"/g, (m, b) => `class="btn-primary${b || ''}" href="#${href}"`);
  const wrap = (key, fn) => { const orig = PAGES[key]; PAGES[key] = () => fn(orig); };

  // ---------- Collections ----------
  const COLL_COLS = '36px 48px 392fr 392fr 400fr 392fr';
  LISTS.collections = () => {
    const cs = Store.get().collections;
    return H('collection', 'Collections', link('Add collection', 'collection/new')) + filter('Search and filter') +
      (cs.length ? table(COLL_COLS, `${CB}<span></span><span>Title</span><span class="right p6">Products</span><span>Conditions</span><span class="right p30">Sales channels</span>`,
        cs.map(c => { const first = Store.product(c.products.find(id => Store.product(id))); return row(COLL_COLS, `${CB}<span class="c-img">${thumb(first && first.image)}</span><span class="p-name">${e(c.title)}</span><span class="right p6">${c.products.filter(id => Store.product(id)).length}</span><span></span><span class="right p30">1</span>`, 'collection/' + c.id); }))
        : '<p class="list-empty sc">No collections yet. <a href="#collection/new">Add collection</a></p>');
  };
  const collectionPage = id => {
    const c = id !== 'new' && Store.item('collections', id);
    if (id !== 'new' && !c) return null;
    const ps = Store.get().products;
    return {
      title: c ? `Collections · ${c.title}` : 'Add collection', parent: 'collections',
      html: H('collection', c ? e(c.title) : 'Add collection', '', 'collections') + form('collections', c && c.id,
        `<div class="sc pd-card">${field('Title', 'title', c ? c.title : '', 'placeholder="e.g. Summer collection, Under $100, Staff picks"')}<label class="pd-label su-gap">Description</label>${editor('description', c ? c.description : '')}</div>
        <div class="sc pd-card"><h3 class="fm-h">Products</h3>${ps.length ? `<div class="su-checks">${ps.map(p => `<label class="su-check"><input type="checkbox" data-product="${p.id}" ${c && c.products.includes(p.id) ? 'checked' : ''} /><span class="c-img">${thumb(p.image)}</span><span>${e(p.title)}</span><span class="muted">${p.status}</span></label>`).join('')}</div>` : '<p class="muted">Add products first, then put them in collections.</p>'}</div>
        ${actions('saveCollection', c && c.id)}`,
        `<div class="sc pd-card"><h3 class="fm-h">Publishing</h3><p class="muted sm">Online Store</p></div>`),
    };
  };

  // ---------- Inventory: change stock in the table ----------
  const INV_COLS = '36px 48px 394fr 197fr 197fr 197fr 197fr 197fr 197fr';
  LISTS.inventory = () => H('inventory', 'Inventory', '<button class="btn-white b13">Stock counts</button><button class="btn-white b13">Export</button><button class="btn-white b13">Import</button>') + filter('Search and filter') +
    table(INV_COLS, `${CB}<span></span><span>Product</span><span>SKU</span><span class="right num">Unavailable</span><span class="right num">Committed</span><span class="right num">Available</span><span class="right num">On hand</span><span class="right num">Incoming</span>`,
      Store.get().products.map(p => `<div class="tr" data-search="${e(p.title.toLowerCase())}" style="grid-template-columns:${INV_COLS}">${CB}<span class="c-img">${thumb(p.image)}</span><span class="p-name"><a class="p-link" href="#product/${p.id}">${e(p.title)}</a></span><span class="muted">${e(p.sku) || 'No SKU'}</span><span class="right numv">0</span><span class="right numv">0</span><span class="right numv su-avail">${p.inventory}</span><span class="right"><input class="pd-input su-stock" type="number" step="1" data-stock="${p.id}" value="${p.inventory}" aria-label="On hand for ${e(p.title)}" /></span><span class="right numv">0</span></div>`));

  // ---------- Gift cards ----------
  const GC_COLS = '36px 260fr 140fr 260fr 200fr 160fr 160fr 96px';
  const newCode = () => Array.from({ length: 16 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  wrap('gift-cards', orig => {
    const gs = Store.get().giftCards;
    if (!gs.length) return emptyCta(orig(), 'gift-card/new');
    return H('gift', 'Gift cards', `<button class="btn-white b13">Export</button>${link('Create gift card', 'gift-card/new')}`) + filter('Search and filter gift cards') +
      table(GC_COLS, `${CB}<span>Code ending</span><span>Status</span><span>Customer</span><span>Date issued</span><span class="right p6">Initial value</span><span class="right p6">Balance</span><span></span>`,
        gs.map(g => `<div class="tr" style="grid-template-columns:${GC_COLS}">${CB}<span class="p-name">•••• ${e(g.code.slice(-4))}</span><span>${g.active ? '<span class="badge-success">Active</span>' : '<span class="badge-neutral">Deactivated</span>'}</span><span>${g.email ? e(g.email) : '<span class="muted">No customer</span>'}</span><span>${day(g.created)}</span><span class="right p6">${$(g.value)}</span><span class="right p6">${$(g.active ? g.value : 0)}</span><span class="su-row-btns"><button class="eye vis" data-act="toggleGift" data-id="${g.id}" aria-label="${g.active ? 'Deactivate' : 'Activate'}" title="${g.active ? 'Deactivate' : 'Activate'}" data-icon="${g.active ? 'lock' : 'check'}"></button><button class="eye vis" data-act="deleteGift" data-id="${g.id}" aria-label="Delete" title="Delete" data-icon="x"></button></span></div>`));
  });
  const giftPage = () => ({
    title: 'Create gift card', parent: 'gift-cards',
    html: H('gift', 'Create gift card', '', 'gift-cards') + form('giftCards', '',
      `<div class="sc pd-card"><h3 class="fm-h">Gift card details</h3>${field('Code', 'gcode', newCode(), 'maxlength="20"')}<p class="muted sm">Customers enter this code at checkout.</p>
        <label class="pd-label su-gap">Initial value</label><label class="pd-select pd-field fm-pct"><span class="muted">$</span><input data-k="value" type="number" min="1" step="0.01" value="50" aria-label="Initial value" /></label></div>
      <div class="sc pd-card"><h3 class="fm-h">Customer</h3>${field('Email', 'email', '', 'type="email" placeholder="Leave empty to sell or hand out yourself"')}</div>
      ${actions('saveGift')}`),
  });

  // ---------- Files: upload from the computer, delete ----------
  const FILE_COLS = '36px 44px 339fr 272fr 272fr 272fr 272fr 72px';
  const MAX = 2 * 1024 * 1024;
  const size = b => b >= 1e6 ? (b / 1e6).toFixed(2) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB';
  const refs = f => Store.get().products.filter(p => p.image === f.url).length;
  PAGES.files = () => {
    const fs = Store.get().files;
    return `<div class="lp-head"><div class="lp-title"><span class="lp-ico" data-icon="file"></span><h1>Files</h1></div>
    <div class="lp-actions"><button class="btn-white b13 icon-only" aria-label="More">•••</button><button class="btn-white b13"><span class="lead" data-icon="folder-add"></span>New folder</button><label class="btn-primary su-upload"><span data-icon="plus"></span>Files<input type="file" id="fileUpload" multiple hidden /></label></div></div>
    <div class="filter-card files-filter"><button class="view-select">All<span data-icon="select"></span></button><label class="filter-search">${ic('search')}<input class="list-filter" placeholder="Search and filter" /></label><button class="cols-btn" data-icon="layout-columns-3"></button></div>
    <div class="su-drop" id="fileDrop">${fs.length ? table(FILE_COLS, `${CB}<span></span><span>File name</span><span>Alt text</span><span>Date added ${ic('arrow-down')}</span><span class="right p6">Size</span><span>References</span><span></span>`,
      fs.map(f => { const dot = f.name.lastIndexOf('.'), n = refs(f); return `<div class="tr" style="grid-template-columns:${FILE_COLS};height:44px">${CB}<span class="c-img">${/^image\//.test(f.type) ? `<img class="thumb sm" src="${e(f.url)}" alt="" />` : `<span class="thumb-empty">${ic('file')}</span>`}</span><span class="p-name">${e(dot > 0 ? f.name.slice(0, dot) : f.name)}<span class="ext">${e(dot > 0 ? f.name.slice(dot) : '')}</span></span><span class="muted">${e(f.alt)}</span><span>${day(f.created)}</span><span class="right p6">${size(f.size)}</span><span>${n ? `${n} product${n > 1 ? 's' : ''}` : '<span class="muted">—</span>'}</span><span><button class="eye vis" data-act="deleteFile" data-id="${f.id}" aria-label="Delete ${e(f.name)}" data-icon="x"></button></span></div>`; }))
      : '<p class="list-empty sc">Drop files here, or use <b>+ Files</b> to upload.</p>'}</div>`;
  };
  const upload = files => {
    let added = 0;
    const list = [...files];
    list.forEach(file => {
      if (file.size > MAX) { toast(`${file.name} is over 2 MB`); return; }
      const reader = new FileReader();
      reader.onload = () => {
        Store.put('files', { name: file.name, url: reader.result, alt: '', size: file.size, type: file.type || 'application/octet-stream' });
        added++;
        if (added === list.filter(f => f.size <= MAX).length) { toast(added === 1 ? 'File uploaded' : `${added} files uploaded`); if (location.hash === '#files') showPage('files'); }
      };
      reader.readAsDataURL(file);
    });
  };
  document.addEventListener('change', ev => { if (ev.target.id === 'fileUpload') upload(ev.target.files); });
  document.addEventListener('dragover', ev => { if (location.hash === '#files' && ev.target.closest('#sectionView')) { ev.preventDefault(); document.getElementById('fileDrop')?.classList.add('over'); } });
  document.addEventListener('dragleave', ev => { if (!ev.relatedTarget || !ev.relatedTarget.closest('#sectionView')) document.getElementById('fileDrop')?.classList.remove('over'); });
  document.addEventListener('drop', ev => { if (location.hash === '#files' && ev.target.closest('#sectionView')) { ev.preventDefault(); document.getElementById('fileDrop')?.classList.remove('over'); upload(ev.dataTransfer.files); } });

  // ---------- Menus ----------
  const menuLine = (it = { label: '', link: '' }) => `<div class="su-line"><span class="su-grip">${ic('menu')}</span><input class="pd-input" data-item="label" value="${e(it.label)}" placeholder="Label" aria-label="Label" /><input class="pd-input" data-item="link" value="${e(it.link)}" placeholder="/collections/all" aria-label="Link" /><button class="eye vis" data-act="removeLine" aria-label="Remove item" data-icon="x"></button></div>`;
  PAGES.menus = () => `${H('content', 'Menus', '<button class="btn-white b13">URL redirects</button>' + link('Create menu', 'menu/new'))}${searchOnlyFilter()}
    ${table('830fr 830fr', `<span class="pl12">Menu ${ic('arrow-down')}</span><span>Menu items</span>`, Store.get().menus.map(m => `<a class="tr link" href="#menu/${m.id}" style="grid-template-columns:830fr 830fr;height:33px"><span class="p-name pl12">${e(m.title)}</span><span>${m.items.length ? e(m.items.map(i => i.label).join(', ')) : '<span class="muted">No items</span>'}</span></a>`))}`;
  const searchOnlyFilter = () => `<div class="filter-card lt-filter"><label class="filter-search so">${ic('search')}<input class="list-filter" placeholder="Search and filter" /></label><button class="cols-btn" aria-label="Sort" data-icon="sort"></button></div>`;
  const menuPage = id => {
    const m = id !== 'new' && Store.item('menus', id);
    if (id !== 'new' && !m) return null;
    return {
      title: m ? `Menus · ${m.title}` : 'Add menu', parent: 'menus',
      html: H('content', m ? e(m.title) : 'Add menu', '', 'menus') + form('menus', m && m.id,
        `<div class="sc pd-card">${field('Title', 'title', m ? m.title : '', 'placeholder="e.g. Sidebar menu"')}</div>
        <div class="sc pd-card"><h3 class="fm-h">Menu items</h3><div class="su-lines">${(m ? m.items : [{ label: '', link: '' }]).map(menuLine).join('')}</div>
          <button class="btn-tint g su-add" data-act="addLine"><span data-icon="plus"></span>Add menu item</button></div>
        ${actions('saveMenu', m && m.id)}`),
    };
  };

  // ---------- Blog posts and Pages (the same title + content + visibility form) ----------
  const DOC_COLS = '36px 330fr 200fr 430fr 300fr';
  const docList = (list, base, single) => table(DOC_COLS, `${CB}<span>Title</span><span>Visibility</span><span>Content</span><span class="right p6">Updated ${ic('arrow-down')}</span>`,
    Store.get()[list].map(d => row(DOC_COLS, `${CB}<span class="p-name">${e(d.title)}</span><span>${visible(d.visible)}</span><span class="muted">${e(excerpt(d.content))}</span><span class="right p6">${day(d.updated || d.created)}</span>`, `${single}/${d.id}`)));
  wrap('blog-posts', orig => Store.get().posts.length ? H('content', 'Blog posts', '<button class="btn-white b13">Manage blogs</button>' + link('Create blog post', 'blog-post/new')) + filter('Search and filter') + docList('posts', 'blog-posts', 'blog-post') : emptyCta(orig(), 'blog-post/new'));
  wrap('pages', orig => { const html = orig(); const cut = html.indexOf('<div class="tbl lt">'); return emptyCta(html.slice(0, cut), 'page/new').replace('<input placeholder', '<input class="list-filter" placeholder') + docList('pages', 'pages', 'page'); });
  const docPage = (list, single, parent, iconName, noun) => id => {
    const d = id !== 'new' && Store.item(list, id);
    if (id !== 'new' && !d) return null;
    return {
      title: d ? `${parent === 'pages' ? 'Pages' : 'Blog posts'} · ${d.title}` : `Add ${noun}`, parent,
      html: H(iconName, d ? e(d.title) : `Add ${noun}`, '', parent) + form(list, d && d.id,
        `<div class="sc pd-card">${field('Title', 'title', d ? d.title : '', `placeholder="${noun === 'page' ? 'e.g. About us, Sizing chart, FAQ' : 'e.g. Blog about your latest products or deals'}"`)}<label class="pd-label su-gap">Content</label>${editor('content', d ? d.content : '')}</div>
        ${actions('saveDoc', d && d.id)}`,
        `<div class="sc pd-card"><h3 class="fm-h">Visibility</h3><label class="su-radio"><input type="radio" name="vis" value="1" ${!d || d.visible ? 'checked' : ''} />Visible</label><label class="su-radio"><input type="radio" name="vis" value="0" ${d && !d.visible ? 'checked' : ''} />Hidden</label></div>`),
    };
  };

  Object.assign(window.DETAIL, {
    collection: collectionPage,
    'gift-card': id => id === 'new' ? giftPage() : null,
    menu: menuPage,
    'blog-post': docPage('posts', 'blog-post', 'blog-posts', 'content', 'blog post'),
    page: docPage('pages', 'page', 'pages', 'product', 'page'),
  });

  // ---------- Saving ----------
  const LIST_PAGE = { collections: 'collections', menus: 'menus', posts: 'blog-posts', pages: 'pages', giftCards: 'gift-cards' };
  const NOUN = { collections: 'Collection', menus: 'Menu', posts: 'Blog post', pages: 'Page', giftCards: 'Gift card' };
  document.addEventListener('click', ev => {
    const t = ev.target.closest('[data-act]');
    if (!t) return;
    const fm = t.closest('.su'), kind = fm && fm.dataset.kind, id = fm && fm.dataset.id || undefined;
    switch (t.dataset.act) {
      case 'saveCollection': {
        const title = val('title');
        if (!title) return fail("Title can't be blank");
        const nid = Store.put('collections', { title, description: val('description'), products: [...fm.querySelectorAll('[data-product]:checked')].map(x => x.dataset.product) }, id);
        toast(id ? 'Collection saved' : 'Collection created'); location.hash = 'collection/' + nid; break;
      }
      case 'saveMenu': {
        const title = val('title');
        if (!title) return fail("Title can't be blank");
        const items = [...fm.querySelectorAll('.su-line')].map(l => ({ label: l.querySelector('[data-item="label"]').value.trim(), link: l.querySelector('[data-item="link"]').value.trim() })).filter(i => i.label);
        const nid = Store.put('menus', { title, items }, id);
        toast(id ? 'Menu saved' : 'Menu created'); location.hash = 'menu/' + nid; break;
      }
      case 'addLine': fm.querySelector('.su-lines').insertAdjacentHTML('beforeend', menuLine()); fm.querySelectorAll('.su-line:last-child [data-icon]').forEach(el => { if (!el.children.length) el.insertAdjacentHTML('beforeend', icon(el.dataset.icon, 16)); }); fm.querySelector('.su-line:last-child input').focus(); break;
      case 'removeLine': t.closest('.su-line').remove(); break;
      case 'saveDoc': {
        const title = val('title');
        if (!title) return fail("Title can't be blank");
        const nid = Store.put(kind, { title, content: val('content'), visible: fm.querySelector('[name="vis"]:checked').value === '1', updated: Store.now() }, id);
        toast(`${NOUN[kind]} ${id ? 'saved' : 'created'}`); location.hash = (kind === 'posts' ? 'blog-post/' : 'page/') + nid; break;
      }
      case 'saveGift': {
        const code = val('gcode').toUpperCase().replace(/\s+/g, ''), value = Math.round(Number(val('value')) * 100) / 100;
        if (code.length < 8) return fail('Code must be at least 8 characters');
        if (Store.get().giftCards.some(g => g.code === code)) return fail('This code is already in use');
        if (!(value > 0)) return fail('Enter an initial value above $0');
        Store.put('giftCards', { title: 'gift-' + code.slice(-4).toLowerCase(), code, value, email: val('email'), active: true });
        toast('Gift card created'); location.hash = 'gift-cards'; break;
      }
      case 'delete': Store.remove(kind, t.dataset.id); toast(`${NOUN[kind]} deleted`); location.hash = LIST_PAGE[kind]; break;
      case 'toggleGift': { const g = Store.item('giftCards', t.dataset.id); Store.put('giftCards', { active: !g.active }, g.id); toast(g.active ? 'Gift card activated' : 'Gift card deactivated'); showPage('gift-cards'); break; }
      case 'deleteGift': Store.remove('giftCards', t.dataset.id); toast('Gift card deleted'); showPage('gift-cards'); break;
      case 'deleteFile': Store.remove('files', t.dataset.id); toast('File deleted'); showPage('files'); break;
    }
  });
  // Inventory: a new on-hand number saves when the field is left or Enter is pressed.
  document.addEventListener('change', ev => {
    const inp = ev.target.closest('[data-stock]');
    if (!inp) return;
    const n = Math.round(Number(inp.value) || 0);
    Store.saveProduct({ inventory: n }, inp.dataset.stock);
    inp.value = n; inp.closest('.tr').querySelector('.su-avail').textContent = n;
    toast('Inventory updated');
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches('[data-stock]')) ev.target.blur(); });
})();
