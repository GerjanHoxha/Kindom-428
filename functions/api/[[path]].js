// Kingdom 428 Legion - backend for Cloudflare Pages Functions.
// Needs, in the Cloudflare Pages project settings:
//   KV namespace binding:  K428
//   Environment variables: ADMIN_USER, ADMIN_PASS (encrypted), SESSION_SECRET (encrypted, any long random text)
// Optional: ALLOWED_ORIGINS = comma-separated extra sites allowed to call this API
//   (for example https://gerjanhoxha.github.io)

const TABS = ['kingdom', 'players', 'news', 'events', 'mig', 'video', 'rules', 'pacts'];
const MAX_SITE_JSON = 200 * 1024;
const MAX_IMAGE = 5 * 1024 * 1024;
const MAX_VIDEO = 24 * 1024 * 1024; // KV values are limited to 25 MiB
const MAX_MEMBERS = 500;
const MAX_APPS = 1000;
const TOKEN_HOURS = 12;

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const rid = (n = 16) => b64u(crypto.getRandomValues(new Uint8Array(n)));
const str = (v, max) => (v == null ? '' : String(v)).slice(0, max);
const num = v => { const x = Number(v); return Number.isFinite(x) && x >= 0 ? x : 0; };

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}
async function sha(data) { return b64u(await crypto.subtle.digest('SHA-256', enc.encode(data))); }
async function same(a, b, secret) { return (await hmac(secret, 'cmp|' + a)) === (await hmac(secret, 'cmp|' + b)); }

function secretOf(env) { return env.SESSION_SECRET || ('k428|' + (env.ADMIN_PASS || '')); }

async function makeToken(env) {
  const exp = Date.now() + TOKEN_HOURS * 3600e3;
  return exp + '.' + await hmac(secretOf(env), 'admin|' + exp);
}
async function isAdmin(request, env) {
  const m = (request.headers.get('Authorization') || '').match(/^Bearer (\d+)\.([\w-]+)$/);
  if (!m || Number(m[1]) < Date.now()) return false;
  return (await hmac(secretOf(env), 'admin|' + m[1])) === m[2];
}

function cors(request, env) {
  const origin = request.headers.get('Origin');
  const self = new URL(request.url).origin;
  const extra = (env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const h = { 'Vary': 'Origin' };
  if (origin && (origin === self || extra.includes(origin))) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Headers'] = 'Authorization, Content-Type';
    h['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
}
const json = (data, status, ch) => new Response(JSON.stringify(data), { status: status || 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...ch } });
const fail = (msg, status, ch) => json({ error: msg }, status, ch);

// small per-IP limit, kept in KV with an expiry
async function limited(env, request, kind, max, seconds) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const key = 'rl:' + kind + ':' + (await sha(ip)).slice(0, 22);
  const n = Number(await env.K428.get(key)) || 0;
  if (n >= max) return true;
  await env.K428.put(key, String(n + 1), { expirationTtl: Math.max(60, seconds) });
  return false;
}

function sniff(bytes) {
  const b = new Uint8Array(bytes.slice(0, 16));
  const at = (i, s) => [...s].every((c, j) => b[i + j] === c.charCodeAt(0));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && at(1, 'PNG')) return 'image/png';
  if (at(0, 'GIF8')) return 'image/gif';
  if (at(0, 'RIFF') && at(8, 'WEBP')) return 'image/webp';
  if (at(4, 'ftyp')) return at(8, 'M4A ') || at(8, 'M4B ') ? 'audio/mp4' : 'video/mp4';
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'video/webm';
  if (at(0, 'ID3') || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0)) return 'audio/mpeg';
  if (at(0, 'OggS')) return 'audio/ogg';
  if (at(0, 'RIFF') && at(8, 'WAVE')) return 'audio/wav';
  if (at(0, 'fLaC')) return 'audio/flac';
  return '';
}
async function storeFile(env, file, allowVideo) {
  if (!file || typeof file.arrayBuffer !== 'function') throw new Error('No file was sent.');
  const bytes = await file.arrayBuffer();
  const type = sniff(bytes);
  const isVideo = type.startsWith('video/') || type.startsWith('audio/');
  if (!type || (isVideo && !allowVideo)) throw new Error(allowVideo ? 'Use a JPG, PNG, WEBP, GIF, MP4, WEBM, MP3, M4A, OGG or WAV file.' : 'Use a JPG or PNG screenshot.');
  if (bytes.byteLength > (isVideo ? MAX_VIDEO : MAX_IMAGE)) throw new Error(isVideo ? 'The video or song must be under 24 MB.' : 'The picture must be under 5 MB.');
  const id = rid(12);
  await env.K428.put('file:' + id, bytes, { metadata: { type } });
  return '/api/file/' + id;
}
async function dropFile(env, url) {
  const m = /^\/api\/file\/([\w-]+)$/.exec(url || '');
  if (m) await env.K428.delete('file:' + m[1]);
}
async function getList(env, key) { return (await env.K428.get(key, 'json')) || []; }

