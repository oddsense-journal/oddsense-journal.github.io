// Shared pieces. Every function returns HTML, and everything someone types goes through esc().
const $ = s => document.getElementById(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// The journal begins on this day and has no last day. No page can go before it.
const FIRST = '2027-01-01', home = () => today() < FIRST ? FIRST : today();
let theDay = home();
const S = { get d() { return theDay; }, set d(v) { theDay = /^\d{4}-\d\d-\d\d$/.test(v) && v > FIRST ? v : FIRST; }, v: 'today', a: '', pg: {}, drafts: {}, sel: {} };
Object.defineProperty(S, 'm', { get: () => S.d.slice(0, 7) });
const day = s => doc('d_' + s), set = () => doc('set');
const inp = (k, f, ph, o = {}) => `<input class="in ${o.cls || ''}" id="i-${esc(k + '-' + f)}" data-k="${esc(k)}" data-f="${esc(f)}"${o.live ? ' data-live="1"' : ''} type="${o.type || 'text'}"${o.type === 'number' ? ' step="any" inputmode="decimal"' : ''}${o.max ? ` maxlength="${o.max}"` : ''} value="${esc(item(k)[f])}" placeholder="${esc(ph)}" aria-label="${esc(o.label || ph)}" autocomplete="off">`;
const area = (k, f, ph, o = {}) => `<textarea class="ta ${o.cls || ''}" id="i-${esc(k + '-' + f)}" data-k="${esc(k)}" data-f="${esc(f)}" rows="${o.rows || 2}" placeholder="${esc(ph)}" aria-label="${esc(o.label || ph)}">${esc(item(k)[f])}</textarea>`;
const btn = (act, a, txt, cls = '', x = '') => `<button type="button" class="${cls}" data-act="${act}" data-a="${esc(a)}" ${x}>${txt}</button>`;
const tick = (k, f, label) => btn('flip', k + '|' + f, '<i></i>', 'tick', `aria-pressed="${!!item(k)[f]}" aria-label="${esc(label)}"`);
const del = (k, label) => btn('del', k, '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>', 'x', `aria-label="Remove ${esc(label)}"`);
const addForm = (a, ph, o = {}) => `<form class="add ${o.cls || ''}" data-add="${esc(a)}"><input class="in" id="n-${esc(a)}" value="${esc(S.drafts['n-' + a])}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" autocomplete="off" enterkeyhint="done">${o.more || ''}<button class="plus" aria-label="Add">${o.btn || '<svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg>'}</button></form>`;
const draft = (id, ph, o = {}) => `<input class="in ${o.cls || ''}" id="n-${id}" type="${o.type || 'text'}"${o.type === 'number' ? ' step="any" inputmode="decimal"' : ''} value="${esc(S.drafts['n-' + id] ?? o.v)}" placeholder="${esc(ph)}" aria-label="${esc(o.label || ph)}" autocomplete="off">`;
const empty = (t, ic) => `<div class="empty">${ic ? ico(ic) : ''}<p>${t}</p></div>`;
// A list that never scrolls: what does not fit moves to a next page inside the list.
const paged = (id, html, o = {}) => `<div class="pgr ${o.cls || ''}" data-pg="${esc(id)}"><div class="pgi">${html}</div></div>`;
const rows = (id, l, f, none, ic) => paged(id, l.length ? l.map(f).join('') : empty(none, ic));
const checkRow = (e, ph, extra = '') => `<div class="row ${e.d ? 'done' : ''}">${tick(e.k, 'd', 'Done: ' + e.t)}${inp(e.k, 't', ph)}${extra}${del(e.k, e.t)}</div>`;
const checklist = (p, g, ph, none, ic) => rows(p + (g || ''), list(p, g), e => checkRow(e, ph), none, ic) + addForm(['item', p, g || ''].join('|'), ph);
const stars = e => `<span class="stars" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map(n => btn('rate', e.k + '|' + n, '<svg viewBox="0 0 24 24"><path d="M12 2.500l2.900 6.300 6.900.800-5.100 4.700 1.400 6.800L12 17.700l-6.100 3.400 1.400-6.800L2.200 9.600l6.900-.800z"/></svg>', '', `aria-label="${n} stars" aria-pressed="${(e.r || 0) >= n}"`)).join('')}</span>`;
const sheet = (h, body, cls = '', right = '') => `<section class="sheet ${cls}">${h ? `<header><h2>${h}</h2>${right}</header>` : ''}${body}</section>`;
const bare = (h, body, cls = '', right = '') => `<section class="bare ${cls}">${h ? `<header><h2>${h}</h2>${right}</header>` : ''}${body}</section>`;
const long = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => fmt(s, o), shortD = s => fmt(s, { day: 'numeric', month: 'short' });
const cur = n => (n < 0 ? '-' : '') + (set().cur ?? GUESS.cur) + Math.abs(Math.round(n * 100) / 100).toLocaleString(numLoc(), { maximumFractionDigits: 2 });
const trim = n => String(Math.round(n * 10) / 10), plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
const lead = m => (dt(m + '-01').getDay() + 6) % 7;
const opt = (v, l, on) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${esc(l)}</option>`;
const pick = (k, f, l, o = {}) => `<select class="in" id="i-${esc(k + '-' + f)}" data-k="${esc(k)}" data-f="${esc(f)}" data-live="1" aria-label="${esc(o.label || f)}">${l.map(x => { const [v, n] = Array.isArray(x) ? x : [x, x]; return opt(v, n, String(item(k)[f] ?? o.v ?? '') === String(v)); }).join('')}</select>`;
const spread = i => (i * 47 + 12) % 360;

/* days, events, work */
// A theme picked for a month stays with that month in the years after it, until another one is picked.
const themeOf = (m, g = look()) => { const w = wearOf(m); return w && w[0] === g && LOOKS[g].T[w[1]] ? w[1] : wearless(m, g); };
const wearless = (m, g) => { const { f, T } = LOOKS[g]; let t; for (let y = +m.slice(0, 4); y >= 2027 && !t; y--) t = doc('m_' + y + m.slice(4))[f]; return T[t] ? t : lucky(m.slice(0, 4), g)[+m.slice(5) - 1]; };
// Nobody has to choose: each year the themes are shuffled, one for every month, and none comes twice in a year.
const lucky = (y, g) => { const k = y + g + (set().rs || 1); if (lucky[k]) return lucky[k]; let n = (+(set().rs || 1) * 7919 + y * 104729 + (g ? 31337 : 0)) >>> 0; const rnd = () => { n = (n + 0x6D2B79F5) >>> 0; let v = Math.imul(n ^ n >>> 15, 1 | n); v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v; return ((v ^ v >>> 14) >>> 0) / 4294967296; }, l = Object.keys(LOOKS[g].T); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } const b = +y > 2027 ? lucky(String(y - 1), g)[11] : ''; if (l[0] === b) [l[0], l[5]] = [l[5], l[0]]; return lucky[k] = l; };
const workdays = () => set().wd || 'x', isWork = s => workdays().includes(dt(s).getDay()) && !holidayOff(s) && !day(s).off;
const holidayOff = s => false;
const WS = () => +(set().ws ?? 9), WE = () => +(set().we ?? 17);
const yearly = (d, s) => { const a = d.slice(5), b = s.slice(5); return a === b || a === '02-29' && b === '02-28' && days(s.slice(0, 7)) === 28; };
const allEvents = () => list('event');
const events = s => {
  const l = allEvents().filter(e => (e.d === s || (e.d < s && ((e.rep === 'w' && dt(e.d).getDay() === dt(s).getDay()) || (e.rep === 'y' && yearly(e.d, s))))) && !(e.skip || '').includes(s));
  classes().forEach(c => classOn(c, s) && l.push({ k: c.k, t: c.t, h: c.h || '', len: c.len, ic: c.ic || evIcon(c.t), cls: 1, fixed: 1 }));
  list('comeback').forEach(e => e.d === s && l.push({ k: e.k, t: e.t, h: '', ic: 'lightstick', fixed: 1 }));
  list('uni').forEach(e => e.dl === s && l.push({ k: e.k, t: e.t + ' deadline', h: '', ic: 'gradcap', fixed: 1 }));
  list('person').forEach(e => e.bd && yearly(e.bd, s) && l.push({ k: e.k, t: e.t + '’s birthday', h: '', ic: 'cake', fixed: 1 }));
  list('rem').forEach(e => e.dt === s && !e.d && l.push({ k: e.k, t: e.t, h: e.h || '', ic: 'bell', fixed: 1 }));
  return l.sort((a, b) => (a.h || '').localeCompare(b.h || ''));
};
const todos = s => Object.keys(day(s)).filter(f => f.startsWith('t_') && day(s)[f]).sort().map(f => ({ f, ...day(s)[f] }));
const hm = h => { if (!h) return ''; const [a, b] = h.split(':').map(Number); return (a % 12 || 12) + (b ? ':' + pad(b) : '') + (a < 12 ? ' am' : ' pm'); };
const hr = n => { const h = Math.floor(n), m = Math.round(n % 1 * 60); return (h % 12 || 12) + (m ? ':' + pad(m) : '') + (h % 24 < 12 ? ' am' : ' pm'); };
const evIcon = t => { const r = [[/dance/i, 'dancer'], [/gym|workout/i, 'kettle'], [/swim|pool/i, 'swim'], [/birthday/i, 'cake'], [/film|movie|cinema/i, 'popcorn'], [/concert|comeback|k-?pop/i, 'lightstick'], [/sing|choir|guitar|piano|violin|drum|music|band\b/i, 'note'], [/\brun|walk|hike/i, 'shoe'], [/yoga|pilates|stretch/i, 'mat'], [/tennis|badminton|football|soccer|cricket|basketball|volleyball|hockey|rugby/i, 'ball'], [/chess/i, 'knight'], [/pottery|ceramic/i, 'vase'], [/book|read/i, 'book'], [/flight|trip|travel|airport/i, 'plane'], [/call|mum|mom|dad|family|home/i, 'frame'], [/church|pray|bible/i, 'cross'], [/doctor|dentist|hospital/i, 'heart'], [/exam|class|college|university|ielts|toefl|visa/i, 'gradcap'], [/work|meeting|client|deadline|render/i, 'work'], [/vitamin|medicine|tablet|supplement/i, 'capsule'], [/skin|shower|teeth|floss|wash|hair/i, 'perfume'], [/walk|run\b|jog|steps|hike/i, 'shoe'], [/journal|writ|diary|gratitude/i, 'pencil'], [/\bread|book/i, 'book'], [/study|learn|language|course/i, 'gradcap'], [/yoga|stretch/i, 'mat'], [/meditat|breath|calm/i, 'cloud'], [/phone|screen|scroll/i, 'desktop'], [/sleep|asleep|\bnap/i, 'moon'], [/wake|early|morning/i, 'sun'], [/make the bed|clean|tidy|laundry|dishes/i, 'spray'], [/plant|garden/i, 'sprout'], [/water|drink/i, 'drop1'], [/save|budget|spend/i, 'gift'], [/fruit|veg/i, 'cherry'], [/sugar|cook|eat\b|snack/i, 'croissant'], [/music|sing|guitar|piano/i, 'headphones'], [/episode|series/i, 'popcorn'], [/\bcat\b|\bpet\b/i, 'cat'], [/kind|love/i, 'heart'], [/draw|paint|\bart\b|craft/i, 'palette'], [/coffee|tea|brunch|lunch|dinner|date/i, 'mug']].find(r => r[0].test(t)); return r ? r[1] : 'star'; };

/* trackers */
const trackers = () => list('tr').filter(t => !t.off).map(t => t.au ? { ...t, ic: evIcon(t.t || '') } : t).sort((a, b) => (a.o ?? 1e9) - (b.o ?? 1e9));
const vf = t => 'v_' + t.k.slice(5), tv = (t, s) => day(s)[vf(t)];
const habits = () => trackers().filter(t => t.ty === 'yes' && t.on);
const doneOn = s => habits().filter(t => tv(t, s)).length, goalOn = () => Math.min(4, habits().length), litUp = s => habits().length > 0 && doneOn(s) >= goalOn();

/* drawings: "colour,width|x,y x,y..." joined by ";" on a 480 by 360 page */
const PENS = ['#4a3b52', '#b9606b', '#e5a98f', '#dfb765', '#8dab87', '#7d9fc0', '#a68fc7', '#ffffff'];
const strokeD = p => { const q = p.split(' ').map(a => a.split(',').map(Number)); if (q.length < 2) return `M${q[0]}l.1 .1`; let d = `M${q[0]}`; for (let i = 1; i < q.length - 1; i++) d += `Q${q[i]} ${(q[i][0] + q[i + 1][0]) / 2},${(q[i][1] + q[i + 1][1]) / 2}`; return d + `L${q.at(-1)}`; };
const strokes = v => (v || '').split(';').filter(Boolean).map(s => { const [h, p] = s.split('|'), [c, w] = h.split(','); return `<path d="${strokeD(p)}" stroke="${PENS[+c] || PENS[0]}" stroke-width="${+w || 5}"/>`; }).join('');
const drawing = (v, c = '') => `<svg class="dw ${c}" viewBox="0 0 480 360" aria-hidden="true">${strokes(v)}</svg>`;
const hasFrame = s => { const d = day(s); return d.mood || d.one || d.dw || d.ph; };
const frameOf = (s, big) => { const d = day(s), mc = d.mood ? MOODC[d.mood - 1][0] : ''; return `<div class="frm ${big ? 'big' : ''} ${hasFrame(s) ? '' : 'blank'}" style="${mc ? `--mc:${mc}` : ''}">${d.ph ? `<img class="ph" src="${esc(picSrc(d.ph))}" alt="">` : ''}${d.dw ? drawing(d.dw) : ''}${d.mood ? face(d.mood - 1) : ''}<b>${+s.slice(8)}</b>${d.one ? `<span>${esc(d.one)}</span>` : ''}</div>`; };

/* holidays */
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return y + '-' + pad(Math.floor(n / 31)) + '-' + pad(n % 31 + 1); }

const HOL = {};
function holiday(s) {
  if (doc('set').nohol) return '';
  const y = +s.slice(0, 4);
  const c = set().hol || GUESS.hol, key = y + c;
  HOL[key] ||= (() => {
    const e = easter(y), D = (m, n) => y + '-' + pad(m) + '-' + pad(n), nth = (m, wd, n) => { let d = D(m, 1); while (dt(d).getDay() !== wd) d = plus(d, 1); return plus(d, (n - 1) * 7); }, end = (m, wd) => { let d = D(m, days(y + '-' + pad(m))); while (dt(d).getDay() !== wd) d = plus(d, -1); return d; };
    const base = { [D(1, 1)]: 'New Year', [D(2, 14)]: 'Valentine’s', [D(12, 24)]: 'Christmas Eve', [D(12, 25)]: 'Christmas', [D(12, 31)]: 'New Year’s Eve' };
    if (c === 'in') return { ...base, [D(1, 26)]: 'Republic Day', [plus(e, -2)]: 'Good Friday', [e]: 'Easter', [D(8, 15)]: 'Independence Day', [D(10, 2)]: 'Gandhi Jayanti' };
    if (c === 'us') return { ...base, [nth(1, 1, 3)]: 'Martin Luther King Jr. Day', [nth(2, 1, 3)]: 'Presidents’ Day', [e]: 'Easter', [end(5, 1)]: 'Memorial Day', [D(6, 19)]: 'Juneteenth', [D(7, 4)]: 'Independence Day', [nth(9, 1, 1)]: 'Labor Day', [D(10, 31)]: 'Halloween', [D(11, 11)]: 'Veterans Day', [nth(11, 4, 4)]: 'Thanksgiving' };
    if (c === 'gb') return { ...base, [plus(e, -2)]: 'Good Friday', [e]: 'Easter', [plus(e, 1)]: 'Easter Monday', [nth(5, 1, 1)]: 'Early May bank holiday', [end(5, 1)]: 'Spring bank holiday', [end(8, 1)]: 'Summer bank holiday', [D(12, 26)]: 'Boxing Day' };
    return base;
  })();
  return HOL[key][s] || (set().bday && s.slice(5) === set().bday.slice(-5) ? 'Your day' : '');
}
