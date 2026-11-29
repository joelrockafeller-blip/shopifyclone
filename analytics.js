// Analytics (live /analytics, 1920x945, read 2026-11-28; DESIGN.md "Analytics"). Live's 24 cards in its grid: three
// 543px columns 16px apart (wide cards 1101), rows 74 / 389 / 254 / 344 / 344 / 389 / 344 / 344 / 344 tall from y102,
// 20px corners, 16px padding, titles 13px/600 with a 2px dotted #ddd underline, values 20px/600.
// With no orders every card shows live's empty state (a flat line solid up to now, dashed after; 0%; "No data").
// Orders (real or the mod menu's) fill it in: sales, sessions and conversion follow them, the cohort table counts
// real repeat buyers, sell-through counts units sold. The traffic splits (devices, places, referrers, landing
// pages, funnel steps) are ASSUMED shares of those sessions, steady per day so the page doesn't jump on a redraw.
(() => {
  const $ = Store.money, e = Store.esc;
  const day = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const fmtDay = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const DAYS = 30;
  // Steady pseudo-random 0..1 for a day number (no jitter between redraws).
  const noise = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const title = t => `<h3 class="an-t"><span>${t}</span></h3>`;
  const nodata = '<p class="an-none">No data for this date range</p>';
  const pct = (a, b) => b ? (Math.round(a / b * 1000) / 10).toString().replace(/\.0$/, '') + '%' : '0%';
  const num = n => Math.round(n).toLocaleString('en-US');

  // ---------- Line charts at live's spots (live, 2026-11-28) ----------
  // The plot runs from y85 to `bottom` and ends 20px in from the card's right edge; the y labels (11px) end 21px left of
  // it, so their width sets its left edge (61 for "$10", 53 for "10", 71 for "100%"); gridlines #f2f2f2; x labels 14px
  // under it; the legend's text 35px above the card's bottom. Empty (Today): 24 hourly points, today's line solid to
  // the hour before now and dotted through this hour, yesterday's dashed (2 6) and lighter over the whole width.
  // With orders: 30 daily points, one solid line over a light fill.
  const ctx = document.createElement('canvas').getContext('2d');
  const textW = t => { ctx.font = '400 11px ShopifyInter, Inter, sans-serif'; return ctx.measureText(t).width; };
  // Each chart's data, for hover, keyboard and motion (see "Active charts" below). `lastSeen` keeps the values last
  // drawn per chart so a redraw morphs from them instead of growing from zero again.
  const charts = {}, lastSeen = {};
  let chartSeq = 0;
  // Lines are smooth monotone curves (live: a selling store's charts curve between points; Polaris Viz draws them
  // with d3's monotone curve, which never overshoots a point).
  const curve = (vals, top, h) => {
    const n = vals.length, X = i => i / (n - 1) * 1000, Y = v => top ? h - v / top * h : h;
    const x = vals.map((_, i) => X(i)), y = vals.map(Y);
    if (n < 3) return 'M' + x.map((xi, i) => `${xi.toFixed(1)},${y[i].toFixed(1)}`).join(' L');
    const sl = x.slice(0, -1).map((xi, i) => (y[i + 1] - y[i]) / (x[i + 1] - xi)), t = y.map(() => 0);
    t[0] = sl[0]; t[n - 1] = sl[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = sl[i - 1] * sl[i] <= 0 ? 0 : (sl[i - 1] + sl[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (sl[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
      const a = t[i] / sl[i], b = t[i + 1] / sl[i], q = a * a + b * b;
      if (q > 9) { const k = 3 / Math.sqrt(q); t[i] = k * a * sl[i]; t[i + 1] = k * b * sl[i]; }
    }
    let d = `M${x[0].toFixed(1)},${y[0].toFixed(1)}`;
    for (let i = 0; i < n - 1; i++) { const dx = (x[i + 1] - x[i]) / 3; d += ` C${(x[i] + dx).toFixed(1)},${(y[i] + t[i] * dx).toFixed(1)} ${(x[i + 1] - dx).toFixed(1)},${(y[i + 1] - t[i + 1] * dx).toFixed(1)} ${x[i + 1].toFixed(1)},${y[i + 1].toFixed(1)}`; }
    return d;
  };
  const areaOf = (vals, top, h) => `${curve(vals, top, h)} L1000,${h} L0,${h}Z`;
  const plot = ({ name, tipFmt, tipLabels, bottom, today, yesterday, top, yFmt, xLabels, solidTo = null, legend, brush, plotTop = 85, right = 20, padLeft = 0 }) => {
    const ys = [top, top / 2, 0].map(yFmt), L = Math.round(padLeft + 42 + Math.max(...ys.map(textW))), h = bottom - plotTop;
    const id = 'c' + ++chartSeq;
    charts[id] = { name, tipFmt, tipLabels, today, yesterday, top, h, solidTo, from: lastSeen[name] };
    lastSeen[name] = today.slice();
    const n = today.length, pts = a => a.map((v, i) => `${(i / (n - 1) * 1000).toFixed(1)},${(top ? h - v / top * h : h).toFixed(1)}`);
    const P = pts(today);
    const path = (p, attrs) => p.length > 1 ? `<polyline points="${p.join(' ')}" fill="none" vector-effect="non-scaling-stroke" stroke-width="2" ${attrs}/>` : '';
    const line = (d, attrs) => `<path d="${d}" fill="none" vector-effect="non-scaling-stroke" stroke-width="2" ${attrs}/>`;
    return `<div class="an-plot" data-chart="${id}" tabindex="0" role="img" aria-label="${name} chart. Use the arrow keys to move between points." style="top:${plotTop}px;left:${L}px;right:${right}px;height:${h}px"><svg viewBox="0 0 1000 ${h}" preserveAspectRatio="none" aria-hidden="true">
        ${[0, h / 2, h].map(y => `<line x1="0" x2="1000" y1="${y}" y2="${y}" stroke="#f2f2f2" vector-effect="non-scaling-stroke"/>`).join('')}
        ${yesterday ? line(curve(yesterday, top, h), 'class="an-ly" stroke="rgba(10, 151, 213, .5)" stroke-dasharray="2 6"') : ''}
        ${top && solidTo === null ? `<path class="an-area" d="${areaOf(today, top, h)}" fill="rgba(19, 172, 240, .08)"/>` : ''}
        ${solidTo === null ? line(curve(today, top, h), 'class="an-lt" stroke="#13acf0" stroke-linejoin="round"') : path(P.slice(0, solidTo), 'class="an-lt" stroke="#13acf0" stroke-linejoin="round"')}
        ${solidTo === null ? '' : path(P.slice(solidTo - 1, solidTo + 1), 'stroke="#13acf0" stroke-dasharray="0.1 5" stroke-linecap="round"')}
      </svg></div>
      ${ys.map((t, i) => `<span class="an-y" style="top:${plotTop + i * h / 2 - 8}px;right:calc(100% - ${L - 21}px)">${t}</span>`).join('')}
      ${(innerWidth < 768 && xLabels.length > 5 ? xLabels.filter((_, i) => i % Math.ceil(xLabels.length / 5) === 0) : xLabels)
        .map(([t, f]) => `<span class="an-x" style="top:${bottom + 14}px;left:calc(${L}px + (100% - ${L + right}px) * ${f})">${t}</span>`).join('')}
      ${brush ? `<span class="an-brush" style="top:${bottom + 38}px;left:${L}px"></span>`: ''}
      <div class="an-legend">${legend.map(([t, alt]) => `<span><i${alt ? ' class="alt"' : ''}></i>${t}</span>`).join('')}</div>`;
  };
  const niceTop = v => { if (v <= 0) return 0; const p = 10 ** Math.floor(Math.log10(v)); return Math.ceil(v / p) * p; };
  const money0 = v => v >= 1000 ? '$' + (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'K' : '$' + Math.round(v);

  window.renderAnalytics = () => {
    const os = Store.get().orders, has = os.length > 0;
    const now = new Date(), today = day(now), yest = new Date(today - 864e5);
    const hourNow = Math.max(1, now.getHours());
    // Daily buckets for the last 30 days.
    const sums = Array(DAYS).fill(0), counts = Array(DAYS).fill(0);
    os.forEach(o => { const i = DAYS - 1 - Math.round((today - day(o.created)) / 864e5); if (i >= 0 && i < DAYS) { sums[i] += o.total; counts[i]++; } });
    const sessions = counts.map((c, i) => has ? Math.round(c * 38 + 18 + noise(today / 864e5 - (DAYS - 1 - i)) * 30) : 0);
    const totalSessions = sessions.reduce((a, b) => a + b, 0), totalOrders = counts.reduce((a, b) => a + b, 0), sales = Store.sales();
    const dayLabels = [0, 5, 10, 15, 20, 25, 29].map(i => [new Date(today - (DAYS - 1 - i) * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), i / 29]);
    const hourLabels = step => Array.from({ length: 24 / step }, (_, k) => { const hr = k * step; return [`${hr % 12 || 12} ${hr < 12 ? 'AM' : 'PM'}`, hr / 23]; });
    const legend = has ? [['Last 30 days']] : [[fmtDay(today)], [fmtDay(yest), true]];
    // Tooltip dates (live: "Nov 28, 2026, 2:00 PM" for each hour; one row per line).
    const at = (d, hr) => `${fmtDay(d)}, ${hr % 12 || 12}:00 ${hr < 12 ? 'AM' : 'PM'}`;
    const hourTips = Array.from({ length: 24 }, (_, hr) => [at(today, hr), at(yest, hr)]);
    const dayTips = Array.from({ length: DAYS }, (_, i) => [fmtDay(new Date(today - (DAYS - 1 - i) * 864e5))]);
    const chartOf = (name, tipFmt, values, bottom, yFmt, emptyTop, step = 3, brush = false) => has
      ? plot({ name, tipFmt, tipLabels: dayTips, bottom, today: values, top: niceTop(Math.max(...values)), yFmt, xLabels: dayLabels, legend, brush })
      : plot({ name, tipFmt, tipLabels: hourTips, bottom, today: Array(24).fill(0), yesterday: Array(24).fill(0), top: emptyTop, yFmt, xLabels: hourLabels(step), solidTo: hourNow, legend, brush });
    const rate = v => (Math.round(v * 10) / 10) + '%';

    // KPIs
    const customers = Store.get().customers.filter(c => c.orders > 0), returning = customers.filter(c => c.orders > 1).length;
    // Sparklines: flat (live's empty look) until there are orders, then the last 30 days' trend (ASSUMED look: the same
    // 63px slot, 1.5px blue line, 20px tall).
    const spark = vals => { const top = Math.max(...vals); if (!has || !top) return '<span class="spark"></span>'; const p = vals.map((v, i) => `${(i / (vals.length - 1) * 63).toFixed(1)},${(19 - v / top * 18).toFixed(1)}`).join(' '); return `<svg class="an-spark" viewBox="0 0 63 20" aria-hidden="true"><defs><linearGradient id="an-sg" x1="0" x2="1"><stop offset="0" stop-color="#8fdbfa"/><stop offset="1" stop-color="#13acf0"/></linearGradient></defs><polyline points="${p}" fill="none" stroke="url(#an-sg)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>`; };
    const fulfilledBy = Array(DAYS).fill(0), returningBy = Array(DAYS).fill(0), seen = new Set();
    [...os].reverse().forEach(o => { const i = DAYS - 1 - Math.round((today - day(o.created)) / 864e5); if (i < 0 || i >= DAYS) { seen.add(o.customer); return; } if (o.fulfilled) fulfilledBy[i]++; if (seen.has(o.customer)) returningBy[i]++; seen.add(o.customer); });
    const kpi = (t, v, vals) => `<div class="sc an-kpi">${title(t)}<p class="an-v">${v}</p>${spark(vals)}</div>`;
    const kpis = kpi('Gross sales', $(os.reduce((t, o) => t + o.sub, 0)), sums) + kpi('Returning customer rate', has ? pct(returning, customers.length) : '—', returningBy) +
      kpi('Orders fulfilled', String(os.filter(o => o.fulfilled).length), fulfilledBy) + kpi('Orders', String(os.length), counts);

    // Breakdown
    const g = os.reduce((t, o) => t + o.sub, 0), d = os.reduce((t, o) => t + o.off, 0);
    const v = { 'Gross sales': g, Discounts: -d, 'Net sales': g - d, 'Total sales': g - d };
    const breakdown = ['Gross sales', 'Discounts', 'Sales reversals', 'Net sales', 'Shipping charges', 'Return fees', 'Taxes', 'Total sales']
      .map(t => `<div class="an-line"><a href="#">${t}</a><b>${(v[t] || 0) < 0 ? '−' + $(-v[t]) : $(v[t] || 0)}</b><span>—</span></div>`).join('');

    // Bars for split cards (ASSUMED look: label, bar, value).
    const bars = (rows, fmt) => `<div class="an-bars">${rows.map(([label, val, max]) => `<div class="an-bar" tabindex="0"><span class="an-bl">${e(label)}</span><span class="an-track"><i style="width:${max && val ? Math.max(2, val / max * 100) : 0}%"></i></span><b>${fmt(val)}</b></div>`).join('')}</div>`;
    const split = (total, shares, fmt) => { const rows = shares.map(([l, s]) => [l, total * s]); const max = Math.max(...rows.map(r => r[1])); return bars(rows.map(r => [r[0], r[1], max]), fmt); };
    const products = Store.get().products;
    const soldBy = {}; os.forEach(o => o.items.forEach(it => { soldBy[it.product] = soldBy[it.product] || { units: 0, sales: 0 }; soldBy[it.product].units += it.qty; soldBy[it.product].sales += it.price * it.qty; }));
    const topProducts = Object.entries(soldBy).sort((a, b) => b[1].sales - a[1].sales).slice(0, 5);

    // Funnel (live's four columns: share of sessions, then count and the drop to the next step).
    const steps = [['Sessions', 1], ['Added to cart', .079], ['Reached checkout', .041], ['Completed checkout', totalSessions ? totalOrders / totalSessions : 0]];
    // Live: columns a quarter of the card wide from x16 (labels at 16 / 162 / 298 / 433), label 12px at y88, share
    // 14px/500 at y106, count 12px/500 at y126 with a 6px arrow and the step's rate (11px/650 #616161); 102px blue
    // bars standing on y328.
    const funnel = `<div class="an-funnel">${steps.map(([l, s], i) => `<div class="an-fc"><span class="an-fl">${l}</span><b>${has ? pct(s, 1) : '0%'}</b><small>${has ? num(totalSessions * s) : 0}<svg class="an-arr" viewBox="0 0 6 6" aria-hidden="true"><path d="M1 1l4 4M5 1.6V5H1.6" fill="none" stroke="#616161"/></svg><em>${has ? pct(i ? s / steps[i - 1][1] : 1, 1) : '0%'}</em></small><i class="an-fbar" style="height:${has ? Math.round(s * 170) : 0}px"></i></div>`).join('')}</div>`;

    // Cohorts: the last 8 full months; a customer's cohort is the month of their first order.
    const months = Array.from({ length: 8 }, (_, i) => new Date(today.getFullYear(), today.getMonth() - 8 + i, 1));
    const mkey = d => d.getFullYear() * 12 + d.getMonth();
    const firsts = {}, active = {};
    [...os].sort((a, b) => a.created.localeCompare(b.created)).forEach(o => { const k = mkey(new Date(o.created)); if (firsts[o.customer] === undefined) firsts[o.customer] = k; (active[o.customer] = active[o.customer] || new Set()).add(k); });
    const cohort = m => Object.keys(firsts).filter(c => firsts[c] === mkey(m));
    const keep = (members, base, k) => members.length ? pct(members.filter(c => active[c].has(base + k)).length, members.length) : '0%';
    const allMembers = months.flatMap(cohort);
    const cohortTable = `<table class="an-cohort"><thead><tr><th>Cohort</th><th>Customers</th>${months.map((_, k) => `<th>Month ${k}</th>`).join('')}</tr></thead><tbody>
      <tr class="all"><td>All cohorts</td><td>${allMembers.length}</td>${months.map((_, k) => `<td>${allMembers.length ? pct(allMembers.filter(c => active[c].has(firsts[c] + k)).length, allMembers.length) : '0%'}</td>`).join('')}</tr>
      ${months.map((m, i) => { const mem = cohort(m); return `<tr><td>${m.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</td><td>${mem.length}</td>${months.map((_, k) => k < months.length - i ? `<td class="c">${keep(mem, mkey(m), k)}</td>` : '<td></td>').join('')}</tr>`; }).join('')}
    </tbody></table>`;

    const salesSocial = sales * .22, sessSocial = totalSessions * .31;
    const home = products[0] ? '/products/' + products[0].id : '/collections/all';
    // Sell-through (live: the first product's name 11px #70707b at y47, then two 131px rows from y64 and y197, each
    // on a 1px blue axis with its rate at x27; a 0% row adds an 11 x 2 grey dash at x55).
    const rateOf = p => { if (!p) return 0; const s = (soldBy[p.id] || { units: 0 }).units, stock = Math.max(0, p.inventory); return s + stock ? s / (s + stock) : 0; };
    const sellThrough = products.length ? `<p class="an-stl">${e(products[0].title)} · Default Title · None</p>${[0, 1].map(r => { const rate = rateOf(products[r]); return `<div class="an-str" style="top:${64 + r * 133}px"><i class="an-axis${r ? ' b' : ''}"></i><span class="an-sbar" style="width:calc((100% - 90px) * ${rate})"></span><span class="an-sv">${pct(rate, 1)}</span>${rate ? '' : '<span class="an-dash"></span>'}</div>`; }).join('')}` : nodata;

    const card = (cls, inner) => `<div class="sc an-c ${cls}">${inner}</div>`;
    // The title bar stays at the top while the page scrolls (live: a sticky 52px white bar; its 1px
    // rgba(0,0,0,.07) bottom line shows once the page has scrolled).
    // On a phone the bar is the Shopify app's instead (DESIGN.md "Analytics on a phone"): a big title with a
    // chevron, a plus and a ..., and the date pill reads Today with a dot on it. Measured from screenshots of the
    // app, so the markup differs between the two widths; crossing the breakpoint redraws the page.
    const phone = innerWidth < 768;
    return `<div class="an-head">${head('chart-vertical', `Analytics <span class="an-chev" data-icon="chevron-down"></span><span class="an-sub">Refreshed today at ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>`,
      `<button class="an-m" aria-label="New exploration" data-icon="plus-circle"></button><button class="an-m an-m-more" aria-label="More">•••</button>` +
      `<button class="btn-white b13 icon-only" aria-label="More">•••</button><button class="btn-white b13 more">Try targets<span data-icon="chevron-down"></span></button>${dark('New exploration')}`)}</div>
    <div class="an-pills"><button class="btn-tint g pill an-dot">${I('calendar16')}${phone ? 'Today' : (has ? 'Last 30 days' : 'Today')}${I('chevron-down')}</button><button class="btn-tint g pill">${phone ? I('transfer') : I('calendar16')}${fmtDay(yest)}${phone ? '' : I('chevron-down')}</button><button class="btn-tint g pill">${phone ? '$' + I('transfer') + 'USD $' : '$ USD $'}</button></div>
    <div class="an-kpis">${kpis}</div>
    <div class="an-grid">
      ${card('wide h389', `${title('Total sales over time')}<p class="an-big">${$(sales)}</p>${chartOf('Total sales', $, sums, 303, money0, 10, 2)}`)}
      ${card('h389', `${title('Total sales breakdown')}${breakdown}`)}
      ${card('h254', `${title('Total sales by sales channel')}${has ? bars([['Online Store', sales, sales]], $) : nodata}`)}
      ${card('h254', `${title('Average order value over time')}<p class="an-big">${has ? $(sales / os.length) : '—'}</p>${chartOf('Average order value', $, sums.map((s, i) => counts[i] ? s / counts[i] : 0), 170, money0, 10)}`)}
      ${card('h254', `${title('Total sales by product')}${topProducts.length ? bars(topProducts.map(([id, s]) => [(products.find(p => p.id === id) || { title: 'Deleted product' }).title, s.sales, topProducts[0][1].sales]), $) : nodata}`)}
      ${card('h344', `${title('Sessions over time')}<p class="an-big">${num(totalSessions)}</p>${chartOf('Sessions', num, sessions, 234, num, 10, 3, true)}`)}
      ${card('h344', `${title('Conversion rate over time')}<p class="an-big">${has ? pct(totalOrders, totalSessions) : '—'}</p>${chartOf('Conversion rate', rate, counts.map((c, i) => sessions[i] ? c / sessions[i] * 100 : 0), 234, rate, 100, 3, true)}`)}
      ${card('h344', `${title('Conversion rate breakdown')}<p class="an-big">${has ? pct(totalOrders, totalSessions) : '—'}</p>${funnel}`)}
      ${card('h344', `${title('Sessions by device type')}${has ? split(totalSessions, [['Mobile', .71], ['Desktop', .27], ['Tablet', .02]], num) : nodata}`)}
      ${card('h344', `${title('Sessions by location')}${has ? split(totalSessions, [['United States', .62], ['Canada', .11], ['United Kingdom', .09], ['Australia', .06], ['Germany', .04]], num) : nodata}`)}
      ${card('h344', `${title('Total sales by social referrer')}${has ? split(salesSocial, [['Instagram', .48], ['TikTok', .31], ['Facebook', .21]], $) : nodata}`)}
      ${card('wide h389', `${title('Customer cohort analysis')}${cohortTable}`)}
      ${card('h389', `${title('Sessions by landing page')}${has ? split(totalSessions, [['/', .54], [home, .31], ['/collections/all', .15]], num) : nodata}`)}
      ${card('h344', `${title('Sessions by social referrer')}${has ? split(sessSocial, [['Instagram', .45], ['TikTok', .35], ['Facebook', .2]], num) : nodata}`)}
      ${card('h344', `${title('Total sales by referrer')}${has ? split(sales, [['Direct', .41], ['Google', .24], ['Instagram', .19], ['TikTok', .16]], $) : nodata}`)}
      ${card('h344', `${title('Performance by marketing channel')}${has ? split(sales, [['Direct', .41], ['Organic search', .24], ['Organic social', .35]], $) : '<p class="an-ch">Direct</p><i class="an-tick"></i><p class="an-zero">$0</p><div class="an-legend"><span><i></i>Direct</span></div>'}`)}
      ${card('h344', `${title('Sessions by referrer')}${has ? split(totalSessions, [['Direct', .38], ['Google', .27], ['Instagram', .14], ['TikTok', .11], ['Facebook', .1]], num) : nodata}`)}
      ${card('h344', `${title('Total sales by POS location')}${nodata}`)}
      ${card('h344', `${title('Products by sell-through rate')}${sellThrough}`)}
      ${card('h344', `${title('POS staff sales total')}${nodata}`)}
    </div>`;
  };
  // Opening the page replays live's load motion (lines rise from zero); only in-place redraws morph.
  PAGES.analytics = () => { Object.keys(lastSeen).forEach(k => delete lastSeen[k]); requestAnimationFrame(() => animate(true)); return renderAnalytics(); };
  // Redraw in place (new orders while the page is open): keeps the scroll spot and morphs the lines.
  window.refreshAnalytics = () => {
    const v = document.getElementById('sectionView');
    if (location.hash !== '#analytics' || !v.querySelector('.an-grid')) return false;
    const keep = document.getElementById('main').scrollTop;
    v.innerHTML = renderAnalytics();
    v.querySelectorAll('[data-icon]').forEach(el => { if (!el.children.length) el.insertAdjacentHTML('beforeend', icon(el.dataset.icon, 16)); });
    document.getElementById('main').scrollTop = keep;
    v.querySelector('.an-head').classList.toggle('scrolled', keep > 0);
    requestAnimationFrame(() => animate(false));
    return true;
  };

  // ---------- Active charts (Polaris Viz, the library live uses: github.com/Shopify/polaris-viz) ----------
  // Motion: on load a line rises from the zero line into its shape (spring tension 140, friction 18), the area under
  // it the same way with the spring clamped (120 / 20); when the data changes it morphs from the old shape (190 / 26).
  // Bars grow from zero (140 / 18). A spring is stepped at 60 fps until it settles.
  const spring = (k, c, clamp, onFrame) => {
    let x = 0, v = 0, last = performance.now();
    const step = t => {
      let dt = Math.min(0.064, (t - last) / 1000); last = t;
      while (dt > 0) { const h = Math.min(dt, 1 / 120); v += (-k * (x - 1) - c * v) * h; x += v * h; dt -= h; }
      if (clamp && x > 1) { x = 1; v = 0; }
      const done = Math.abs(x - 1) < 0.0005 && Math.abs(v) < 0.0005;
      onFrame(done ? 1 : x);
      if (!done) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  function animate(first, root = document.getElementById('sectionView')) {
    root.querySelectorAll('.an-plot[data-chart]').forEach(el => {
      const c = charts[el.dataset.chart];
      if (!c || !c.top) return;
      const from = c.from && c.from.length === c.today.length ? c.from : c.today.map(() => 0);
      if (from.every((v, i) => v === c.today[i])) return;
      const line = el.querySelector('.an-lt'), area = el.querySelector('.an-area');
      const at = p => c.today.map((v, i) => from[i] + (v - from[i]) * p);
      const draw = (p, which) => { const vals = at(p); if (which !== 'area' && line && c.solidTo === null) line.setAttribute('d', curve(vals, c.top, c.h)); if (which !== 'line' && area) area.setAttribute('d', areaOf(vals, c.top, c.h)); };
      draw(0);
      const morph = !!c.from && c.from.length === c.today.length;
      spring(morph ? 190 : 140, morph ? 26 : 18, false, p => draw(p, 'line'));
      spring(morph ? 190 : 120, morph ? 26 : 20, true, p => draw(p, 'area'));
    });
    if (!first) return;
    root.querySelectorAll('.an-track i, .an-sbar').forEach(b => { b.style.transformOrigin = 'left'; b.style.transform = 'scaleX(0)'; });
    root.querySelectorAll('.an-fbar').forEach(b => { b.style.transformOrigin = 'bottom'; b.style.transform = 'scaleY(0)'; });
    spring(140, 18, false, p => {
      root.querySelectorAll('.an-track i, .an-sbar').forEach(b => { b.style.transform = p === 1 ? '' : `scaleX(${Math.max(0, p)})`; });
      root.querySelectorAll('.an-fbar').forEach(b => { b.style.transform = p === 1 ? '' : `scaleY(${Math.max(0, p)})`; });
    });
  }

  // Hover (live, 2026-11-28): a 1px #cbcbcf guide line snaps to the nearest point, each line gets a 5px dot in its
  // colour with a 2px white ring, and a dark tooltip (#1b1b1b, 5px corners, 8px padding) sits 24px right of the
  // mouse at its height, flipping left near the window's edge: the chart name 12px/600 #fcfcfc, then per line an 8px
  // dot, the date 11px #a6a6a6 and the value in a #4a4a4a pill (12px/450, 4px corners). It fades in over 300ms and
  // follows over 150ms. Arrow keys move between points when a chart has focus.
  const tip = document.createElement('div');
  tip.className = 'an-tip'; tip.setAttribute('role', 'tooltip');
  document.body.append(tip);
  const hideTip = () => { tip.classList.remove('on'); document.querySelectorAll('.an-cross, .an-pt').forEach(n => n.remove()); };
  const placeTip = (x, y) => {
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let left = x + 24;
    if (left + w > innerWidth - 40) left = x - w - 24;
    const top = Math.min(Math.max(20, y), innerHeight - h - 20);
    tip.style.transform = `translate3d(${Math.round(Math.max(20, left))}px, ${Math.round(top)}px, 0)`;
  };
  const showTip = (title, rows, x, y) => {
    tip.innerHTML = `<p class="an-tip-t">${e(title)}</p>${rows.map(([label, value, alt]) => `<p class="an-tip-d"><i${alt ? ' class="alt"' : ''}></i>${e(label)}</p><p class="an-tip-v">${e(value)}</p>`).join('')}`;
    const fresh = !tip.classList.contains('on');
    if (fresh) tip.style.transition = 'none';
    placeTip(x, y);
    if (fresh) { tip.offsetWidth; tip.style.transition = ''; }
    tip.classList.add('on');
  };
  const pointAt = (el, i, mouse) => {
    const c = charts[el.dataset.chart], n = c.today.length, r = el.getBoundingClientRect();
    i = Math.max(0, Math.min(n - 1, i));
    el.dataset.at = i;
    const x = i / (n - 1) * r.width, y = v => c.top ? c.h - v / c.top * c.h : c.h;
    el.querySelectorAll('.an-cross, .an-pt').forEach(m => m.remove());
    el.insertAdjacentHTML('beforeend', `<span class="an-cross" style="left:${x}px"></span>`);
    const live = c.solidTo === null || i <= c.solidTo;
    const rows = [];
    if (live) { rows.push([c.tipLabels[i][0], c.tipFmt(c.today[i])]); el.insertAdjacentHTML('beforeend', `<span class="an-pt" style="left:${x}px;top:${y(c.today[i])}px"></span>`); }
    if (c.yesterday) { rows.push([c.tipLabels[i][1], c.tipFmt(c.yesterday[i]), true]); el.insertAdjacentHTML('beforeend', `<span class="an-pt alt" style="left:${x}px;top:${y(c.yesterday[i])}px"></span>`); }
    showTip(c.name, rows, mouse ? mouse[0] : r.left + x, mouse ? mouse[1] : r.top + y(c.today[i]));
  };
  const view = document.getElementById('main');
  view.addEventListener('mousemove', ev => {
    const el = ev.target.closest('.an-plot[data-chart]');
    if (el) { const c = charts[el.dataset.chart], r = el.getBoundingClientRect(); return pointAt(el, Math.round((ev.clientX - r.left) / r.width * (c.today.length - 1)), [ev.clientX, ev.clientY]); }
    const bar = ev.target.closest('.an-bar');
    if (bar) return showTip(bar.closest('.an-c, .hs-pop').querySelector('.an-t, .hs-pt').textContent, [[bar.querySelector('.an-bl').textContent, bar.querySelector('b').textContent]], ev.clientX, ev.clientY);
    const fc = ev.target.closest('.an-fc');
    if (fc) return showTip(fc.querySelector('.an-fl').textContent, [['Share of sessions', fc.querySelector('b').textContent], ['Sessions at this step', fc.querySelector('small').firstChild.textContent]], ev.clientX, ev.clientY);
    if (tip.classList.contains('on')) hideTip();
  });
  view.addEventListener('mouseleave', hideTip);
  view.addEventListener('focusin', ev => { const el = ev.target.closest('.an-plot[data-chart]'); if (el) pointAt(el, el.dataset.at ? Number(el.dataset.at) : charts[el.dataset.chart].today.length - 1); });
  view.addEventListener('focusout', hideTip);
  view.addEventListener('keydown', ev => {
    const el = ev.target.closest('.an-plot[data-chart]');
    if (!el) return;
    const i = Number(el.dataset.at || 0), n = charts[el.dataset.chart].today.length;
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[ev.key];
    if (to !== undefined) { ev.preventDefault(); pointAt(el, to); }
    if (ev.key === 'Escape') hideTip();
  });
  let wasPhone = innerWidth < 768;
  addEventListener('resize', () => { const now = innerWidth < 768; if (now !== wasPhone) { wasPhone = now; if (window.refreshAnalytics) refreshAnalytics(); } });
  document.getElementById('main').addEventListener('scroll', hideTip, { passive: true });
  window.addEventListener('hashchange', hideTip);
  // Shared with Home's sales charts (home-sales.js).
  window.AnCharts = { plot, animate, curve, niceTop, money0, noise, day, fmtDay, hideTip, forget: name => { delete lastSeen[name]; } };
  document.getElementById('main').addEventListener('scroll', ev => { const h = document.querySelector('#sectionView .an-head'); if (h) h.classList.toggle('scrolled', ev.target.scrollTop > 0); });
})();
