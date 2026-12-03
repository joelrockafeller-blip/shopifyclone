// Mod menu (user's request, 2026-11-28; ours, not on live): a hidden draggable card, opened with Alt+M or by typing
// "mod" outside a text field. It sets the store up as a shop of a kind in one press (shops.js: a plant shop, a watch
// shop, clothing, coffee, skincare, bikes) and makes it look like it sells: made-up paid orders (+5 / +25 / +100, or enough to
// reach a sales target over 7, 30 or 90 days), their average size and how many are already fulfilled, the Live View
// visitor count, the notification badge and the store's name. "Clear made-up orders" removes only its own orders.
// The card remembers its settings, where it was dragged and whether it was open, collapsed or see-through.
(() => {
  const KEY = 'shopify-clone-mod-v1';
  const state = Object.assign({ aov: 65, fulfilled: 70, visitors: 0, wobble: true, liveOrders: false, badge: 12, name: 'My Store', target: 10000, days: 30, shop: 'plants', shopOrders: true, push: false, pushOff: false, flash: '', open: false, collapsed: false, ghost: false, pos: null },
    (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* keep for this page */ } };

  // A device can end up subscribed without this switch ever being touched -- OneSignal's own prompt will do it,
  // and did on the user's phone (2026-11-29). The stored `push` flag then stayed false and orders rang into
  // nothing while the Test button, which skips the flag, worked fine: that is exactly what the user saw
  // ("i got the noti not sellout"). So what gates a ring is the device's real subscription, read from the SDK
  // into `pushLive`, and the only thing the switch decides is whether it was deliberately turned off.
  // `pushKnown` is the other half of it. The SDK takes a moment to answer, so the switch used to render OFF on a
  // phone that was in fact subscribed -- and a tap on a switch that looks off, once the answer has landed, reads
  // as turning it off and unsubscribes the device. That is what kept dropping the user's phone (2026-11-29).
  // Until the answer is in, the switch is disabled and the line says so; nothing can unsubscribe by accident.
  let pushLive = false, pushKnown = false;
  function readPush() {
    if (!(window.ChaChing && ChaChing.available())) { pushKnown = true; return; }
    ChaChing.status().then(s => {
      pushLive = !!s.id; pushKnown = true;
      if (pushLive && !state.pushOff && !state.push) { state.push = true; save(); }
      render();
    });
  }
  addEventListener('load', readPush);
  const e = Store.esc, $ = Store.money;

  // ---------- Made-up orders ----------
  const FIRST = ['Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'James', 'Sophia', 'Lucas', 'Mia', 'Ethan', 'Chloe', 'Mason', 'Grace', 'Logan', 'Zoe', 'Daniel', 'Lily', 'Henry', 'Nora', 'Jack', 'Aria', 'Leo', 'Ella', 'Owen', 'Maya', 'Caleb', 'Ruby', 'Isaac', 'Hazel', 'Ryan'];
  const LAST = ['Smith', 'Johnson', 'Brown', 'Garcia', 'Miller', 'Davis', 'Martinez', 'Wilson', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'Lee', 'Harris', 'Clark', 'Lewis', 'Walker', 'Young', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Adams', 'Nelson', 'Hill', 'Rivera', 'Campbell', 'Mitchell'];
  const MAIL = ['gmail.com', 'yahoo.com', 'outlook.com', 'icloud.com', 'hotmail.com'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const person = () => { const f = pick(FIRST), l = pick(LAST); return { name: `${f} ${l}`, email: `${f}.${l}${Math.random() < .4 ? Math.floor(Math.random() * 90 + 10) : ''}@${pick(MAIL)}`.toLowerCase() }; };
  // A time in the last `days` days, more of them recent (so the sales line climbs like a growing store), mostly in
  // waking hours, never in the future.
  const when = days => {
    const d = new Date(Date.now() - (1 - Math.sqrt(Math.random())) * days * 864e5);
    d.setHours(Math.random() < .85 ? 8 + Math.floor(Math.random() * 15) : Math.floor(Math.random() * 24), Math.floor(Math.random() * 60), Math.floor(Math.random() * 60));
    return (d > new Date() ? new Date(Date.now() - Math.random() * 36e5) : d).toISOString();
  };
  // One order near the chosen average size: one product (sometimes two), quantity to match.
  const makeOrder = (days, regulars) => {
    const ps = Store.get().products.filter(p => Number(p.price) > 0);
    const lines = (ps.length > 1 && Math.random() < .3 ? [pick(ps), pick(ps)] : [pick(ps)]).filter((p, i, a) => a.indexOf(p) === i);
    const goal = state.aov * (0.55 + Math.random() * 0.9) / lines.length;
    const items = lines.map(p => ({ product: p.id, price: Number(p.price), qty: Math.min(12, Math.max(1, Math.round(goal / Number(p.price)))) }));
    const who = regulars.length && Math.random() < .25 ? pick(regulars) : person();
    regulars.push(who);
    return { items, created: when(days), fulfilled: Math.random() * 100 < state.fulfilled, ...who };
  };
  const canSell = () => {
    if (Store.get().products.some(p => Number(p.price) > 0)) return true;
    toast('Add a product with a price first');
    return false;
  };
  const addOrders = (count, days = state.days) => {
    if (!canSell()) return;
    const regulars = [], list = Array.from({ length: count }, () => makeOrder(days, regulars));
    Store.addOrders(list);
    done(`${count} orders added`);
  };
  // Adds orders until total sales reach the target (within one order of it).
  const fillTarget = () => {
    if (!canSell()) return;
    const need = state.target - Store.sales();
    if (need <= 0) return toast(`Sales are already over ${$(state.target)}`);
    const regulars = [], list = [];
    let sum = 0;
    while (sum < need && list.length < 5000) { const o = makeOrder(state.days, regulars); sum += Store.totals(o.items, '').total; list.push(o); }
    Store.addOrders(list);
    done(`${list.length} orders added · ${$(Store.sales())} in sales`);
  };
  const done = msg => { toast(msg); refreshPage(); render(); };

  // ---------- Shop presets (shops.js) ----------
  // One press fills the admin with a made-up shop of the chosen kind, names the store after it and, if the box is
  // ticked, gives it 25 orders so it looks like it has been trading. The page reloads, because the store's name is
  // swapped into text that is already drawn; the message waits in `flash` and appears once the page is back.
  const setupShop = () => {
    const s = window.Shops.setup(state.shop);
    state.shop = s.id;
    state.name = s.name;
    let msg = `${s.label} set up · ${s.count} products`;
    if (state.shopOrders) {
      const regulars = [];
      Store.addOrders(Array.from({ length: 25 }, () => makeOrder(state.days, regulars)));
      msg += ' · 25 orders';
    }
    state.flash = msg;
    save();
    location.reload();
  };
  // Analytics redraws in place (keeps the scroll spot, lines morph); other pages redraw unless a form is being edited.
  const refreshPage = () => { if (window.refreshAnalytics && window.refreshAnalytics()) return; if (!window.dirty) showPage(location.hash.slice(1) || 'home'); };

  // Live orders: while on, a new order arrives every 20-45s (dated now) and the bell count goes up by one, so the
  // admin looks busy while you watch. Pages that list orders update; a page with unsaved edits is left alone.
  let nextLive = 0;
  setInterval(() => {
    if (!state.liveOrders || document.hidden || !Store.get().products.some(p => Number(p.price) > 0)) return;
    if (!nextLive) { nextLive = Date.now() + 20000 + Math.random() * 25000; return; }
    if (Date.now() < nextLive) return;
    nextLive = Date.now() + 20000 + Math.random() * 25000;
    liveOrder();
  }, 2000);
  // ---------- Sellout mode (the user asked for it, 2026-11-29) ----------
  // Flat spam: 50 orders three quarters of a second apart, start to finish. It began as a script of bursts and
  // lulls, but the point of it is the phone not stopping, so the user asked for one gap throughout.
  // Pressing it again stops it; leaving the page stops it too, since a run that outlived its tab would keep
  // filling the store from nowhere.
  const SELLOUT_GAP = 750;
  const SELLOUT_TOTAL = 50;
  const OPENS_IN = 4000;   // the grace period for locking the phone
  let sellout = null;

  function stopSellout(why) {
    if (!sellout) return;
    clearTimeout(sellout.timer);
    sellout = null;
    render();
    if (why) toast(why);
  }
  function startSellout() {
    if (sellout) return stopSellout('Sellout mode off');
    if (!Store.get().products.some(p => Number(p.price) > 0)) return toast('Set up a shop first');
    // Four seconds before the first order (the user asked, 2026-11-29): pressing the button and locking the
    // phone takes a moment, and iOS shows no banner while the clone is in the foreground, so an instant first
    // order was always missed.
    // The run is built whole, up front, and the ringing is handed to the Worker, which keeps time for it. The page
    // only paces the same orders into the store so the screen fills while anyone is watching -- and that half can
    // freeze without costing a notification, which is the point: iOS suspends a backgrounded tab's timers, so a
    // run paced here stopped the moment the phone locked (the user saw it stop after three).
    const queue = Array.from({ length: SELLOUT_TOTAL }, () => makeOrder(1, []));
    sellout = { left: SELLOUT_TOTAL, queue, timer: 0 };
    if (pushLive && !state.pushOff) {
      const orders = queue.map(o => ({ items: o.items.reduce((n, l) => n + (l.qty || 1), 0), total: $(Store.totals(o.items, '').total) }));
      ChaChing.rings(state.name, orders, SELLOUT_GAP, OPENS_IN).then(r => { if (!r.ok) toast(r.why); });
    }
    sellout.timer = setTimeout(selloutStep, OPENS_IN);
    render();
  }
  function selloutStep() {
    // No ring from here: the Worker is already ringing this same run.
    liveOrder(sellout.queue.shift(), false);
    if (--sellout.left <= 0) return stopSellout(`Sold out — ${SELLOUT_TOTAL} orders in`);
    sellout.timer = setTimeout(selloutStep, SELLOUT_GAP);
    render();
  }
  // Only the local half stops with the page; the Worker's run is already out of the page's hands.
  addEventListener('pagehide', () => stopSellout(''));

  // The switch alone lies: a phone can hold the permission with no device registered at OneSignal, and then the
  // orders ring into nothing. This line is the truth, read from the SDK, so the phone itself can say what is wrong.
  function showPushStatus() {
    const el = q('#modPushId'); const push = window.ChaChing;
    if (!el) return;
    if (!push || !push.available()) return void (el.textContent = '');
    if (!pushKnown) el.textContent = 'checking…';
    push.status().then(s => {
      pushLive = !!s.id;
      el.textContent = s.id ? `registered · ${s.id.slice(0, 8)}` :
        s.why ? s.why :
        s.permission === 'denied' ? 'blocked in Settings' :
        s.permission !== 'granted' ? 'not allowed yet' :
        !s.worker ? 'no service worker registered' :
        !s.token ? 'allowed, but this browser made no push subscription' :
        'the browser subscribed, OneSignal did not record it';
    });
  }

  function liveOrder(order, ringIt = true) {
    const o = order || makeOrder(1, []); o.created = new Date().toISOString();
    Store.addOrders([o]);
    // `addOrders` appends, so the one that just landed is the last, not orders[0] -- which was the oldest order
    // in the store, and what every push had been describing.
    const fresh = Store.get().orders.at(-1);
    if (ringIt && pushLive && !state.pushOff) ChaChing.ring(ChaChing.forOrder(fresh, state.name));
    state.badge = Math.min(99, state.badge + 1); save(); applyBadge();
    if (/^#(analytics|orders|customers|live-view|home)?$/.test(location.hash)) refreshPage();
    render();
  }

  // ---------- Store name (shown everywhere the page says "My Store"), badge, visitors ----------
  const initials = n => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'S';
  const rename = root => {
    if (state.name === 'My Store') return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      if (n.parentElement && n.parentElement.closest('.mod-card, script, style')) continue;
      if (n.nodeValue.includes('My Store')) n.nodeValue = n.nodeValue.replaceAll('My Store', state.name);
      else if (n.nodeValue === 'MS' && n.parentElement && n.parentElement.matches('.avatar, .st-avatar')) n.nodeValue = initials(state.name);
    }
  };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => rename(n.nodeType === 3 ? n.parentNode || n : n)))).observe(document.documentElement, { childList: true, subtree: true });
  const applyBadge = () => { const b = document.querySelector('.bell .badge'); if (b) { b.textContent = state.badge; b.hidden = !(state.badge > 0); } };
  let live = state.visitors;
  // liveOrder: one live order now (the tests use it instead of waiting 20-45s).
  // open(): the phone has no keyboard, so the menu sheet's gear opens the card instead of Alt+M (phone-menu.js).
  window.ShopMod = { visitors: () => live, liveOrder: () => liveOrder(), open: () => { state.open = true; save(); render(); }, toggle: () => toggle() };
  setInterval(() => {
    if (!state.wobble || !state.visitors) { live = state.visitors; } else { live = Math.max(0, Math.round(state.visitors + (Math.random() - .5) * Math.max(2, state.visitors * .2))); }
    const el = document.getElementById('lvVisitors');
    if (el) el.textContent = live;
  }, 3000);

  // ---------- The card ----------
  const card = document.createElement('div');
  card.className = 'mod-card';
  card.hidden = true;
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', 'Mod menu');
  card.innerHTML = `<header class="mod-head"><strong>Mod Menu</strong>
      <button type="button" data-mod="ghost" aria-label="See-through" title="See-through">◐</button>
      <button type="button" data-mod="collapse" aria-label="Collapse" title="Collapse">–</button>
      <button type="button" data-mod="close" aria-label="Close" title="Close (Alt+M)">×</button></header>
    <div class="mod-body">
      <p class="mod-stats"></p>
      <div class="mod-label">Shop preset</div>
      <div class="mod-row"><button type="button" id="modShop" class="mod-pickbtn" data-mod="pick" aria-haspopup="listbox" aria-expanded="false"><span></span><i></i></button><button type="button" data-mod="shop">Set up</button></div>
      <div class="mod-pick" id="modShopList" role="listbox" aria-label="Shop preset" hidden></div>
      <label class="mod-check mod-gap"><input id="modShopOrders" type="checkbox"> and 25 orders</label>
      <div class="mod-label">Add orders</div>
      <div class="mod-row"><button type="button" data-mod="add5">+5</button><button type="button" data-mod="add25">+25</button><button type="button" data-mod="add100">+100</button></div>
      <div class="mod-label">Sales target</div>
      <div class="mod-row"><label class="mod-money">$<input id="modTarget" type="number" min="1" step="100" aria-label="Sales target"></label>
        <select id="modDays" aria-label="Over"><option value="7">7 days</option><option value="30">30 days</option><option value="90">90 days</option></select>
        <button type="button" data-mod="fill">Fill</button></div>
      <div class="mod-label">Average order <output id="modAovOut"></output></div>
      <input id="modAov" type="range" min="15" max="400" step="5" aria-label="Average order size">
      <div class="mod-label">Already fulfilled <output id="modFulOut"></output></div>
      <input id="modFul" type="range" min="0" max="100" step="5" aria-label="Share of new orders already fulfilled">
      <div class="mod-label">Live visitors</div>
      <div class="mod-row"><input id="modVisitors" type="number" min="0" step="1" aria-label="Visitors right now"><label class="mod-check"><input id="modWobble" type="checkbox"> Move a little</label></div>
      <label class="mod-check mod-gap"><input id="modLive" type="checkbox"> Live orders (a new one every 20-45s)</label>
      <div class="mod-row"><button type="button" data-mod="sellout" id="modSellout">Sellout mode</button><span class="mod-why" id="modSelloutLeft"></span></div>
      <div class="mod-row mod-gap"><label class="mod-check"><input id="modPush" type="checkbox"> Push to my phone</label><button type="button" data-mod="testpush" class="mod-quiet">Test</button></div>
      <p class="mod-why" id="modPushWhy"></p>
      <p class="mod-why" id="modPushId"></p>
      <div class="mod-label">Notifications</div>
      <div class="mod-row"><input id="modBadge" type="number" min="0" max="99" step="1" aria-label="Notification count"></div>
      <div class="mod-label">Store name</div>
      <div class="mod-row"><input id="modName" type="text" maxlength="40" aria-label="Store name"><button type="button" data-mod="name">Save</button></div>
      <div class="mod-row mod-end"><button type="button" data-mod="clear" class="mod-quiet">Clear made-up</button><button type="button" data-mod="reset" class="mod-danger">Reset store</button></div>
    </div>`;
  document.body.append(card);
  const q = s => card.querySelector(s);
  // ---------- The shop picker (ours: a dark list like the rest of the card, grouped by what the shop sells,
  // since a native drop-down on Windows is a white box that has nothing to do with the card) ----------
  const SHOPS = window.Shops.list();
  const shopLabel = id => (SHOPS.find(s => s.id === id) || SHOPS[0]).label;
  const groups = SHOPS.reduce((g, s) => { (g[s.group] = g[s.group] || []).push(s); return g; }, {});
  q('#modShopList').innerHTML = Object.entries(groups).map(([group, list]) =>
    `<p class="mod-pg">${e(group)}</p>` + list.map(s => `<button type="button" role="option" data-shop="${s.id}" aria-selected="false">${e(s.label)}</button>`).join('')).join('');
  const picker = q('#modShopList'), pickBtn = q('#modShop');
  const options = () => [...picker.querySelectorAll('[data-shop]')];
  function openPick() {
    picker.style.top = pickBtn.offsetTop + pickBtn.offsetHeight + 4 + 'px';
    picker.hidden = false;
    pickBtn.setAttribute('aria-expanded', 'true');
    const on = picker.querySelector('[aria-selected="true"]') || options()[0];
    on.scrollIntoView({ block: 'nearest' });
    on.focus();
  }
  function closePick(focus) {
    if (picker.hidden) return;
    picker.hidden = true;
    pickBtn.setAttribute('aria-expanded', 'false');
    if (focus) pickBtn.focus();
  }
  picker.addEventListener('click', ev => {
    const b = ev.target.closest('[data-shop]');
    if (!b) return;
    state.shop = b.dataset.shop;
    save(); render();
    closePick(true);
  });
  picker.addEventListener('keydown', ev => {
    const all = options(), i = all.indexOf(document.activeElement);
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      ev.preventDefault();
      const next = all[(i + (ev.key === 'ArrowDown' ? 1 : all.length - 1) + all.length) % all.length];
      next.scrollIntoView({ block: 'nearest' });
      next.focus();
    } else if (ev.key === 'Home' || ev.key === 'End') { ev.preventDefault(); all[ev.key === 'Home' ? 0 : all.length - 1].focus(); }
    else if (ev.key === 'Escape') { ev.preventDefault(); closePick(true); }
  });
  document.addEventListener('mousedown', ev => { if (!picker.hidden && !picker.contains(ev.target) && !ev.target.closest('#modShop')) closePick(false); });

  function render() {
    card.hidden = !state.open;
    card.classList.toggle('is-ghost', state.ghost);
    q('.mod-body').hidden = state.collapsed;
    q('[data-mod="collapse"]').textContent = state.collapsed ? '+' : '–';
    const os = Store.get().orders, fake = os.filter(o => o.fake).length;
    q('.mod-stats').textContent = `${$(Store.sales())} in sales · ${os.length} order${os.length === 1 ? '' : 's'}${fake ? ` (${fake} made up)` : ''}`;
    const set = (sel, v) => { const el = q(sel); if (document.activeElement !== el) el.value = v; };
    set('#modTarget', state.target); set('#modDays', state.days); set('#modAov', state.aov); set('#modFul', state.fulfilled);
    set('#modVisitors', state.visitors); set('#modBadge', state.badge); set('#modName', state.name);
    pickBtn.querySelector('span').textContent = shopLabel(state.shop);
    options().forEach(b => b.setAttribute('aria-selected', String(b.dataset.shop === state.shop)));
    q('#modShopOrders').checked = state.shopOrders;
    const push = window.ChaChing;
    q('#modPush').checked = pushLive && !state.pushOff;
    q('#modPush').disabled = !(push && push.available()) || !pushKnown;
    q('[data-mod="testpush"]').disabled = !(push && push.available());
    q('#modPushWhy').textContent = !push || !push.available() ? 'Only on the hosted clone, over https'
      : !pushKnown ? 'Checking this phone…'
      : pushLive && !state.pushOff ? 'Every order rings your phone' : '';
    showPushStatus();
    q('#modWobble').checked = state.wobble;
    q('#modLive').checked = state.liveOrders;
    q('#modSellout').textContent = sellout ? 'Stop' : 'Sellout mode';
    q('#modSelloutLeft').textContent = sellout
      ? (sellout.left === SELLOUT_TOTAL ? 'lock your phone…' : `${sellout.left} to go`)
      : `${SELLOUT_TOTAL} orders, no let-up`;
    q('#modAovOut').textContent = '~' + $(state.aov).replace('.00', '');
    q('#modFulOut').textContent = state.fulfilled + '%';
    if (state.pos && state.open) {
      // Account settings can arrive from a much wider desktop. Keep the whole
      // card reachable on this device, including after rotation or a resize.
      state.pos = {
        x: Math.max(0, Math.min(innerWidth - card.offsetWidth, Number(state.pos.x) || 0)),
        y: Math.max(0, Math.min(innerHeight - card.offsetHeight, Number(state.pos.y) || 0)),
      };
      card.style.left = state.pos.x + 'px'; card.style.top = state.pos.y + 'px'; card.style.right = 'auto';
    }
  }
  const toggle = () => { state.open = !state.open; save(); render(); };

  card.addEventListener('click', ev => {
    const act = ev.target.closest('[data-mod]')?.dataset.mod;
    if (!act) return;
    if (act === 'close') state.open = false;
    else if (act === 'collapse') state.collapsed = !state.collapsed;
    else if (act === 'ghost') state.ghost = !state.ghost;
    else if (act === 'add5') addOrders(5);
    else if (act === 'add25') addOrders(25);
    else if (act === 'add100') addOrders(100);
    else if (act === 'fill') fillTarget();
    else if (act === 'sellout') { startSellout(); return; }
    else if (act === 'testpush') { ChaChing.ring({ shop: state.name, items: 2, total: $(70.49), channel: 'Online Store' }).then(r => toast(r.ok ? 'Push sent' : r.why)); return; }
    else if (act === 'pick') { if (picker.hidden) openPick(); else closePick(true); return; }
    else if (act === 'shop') return setupShop();
    else if (act === 'clear') { Store.clearFakeOrders(); done('Made-up orders cleared'); }
    else if (act === 'reset') { Store.reset(); done('Store reset'); }
    else if (act === 'name') {
      const n = q('#modName').value.trim() || 'My Store';
      if (n !== state.name) { state.name = n; save(); location.reload(); return; }
    }
    closePick(false);
    save(); render();
  });
  card.addEventListener('input', ev => {
    const t = ev.target, n = Number(t.value);
    if (t.id === 'modTarget' && n > 0) state.target = n;
    if (t.id === 'modDays') state.days = n;
    if (t.id === 'modAov') state.aov = n;
    if (t.id === 'modFul') state.fulfilled = n;
    if (t.id === 'modVisitors') { state.visitors = Math.max(0, Math.round(n) || 0); live = state.visitors; const el = document.getElementById('lvVisitors'); if (el) el.textContent = live; }
    if (t.id === 'modShopOrders') state.shopOrders = t.checked;
    if (t.id === 'modPush') {
      state.push = t.checked;
      state.pushOff = !t.checked;   // turning it off has to stick, or the line above would switch it back on
      save();
      if (t.checked) ChaChing.subscribe().then(r => { if (!r.ok) { state.push = false; save(); toast(r.why); } else toast('Push on — orders will ring your phone'); readPush(); render(); });
      // Only a tap on a switch that was really showing ON unsubscribes. Otherwise a stale OFF -- the state the
      // switch is in for the moment before the SDK answers -- could take the device off on the next tap.
      else if (pushLive) ChaChing.unsubscribe().then(() => { pushLive = false; render(); });
    }
    if (t.id === 'modWobble') state.wobble = t.checked;
    if (t.id === 'modLive') { state.liveOrders = t.checked; nextLive = 0; }
    if (t.id === 'modBadge') { state.badge = Math.min(99, Math.max(0, Math.round(n) || 0)); applyBadge(); }
    save(); render();
  });
  q('#modName').addEventListener('keydown', ev => { if (ev.key === 'Enter') q('[data-mod="name"]').click(); });

  // Drag by the header (pointer events: mouse and touch); the card stays inside the window.
  let drag = null;
  q('.mod-head').addEventListener('pointerdown', ev => {
    if (ev.target.closest('button')) return;
    const r = card.getBoundingClientRect();
    drag = { dx: ev.clientX - r.left, dy: ev.clientY - r.top };
    q('.mod-head').setPointerCapture(ev.pointerId);
  });
  q('.mod-head').addEventListener('pointermove', ev => {
    if (!drag) return;
    state.pos = { x: Math.min(innerWidth - card.offsetWidth, Math.max(0, ev.clientX - drag.dx)), y: Math.min(innerHeight - 40, Math.max(0, ev.clientY - drag.dy)) };
    render();
  });
  q('.mod-head').addEventListener('pointerup', () => { if (drag) { drag = null; save(); } });

  // Alt+M, or typing "mod" anywhere but a text field.
  let typed = '';
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && !picker.hidden) { closePick(true); return; }
    if (ev.altKey && ev.key.toLowerCase() === 'm') { ev.preventDefault(); toggle(); return; }
    if (ev.target.closest('input, textarea, [contenteditable="true"], select') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    typed = (typed + ev.key.toLowerCase()).slice(-3);
    if (typed === 'mod') { typed = ''; toggle(); }
  });

  Store.on(render);
  addEventListener('resize', () => { if (state.open) render(); });
  // A message left by the press that reloaded the page (setting a shop up, renaming the store).
  if (state.flash) { const m = state.flash; state.flash = ''; save(); setTimeout(() => toast(m), 400); }
  rename(document.documentElement);
  applyBadge();
  render();
})();
