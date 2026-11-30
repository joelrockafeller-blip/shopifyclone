const noStore = {'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'same-origin'};
const cookieName = '__Host-reclone';
const json = (body, status) => Response.json(body, {status, headers:noStore});
const errorText = {401:'Invalid Reclone username or password.', 429:'Too many attempts. Try again in ten minutes.'};

async function limitedText(request, maximum) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const parts = [];
  let size = 0;
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maximum) { await reader.cancel(); throw new RangeError('Request too large'); }
    parts.push(value);
  }
  return new Blob(parts).text();
}

function redirect(cookie) {
  const headers = new Headers({...noStore, Location:'/'});
  if (cookie) headers.set('Set-Cookie', cookieName + '=' + cookie + '; Path=/; HttpOnly; Secure; SameSite=Lax');
  return new Response(null, {status:303, headers});
}

export function memberSite(product, loginAssets) {
  return {async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (/^\/(?:server|tools|\.wrangler|\.git)(?:\/|$)/i.test(path) || /^\/(?:wrangler\.jsonc|worker\.js)$/.test(path)) return json({},404);
    const directory = env.MEMBERS.get(env.MEMBERS.idFromName('accounts'));
    const token = (request.headers.get('Cookie') || '').split(';').map(v=>v.trim()).find(v=>v.startsWith(cookieName+'='))?.slice(cookieName.length+1) || '';
    const call = (action, fields = {}) => directory.fetch('https://directory.internal/', {
      method:'POST',body:JSON.stringify({...fields, product, action, token})
    });
    async function loginPage(status = 200, message = '') {
      const source = await env.ASSETS.fetch(new URL('/member-login.html', url));
      if (!source.ok) return json({error:'Sign-in is unavailable.'}, 503);
      const headers = {...noStore,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"};
      return new Response((await source.text()).replace('<!--login-error-->', message ? '<p role="alert">'+message+'</p>' : ''), {status,headers});
    }
    if (request.method === 'POST') {
      if (request.headers.get('Origin') !== url.origin) return json({},403);
      if (path === '/members/login') {
        if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return json({},415);
        let form;
        try { form = new URLSearchParams(await limitedText(request,2048)); } catch { return json({},413); }
        const result = await call('login',{username:form.get('username'), password:form.get('password'), ip:request.headers.get('CF-Connecting-IP') || 'local'});
        if (!result.ok) return loginPage(result.status,errorText[result.status] || 'Sign-in is unavailable.');
        return redirect((await result.json()).session);
      }
      const action = {'/members/save':'save','/members/reset':'reset','/members/logout':'logout'}[path];
      if (!action) return json({},404);
      if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json({},415);
      let data;
      try { data = JSON.parse(await limitedText(request, 512*1024)); } catch (e) { return json({}, e instanceof RangeError ? 413 : 400); }
      if (!data || typeof data !== 'object') return json({},400);
      const result = await call(action, {username:data.username, loginAt:data.loginAt, revision:data.revision, data:data.data});
      const headers = new Headers({...noStore,'Content-Type':'application/json'});
      if (action === 'logout' && result.ok) headers.set('Set-Cookie',cookieName+'=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
      return new Response(result.body,{status:result.status,headers});
    }
    if (!['GET','HEAD'].includes(request.method)) return json({},405);
    if (path === '/members/login' || path === '/member-login.html') return loginPage();
    if (loginAssets.has(path)) return env.ASSETS.fetch(request);
    const documentRequest = path === '/' || path.endsWith('.html') || (request.headers.get('Accept') || '').includes('text/html');
    const apiRequest = path.startsWith('/members/');
    const needProfile = apiRequest ? path === '/members/profile' : documentRequest;
    const auth = token ? await call(needProfile ? 'profile':'check') : null;
    if (!auth?.ok) return documentRequest && !apiRequest ? loginPage(401) : json({},401);
    if (apiRequest) {
      if (path === '/members/profile' || path === '/members/session')
        return new Response(auth.body,{headers:{...noStore,'Content-Type':'application/json'}});
      return json({},404);
    }
    const asset = await env.ASSETS.fetch(request);
    const content = new Response(asset.body,asset);
    for (const [k,v] of Object.entries(noStore)) content.headers.set(k,v);
    if (!asset.headers.get('Content-Type')?.includes('text/html') || request.method === 'HEAD' || !asset.ok) return content;
    if (!documentRequest) return json({},406);
    const boot = JSON.stringify(await auth.json()).replace(/</g,'\\u003c');
    content.headers.delete('etag');
    return new HTMLRewriter().on('head',{element(el) {
      el.prepend('<script id="member-session" type="application/json">'+boot+'</script><script src="/member-client.js"></script>',{html:true});
    }}).transform(content);
  }};
}
