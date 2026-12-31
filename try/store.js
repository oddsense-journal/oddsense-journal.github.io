// Data lives in small documents, each a flat object:
//   d_2026-12-29 a day   w_2026-12-28 a week (its Monday)   m_2026-12 a month
//   e_<list>_<id> one item of a list   p_<page> a form page   y_2027 the year   set settings
// Every edit is saved on this device at once. When the page runs inside Claude, it also syncs
// to the viewer's own private space. Edits merge field by field, so two devices do not clash.
// While this is a prototype, every new number starts as an empty planner. For the final version: PROTO = 0.
const PROTO = 1, TRIAL = false;
const NS = TRIAL ? 'example54_' : PROTO ? 'proto' + PROTO + '_' : '', LS = 'my.journal.' + (NS || 'v1');
let ask = null, D = {}, dirty = {}, remote = {}, cacheUid = null, col = null, synced = false, busy = false, assets = null, downloads = null;
const inClaude = !!window.claude?.use;
let status = inClaude ? 'Connecting…' : 'Saved on this device';

try {
  const c = JSON.parse(localStorage.getItem(LS) || 'null');
  if (c) { D = c.D || {}; dirty = c.dirty || {}; cacheUid = c.uid || null; } else if (TRIAL) D = EXAMPLE();
} catch { }

let cacheT = 0, cacheOk = true;
function cacheNow() {
  clearTimeout(cacheT); cacheT = 0;
  try { localStorage.setItem(LS, JSON.stringify({ D, dirty, uid: cacheUid })); cacheOk = true; }
  catch {
    if (cacheOk && !col) toast('This device has no room left to save. Download a backup, then remove some photos.');
    cacheOk = false;
  }
}
const cacheSoon = () => { if (!cacheT) cacheT = setTimeout(cacheNow, 200); };
addEventListener('pagehide', cacheNow);
document.addEventListener('visibilitychange', () => { if (document.hidden) { cacheNow(); flush(); } });

function put(k, f, v) {
  D[k] = { ...D[k], [f]: v };
  (dirty[k] ||= {})[f] = 1;
  cacheSoon(); flushSoon(); copySoon();
}
const putAll = (k, o) => { for (const f in o) put(k, f, o[f]); };
const doc = k => D[k] || {};
let lastId = 0;
const uid = () => { lastId = Math.max(Date.now(), lastId + 1); return lastId.toString(36) + Math.random().toString(36).slice(2, 5); };

let flushT = 0;
const flushSoon = () => { clearTimeout(flushT); flushT = setTimeout(flush, 700); };
const same = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
async function flush() {
  if (!col || !synced || busy) return;
  busy = true;
  let wait = 0;
  try {
    for (const k of Object.keys(dirty)) {
      const sent = {};
      for (const f in dirty[k]) sent[f] = D[k][f];
      const body = { ...remote[k], ...sent };
      setStatus('Saving…');
      // Update sends only the changed fields, so another device's fields stay.
      if (remote[k]) await col.doc(NS + k).update(sent); else await col.doc(NS + k).set(body);
      remote[k] = body;
      for (const f in sent) if (same(sent[f], D[k][f])) delete dirty[k]?.[f];
      if (dirty[k] && !Object.keys(dirty[k]).length) delete dirty[k];
    }
    setStatus('Saved');
  } catch (e) {
    if (e?.code === 'quota_exceeded') setStatus('Sync is full. Saved on this device');
    else if (['revoked', 'not_granted', 'invalid_argument', 'capability_disabled'].includes(e?.code)) setStatus('Not syncing. Saved on this device');
    else { setStatus('Saved here, will sync soon'); wait = 6000; }
  }
  busy = false; cacheSoon();
  if (wait) setTimeout(flush, wait);
  else if (status === 'Saved' && Object.keys(dirty).length) flushSoon();
}

