// Fullscreen and no zoom on a phone (ours; DESIGN.md "Phone frame: fullscreen, no zoom, white to the bottom").
//
// The metas in index.html are not enough on their own:
// - iOS Safari has ignored `user-scalable=no` since iOS 10, so pinch and double-tap zoom are turned off here, by
//   swallowing the gesture events and the second tap of a double tap.
// - A browser tab cannot put itself fullscreen without a gesture, and iPhone Safari cannot do it at all. So we ask
//   for it on the first tap where the browser allows it (Android Chrome), and on an iPhone show a one-line hint
//   about Add to Home Screen, which is also what iOS wants before it will deliver web push.
// Nothing here runs on a desktop, and the hint is iPhone-only, so the tests never see any of it.
(() => {
  const phone = () => innerWidth < 768;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  // ---------- No zoom ----------
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, ev => ev.preventDefault(), { passive: false }));
  let lastTap = 0;
  document.addEventListener('touchend', ev => {
    const now = Date.now();
    // Native controls already use touch-action: manipulation. Cancelling their
    // touchend can suppress the click (for example Menu followed by its gear).
    const control = ev.target.closest('button, a, input, select, textarea, label, [role="button"]');
    if (!control && now - lastTap < 350 && ev.touches.length === 0) ev.preventDefault();
    lastTap = now;
  }, { passive: false });
  document.addEventListener('wheel', ev => { if (ev.ctrlKey) ev.preventDefault(); }, { passive: false });
  addEventListener('keydown', ev => { if ((ev.ctrlKey || ev.metaKey) && ['+', '-', '=', '0'].includes(ev.key)) ev.preventDefault(); });

  // ---------- Fullscreen ----------
  const el = document.documentElement;
  const ask = () => {
    if (standalone || !phone() || document.fullscreenElement || !el.requestFullscreen) return;
    el.requestFullscreen({ navigationUI: 'hide' }).catch(() => { /* the browser said no; nothing to do */ });
  };
  if (!standalone) document.addEventListener('touchend', ask, { once: true, passive: true });
  window.GoFullscreen = ask;

  // ---------- iPhone: how to get there ----------
  const iPhone = /iPhone|iPod/.test(navigator.userAgent) || (/iPad/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const KEY = 'shopify-clone-a2hs';
  if (iPhone && !standalone && !localStorage.getItem(KEY)) {
    const bar = document.createElement('div');
    bar.className = 'a2hs';
    bar.innerHTML = `<p>Share <b>&#x2191;</b> then <b>Add to Home Screen</b> for fullscreen</p><button type="button" aria-label="Dismiss">&times;</button>`;
    bar.querySelector('button').addEventListener('click', () => { bar.remove(); try { localStorage.setItem(KEY, '1'); } catch { /* private mode */ } });
    addEventListener('load', () => document.body.append(bar));
  }
})();
