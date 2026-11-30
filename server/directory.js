import members from './members.json';

// Profile IDs stay fixed when a customer's issued login changes.
const profileIds = new Map(members.map(member => [member.username, member.profileId]));

const encoder = new TextEncoder();
const sessionMs = 60 * 60 * 1000; // how long a sign-in lasts (1 hour)
const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
const bytes = value => Uint8Array.from(value.match(/../g), pair => parseInt(pair, 16));
const tokenDigest = async value => hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
const respond = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export class MemberDirectory {
  constructor(ctx) {
    this.db = ctx.storage.sql;
    this.db.exec(`CREATE TABLE IF NOT EXISTS members (name TEXT PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, name TEXT NOT NULL, product TEXT NOT NULL, since INTEGER NOT NULL, expires INTEGER NOT NULL);
      CREATE INDEX IF NOT EXISTS sessions_expires ON sessions(expires);
      CREATE TABLE IF NOT EXISTS profiles (name TEXT, product TEXT, created INTEGER NOT NULL, revision INTEGER NOT NULL DEFAULT 0, data TEXT, PRIMARY KEY(name, product));
      CREATE TABLE IF NOT EXISTS attempts (bucket TEXT PRIMARY KEY, until INTEGER NOT NULL, count INTEGER NOT NULL);`);
    ctx.storage.transactionSync(() => {
      const names = [...profileIds.keys()];
      const slots = names.map(() => '?').join(',');
      this.db.exec(`DELETE FROM sessions WHERE name NOT IN (${slots})`, ...names);
      if (!this.first("SELECT 1 FROM sqlite_master WHERE type='index' AND name='sessions_per_account'")) {
        this.db.exec('DELETE FROM sessions WHERE expires <= ?', Date.now());
        this.db.exec(`DELETE FROM sessions WHERE rowid IN (
          SELECT rowid FROM (
            SELECT rowid, ROW_NUMBER() OVER (PARTITION BY product,name ORDER BY since DESC,rowid DESC) AS position
            FROM sessions
          ) WHERE position > 1
        )`);
        this.db.exec('CREATE UNIQUE INDEX sessions_per_account ON sessions(product,name)');
      }
      this.db.exec(`DELETE FROM members WHERE name NOT IN (${slots})`, ...names);
      for (const {username, salt, hash} of members) {
        const changed = this.first(`INSERT INTO members(name,salt,hash) VALUES(?,?,?)
          ON CONFLICT(name) DO UPDATE SET salt=excluded.salt, hash=excluded.hash
          WHERE members.salt<>excluded.salt OR members.hash<>excluded.hash
          RETURNING name`, username, salt, hash);
        if (changed) this.db.exec('DELETE FROM sessions WHERE name=?', username);
      }
    });
  }

  first(query, ...params) { return this.db.exec(query, ...params).toArray()[0]; }

  async login(input, product) {
    const now = Date.now();
    const username = String(input.username || '').trim().toLowerCase();
    const password = input.password;
    if (!/^[a-z0-9-]{1,40}$/.test(username) || typeof password !== 'string' || !password.length || password.length > 200)
      return respond({error:'Invalid Reclone username or password.'}, 401);
    const bucket = await tokenDigest('login:' + input.ip);
    this.db.exec('DELETE FROM attempts WHERE until <= ?', now);
    this.db.exec('DELETE FROM sessions WHERE expires <= ?', now);
    const recent = this.first('SELECT count FROM attempts WHERE bucket=?', bucket);
    if (recent?.count >= 12) return respond({error:'Too many attempts. Try again in ten minutes.'}, 429);
    this.db.exec('INSERT INTO attempts VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET count=count+1', bucket, now + 600000);
    const member = this.first('SELECT * FROM members WHERE name=?', username);
    const verifier = member || members[0];
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const calculated = new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:bytes(verifier.salt), iterations:100000}, key, 256));
    const expected = bytes(verifier.hash);
    let diff = 0;
    for (let i = 0; i < expected.length; i++) diff |= expected[i] ^ calculated[i];
    if (diff || !member) return respond({error:'Invalid Reclone username or password.'}, 401);
    const session = hex(crypto.getRandomValues(new Uint8Array(32)));
    const digest = await tokenDigest(session);
    this.db.exec('DELETE FROM attempts WHERE bucket=?', bucket);
    const issued = Date.now();
    // A successful sign-in replaces the old token in one database operation.
    this.db.exec(`INSERT INTO sessions(digest,name,product,since,expires) VALUES(?,?,?,?,?)
      ON CONFLICT(product,name) DO UPDATE SET digest=excluded.digest,
        since=MAX(sessions.since+1,excluded.since), expires=excluded.expires`,
      digest, member.name, product, issued, issued + sessionMs);
    this.db.exec('INSERT OR IGNORE INTO profiles(name, product, created) VALUES(?,?,?)', profileIds.get(member.name), product, now);
    return respond({session});
  }

  async fetch(request) {
    const {product, action, ...input} = await request.json();
    if (product !== 'shopify') return respond({}, 400);
    if (action === 'login') return this.login(input, product);
    if (!/^[a-f0-9]{64}$/.test(input.token || '')) return respond({}, 401);
    const digest = await tokenDigest(input.token);
    const user = this.first('SELECT name,since FROM sessions WHERE digest=? AND product=? AND expires>?', digest, product, Date.now());
    if (!user) return respond({}, 401);
    const profileId = profileIds.get(user.name);
    if (!profileId) return respond({}, 401);
    const key = [profileId, product];
    if (['save','logout','reset'].includes(action) && (input.username !== user.name || input.loginAt !== user.since)) return respond({error:'Your session changed. Reload this page.'},409);
    switch (action) {
      case 'check': return respond({username:user.name, loginAt:user.since});
      case 'profile': {
        const p = this.first('SELECT created,revision,data FROM profiles WHERE name=? AND product=?', ...key);
        return respond({username:user.name, profileId, loginAt:user.since, created:p.created, revision:p.revision, data:JSON.parse(p.data || 'null'), startingBalanceCents:250000});
      }
      case 'save': {
        if (!input.data || typeof input.data !== 'object' || Array.isArray(input.data) || !Number.isSafeInteger(input.revision)) return respond({}, 400);
        const changed = this.first('UPDATE profiles SET data=?,revision=revision+1 WHERE name=? AND product=? AND revision=? RETURNING revision', JSON.stringify(input.data), ...key, input.revision);
        return changed ? respond(changed) : respond({error:'Account data changed. Reload to get the latest version.'}, 409);
      }
      case 'reset': {
        this.db.exec('UPDATE profiles SET data=NULL,created=?,revision=revision+1 WHERE name=? AND product=?', Date.now(), ...key);
        return respond({ok:true});
      }
      case 'logout': this.db.exec('DELETE FROM sessions WHERE digest=?', digest); return respond({ok:true});
      default: return respond({}, 404);
    }
  }
}
