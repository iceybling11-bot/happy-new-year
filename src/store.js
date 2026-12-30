const C = window.CONFIG || {};
export const online = !!(C.SUPABASE_URL && C.SUPABASE_KEY);
export const testMode = new URLSearchParams(location.search).has('test');
const code = (C.CODE || 'local') + (testMode ? '-test' : '');
const base = (C.SUPABASE_URL || '').replace(/\/+$/, '');
const headers = (extra) => ({
  apikey: C.SUPABASE_KEY,
  ...(C.SUPABASE_KEY.startsWith('eyJ') ? { Authorization: 'Bearer ' + C.SUPABASE_KEY } : {}),
  ...extra,
});

// Device-only fallback (used until Supabase is filled in)
let dbp;
const idb = () => dbp || (dbp = new Promise((ok, no) => {
  const r = indexedDB.open('adventure', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
}));
const kv = async (mode, fn) => {
  const db = await idb();
  return new Promise((ok, no) => {
    const t = db.transaction('kv', mode);
    const req = fn(t.objectStore('kv'));
    t.oncomplete = () => ok(req.result);
    t.onerror = t.onabort = () => no(t.error);
  });
};

async function rpc(name, body) {
  const r = await fetch(`${base}/rest/v1/rpc/${name}`, {
    method: 'POST', headers: headers({ 'Content-Type': 'application/json' }), body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Database error ${r.status}: ${await r.text()}`);
  const data = await r.json();
  if (data === null) throw new Error('Secret code not found. Run supabase-setup.sql and keep config.js CODE matching it.');
  return data;
}

export async function load() {
  if (online) return rpc('get_adventure', { p_code: code });
  return (await kv('readonly', (s) => s.get(code))) || {};
}

export async function save(patch) {
  if (online) return rpc('save_adventure', { p_code: code, p_patch: patch });
  const next = { ...(await load()), ...patch };
  await kv('readwrite', (s) => s.put(next, code));
  return next;
}

// Returns a permanent reference: a URL (Supabase) or "local:key"
export async function upload(blob, name) {
  const ext = (name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}.${ext}`;
  if (!online) {
    await kv('readwrite', (s) => s.put(blob, 'file:' + id));
    return 'local:' + id;
  }
  const r = await fetch(`${base}/storage/v1/object/memories/${id}`, {
    method: 'POST', headers: headers({ 'Content-Type': blob.type || 'application/octet-stream' }), body: blob,
  });
  if (!r.ok) {
    const t = await r.text();
    throw new Error(r.status === 413 || /too large|exceeded/i.test(t)
      ? 'That file is over 50 MB. Please export a smaller copy (720p works well).' : 'Upload failed: ' + t);
  }
  return `${base}/storage/v1/object/public/memories/${id}`;
}

const cache = {};
export async function resolve(ref) {
  if (!ref || !ref.startsWith('local:')) return ref;
  if (!cache[ref]) cache[ref] = URL.createObjectURL(await kv('readonly', (s) => s.get('file:' + ref.slice(6))));
  return cache[ref];
}

// Shrink phone photos so they upload fast
export async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = img.width * k; c.height = img.height * k;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.85));
  } catch {
    throw new Error("This photo format can't be opened here. Please choose a JPG or PNG (or a screenshot of it).");
  } finally { URL.revokeObjectURL(url); }
}
