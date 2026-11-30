// Phone push (ours, not on live; DESIGN.md "Phone push"). On the hosted copy of the clone, every made-up order can
// ring the phone the way the Shopify app's "Cha-ching" does.
//
// How it hangs together: this file loads OneSignal's web SDK and asks for notification permission the first time
// the switch in the mod menu is turned on; the browser subscribes against OneSignalSDKWorker.js at the site root.
// Sending is not done here — a page cannot push to another device, and the REST key must not be in a public page —
// so an order POSTs to /api/cha-ching on our own Worker (worker.js), which holds the key as a secret and asks
// OneSignal to send it.
//
// Off on 127.0.0.1: the local clone has no Worker behind it, and the tests must not call out to anyone. Everything
// below is skipped there, so window.ChaChing.available() is false and the mod menu greys its switch out.
(() => {
  const APP_ID = 'f81cf6bf-7cde-4baa-94f1-113bcc25a737';
  const local = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  const available = !local && 'serviceWorker' in navigator && 'Notification' in window;
  let ready = false;

  if (available) {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    const sdk = document.createElement('script');
    sdk.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
    sdk.defer = true;
    document.head.append(sdk);
    window.OneSignalDeferred.push(async OneSignal => {
      // No prompt of its own: the switch in the mod menu asks, so the admin is never interrupted by one.
      await OneSignal.init({ appId: APP_ID, serviceWorkerPath: 'OneSignalSDKWorker.js', autoResubscribe: true, promptOptions: { slidedown: { enabled: false } } });
      ready = true;
    });
  }

  const onSignal = fn => new Promise(resolve => {
    if (!available) return resolve(null);
    window.OneSignalDeferred.push(async OneSignal => resolve(await fn(OneSignal)));
  });

  // Turning the switch on: ask the browser, then report what the phone said.
  //
  // The ask has to be the FIRST thing that happens, before anything is awaited. Safari (and so every browser on an
  // iPhone) only opens the permission prompt while the tap that asked for it is still live, and handing the ask to
  // OneSignal's deferred queue spends that tap waiting for the SDK: the prompt then never appears and the switch
  // simply falls back with nothing said (2026-11-29, on the user's phone). So we call the browser ourselves and
  // leave OneSignal the opt-in, which needs no gesture.
  async function subscribe() {
    if (!available) return { ok: false, why: 'Push only works on the hosted clone' };
    if (iphone && !homeScreen) return { ok: false, why: 'On an iPhone push only works from the Home Screen icon, not a Safari tab' };
    if (Notification.permission === 'denied') return { ok: false, why: 'Notifications are blocked for this site' };
    let permission = Notification.permission;
    if (permission !== 'granted') {
      try { permission = await Notification.requestPermission(); } catch { permission = Notification.permission; }
    }
    if (permission !== 'granted') return { ok: false, why: 'The phone did not allow notifications' };
    if (!ready) await onSignal(() => true);   // the SDK may still be loading; the prompt is already answered
    await onSignal(async OneSignal => { await OneSignal.User.PushSubscription.optIn(); });
    const on = await onSignal(OneSignal => !!OneSignal.User.PushSubscription.optedIn);
    return on ? { ok: true } : { ok: false, why: 'The phone allowed it but OneSignal has not registered it yet' };
  }
  const unsubscribe = () => onSignal(OneSignal => OneSignal.User.PushSubscription.optOut());

  // One order, one push. The Worker holds the key; this only says what happened.
  async function ring({ shop, items, total, channel } = {}) {
    if (!available) return { ok: false, why: 'Push only works on the hosted clone' };
    try {
      const r = await fetch('/api/cha-ching', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ shop, items, total, channel }) });
      const out = await r.json().catch(() => ({}));
      if (!r.ok) return { ok: false, why: (out.error || `The Worker said ${r.status}`) };
      // OneSignal answers 200 with an errors list when it accepted the call but sent nothing, which is what a
      // dropped subscription looks like. Without this the Test button said "Push sent" and the phone stayed quiet.
      const errors = (out.sent && out.sent.errors) || [];
      const why = Array.isArray(errors) ? errors.join(', ') : String(errors);
      if (why) return { ok: false, why: /not subscribed/i.test(why) ? 'No phone is subscribed to this app' : why };
      return { ok: true };
    } catch (e) {
      return { ok: false, why: 'Could not reach the push endpoint' };
    }
  }

  // The browser permission is not the subscription. A phone can say "granted" while OneSignal holds no device for
  // it (the record is dropped when the Home Screen icon or the site's data goes), and then every order "rings"
  // into nothing -- the api returns "All included players are not subscribed" and the clone never hears about it.
  // So the mod card reads this, not Notification.permission, and shows the id OneSignal actually has.
  // iOS only allows web push to a web app launched from the Home Screen. In a Safari tab the switch can look
  // perfectly willing and never produce a subscription, which is worth saying outright rather than leaving the
  // phone reporting "not subscribed" forever.
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const homeScreen = !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches);

  async function status() {
    if (iphone && !homeScreen) return { permission: Notification.permission, optedIn: false, id: '', why: 'open it from the Home Screen icon' };
    if (!available) return { permission: 'n/a', optedIn: false, id: '' };
    const sub = await onSignal(OneSignal => OneSignal.User.PushSubscription);
    // `token` is the browser's own push subscription, `id` is OneSignal's record of it. Which one is missing says
    // where a phone that is "allowed" but not subscribed actually fell over: no token and the browser never made
    // a subscription at all (the service worker, or iOS refusing outside a Home Screen app); a token with no id
    // and OneSignal refused to record it (its Site URL, or the app's own setup).
    const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
    return {
      permission: Notification.permission,
      optedIn: !!(sub && sub.optedIn),
      id: (sub && sub.id) || '',
      token: !!(sub && sub.token),
      worker: !!reg,
    };
  }

  // A whole run, handed to the Worker so it keeps time instead of the page. iOS suspends a backgrounded tab's
  // timers, so a run paced here froze the moment the phone locked -- which is the one moment it has to work.
  // Nothing waits on the answer: the request stays open for the length of the run.
  async function rings(shop, orders, gap, delay) {
    if (!available) return { ok: false, why: 'Push only works on the hosted clone' };
    try {
      const r = await fetch('/api/sellout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ shop, orders, gap, delay, channel: 'Online Store' }) });
      const out = await r.json().catch(() => ({}));
      return r.ok && out.ok ? { ok: true, rang: out.rang } : { ok: false, why: out.why || out.error || `The Worker said ${r.status}` };
    } catch {
      return { ok: false, why: 'Could not reach the push endpoint' };
    }
  }

  window.ChaChing = {
    available: () => available,
    ready: () => ready,
    granted: () => available && Notification.permission === 'granted',
    subscribe, unsubscribe, ring, rings, status,
    // What an order says on the lock screen, word for word as the Shopify app puts it (user's screenshot,
    // 2026-11-29): "Shopify" over "HoH Fashion has a new order for 2 items totaling $70.49 from Online Store."
    // The shop name is the mod menu's, so it has to be handed in; nothing here can see it.
    forOrder(order, shop) {
      const items = (order.items || []).reduce((n, line) => n + (line.qty || 1), 0);
      return { shop, items, total: Store.money(order.total), channel: 'Online Store' };
    },
  };
})();
