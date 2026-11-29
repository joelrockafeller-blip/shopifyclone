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

  // ---------- Line chart on live's grid (3 rules, y labels at 11px, x labels, legend) ----------
  const HOURS = ['12 AM', '2 AM', '4 AM', '6 AM', '8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM', '8 PM', '10 PM'];
  const HOURS3 = ['12 AM', '3 AM', '6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM'];
  const line = ({ w, h, values, top, yFmt, xLabels, solidTo = 1 }) => {
    const n = values.length, x = i => 50 + i * (w - 60) / Math.max(n - 1, 1), y = v => 10 + h - (top ? v / top : 0) * h;
    const cut = Math.max(1, Math.round(solidTo * (n - 1)));
    const pts = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
    return `<svg class="chart an-svg" viewBox="0 0 ${w} ${h + 30}" preserveAspectRatio="none" aria-hidden="true">
      ${[0, 1, 2].map(i => `<line x1="40" x2="${w}" y1="${10 + i * h / 2}" y2="${10 + i * h / 2}" stroke="#ebebeb"/>`).join('')}
      ${[1, .5, 0].map((f, i) => `<text x="32" y="${14 + i * h / 2}" text-anchor="end">${yFmt(top * f)}</text>`).join('')}
      ${top ? `<path d="M${x(0)} ${10 + h} L${pts.slice(0, cut + 1).join(' L')} L${x(cut)} ${10 + h}Z" fill="rgba(19, 172, 240, .08)"/>` : ''}
      <polyline points="${pts.slice(0, cut + 1).join(' ')}" fill="none" stroke="#13acf0" stroke-width="2" stroke-linejoin="round"/>
      ${cut < n - 1 ? `<polyline points="${pts.slice(cut).join(' ')}" fill="none" stroke="#13acf0" stroke-width="2" stroke-dasharray="2 4"/>` : ''}
      ${xLabels.map((t, i) => `<text x="${50 + i * (w - 60) / (xLabels.length - 1)}" y="${h + 28}" text-anchor="middle">${t}</text>`).join('')}
    </svg>`;
  };
  const niceTop = v => { if (v <= 0) return 0; const p = 10 ** Math.floor(Math.log10(v)); return Math.ceil(v / p) * p; };
  const money0 = v => v >= 1000 ? '$' + (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'K' : '$' + Math.round(v);

  window.renderAnalytics = () => {
    const os = Store.get().orders, has = os.length > 0;
    const now = new Date(), today = day(now), yest = new Date(today - 864e5);
    const nowFrac = (now - today) / 864e5;
    // Daily buckets for the last 30 days.
    const sums = Array(DAYS).fill(0), counts = Array(DAYS).fill(0);
    os.forEach(o => { const i = DAYS - 1 - Math.round((today - day(o.created)) / 864e5); if (i >= 0 && i < DAYS) { sums[i] += o.total; counts[i]++; } });
    const sessions = counts.map((c, i) => has ? Math.round(c * 38 + 18 + noise(today / 864e5 - (DAYS - 1 - i)) * 30) : 0);
    const totalSessions = sessions.reduce((a, b) => a + b, 0), totalOrders = counts.reduce((a, b) => a + b, 0), sales = Store.sales();
    const dayLabels = [0, 5, 10, 15, 20, 25, 29].map(i => { const d = new Date(today - (DAYS - 1 - i) * 864e5); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); });
    const legend = has ? '<div class="legend"><span><i></i>Last 30 days</span></div>' : `<div class="legend"><span><i></i>${fmtDay(today)}</span><span><i class="alt"></i>${fmtDay(yest)}</span></div>`;
    const chartOf = (values, w, h, yFmt, emptyTop, hours = HOURS) => has
      ? line({ w, h, values, top: niceTop(Math.max(...values)), yFmt, xLabels: dayLabels })
      : line({ w, h, values: Array(hours.length * 2).fill(0), top: emptyTop, yFmt, xLabels: hours, solidTo: nowFrac });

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
    const funnel = `<div class="an-funnel">${steps.map(([l, s]) => `<div><span class="an-fl">${l}</span><b>${has ? pct(s, 1) : '0%'}</b><small>${has ? num(totalSessions * s) : 0} <span class="an-arrow">↘</span> ${has ? pct(s, 1) : '0%'}</small></div>`).join('')}</div>`;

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
    const sellThrough = products.slice(0, 4).map(p => { const s = (soldBy[p.id] || { units: 0 }).units, stock = Math.max(0, p.inventory); return [`${p.title} · Default Title · None`, s + stock ? s / (s + stock) : 0, 1]; });

    const card = (cls, inner) => `<div class="sc an-c ${cls}">${inner}</div>`;
    return `${head('chart-vertical', `Analytics <span class="an-sub">Refreshed today at ${now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>`, `<button class="btn-white b13 icon-only" aria-label="More">•••</button><button class="btn-white b13 more">Try targets<span data-icon="chevron-down"></span></button>${dark('New exploration')}`)}
    <div class="an-pills"><button class="btn-tint g pill an-dot">${I('calendar16')}${has ? 'Last 30 days' : 'Today'}${I('chevron-down')}</button><button class="btn-tint g pill">${I('calendar16')}${fmtDay(yest)}${I('chevron-down')}</button><button class="btn-tint g pill">$ USD $</button></div>
    <div class="an-kpis">${kpis}</div>
    <div class="an-grid">
      ${card('wide h389', `${title('Total sales over time')}<p class="an-big">${$(sales)}</p>${chartOf(sums, 1060, 220, money0, 10)}${legend}`)}
      ${card('h389', `${title('Total sales breakdown')}${breakdown}`)}
      ${card('h254', `${title('Total sales by sales channel')}${has ? bars([['Online Store', sales, sales]], $) : nodata}`)}
      ${card('h254', `${title('Average order value over time')}<p class="an-big">${has ? $(sales / os.length) : '—'}</p>${chartOf(sums.map((s, i) => counts[i] ? s / counts[i] : 0), 560, 80, money0, 10, HOURS3)}${legend}`)}
      ${card('h254', `${title('Total sales by product')}${topProducts.length ? bars(topProducts.map(([id, s]) => [(products.find(p => p.id === id) || { title: 'Deleted product' }).title, s.sales, topProducts[0][1].sales]), $) : nodata}`)}
      ${card('h344', `${title('Sessions over time')}<p class="an-big">${num(totalSessions)}</p>${chartOf(sessions, 560, 150, num, 10, HOURS3)}${legend}`)}
      ${card('h344', `${title('Conversion rate over time')}<p class="an-big">${has ? pct(totalOrders, totalSessions) : '—'}</p>${has ? line({ w: 560, h: 150, values: counts.map((c, i) => sessions[i] ? c / sessions[i] * 100 : 0), top: niceTop(Math.max(...counts.map((c, i) => sessions[i] ? c / sessions[i] * 100 : 0))), yFmt: t => Math.round(t) + '%', xLabels: dayLabels }) : line({ w: 560, h: 150, values: Array(16).fill(0), top: 100, yFmt: t => Math.round(t) + '%', xLabels: HOURS3, solidTo: nowFrac })}${legend}`)}
      ${card('h344', `${title('Conversion rate breakdown')}<p class="an-big">${has ? pct(totalOrders, totalSessions) : '—'}</p>${funnel}`)}
      ${card('h344', `${title('Sessions by device type')}${has ? split(totalSessions, [['Mobile', .71], ['Desktop', .27], ['Tablet', .02]], num) : nodata}`)}
      ${card('h344', `${title('Sessions by location')}${has ? split(totalSessions, [['United States', .62], ['Canada', .11], ['United Kingdom', .09], ['Australia', .06], ['Germany', .04]], num) : nodata}`)}
      ${card('h344', `${title('Total sales by social referrer')}${has ? split(salesSocial, [['Instagram', .48], ['TikTok', .31], ['Facebook', .21]], $) : nodata}`)}
      ${card('wide h389', `${title('Customer cohort analysis')}${cohortTable}`)}
      ${card('h389', `${title('Sessions by landing page')}${has ? split(totalSessions, [['/', .54], [home, .31], ['/collections/all', .15]], num) : nodata}`)}
      ${card('h344', `${title('Sessions by social referrer')}${has ? split(sessSocial, [['Instagram', .45], ['TikTok', .35], ['Facebook', .2]], num) : nodata}`)}
      ${card('h344', `${title('Total sales by referrer')}${has ? split(sales, [['Direct', .41], ['Google', .24], ['Instagram', .19], ['TikTok', .16]], $) : nodata}`)}
      ${card('h344', `${title('Performance by marketing channel')}${has ? split(sales, [['Direct', .41], ['Organic search', .24], ['Organic social', .35]], $) : '<p class="an-ch">Direct</p><p class="an-zero">– $0</p><div class="legend an-foot"><span><i></i>Direct</span></div>'}`)}
      ${card('h344', `${title('Sessions by referrer')}${has ? split(totalSessions, [['Direct', .38], ['Google', .27], ['Instagram', .14], ['TikTok', .11], ['Facebook', .1]], num) : nodata}`)}
      ${card('h344', `${title('Total sales by POS location')}${nodata}`)}
      ${card('h344', `${title('Products by sell-through rate')}${sellThrough.length ? bars(sellThrough, x => pct(x, 1)) : nodata}`)}
      ${card('h344', `${title('POS staff sales total')}${nodata}`)}
    </div>`;
  };
  PAGES.analytics = () => renderAnalytics();
})();
