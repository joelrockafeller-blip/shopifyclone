// Home after the first sale (Shopify Help Center "Shopify Home page": the full metrics section shows once a store has
// sold; the layout read from a 2026 admin walkthrough video, youtube.com/watch?v=bvttW8pBAME at 0:57-1:25, and sized
// against the Sidekick box, which is 620px on live). DESIGN.md "Home with sales".
// - The status pill gives way to a strip: "Last 30 days · All channels" (date picker, channel menu), four metrics
//   (Sessions, Total sales, Orders, Conversion rate: a 13px grey label over the bold value and a small grey
//   sparkline; the hovered one darkens) and "Live visitors" with a green dot.
// - Hovering a metric drops a 643 x 457 card centred under the four metrics: the value (24px), "<metric> over
//   time", a one-line description (our wording), a pencil, and a smooth line for the period with the previous
//   period dashed, plus a legend.
// - The hero greets by time of day ("Good morning!" / "Let's keep growing your business"); order tasks
//   ("Fulfill orders 6") sit under Sidekick; the sidebar's Orders shows the same count.
// With no orders the Home stays as live's new-store Home.
(() => {
  const $ = Store.money, e = Store.esc, A = window.AnCharts;
  const DAY = 864e5;
  const day = A.day;
  const short = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const span = (a, b) => a.getFullYear() === b.getFullYear() ? `${short(a)} – ${short(b)}, ${b.getFullYear()}` : `${short(a)}, ${a.getFullYear()} – ${short(b)}, ${b.getFullYear()}`;
  const num = n => Math.round(n).toLocaleString('en-US');
  const pct = v => (Math.round(v * 10) / 10) + '%';
  const money0 = v => '$' + Math.round(v).toLocaleString('en-US');

  // ---------- Date range ----------
  // Picker choices (live): Today, Yesterday | Last N days/weeks/months (Include today), Period to date | Black Friday
  // Cyber Monday (a year list), Quarters (a quarter list) | Custom range (two calendar clicks).
  let range = { kind: 'last', n: 30, unit: 'days', includeToday: true };
  let channel = 'All channels';
  const bfcm = y => { const nov1 = new Date(y, 10, 1), thu = (11 - nov1.getDay()) % 7 + 22; const bf = new Date(y, 10, thu + 1); return [bf, new Date(y, 10, thu + 4)]; };
  function resolve(r) {
    const today = day(new Date()), yest = new Date(today - DAY);
    switch (r.kind) {
      case 'today': return { start: today, end: today, label: 'Today', hourly: true };
      case 'yesterday': return { start: yest, end: yest, label: 'Yesterday', hourly: true };
      case 'last': {
        const end = r.includeToday ? today : yest, days = r.n * ({ days: 1, weeks: 7, months: 30 })[r.unit];
        return { start: new Date(end - (days - 1) * DAY), end, label: `Last ${r.n} ${r.n === 1 ? r.unit.replace(/s$/, '') : r.unit}` };
      }
      case 'todate': {
        const s = { week: new Date(today - today.getDay() * DAY), month: new Date(today.getFullYear(), today.getMonth(), 1), quarter: new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3, 1), year: new Date(today.getFullYear(), 0, 1) }[r.unit];
        return { start: s, end: today, label: `${r.unit[0].toUpperCase() + r.unit.slice(1)} to date` };
      }
      case 'bfcm': { const [a, b] = bfcm(r.year); return { start: a, end: b > today ? today : b, label: `BFCM ${r.year}` }; }
      case 'quarter': { const a = new Date(r.year, (r.q - 1) * 3, 1), b = new Date(r.year, r.q * 3, 0); return { start: a, end: b > today ? today : b, label: `Q${r.q} ${r.year}` }; }
      default: return { start: r.start, end: r.end, label: span(r.start, r.end) };
    }
  }

  // ---------- Numbers for a range (same model as Analytics: sessions follow orders plus steady daily traffic) ----------
  function series(R) {
    const os = Store.get().orders, has = os.length > 0;
    const n = R.hourly ? 24 : Math.round((R.end - R.start) / DAY) + 1;
    const sales = Array(n).fill(0), orders = Array(n).fill(0);
    os.forEach(o => {
      const t = new Date(o.created);
      const i = R.hourly ? (day(t).getTime() === R.start.getTime() ? t.getHours() : -1) : Math.round((day(t) - R.start) / DAY);
      if (i >= 0 && i < n) { sales[i] += o.total; orders[i]++; }
    });
    const sessions = orders.map((c, i) => !has ? 0 : R.hourly ? Math.round(c * 38 + A.noise(R.start / DAY * 24 + i) * 3) : Math.round(c * 38 + 18 + A.noise((R.start.getTime() + i * DAY) / DAY) * 30));
    const conv = orders.map((c, i) => sessions[i] ? c / sessions[i] * 100 : 0);
    const sum = a => a.reduce((x, y) => x + y, 0);
    return { n, sales, orders, sessions, conv, totals: { sales: sum(sales), orders: sum(orders), sessions: sum(sessions), conv: sum(sessions) ? sum(orders) / sum(sessions) * 100 : 0 } };
  }
  const previous = R => { const len = R.end - R.start + DAY; return { ...R, start: new Date(R.start - len), end: new Date(R.end - len) }; };

  const METRICS = {
    sessions: { label: 'Sessions', title: 'Sessions over time', desc: 'Visits to your online store, counted per browsing session', key: 'sessions', show: num, tip: num, axis: num },
    sales: { label: 'Total sales', title: 'Total sales over time', desc: 'What customers paid, after discounts and returns, with shipping and taxes', key: 'sales', show: money0, tip: $, axis: A.money0 },
    orders: { label: 'Orders', title: 'Orders over time', desc: 'Orders placed across all sales channels', key: 'orders', show: num, tip: num, axis: num },
    conv: { label: 'Conversion rate', title: 'Conversion rate over time', desc: 'Share of online store sessions that ended in an order', key: 'conv', show: pct, tip: pct, axis: v => Math.round(v) + '%' },
  };
  const sparkline = vals => {
    const top = Math.max(...vals);
    const p = vals.map((v, i) => `${(i / Math.max(vals.length - 1, 1) * 24).toFixed(1)},${(11 - (top ? v / top * 10 : 0)).toFixed(1)}`).join(' ');
    return `<svg class="hs-spark" viewBox="0 0 24 12" aria-hidden="true"><polyline points="${p}" fill="none" stroke="#8a8a8a" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  };

  // ---------- Drawing the Home ----------
  const home = document.getElementById('homeView'), topbar = document.querySelector('.topbar'), hero = home.querySelector('.hero');
  const emptyHero = hero.innerHTML;
  const strip = document.createElement('div');
  strip.className = 'hs-strip';
  topbar.append(strip);
  const tasks = document.createElement('div');
  tasks.className = 'hs-tasks';
  document.getElementById('sidekickForm').after(tasks);
  const ordersLink = document.querySelector('#mainNav [data-page="orders"]');

  function render() {
    const os = Store.get().orders, selling = os.length > 0;
    const unfulfilled = os.filter(o => !o.fulfilled).length;
    topbar.classList.toggle('selling', selling);
    home.classList.toggle('selling', selling);
    // Sidebar badge (live: the count of orders to fulfil next to Orders).
    let badge = ordersLink.querySelector('.n-badge');
    if (unfulfilled) { if (!badge) { badge = document.createElement('span'); badge.className = 'n-badge'; ordersLink.append(badge); } badge.textContent = unfulfilled; }
    else if (badge) badge.remove();
    if (!selling) { if (hero.dataset.mode !== 'empty') { hero.innerHTML = emptyHero; hero.dataset.mode = 'empty'; } strip.innerHTML = ''; tasks.innerHTML = ''; closePop(); return; }
    const hr = new Date().getHours();
    const greet = `<span class="line">Good ${hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening'}!</span><span class="line">Let’s keep growing your business</span>`;
    if (hero.innerHTML !== greet) { hero.innerHTML = greet; hero.dataset.mode = 'selling'; }
    const R = resolve(range), S = series(R);
    strip.innerHTML = `<div class="hs-range"><button type="button" class="hs-date" aria-haspopup="dialog">${e(R.label)}</button><span class="hs-sep">·</span><button type="button" class="hs-chan" aria-haspopup="menu">${e(channel)}</button></div>
      <div class="hs-metrics">${Object.entries(METRICS).map(([k, m]) => `<button type="button" class="hs-m" data-metric="${k}"><span class="hs-ml">${m.label}</span><span class="hs-mv">${m.show(S.totals[m.key])}${sparkline(S[m.key])}</span></button>`).join('')}</div>
      <a class="hs-live" href="#live-view">Live visitors<i></i></a>`;
    tasks.innerHTML = unfulfilled ? `<a class="hs-task" href="#orders">Fulfill orders<span>${unfulfilled}</span></a>` : '';
    if (pop.dataset.metric) openPop(pop.dataset.metric, false);
  }

  // ---------- Metric card (hover) ----------
  const pop = document.createElement('div');
  pop.className = 'hs-pop';
  pop.hidden = true;
  topbar.append(pop);
  let closing = 0;
  function openPop(key, fresh = true) {
    clearTimeout(closing);
    const m = METRICS[key], R = resolve(range), P = previous(R), S = series(R), Q = series(P);
    const vals = S[m.key], prev = Q[m.key].slice(0, vals.length);
    while (prev.length < vals.length) prev.push(0);
    const top = A.niceTop(Math.max(...vals, ...prev)) || (key === 'conv' ? 100 : 10);
    const pts = vals.length;
    const xLabels = R.hourly ? [0, 3, 6, 9, 12, 15, 18, 21].map(h => [`${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`, h / 23])
      : Array.from({ length: Math.min(8, pts) }, (_, k) => { const i = Math.round(k * (pts - 1) / Math.max(Math.min(8, pts) - 1, 1)); return [short(new Date(R.start.getTime() + i * DAY)), i / Math.max(pts - 1, 1)]; });
    const at = (d, i) => R.hourly ? `${A.fmtDay(d)}, ${i % 12 || 12}:00 ${i < 12 ? 'AM' : 'PM'}` : A.fmtDay(new Date(d.getTime() + i * DAY));
    const tipLabels = vals.map((_, i) => [at(R.start, i), at(P.start, i)]);
    if (fresh) A.forget(m.title);
    pop.dataset.metric = key;
    pop.innerHTML = `<p class="hs-pv">${m.tip(S.totals[m.key])}</p><h3 class="hs-pt">${m.title}</h3><p class="hs-pd">${m.desc}</p>
      <button type="button" class="hs-edit" aria-label="Change metric" data-icon="edit"></button>
      ${A.plot({ name: m.title, tipFmt: m.tip, tipLabels, bottom: 357, plotTop: 124, right: 28, padLeft: 18, today: vals, yesterday: prev, top, yFmt: m.axis, xLabels,
        solidTo: R.kind === 'today' ? Math.max(1, new Date().getHours()) : null, legend: [[span(R.start, R.end)], [span(P.start, P.end), true]] })}`;
    pop.querySelectorAll('[data-icon]').forEach(el => { if (!el.children.length) el.insertAdjacentHTML('beforeend', icon(el.dataset.icon, 16)); });
    strip.querySelectorAll('.hs-m').forEach(b => b.classList.toggle('on', b.dataset.metric === key));
    // Centred under the four metrics, 16px below the strip.
    const g = strip.querySelector('.hs-metrics').getBoundingClientRect(), t = topbar.getBoundingClientRect();
    pop.style.left = `${Math.max(16, Math.min(t.width - 659, g.left - t.left + g.width / 2 - 321.5))}px`;
    pop.hidden = false;
    requestAnimationFrame(() => { pop.classList.add('on'); A.animate(fresh, pop); });
  }
  function closePop() { pop.classList.remove('on'); pop.hidden = true; delete pop.dataset.metric; strip.querySelectorAll('.hs-m.on').forEach(b => b.classList.remove('on')); A.hideTip(); }
  const later = () => { clearTimeout(closing); closing = setTimeout(closePop, 200); };
  strip.addEventListener('mouseover', ev => { const b = ev.target.closest('.hs-m'); if (b && b.dataset.metric !== pop.dataset.metric) openPop(b.dataset.metric); else if (b) clearTimeout(closing); });
  strip.addEventListener('mouseout', ev => { if (ev.target.closest('.hs-m') && !(ev.relatedTarget && (ev.relatedTarget.closest('.hs-m') || pop.contains(ev.relatedTarget)))) later(); });
  pop.addEventListener('mouseenter', () => clearTimeout(closing));
  pop.addEventListener('mouseleave', later);
  strip.addEventListener('focusin', ev => { const b = ev.target.closest('.hs-m'); if (b) openPop(b.dataset.metric); });
  strip.addEventListener('click', ev => {
    const b = ev.target.closest('.hs-m');
    if (b) return openPop(b.dataset.metric);
    if (ev.target.closest('.hs-date')) return openPicker();
    if (ev.target.closest('.hs-chan')) return openMenu(ev.target.closest('.hs-chan'));
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') { closePop(); closePicker(); closeMenu(); } });

  // ---------- Channel menu ----------
  const menu = document.createElement('div');
  menu.className = 'hs-menu'; menu.hidden = true; menu.setAttribute('role', 'menu');
  topbar.append(menu);
  function openMenu(btn) {
    closePicker();
    menu.innerHTML = ['All channels', 'Online Store'].map(c => `<button type="button" role="menuitemradio" aria-checked="${c === channel}" data-chan="${c}">${c}${c === channel ? icon('check', 16) : ''}</button>`).join('');
    const r = btn.getBoundingClientRect(), t = topbar.getBoundingClientRect();
    menu.style.left = `${r.left - t.left}px`;
    menu.hidden = false;
  }
  function closeMenu() { menu.hidden = true; }
  menu.addEventListener('click', ev => { const b = ev.target.closest('[data-chan]'); if (!b) return; channel = b.dataset.chan; closeMenu(); render(); });

  // ---------- Date picker (live: presets on the left; "Last [n] [unit] ☑ Include today"; two months; the range
  // and Cancel / Apply at the bottom) ----------
  const picker = document.createElement('div');
  picker.className = 'hs-dp'; picker.hidden = true; picker.setAttribute('role', 'dialog'); picker.setAttribute('aria-label', 'Date range');
  topbar.append(picker);
  let draft = null, list = 'main', pick = null, month = null;
  const LISTS = {
    main: [['Today', { kind: 'today' }], ['Yesterday', { kind: 'yesterday' }], null, ['Last', { kind: 'last', n: 30, unit: 'days', includeToday: true }], ['Period to date', 'todate'], null, ['Black Friday Cyber Monday', 'bfcm'], ['Quarters', 'quarters'], null, ['Custom range', 'custom']],
    todate: [['Week to date', { kind: 'todate', unit: 'week' }], ['Month to date', { kind: 'todate', unit: 'month' }], ['Quarter to date', { kind: 'todate', unit: 'quarter' }], ['Year to date', { kind: 'todate', unit: 'year' }]],
    bfcm: [0, 1, 2, 3].map(k => { const y = new Date().getFullYear() - (new Date() < bfcm(new Date().getFullYear())[0] ? 1 : 0) - k; return [`BFCM ${y}`, { kind: 'bfcm', year: y }]; }),
    quarters: Array.from({ length: 8 }, (_, k) => { const now = new Date(), q0 = now.getFullYear() * 4 + Math.floor(now.getMonth() / 3) - k; return [`Q${q0 % 4 + 1} ${Math.floor(q0 / 4)}`, { kind: 'quarter', q: q0 % 4 + 1, year: Math.floor(q0 / 4) }]; }),
  };
  const TITLES = { todate: 'Period to date', bfcm: 'Black Friday Cyber Monday', quarters: 'Quarters' };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function openPicker() {
    closeMenu(); closePop();
    draft = { ...range }; list = 'main'; pick = null;
    const R = resolve(draft); month = new Date(R.end.getFullYear(), R.end.getMonth() - 1, 1);
    drawPicker();
    picker.hidden = false;
  }
  function closePicker() { picker.hidden = true; }
  function monthGrid(m, R) {
    const first = new Date(m.getFullYear(), m.getMonth(), 1), days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(), today = day(new Date());
    const cells = Array(first.getDay()).fill('<span></span>');
    for (let d = 1; d <= days; d++) {
      const dt = new Date(m.getFullYear(), m.getMonth(), d), future = dt > today;
      const inR = dt >= R.start && dt <= R.end, edge = dt.getTime() === R.start.getTime() || dt.getTime() === R.end.getTime();
      cells.push(`<button type="button" class="hs-day${inR ? ' in' : ''}${edge ? ' edge' : ''}${dt.getTime() === today.getTime() ? ' today' : ''}" data-day="${dt.getTime()}"${future ? ' disabled' : ''}>${d}</button>`);
    }
    return `<div class="hs-cal"><p class="hs-mon">${m.toLocaleDateString('en-US', { month: 'long' })}&nbsp;&nbsp;${m.getFullYear()}</p><div class="hs-wk">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(w => `<span>${w}</span>`).join('')}</div><div class="hs-days">${cells.join('')}</div></div>`;
  }
  function drawPicker() {
    const R = resolve(draft), next = new Date(month.getFullYear(), month.getMonth() + 1, 1);
    const items = LISTS[list].map(it => it === null ? '<hr />' : `<button type="button" class="hs-pre${(typeof it[1] === 'object' && it[1].kind === draft.kind && (draft.kind === 'last' || same(it[1], draft))) || (it[1] === 'custom' && draft.kind === 'custom') || (typeof it[1] === 'string' && it[1] === ({ todate: 'todate', bfcm: 'bfcm', quarter: 'quarters' })[draft.kind]) ? ' on' : ''}" data-pre="${encodeURIComponent(JSON.stringify(it[1]))}">${it[0]}</button>`).join('');
    picker.innerHTML = `<div class="hs-dl">${list === 'main' ? '' : `<button type="button" class="hs-back">${icon('chevron-left', 16)}<b>${TITLES[list]}</b></button>`}${items}</div>
      <div class="hs-dr"><div class="hs-drh">${draft.kind === 'last' ? `<span>Last</span><input class="hs-n" type="number" min="1" max="365" value="${draft.n}" aria-label="Number" /><label class="hs-unit"><select aria-label="Unit">${['days', 'weeks', 'months'].map(u => `<option${u === draft.unit ? ' selected' : ''}>${u[0].toUpperCase() + u.slice(1)}</option>`).join('')}</select>${icon('select', 16)}</label><label class="hs-inc"><input type="checkbox"${draft.includeToday ? ' checked' : ''} /> Include today</label>` : `<span class="hs-rng">${e(R.label)}</span>`}</div>
        <div class="hs-cals"><button type="button" class="hs-nav prev" aria-label="Previous month">${icon('chevron-left', 16)}</button><button type="button" class="hs-nav next" aria-label="Next month">${icon('chevron-right', 16)}</button>${monthGrid(month, R)}${monthGrid(next, R)}</div>
        <div class="hs-df"><span>${e(span(R.start, R.end))}</span><button type="button" class="hs-cancel">Cancel</button><button type="button" class="hs-apply"${same(draft, range) ? ' disabled' : ''}>Apply</button></div></div>`;
  }
  picker.addEventListener('click', ev => {
    const t = ev.target.closest('button');
    if (!t) return;
    if (t.classList.contains('hs-pre')) {
      const v = JSON.parse(decodeURIComponent(t.dataset.pre));
      if (typeof v === 'string') { if (v === 'custom') { draft = { kind: 'custom', ...((R) => ({ start: R.start, end: R.end }))(resolve(draft)) }; } else list = v; }
      else { draft = v.kind === 'last' && draft.kind === 'last' ? draft : { ...v }; const R = resolve(draft); month = new Date(R.end.getFullYear(), R.end.getMonth() - 1, 1); }
      return drawPicker();
    }
    if (t.classList.contains('hs-back')) { list = 'main'; return drawPicker(); }
    if (t.classList.contains('hs-nav')) { month = new Date(month.getFullYear(), month.getMonth() + (t.classList.contains('next') ? 1 : -1), 1); return drawPicker(); }
    if (t.classList.contains('hs-day')) {
      const d = new Date(Number(t.dataset.day));
      if (!pick) { pick = d; draft = { kind: 'custom', start: d, end: d }; }
      else { draft = { kind: 'custom', start: d < pick ? d : pick, end: d < pick ? pick : d }; pick = null; }
      return drawPicker();
    }
    if (t.classList.contains('hs-cancel')) return closePicker();
    if (t.classList.contains('hs-apply')) { range = draft; closePicker(); render(); }
  });
  picker.addEventListener('input', ev => {
    if (ev.target.classList.contains('hs-n')) { const n = Math.max(1, Math.min(365, Math.round(Number(ev.target.value)) || 1)); draft = { ...draft, n }; const keep = ev.target.selectionStart; drawPicker(); const i = picker.querySelector('.hs-n'); i.focus(); try { i.setSelectionRange(keep, keep); } catch { /* number inputs */ } }
  });
  picker.addEventListener('change', ev => {
    if (ev.target.tagName === 'SELECT') { draft = { ...draft, unit: ev.target.value.toLowerCase() }; drawPicker(); }
    if (ev.target.type === 'checkbox') { draft = { ...draft, includeToday: ev.target.checked }; drawPicker(); }
  });
  document.addEventListener('mousedown', ev => {
    if (!picker.hidden && !picker.contains(ev.target) && !ev.target.closest('.hs-date')) closePicker();
    if (!menu.hidden && !menu.contains(ev.target) && !ev.target.closest('.hs-chan')) closeMenu();
  });

  Store.on(render);
  window.addEventListener('hashchange', () => { closePop(); closePicker(); closeMenu(); if (!location.hash || location.hash === '#home') render(); });
  window.HomeSales = { render, setRange: r => { range = r; render(); }, open: openPop, close: closePop };
  render();
})();
