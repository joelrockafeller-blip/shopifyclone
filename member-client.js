(() => {
  'use strict';
  const boot = JSON.parse(document.getElementById('member-session').textContent);
  const browserStore = window.localStorage;
  const tabStore = window.sessionStorage;
  const profileId = boot.profileId || boot.username;
  const prefix = 'reclone:' + profileId + ':' + boot.created + ':';
  const pendingKey = prefix + 'pending';
  let revision = boot.revision;
  const values = new Map(Object.entries(boot.data || {}));
  let pending = false;
  let saving;
  let ending = false;
  let retry;
  const identity = {username:boot.username, loginAt:boot.loginAt};
  let checkingSession = false;

  async function checkSession() {
    if (ending || checkingSession || document.hidden) return;
    checkingSession = true;
    try {
      const response = await fetch('/members/session', {credentials:'same-origin', cache:'no-store'});
      if (response.status !== 401) {
        if (!response.ok) return;
        const session = await response.json();
        if (session.username === identity.username && session.loginAt === identity.loginAt) return;
      }
      if (!ending) {
        ending = true;
        location.reload();
      }
    } catch {
      // Retry when connectivity returns. The server checks every protected request.
    } finally {
      checkingSession = false;
    }
  }

  async function post(action, fields = {}) {
    const response = await fetch('/members/' + action, {
      method:'POST', credentials:'same-origin', cache:'no-store',
      headers:{'Content-Type':'application/json'}, body:JSON.stringify({...identity,...fields})
    });
    if (response.status === 401 || response.status === 409) {
      ending = true;
      browserStore.removeItem(pendingKey);
      location.reload();
      throw new Error('Your account session changed.');
    }
    if (!response.ok) throw new Error('Could not save your account. Check your connection and try again.');
    return response.json();
  }
  function remember() {
    browserStore.setItem(pendingKey, JSON.stringify({revision, data:Object.fromEntries(values)}));
  }
  async function flush() {
    if (saving) return saving;
    saving = (async () => {
      while (pending && !ending) {
        pending = false;
        try {
          const saved = await post('save',{revision, data:Object.fromEntries(values)});
          revision = saved.revision;
          if (pending) remember();
          else browserStore.removeItem(pendingKey);
        } catch (error) {
          pending = true;
          if (!ending) { clearTimeout(retry); retry = setTimeout(() => flush().catch(()=>{}), 3500); }
          throw error;
        }
      }
    })().finally(() => { saving = null; });
    return saving;
  }
  function changed() {
    pending = true;
    remember();
    queueMicrotask(() => flush().catch(()=>{}));
  }
  const draft = browserStore.getItem(pendingKey);
  if (draft) {
    try {
      const saved = JSON.parse(draft);
      if (saved.revision === revision) {
        values.clear();
        Object.entries(saved.data).forEach(([k,v]) => values.set(k,v));
        changed();
      } else browserStore.removeItem(pendingKey);
    } catch { browserStore.removeItem(pendingKey); }
  }
  Object.defineProperty(window, 'localStorage', {value:{
    getItem:key=>values.get(String(key)) ?? null,
    setItem(key,value) { key=String(key); value=String(value); if (values.get(key)!==value) { values.set(key,value); changed(); } },
    removeItem(key) { if (values.delete(String(key))) changed(); },
    clear() { if (values.size) { values.clear(); changed(); } },
    key:index=>Array.from(values.keys())[index] ?? null,
    get length() { return values.size; }
  }});
  const tabKeys = () => Object.keys(tabStore).filter(key=>key.startsWith(prefix));
  Object.defineProperty(window, 'sessionStorage', {value:{
    getItem:key=>tabStore.getItem(prefix+key), setItem:(key,value)=>tabStore.setItem(prefix+key,value),
    removeItem:key=>tabStore.removeItem(prefix+key), clear:()=>tabKeys().forEach(key=>tabStore.removeItem(key)),
    key:index=>tabKeys()[index]?.slice(prefix.length) ?? null, get length() { return tabKeys().length; }
  }});
  async function leave(action) {
    if (ending) return;
    try {
      await flush();
      ending = true;
      await post(action);
      browserStore.removeItem(pendingKey);
      window.sessionStorage.clear();
      location.replace('/');
    } catch (error) { ending = false; alert(error.message); }
  }
  window.Reclone = {
    username:boot.username, profileId, loginAt:boot.loginAt, created:boot.created,
    startingBalanceCents:boot.startingBalanceCents, flush,
    logout:()=>leave('logout'),
    reset:()=>{ if (confirm('Reset your account on this site to $2,500 and erase its history and settings?')) return leave('reset'); }
  };
  window.addEventListener('pageshow',event=>{ if (event.persisted) location.reload(); });
  window.addEventListener('focus', checkSession);
  window.addEventListener('online', checkSession);
  document.addEventListener('visibilitychange', checkSession);
  window.setInterval(checkSession, 15000);
})();