export async function onRequest(context) {
  const { request, env } = context;
  const ch = cors(request, env);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: ch });
  if (!env.K428) return fail('The site storage is not connected yet.', 503, ch);

  const parts = new URL(request.url).pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const [area, id] = parts;
  const M = request.method;

  try {
    // ---- files (pictures and videos) ----
    if (area === 'file' && M === 'GET' && id) {
      const { value, metadata } = await env.K428.getWithMetadata('file:' + id, 'arrayBuffer');
      if (!value) return new Response('Not found', { status: 404, headers: ch });
      const head = { 'Content-Type': (metadata && metadata.type) || 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes', ...ch };
      // byte ranges: iPhone and iPad Safari only play video and audio when the server answers these
      const size = value.byteLength;
      const r = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
      if (r && (r[1] || r[2])) {
        let a, z;
        if (r[1]) { a = Number(r[1]); z = r[2] ? Math.min(Number(r[2]), size - 1) : size - 1; }
        else { a = Math.max(0, size - Number(r[2])); z = size - 1; }
        if (a >= size || a > z) return new Response(null, { status: 416, headers: { ...head, 'Content-Range': 'bytes */' + size } });
        return new Response(value.slice(a, z + 1), { status: 206, headers: { ...head, 'Content-Range': `bytes ${a}-${z}/${size}` } });
      }
      return new Response(value, { headers: head });
    }

    // ---- leaders' login ----
    if (area === 'login' && M === 'POST') {
      if (!env.ADMIN_USER || !env.ADMIN_PASS) return fail('The leaders login is not set up yet.', 503, ch);
      // only wrong passwords count toward the lock; a correct sign-in clears the count
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
      const rlKey = 'rl:loginfail:' + (await sha(ip)).slice(0, 22);
      const fails = Number(await env.K428.get(rlKey)) || 0;
      if (fails >= 10) return fail('Too many wrong attempts. Try again in 15 minutes.', 429, ch);
      const body = await request.json().catch(() => ({}));
      // ignore stray spaces or line breaks around both values, and capitals in the username
      const okU = await same(str(body.u, 100).trim().toLowerCase(), String(env.ADMIN_USER).trim().toLowerCase(), secretOf(env));
      const okP = await same(str(body.p, 200).trim(), String(env.ADMIN_PASS).trim(), secretOf(env));
      if (!okU || !okP) {
        await env.K428.put(rlKey, String(fails + 1), { expirationTtl: 900 });
        return fail('Wrong username or password.', 401, ch);
      }
      if (fails) await env.K428.delete(rlKey);
      return json({ token: await makeToken(env) }, 200, ch);
    }

    // ---- site content (everyone reads, leaders write) ----
    if (area === 'site') {
      if (M === 'GET') {
        const out = {};
        await Promise.all(TABS.map(async t => { out[t] = await env.K428.get('site:' + t, 'json'); }));
        return json(out, 200, ch);
      }
      if (M === 'PUT' && TABS.includes(id)) {
        if (!(await isAdmin(request, env))) return fail('Please sign in again.', 401, ch);
        const text = await request.text();
        if (text.length > MAX_SITE_JSON) return fail('Too much text to save at once.', 413, ch);
        const data = JSON.parse(text);
        if (!data || typeof data !== 'object') return fail('Nothing to save.', 400, ch);
        await env.K428.put('site:' + id, JSON.stringify(data));
        return json({ ok: true }, 200, ch);
      }
    }

    // ---- uploads by leaders (hero photos, background video) ----
    if (area === 'upload' && M === 'POST') {
      if (!(await isAdmin(request, env))) return fail('Please sign in again.', 401, ch);
      const form = await request.formData();
      return json({ url: await storeFile(env, form.get('file'), true) }, 200, ch);
    }

    // ---- migration applications ----
    if (area === 'apps') {
      if (M === 'POST') {
        const b = await request.json().catch(() => null);
        if (!b) return fail('Nothing was sent.', 400, ch);
        const a = { n: str(b.n, 40).trim(), id: str(b.id, 20).trim(), k: str(b.k, 10).trim(), pw: num(b.pw), kp: num(b.kp), hl: num(b.hl), tz: str(b.tz, 60).trim(), kv: b.kv === true, m: str(b.m, 1000).trim(), at: Date.now() };
        if (!a.n || !a.id || !a.k) return fail('Please fill in your in-game name, player ID and current kingdom.', 400, ch);
        const list = await getList(env, 'apps');
        let i = -1;
        if (b.key && b.ref) { const k = await sha(str(b.key, 100)); i = list.findIndex(x => x.ref === b.ref && x.keyHash === k); }
        if (i < 0) {
          if (await limited(env, request, 'apps', 5, 3600)) return fail('Too many applications from this connection. Try again later.', 429, ch);
          if (list.length >= MAX_APPS) return fail('The application box is full. Message an officer in game.', 507, ch);
          const key = rid(18), ref = rid(9);
          list.push({ ...a, ref, keyHash: await sha(key) });
          await env.K428.put('apps', JSON.stringify(list));
          return json({ ref, key }, 200, ch);
        }
        list[i] = { ...list[i], ...a };
        await env.K428.put('apps', JSON.stringify(list));
        return json({ ref: list[i].ref, key: str(b.key, 100) }, 200, ch);
      }
      if (!(await isAdmin(request, env))) return fail('Please sign in again.', 401, ch);
      if (M === 'GET') return json((await getList(env, 'apps')).map(({ keyHash, ...x }) => x), 200, ch);
      if (M === 'DELETE' && id) {
        const list = (await getList(env, 'apps')).filter(x => x.ref !== id);
        await env.K428.put('apps', JSON.stringify(list));
        return json({ ok: true }, 200, ch);
      }
    }

    // ---- players wall ----
    if (area === 'members') {
      if (M === 'GET') return json((await getList(env, 'members')).map(({ keyHash, ...x }) => x), 200, ch);
      if (M === 'POST') {
        const form = await request.formData();
        const n = str(form.get('n'), 40).trim();
        if (!n) return fail('Please write your in-game name.', 400, ch);
        const list = await getList(env, 'members');
        const key = str(form.get('key'), 100), ref = str(form.get('ref'), 40);
        let i = -1;
        if (key && ref) { const k = await sha(key); i = list.findIndex(x => x.ref === ref && x.keyHash === k); }
        const file = form.get('file');
        const hasFile = file && typeof file.arrayBuffer === 'function' && file.size > 0;
        if (i < 0) {
          if (!hasFile) return fail('Please choose your Chief Profile screenshot.', 400, ch);
          if (await limited(env, request, 'members', 5, 3600)) return fail('Too many entries from this connection. Try again later.', 429, ch);
          if (list.length >= MAX_MEMBERS) return fail('The wall is full. Ask a leader to make room.', 507, ch);
          const img = await storeFile(env, file, false);
          const nk = rid(18), nref = rid(9);
          list.push({ ref: nref, n, img, at: Date.now(), keyHash: await sha(nk) });
          await env.K428.put('members', JSON.stringify(list));
          return json({ ref: nref, key: nk, img }, 200, ch);
        }
        if (hasFile) { const img = await storeFile(env, file, false); await dropFile(env, list[i].img); list[i].img = img; }
        list[i].n = n;
        await env.K428.put('members', JSON.stringify(list));
        return json({ ref: list[i].ref, key, img: list[i].img }, 200, ch);
      }
      if (M === 'DELETE' && id) {
        if (!(await isAdmin(request, env))) return fail('Please sign in again.', 401, ch);
        const list = await getList(env, 'members');
        const gone = list.find(x => x.ref === id);
        if (gone) await dropFile(env, gone.img);
        await env.K428.put('members', JSON.stringify(list.filter(x => x.ref !== id)));
        return json({ ok: true }, 200, ch);
      }
    }

    return fail('Not found.', 404, ch);
  } catch (err) {
    const msg = err && err.message && /^(No file|Use a|The picture|The video)/.test(err.message) ? err.message : 'Something went wrong. Try again.';
    return fail(msg, 400, ch);
  }
}
