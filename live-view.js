// Live View (ours; DESIGN.md "Live View"). The dev store has never had a visitor, so live's own Live View with
// traffic on it has not been seen: this is our build of it, from the empty screen we did measure, Shopify's help
// pages on what each card means, and screen recordings of the real thing. Everything here is ASSUMED.
//
// A globe on the right, drawn on a canvas: land from assets/world-land.js (Natural Earth 1:110m, public domain),
// an orthographic projection that spins slowly and can be dragged, visitor dots breathing on the cities, and a
// ring that bursts out of the map each time an order lands. Cards on the left count what the globe is showing.
//
// Where the numbers come from: "Visitors right now" is the mod menu's own count (mod-menu.js), sessions and
// behaviour follow it, and sales, orders and locations are read from the store's orders for today.
(() => {
  const $ = Store.money;
  // Cities carry the traffic. Weight is how much of it they take (a made-up English-speaking store's spread).
  const CITIES = [
    ['London', 'United Kingdom', 51.5, -0.1, 10], ['Manchester', 'United Kingdom', 53.5, -2.2, 4], ['Glasgow', 'United Kingdom', 55.9, -4.3, 2],
    ['Dublin', 'Ireland', 53.3, -6.3, 2], ['New York', 'United States', 40.7, -74.0, 10], ['Los Angeles', 'United States', 34.1, -118.2, 7],
    ['Chicago', 'United States', 41.9, -87.6, 4], ['Austin', 'United States', 30.3, -97.7, 3], ['Seattle', 'United States', 47.6, -122.3, 3],
    ['Miami', 'United States', 25.8, -80.2, 3], ['Denver', 'United States', 39.7, -105.0, 2], ['Toronto', 'Canada', 43.7, -79.4, 4],
    ['Vancouver', 'Canada', 49.3, -123.1, 2], ['Montreal', 'Canada', 45.5, -73.6, 2], ['Mexico City', 'Mexico', 19.4, -99.1, 2],
    ['São Paulo', 'Brazil', -23.5, -46.6, 2], ['Buenos Aires', 'Argentina', -34.6, -58.4, 1], ['Lisbon', 'Portugal', 38.7, -9.1, 1],
    ['Madrid', 'Spain', 40.4, -3.7, 2], ['Barcelona', 'Spain', 41.4, 2.2, 2], ['Paris', 'France', 48.9, 2.4, 4],
    ['Amsterdam', 'Netherlands', 52.4, 4.9, 3], ['Berlin', 'Germany', 52.5, 13.4, 3], ['Munich', 'Germany', 48.1, 11.6, 2],
    ['Copenhagen', 'Denmark', 55.7, 12.6, 2], ['Stockholm', 'Sweden', 59.3, 18.1, 2], ['Oslo', 'Norway', 59.9, 10.8, 1],
    ['Milan', 'Italy', 45.5, 9.2, 2], ['Rome', 'Italy', 41.9, 12.5, 1], ['Zurich', 'Switzerland', 47.4, 8.5, 1],
    ['Warsaw', 'Poland', 52.2, 21.0, 1], ['Istanbul', 'Turkey', 41.0, 29.0, 1], ['Dubai', 'United Arab Emirates', 25.2, 55.3, 2],
    ['Tel Aviv', 'Israel', 32.1, 34.8, 1], ['Cape Town', 'South Africa', -33.9, 18.4, 1], ['Lagos', 'Nigeria', 6.5, 3.4, 1],
    ['Nairobi', 'Kenya', -1.3, 36.8, 1], ['Mumbai', 'India', 19.1, 72.9, 2], ['Bengaluru', 'India', 13.0, 77.6, 2],
    ['Singapore', 'Singapore', 1.4, 103.8, 2], ['Hong Kong', 'Hong Kong SAR', 22.3, 114.2, 1], ['Tokyo', 'Japan', 35.7, 139.7, 3],
    ['Seoul', 'South Korea', 37.6, 127.0, 1], ['Sydney', 'Australia', -33.9, 151.2, 4], ['Melbourne', 'Australia', -37.8, 145.0, 3],
    ['Brisbane', 'Australia', -27.5, 153.0, 1], ['Auckland', 'New Zealand', -36.9, 174.8, 2],
  ].map(([city, country, lat, lon, weight]) => ({ city, country, lat, lon, weight }));
  const TOTAL = CITIES.reduce((t, c) => t + c.weight, 0);

  // A steady pseudo-random number for a seed, so the same visitor keeps the same city between redraws. It has to
  // spread evenly or the weights above mean nothing, hence a hash rather than the usual sin() trick.
  const rand = s => { let x = Math.imul(s ^ 0x9e3779b9, 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822507) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; };
  const cityFor = seed => { let r = rand(seed) * TOTAL; return CITIES.find(c => (r -= c.weight) < 0) || CITIES[0]; };

  // ---------- The globe ----------
  const R2 = Math.PI / 180;
  let spin = -10, drag = null, speed = 0.08, raf = 0, bursts = [], tick = 0;
  function project(lat, lon, cx, cy, r) {
    const p = lat * R2, l = (lon + spin) * R2;
    const x = Math.cos(p) * Math.sin(l), y = Math.sin(p), z = Math.cos(p) * Math.cos(l);
    return { x: cx + x * r, y: cy - y * r, z };          // z > 0 is the near side
  }
  function paint(canvas) {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
    const g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 8;
    if (r <= 0) return;                                   // the page is hidden, or the window is too narrow to draw in

    // The sphere: live's pale blue ball with the light up and to the left.
    const sea = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    sea.addColorStop(0, '#eaf8f6'); sea.addColorStop(0.55, '#cbe7f3'); sea.addColorStop(1, '#a9cfe6');
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = sea; g.fill();

    // Land: each ring projected, and only the runs of points on the near side drawn.
    g.fillStyle = '#bfe3cd'; g.strokeStyle = '#5ea383'; g.lineWidth = 0.7;
    for (const ring of window.WorldLand || []) {
      let open = false;
      g.beginPath();
      for (let i = 0; i < ring.length; i += 2) {
        const p = project(ring[i + 1], ring[i], cx, cy, r);
        if (p.z <= 0) { if (open) { g.stroke(); g.beginPath(); open = false; } continue; }
        if (!open) { g.moveTo(p.x, p.y); open = true; } else g.lineTo(p.x, p.y);
      }
      if (open) { g.fill(); g.stroke(); }
    }
    // The edge of the ball, over the land.
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.strokeStyle = 'rgba(19, 172, 240, .35)'; g.lineWidth = 1; g.stroke();

    // Visitors: one breathing dot per city holding traffic right now.
    const here = visitorsByCity();
    here.forEach(({ c, n }, i) => {
      const p = project(c.lat, c.lon, cx, cy, r);
      if (p.z <= 0) return;
      const fade = Math.min(1, p.z * 2.2), beat = 0.75 + 0.25 * Math.sin(tick / 22 + i);
      const size = (3.2 + Math.min(n, 12) * 0.45) * beat;
      g.beginPath(); g.arc(p.x, p.y, size * 2.6, 0, 7);
      g.fillStyle = `rgba(19, 172, 240, ${0.1 * fade})`; g.fill();
      g.beginPath(); g.arc(p.x, p.y, size, 0, 7);
      g.fillStyle = `rgba(19, 172, 240, ${0.85 * fade})`; g.fill();
    });

    // Orders: a ring that opens out of the city it came from and fades.
    bursts = bursts.filter(b => tick - b.at < 90);
    for (const b of bursts) {
      const p = project(b.c.lat, b.c.lon, cx, cy, r);
      if (p.z <= 0 || tick < b.at) continue;               // several orders at once are staggered, so some wait a beat
      const age = (tick - b.at) / 90, fade = (1 - age) * Math.min(1, p.z * 2.2);
      g.beginPath(); g.arc(p.x, p.y, 4 + age * 34, 0, 7);
      g.strokeStyle = `rgba(0, 164, 90, ${fade})`; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.arc(p.x, p.y, 4.5, 0, 7);
      g.fillStyle = `rgba(0, 164, 90, ${0.2 + fade * 0.8})`; g.fill();
    }
  }

  // ---------- What the cards count ----------
  const visitors = () => (window.ShopMod ? ShopMod.visitors() : 0);
  const todayOrders = () => { const d = new Date().toDateString(); return Store.get().orders.filter(o => new Date(o.created).toDateString() === d); };
  // Each visitor is given a city by its own number, so the spread holds still while the count does.
  function visitorsByCity() {
    const n = visitors(), by = new Map();
    for (let i = 0; i < n; i++) { const c = cityFor(i + 1); by.set(c, (by.get(c) || 0) + 1); }
    return [...by].map(([c, n]) => ({ c, n })).sort((a, b) => b.n - a.n);
  }
  const behaviour = () => {
    const v = visitors(), paid = todayOrders().length;
    return { carts: Math.round(v * 0.22), checkout: Math.round(v * 0.06), purchased: paid };
  };

  // ---------- The page ----------
  const bar = (label, n, total) => `<p class="lv-bar"><span>${Store.esc(label)}</span><i style="width:${total ? Math.round(n / total * 100) : 0}%"></i><b>${n}</b></p>`;
  function cards() {
    const v = visitors(), today = todayOrders(), sales = today.reduce((t, o) => t + o.total, 0);
    const sessions = v * 3 + today.length * 4;
    const b = behaviour();
    const byCountry = new Map();
    visitorsByCity().forEach(({ c, n }) => byCountry.set(c.country, (byCountry.get(c.country) || 0) + n));
    const top = [...byCountry].sort((a, b2) => b2[1] - a[1]).slice(0, 5);
    const most = top.length ? top[0][1] : 0;
    const returning = today.filter(o => { const c = Store.customer(o.customer); return c && c.orders > 1; }).length;
    const first = today.length - returning;
    return `<div class="lv-k">${kpi('Visitors right now', `<span id="lvVisitors">${v}</span>`)}${kpi('Total sales', $(sales))}${kpi('Sessions', String(sessions))}${kpi('Orders', String(today.length))}</div>
      <div class="sc lv-card"><h3>Customer behavior</h3>
        <div class="lv-cb"><p>Active carts<b>${b.carts}</b></p><p>Checking out<b>${b.checkout}</b></p><p>Purchased<b>${b.purchased}</b></p></div>
        <div class="lv-funnel">${[['carts', b.carts], ['checkout', b.checkout], ['purchased', b.purchased]].map(([k, n]) => `<i class="${k}" style="flex:${Math.max(n, 0.4)}"></i>`).join('')}</div></div>
      <div class="sc lv-card"><h3>Sessions by location</h3>
        ${top.length ? top.map(([country, n]) => bar(country, n, most)).join('') : '<p class="nodata">No data for this date range</p>'}</div>
      <div class="sc lv-card"><h3>New vs returning customers</h3>
        ${today.length ? `<div class="lv-split"><i class="new" style="flex:${Math.max(first, 0.001)}"></i><i class="ret" style="flex:${Math.max(returning, 0.001)}"></i></div>
          <p class="lv-key"><span><i class="new"></i>First-time ${first}</span><span><i class="ret"></i>Returning ${returning}</span></p>` : '<p class="nodata">No data for this date range</p>'}</div>`;
  }
  const feedRow = o => {
    const c = cityFor(Number(String(o.id).replace(/\D/g, '')) || 1), item = Store.product(o.items[0] && o.items[0].product);
    return `<li><b>${$(o.total)}</b><span>${Store.esc(item ? item.title : 'Order')}</span><em>${Store.esc(c.city)}, ${Store.esc(c.country)}</em></li>`;
  };
  const feed = () => { const os = todayOrders().slice(0, 6); return os.length ? `<ul class="lv-feed">${os.map(feedRow).join('')}</ul>` : ''; };

  PAGES['live-view'] = () => {
    requestAnimationFrame(start);
    return `${head('chart-vertical', 'Live View <span class="lv-now"><i></i>Just now</span>', '<label class="lv-search">' + I('search') + '<input placeholder="Search location" /></label>')}
      <div class="lv"><div class="lv-left">${cards()}</div>
        <div class="lv-globe"><canvas class="lv-canvas" aria-label="A globe showing where visitors are right now"></canvas>
          ${feed()}
          <div class="legend"><span><i class="o"></i>Orders</span><span><i></i>Visitors right now</span></div></div></div>`;
  };

  // ---------- Keeping it moving ----------
  const canvas = () => document.querySelector('.lv-canvas');
  function frame() {
    const c = canvas();
    // Stop when the page is gone or has been hidden behind another one (showPage leaves the markup in place).
    if (!c || !c.isConnected || !c.offsetParent) { raf = 0; return; }
    tick++;
    if (!drag) spin += speed;
    paint(c);
    raf = requestAnimationFrame(frame);
  }
  function start() {
    const c = canvas();
    if (!c) return;
    if (!raf) raf = requestAnimationFrame(frame);
    if (c.dataset.on) return;
    c.dataset.on = '1';
    // Drag to turn the globe; it picks its own speed up again when let go.
    c.addEventListener('pointerdown', ev => { drag = { x: ev.clientX, from: spin }; c.setPointerCapture(ev.pointerId); c.classList.add('turning'); });
    c.addEventListener('pointermove', ev => { if (drag) spin = drag.from + (ev.clientX - drag.x) * 0.4; });
    const done = () => { drag = null; c.classList.remove('turning'); };
    c.addEventListener('pointerup', done);
    c.addEventListener('pointercancel', done);
  }
  // Redraw the cards in place when the data moves, without losing the globe's spin.
  const refresh = () => {
    if (location.hash !== '#live-view') return;
    const left = document.querySelector('.lv-left');
    if (!left) return;
    left.innerHTML = cards();
    const g = document.querySelector('.lv-globe');
    const old = g && g.querySelector('.lv-feed');
    if (g) { if (old) old.remove(); g.insertAdjacentHTML('beforeend', feed()); g.append(g.querySelector('.legend')); }
  };
  let seen = Store.get().orders.length;
  Store.on(() => {
    const os = Store.get().orders;
    if (os.length > seen) {
      const fresh = os.length - seen;
      // Orders that have just landed burst out of the map, newest first.
      os.slice(0, fresh).forEach((o, i) => bursts.push({ c: cityFor(Number(String(o.id).replace(/\D/g, '')) || i + 1), at: tick + i * 8 }));
    }
    seen = os.length;
    refresh();
  });
  setInterval(refresh, 3000);
  window.LiveView = { burst: city => bursts.push({ c: CITIES.find(c => c.city === city) || CITIES[0], at: tick }), cities: () => CITIES.length };
})();
