// Finance and Payouts once the store sells (payouts.js; DESIGN.md "Payouts"). With no orders both pages stay as the
// empty states measured on live (pages.js); the moment there is an order they fill in from the store's own orders.
//
// The dev store has never taken a payment, so live's Finance with money in it has not been seen. The model is
// Shopify Payments as the Help Center describes it, and every number here is ASSUMED:
// - A card fee of 2.9% + 30c comes off each order (the US online rate), so a payout is sales minus fees.
// - Orders are grouped by the day they were placed and paid out on a daily schedule, two business days later.
// - A payout dated before today is Paid, today or tomorrow is In transit, later is Scheduled.
// - The payout balance is everything not yet paid; "On the way" is what is in transit.
(() => {
  const $ = Store.money, DAY = 864e5;
  const FEE_RATE = 0.029, FEE_FIXED = 0.3;
  const BANK = '•••• 4321';                                  // made up, like the rest of the store
  const day = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const addBusinessDays = (from, n) => { const d = new Date(from); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d; };
  const longDate = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const shortDate = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // One payout per payout date, newest first. A weekend's sales land on the same business day, so they are paid
  // together, which is why the orders are grouped after the date is worked out rather than before.
  function payouts() {
    const today = day(new Date()), byDate = new Map();
    Store.get().orders.forEach(o => {
      const k = addBusinessDays(day(o.created), 2).getTime();
      const p = byDate.get(k) || { sales: 0, fees: 0, orders: 0, refunds: 0 };
      p.sales += o.total;
      p.fees += o.total * FEE_RATE + FEE_FIXED;
      p.orders++;
      byDate.set(k, p);
    });
    return [...byDate].sort((a, b) => b[0] - a[0]).map(([k, p]) => {
      const date = new Date(k);
      const status = date < today ? 'Paid' : date - today <= DAY ? 'In transit' : 'Scheduled';
      return { date, status, ...p, total: p.sales - p.fees, id: 'PO' + date.toISOString().slice(0, 10).replace(/-/g, '') };
    });
  }
  // The one going out soonest: in transit if there is one, else the nearest scheduled.
  const nextOut = list => list.filter(p => p.status !== 'Paid').sort((a, b) => a.date - b.date)[0];
  const sum = (list, k) => list.reduce((t, p) => t + p[k], 0);

  // ---------- Finance ----------
  const emptyFinance = PAGES.finance, emptyPayouts = PAGES.payouts;
  const badge = s => `<span class="${s === 'Paid' ? 'badge-success' : s === 'In transit' ? 'badge-info' : 'badge-neutral'}">${s}</span>`;

  PAGES.finance = () => {
    const list = payouts();
    if (!list.length) return emptyFinance();
    const pending = list.filter(p => p.status !== 'Paid');
    const next = nextOut(list);
    const balance = sum(pending, 'total');
    const paid30 = sum(list.filter(p => p.status === 'Paid' && Date.now() - p.date < 30 * DAY), 'total');
    return `<div class="fin-top">${'<button class="btn-white b13">Pay bills</button>'}<button class="btn-white b13 more">Documents<span data-icon="chevron-down"></span></button></div>
      <div class="fin"><div class="fin-main">
        <h1 class="fin-title">Finance</h1>
        <h2 class="fin-h2">Payout balance ${I('info', 'muted')}</h2>
        <div class="sc fin-bal"><div><p class="fin-amt po-big">${$(balance)}</p>
            <p class="po-sub">${next ? `Next payout ${$(next.total)} on ${longDate(next.date)}` : 'Nothing on the way'}</p>
            <a class="fin-link" href="#payouts">View payouts</a></div>
          <div class="fin-cur"><span>${I('bank')}Shopify Balance</span><b>${$(balance)}</b><span class="po-bank">${BANK}</span></div></div>
        <h2 class="fin-h2">Recent payouts</h2>
        ${rowsTable('220fr 160fr 160fr 160fr 160fr', '<span class="pl12">Payout date</span><span>Status</span><span class="right">Charges</span><span class="right">Fees</span><span class="right p6">Total</span>',
          list.slice(0, 5).map(p => `<span class="pl12">${shortDate(p.date)}</span><span>${badge(p.status)}</span><span class="right">${$(p.sales)}</span><span class="right">−${$(p.fees)}</span><span class="right p6"><b>${$(p.total)}</b></span>`), 40)}
        <p class="po-paid">${$(paid30)} paid out in the last 30 days</p>
        <div class="fin-legal"><p>Shopify is a commerce company, not a bank. Banking services are provided by partner banks and payment companies.</p>
          <p>Balance rewards are variable and may change. They are paid monthly into your Balance account.</p></div>
      </div>
      <aside class="fin-side"><h2>Taxes</h2><a class="fin-row" href="#">Set up tax collection${I('chevron-right')}</a>
        <h2>Payout schedule</h2><a class="fin-row" href="#payouts">Every business day${I('chevron-right')}</a>
        <h2>Bank account</h2><a class="fin-row" href="#">${BANK}${I('chevron-right')}</a></aside></div>`;
  };

  // ---------- Payouts ----------
  PAGES.payouts = () => {
    const list = payouts();
    if (!list.length) return emptyPayouts();
    const transit = list.filter(p => p.status === 'In transit');
    const next = nextOut(list);
    const kpis = [
      ['On the way to your bank', $(sum(transit, 'total')), transit.length ? `${transit.length} payout${transit.length === 1 ? '' : 's'} in transit` : 'Nothing in transit'],
      ['Next payout', next ? $(next.total) : $(0), next ? longDate(next.date) : 'No payout scheduled'],
      ['Paid out, last 30 days', $(sum(list.filter(p => p.status === 'Paid' && Date.now() - p.date < 30 * DAY), 'total')), BANK],
      ['Fees, last 30 days', $(sum(list.filter(p => Date.now() - p.date < 30 * DAY), 'fees')), '2.9% + 30¢ a sale'],
    ];
    return `${head('bank', 'Payouts', '<button class="btn-white b13"><span class="lead" data-icon="export"></span>Export</button><button class="btn-white b13">Payout schedule</button>')}
      <div class="po-k4">${kpis.map(([t, v, s]) => `<div class="sc po-kpi"><h3>${t}</h3><p>${v}</p><span>${s}</span></div>`).join('')}</div>
      ${rowsTable('200fr 150fr 90fr 150fr 150fr 150fr 160fr', '<span class="pl12">Payout date</span><span>Status</span><span class="right">Orders</span><span class="right">Charges</span><span class="right">Refunds</span><span class="right">Fees</span><span class="right p6">Total</span>',
        list.map(p => `<span class="pl12">${shortDate(p.date)}</span><span>${badge(p.status)}</span><span class="right">${p.orders}</span><span class="right">${$(p.sales)}</span><span class="right">${p.refunds ? '−' + $(p.refunds) : '—'}</span><span class="right">−${$(p.fees)}</span><span class="right p6"><b>${$(p.total)}</b></span>`), 40)}
      <p class="po-note">Payouts land two business days after the sale. Fees are taken before the money leaves, so the total is what reaches ${BANK}.</p>`;
  };

  // Redraw while either page is open and an order lands.
  Store.on(() => {
    const hash = location.hash.slice(1);
    if ((hash === 'finance' || hash === 'payouts') && !window.dirty) showPage(hash);
  });
})();