async function connect() {
  if (!inClaude) return;
  const use = n => window.claude.use(n).catch(() => null);
  use('assets').then(a => { assets = a; if (a) refresh(); });
  use('sample').then(a => { ask = a; if (a) refresh(); });
  use('downloads').then(d => { downloads = d; });
  const [db, user] = await Promise.all([use('db'), use('user')]);
  const id = db && user && await user.id();
  if (!id) return setStatus('Saved on this device only');
  if (cacheUid && cacheUid !== id) { D = {}; dirty = {}; }
  cacheUid = id;
  col = db.collection('data/users/' + id);
  const slow = setTimeout(() => { if (!synced) setStatus('Saved here, waiting to sync'); }, 10000);
  col.onSnapshot(snap => {
    let changed = false;
    for (const x of snap.docs) {
      if (NS ? !x.id.startsWith(NS) : /^proto\d/.test(x.id)) continue;
      const s = { id: x.id.slice(NS.length) }, r = x.data();
      if (remote[s.id] === r) continue;
      remote[s.id] = r;
      const mine = {};
      for (const f in dirty[s.id]) mine[f] = D[s.id]?.[f];
      const next = { ...r, ...mine };
      if (!same(sorted(next), sorted(D[s.id]))) { D[s.id] = next; changed = true; }
    }
    if (!snap.metadata.fromCache && !synced) { synced = true; clearTimeout(slow); setStatus('Saved'); flush(); refresh(); }
    if (changed) { cacheSoon(); refresh(); }
  }, () => { col = null; clearTimeout(slow); setStatus('Not syncing. Saved on this device'); });
}
const sorted = o => !o || typeof o !== 'object' ? o : Array.isArray(o) ? o.map(sorted) : Object.fromEntries(Object.entries(o).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([k, v]) => [k, sorted(v)]));
function setStatus(s) { status = s; const e = document.getElementById('status'); if (e.textContent !== s) e.textContent = s; }

// Lists. Starters exist only in code until they are edited, so nothing is written on load.
const START = {};
const item = k => ({ ...START[k], ...D[k] });
function list(p, g) {
  const pre = 'e_' + p + '_', keys = new Set(Object.keys(D).filter(k => k.startsWith(pre)));
  for (const k in START) if (k.startsWith(pre)) keys.add(k);
  return [...keys].sort().map(k => ({ k, ...item(k) })).filter(e => !e.x && (g === undefined || (e.g || '') === g));
}
function add(p, o) { const k = 'e_' + p + '_' + uid(); putAll(k, { p, ...o }); return k; }

// Dates are always local.
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1, 12); };
const today = () => TRIAL ? '2027-03-17' : iso(new Date());
const plus = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const monday = s => plus(s, -((dt(s).getDay() + 6) % 7));
const plusM = (m, n) => { const d = dt(m + '-01'); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); };
const days = m => { const d = dt(m + '-01'); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); };
const monthDays = m => Array.from({ length: days(m) }, (_, i) => m + '-' + pad(i + 1));
const gap = (a, b) => Math.round((dt(b) - dt(a)) / 864e5), inD = n => n <= 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`;
const FMT = {}, fmt = (s, o) => (FMT[JSON.stringify(o)] ||= new Intl.DateTimeFormat('en-GB', o)).format(dt(s));

const nights = s => gap(today(), s);

// Pictures live in the browser's own database, because the small store above is only for words.
// Inside Claude they go to the artifact's asset store instead.
const PIC = {}, picDB = new Promise(ok => { try { const r = indexedDB.open('my.journal.pictures', 1); r.onupgradeneeded = () => { r.result.createObjectStore('p'); r.result.createObjectStore('h'); }; r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
const idb = (st, mode, f) => picDB.then(db => db && new Promise((ok, no) => { const t = db.transaction(st, mode), r = f(t.objectStore(st)); t.oncomplete = () => ok(r?.result); t.onerror = () => no(t.error); }));
async function savePicture(canvas) {
  if (assets) return (await assets.upload(await new Promise(r => canvas.toBlob(r, 'image/jpeg', .86)))).id;
  const url = canvas.toDataURL('image/webp', .84), k = 'pic:' + uid();
  if (!await picDB) return canvas.toDataURL('image/jpeg', .7);
  await idb('p', 'readwrite', s => s.put(url, k)); PIC[k] = url; return k;
}
const picSrc = v => !v ? '' : v.startsWith('data:image/') ? v : v.startsWith('art:') ? v.slice(4) : v.startsWith('pic:') ? PIC[v] || '' : '/_blob/' + encodeURIComponent(v);
const loadPictures = () => idb('p', 'readonly', s => { const o = {}; s.openCursor().onsuccess = e => { const c = e.target.result; if (c) { PIC[c.key] = c.value; c.continue(); } }; return o; }).catch(() => { });

// A second copy of the words sits next to the pictures. If the browser ever opens with the first copy missing, this one brings everything back.
const firstEmpty = !Object.keys(D).length;
let copyT = 0, checked = !firstEmpty;
const copySoon = () => { clearTimeout(copyT); copyT = setTimeout(() => { if (checked && Object.keys(D).length) idb('h', 'readwrite', s => s.put(JSON.parse(JSON.stringify(D)), 'words' + NS)).catch(() => { }); }, 1200); };
async function rescue() {
  if (firstEmpty) try {
    const c = await idb('h', 'readonly', s => s.get('words' + NS));
    if (c && Object.keys(c).length) { for (const k in c) D[k] = { ...c[k], ...D[k] }; cacheNow(); refresh(); }
  } catch { }
  checked = true; copySoon();
}
