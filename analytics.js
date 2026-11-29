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
  const plot = ({ bottom, today, yesterday, top, yFmt, xLabels, solidTo = null, legend, brush }) => {
    const ys = [top, top / 2, 0].map(yFmt), L = Math.round(42 + Math.max(...ys.map(textW))), h = bottom - 85;
    const n = today.length, pts = a => a.map((v, i) => `${(i / (n - 1) * 1000).toFixed(1)},${(top ? h - v / top * h : h).toFixed(1)}`);
    const P = pts(today);
    const path = (p, attrs) => p.length > 1 ? `<polyline points="${p.join(' ')}" fill="none" vector-effect="non-scaling-stroke" stroke-width="2" ${attrs}/>` : '';
    return `<div class="an-plot" style="top:85px;left:${L}px;height:${h}px"><svg viewBox="0 0 1000 ${h}" preserveAspectRatio="none" aria-hidden="true">
        ${[0, h / 2, h].map(y => `<line x1="0" x2="1000" y1="${y}" y2="${y}" stroke="#f2f2f2" vector-effect="non-scaling-stroke"/>`).join('')}
        ${yesterday ? path(pts(yesterday), 'stroke="rgba(10, 151, 213, .5)" stroke-dasharray="2 6"') : ''}
        ${top && solidTo === null ? `<path d="M0 ${h} L${P.join(' L')} L1000 ${h}Z" fill="rgba(19, 172, 240, .08)"/>` : ''}
        ${path(solidTo === null ? P : P.slice(0, solidTo), 'stroke="#13acf0" stroke-linejoin="round"')}
        ${solidTo === null ? '' : path(P.slice(solidTo - 1, solidTo + 1), 'stroke="#13acf0" stroke-dasharray="0.1 5" stroke-linecap="round"')}
      </svg></div>
      ${ys.map((t, i) => `<span class="an-y" style="top:${85 + i * h / 2 - 8}px;right:calc(100% - ${L - 21}px)">${t}</span>`).join('')}
      ${xLabels.map(([t, f]) => `<span class="an-x" style="top:${bottom + 14}px;left:calc(${L}px + (100% - ${L + 20}px) * ${f})">${t}</span>`).join('')}
      ${brush ? `<span class="an-brush" style="top:${bottom + 38}px;left:${L}px"></span>` : ''}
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
    const chartOf = (values, bottom, yFmt, emptyTop, step = 3, brush = false) => has
      ? plot({ bottom, today: values, top: niceTop(Math.max(...values)), yFmt, xLabels: dayLabels, legend, brush })
      : plot({ bottom, today: Array(24).fill(0), yesterday: Array(24).fill(0), top: emptyTop, yFmt, xLabels: hourLabels(step), solidTo: hourNow, legend, brush });

    // KPIs
    const customers = Store.get().customers.filter(c => c.orders > 0), returning = customers.filter(c => c.orders > 1).length;
    const kpi = (t, v) => `<div class="sc an-kpi">${title(t)}<p class="an-v">${v}</p><span class="spark"></span></div>`;
    const kpis = kpi('Gross sales', $(os.reduce((t, o) => t + o.sub, 0))) + kpi('Returning customer rate', has ? pct(returning, customers.length) : '—') +
      kpi('Orders fulfilled', String(os.filter(o => o.fulfilled).length)) + kpi('Orders', String(os.length));

    // Breakdown
    const g = os.reduce((t, o) => t + o.sub, 0), d = os.reduce((t, o) => t + o.off, 0);
    const v = { 'Gross sales': g, Discounts: -d, 'Net sales': g - d, 'Total sales': g - d };
    const breakdown = ['Gross sales', 'Discounts', 'Sales reversals', 'Net sales', 'Shipping charges', 'Return fees', 'Taxes', 'Total sales']
      .map(t => `<div class="an-line"><a href="#">${t}</a><b>${(v[t] || 0) < 0 ? '−' + $(-v[t]) : $(v[t] || 0)}</b><span>—</span></div>`).join('');

    // Bars for split cards (ASSUMED look: label, bar, value).
    const bars = (rows, fmt) => `<div class="an-bars">${rows.map(([label, val, max]) => `<div class="an-bar"><span class="an-bl">${e(label)}</span><span class="an-track"><i style="width:${max && val ? Math.max(2, val / max * 100) : 0}%"></i></span><b>${fmt(val)}</b></div>`).join('')}</div>`;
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
    return `<div class="an-head">${head('chart-vertical', `Analytics <span class="an-sub">Refreshed today at ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>`, `<button class="btn-white b13 icon-only" aria-label="More">•••</button><button class="btn-white b13 more">Try targets<span data-icon="chevron-down"></span></button>${dark('New exploration')}`)}</div>
    <div class="an-pills"><button class="btn-tint g pill an-dot">${I('calendar16')}${has ? 'Last 30 days' : 'Today'}${I('chevron-down')}</button><button class="btn-tint g pill">${I('calendar16')}${fmtDay(yest)}${I('chevron-down')}</button><button class="btn-tint g pill">$ USD $</button></div>
    <div class="an-kpis">${kpis}</div>
    <div class="an-grid">
      ${card('wide h389', `${title('Total sales over time')}<p class="an-big">${$(sales)}</p>${chartOf(sums, 303, money0, 10, 2)}`)}
      ${card('h389', `${title('Total sales breakdown')}${breakdown}`)}
      ${card('h254', `${title('Total sales by sales channel')}${has ? bars([['Online Store', sales, sales]], $) : nodata}`)}
      ${card('h254', `${title('Average order value over time')}<p class="an-big">${has ? $(sales / os.length) : '—'}</p>${chartOf(sums.map((s, i) => counts[i] ? s / counts[i] : 0), 170, money0, 10)}`)}
      ${card('h254', `${title('Total sales by product')}${topProducts.length ? bars(topProducts.map(([id, s]) => [(products.find(p => p.id === id) || { title: 'Deleted product' }).title, s.sales, topProducts[0][1].sales]), $) : nodata}`)}
      ${card('h344', `${title('Sessions over time')}<p class="an-big">${num(totalSessions)}</p>${chartOf(sessions, 234, num, 10, 3, true)}`)}
      ${card('h344', `${title('Conversion rate over time')}<p class="an-big">${has ? pct(totalOrders, totalSessions) : '—'}</p>${chartOf(counts.map((c, i) => sessions[i] ? c / sessions[i] * 100 : 0), 234, t => (Math.round(t * 10) / 10) + '%', 100, 3, true)}`)}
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
  PAGES.analytics = () => renderAnalytics();
  document.getElementById('main').addEventListener('scroll', ev => { const h = document.querySelector('#sectionView .an-head'); if (h) h.classList.toggle('scrolled', ev.target.scrollTop > 0); });
})();
