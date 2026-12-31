{
const $ = i => document.getElementById(i), el = (t, p) => Object.assign(document.createElement(t), p || {});
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const part = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
document.documentElement.classList.add('js');
// The same "random" every time, so the paper always tears the same way.
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const jag = (n, d) => { const e = [], q = () => rnd() * d; for (let i = 0; i < n; i++) e.push([i / n * 100, q()]); for (let i = 0; i < n; i++) e.push([100 - q(), i / n * 100]); for (let i = 0; i < n; i++) e.push([100 - i / n * 100, 100 - q()]); for (let i = 0; i < n; i++) e.push([q(), 100 - i / n * 100]); return 'polygon(' + e.map(([x, y]) => x.toFixed(2) + '% ' + y.toFixed(2) + '%').join() + ')'; };

// Cut-out letters
const F = ['Bevan', 'Abril Fatface', 'Caprasimo', 'DM Serif Display', 'Rozha One'], inks = [['#2e2833', '#fff'], ['#e9dfc8', '#2e2833'], ['var(--a)', '#fff'], ['#e9dfc8', 'var(--deep)'], ['var(--a)', '#2e2833'], ['#2e2833', '#f3c63f']];
const letters = (id, word, k, d = 4) => [...word].forEach((c, i) => { const s = el('i', { textContent: c }), [bg, fg] = inks[(i + k) % 6]; s.style.cssText = `background:${bg};color:${fg};font-family:"${F[(i + k) % 5]}",serif;rotate:${(rnd() * 8 - 4).toFixed(1)}deg;clip-path:${jag(12, d)}`; s.style.setProperty('--j', i + k * 2 - 4); $(id).append(s); });
letters('w1', 'My', 0); letters('w2', 'Journal', 1); letters('e1', 'Open', 2); letters('e2', 'yours', 4);

// The cover is two halves of one page, torn along the same line.
const tear = Array.from({ length: 37 }, (_, i) => [50 + rnd() * 3.4 - 1.7, i / 36 * 100]), pt = a => a.map(([x, y]) => x.toFixed(2) + '% ' + y.toFixed(2) + '%').join();
const h1 = $('h1'), pg = h1.querySelector('.page'); pg.style.clipPath = jag(46, .9);
let h2 = null;
if (!calm) { h2 = h1.cloneNode(true); h2.id = 'h2'; h2.setAttribute('aria-hidden', 'true'); h2.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); h1.after(h2);
  for (const [h, x] of [[h1, 0], [h2, 100]]) { const w = el('div'); w.style.cssText = `clip-path:polygon(${x}% 0%,${pt(tear)},${x}% 100%);pointer-events:none`; const page = h.querySelector('.page'); page.before(w); w.append(page); } }

if (matchMedia('(pointer:coarse)').matches) document.querySelectorAll('.ck').forEach(e => { e.textContent = 'Tap'; });

// The twelve months. Each has a scrapbook theme and a dreamscape theme, and its colours dress the whole page.
const M = [['January', 'Snow bear', 'First snow', '#a9c6df', '#eaf2f8', '#2b5578', 'snowbear snowflake mitten'], ['February', 'Love letters', 'Velvet roses', '#e9aebb', '#fceeee', '#952f49', 'choco roses letters'], ['March', 'First tulips', 'Moonlit sea', '#b9cf97', '#f1f5e2', '#42632f', 'chick rainbow tulip'], ['April', 'Little bunny', 'Blossom night', '#c3b0e0', '#f3ecfb', '#74306f', 'bunny egg butterfly'], ['May', 'Strawberry patch', 'Firefly forest', '#f0b3b3', '#fdf0ea', '#9b2f40', 'strawb bee ladybug'], ['June', 'Lemonade stand', 'Concert night', '#f1d670', '#fdf7dd', '#5d6d1f', 'lemonade lemon shades'], ['July', 'Beach day', 'Last light', '#9ccfdc', '#ebf6f6', '#1f6079', 'icecream beach melon'], ['August', 'Sunflower field', 'Koi pond', '#f0c964', '#fdf3d8', '#87500f', 'sunfl peach butterfly'], ['September', 'Books and mushrooms', 'Flying away', '#dcb98e', '#f8eddd', '#7a4427', 'mush library maple'], ['October', 'Little ghosts', 'Harvest moon', '#efa867', '#eee3f4', '#57346f', 'ghost pumpkin hat'], ['November', 'Cosy bear', 'Drive-in film', '#dcbd9a', '#f8efe2', '#75452a', 'bear sweater roll'], ['December', 'Snowman', 'Northern lights', '#a9cbb0', '#f3f5ea', '#a12a35', 'snowman tree cane']];
const spots = [[3, 60, -8], [81, 58, 7], [70, 80, -6], [7, 17, 10], [86, 15, -8], [25, 82, 8], [11, 39, -10], [79, 38, 12]], more = ['heart', 'cherry', 'star', 'bow', 'daisy'];
const cuts = spots.map(([x, y]) => { const i = el('img', { alt: '' }); i.style.left = x + '%'; i.style.top = y + '%'; $('cuts').append(i); return i; });
let mon = -1;
const deck = M.map(([n, s, g], i) => { const d = el('div', { className: 'pair' }); [['s', 'Scrapbook', s], ['g', 'Dreamscape', g]].forEach(([k, l, t]) => { const f = el('figure', { className: k }), m = el('img', { alt: `The journal in ${n}, ${l} look, theme ${t}`, width: 1100, height: 619 }); m.dataset.src = `m-${k}${i + 1}.webp`; f.append(m, el('figcaption', { textContent: `${l}: ${t}` })); d.append(f); }); $('deck').append(d); return d; });
const load = () => $('deck').querySelectorAll('[data-src]').forEach(m => { m.src = m.dataset.src; delete m.dataset.src; });
new IntersectionObserver((e, o) => e.some(x => x.isIntersecting) && (load(), o.disconnect()), { rootMargin: '150% 0px' }).observe($('year'));
const wear = i => { if (i === mon) return; mon = i; const [n, , , a, b, d, o] = M[i], s = document.documentElement.style; s.setProperty('--a', a); s.setProperty('--b', b); s.setProperty('--deep', d);
  [...o.split(' '), ...more].forEach((n, j) => { cuts[j].src = n + '.webp'; }); deck.forEach((p, j) => { p.className = 'pair' + (j < i ? ' past' : j > i ? ' next' : ''); p.setAttribute('aria-hidden', j !== i); });
  $('mn').replaceChildren(); $('mn').setAttribute('aria-label', n); letters('mn', n, i); [...$('mos').children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); const on = $('mos').children[i], box = $('mos'); box.scrollTo({ left: on.offsetLeft - box.clientWidth / 2 + 40, behavior: calm ? 'auto' : 'smooth' }); };
M.forEach(([n], i) => { const b = el('button', { type: 'button' }); b.style.setProperty('--r', i - 5.5); b.append(el('img', { src: `card-${i + 1}.webp`, alt: '', width: 240, height: 240, draggable: false }), n); b.onclick = () => wear(i); $('mos').append(b); });
wear(3);

// The cover opens when its lock is clicked.
let op = 0, busy = 0, late = 0;
const cover = p => { op = p;
  const o = part(p, .12, .8), a = innerWidth * .62; [h1, h2].forEach((h, i) => { if (!h) return; const d = i ? 1 : -1; h.style.transform = `translate(${d * o * a}px,${o * 60}px) rotate(${d * o * 9}deg)`; h.style.visibility = o > .995 ? 'hidden' : ''; });
  $('scr').style.transform = `scale(${.8 + .2 * part(p, .1, .9)})`; $('cap').style.opacity = part(p, .85, 1); $('cap').style.visibility = p > .85 ? '' : 'hidden'; $('hot').inert = p < 1;
  cuts.forEach((c, i) => { const [x, , r] = spots[i], d = x < 50 ? -1 : 1, q = part(p, .06 + i * .02, .7 + i * .02); c.style.transform = `translate(${d * q * innerWidth * .4}px,${-q * (40 + i * 26)}px) rotate(${r + d * q * 40}deg)`; }); };
// One whole lock lies on top of both halves. It springs open, falls away, and then the paper tears.
const lock = $('lock'), place = () => { const h = h1.querySelector('.hold'); let x = 0, y = 0; for (let e = h; e && e !== lock.offsetParent; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } lock.style.left = x + 'px'; lock.style.top = y + 'px'; };
const turn = open => { if (busy || open === op > .5) return; busy = 1; const end = () => { if (!busy) return; clearTimeout(late); busy = 0; cover(+open); if (!open) lock.className = ''; (open ? $('shut') : lock).focus({ preventScroll: true }); };
  if (open) lock.className = 'open'; if (calm) return end();
  let t0; const f = t => { if (!busy) return; t0 ??= t + (open ? 650 : 0); const q = clamp((t - t0) / 1500); cover(open ? q : 1 - q); q < 1 ? requestAnimationFrame(f) : end(); }; requestAnimationFrame(f); late = setTimeout(end, 3200); };
lock.onclick = () => turn(true); document.querySelectorAll('.half .page').forEach(p => { p.onclick = () => turn(true); }); $('shut').onclick = () => turn(false); place(); document.fonts.ready.then(place); addEventListener('load', place);

// Look through every page of the journal from the opened cover
const views = TOUR.groups.flatMap(g => g[1]), pick = $('pick'), hot = $('hot'); let at = 'today';
TOUR.groups.forEach(([n, l]) => { const g = el('optgroup', { label: n }); l.forEach(v => g.append(el('option', { value: v, textContent: TOUR.names[v] }))); pick.append(g); });
const page = v => { const was = at; at = v; pick.value = v; hot.replaceChildren(...TOUR.hot[v].map(([t, x, y, w, h]) => { const b = el('button', { type: 'button', ariaLabel: 'Open ' + TOUR.names[views[t]], title: TOUR.names[views[t]] }); b.style.cssText = `left:${x / 10}%;top:${y / 10}%;width:${w / 10}%;height:${h / 10}%`; b.onclick = () => page(views[t]); return b; }));
  if (v === was) return; const m = el('img', { alt: `The ${TOUR.names[v]} page of the journal`, width: 1536, height: 864, className: 'new' }); m.onload = () => { if (at !== v) return m.remove(); hot.before(m); const old = [...$('scr').querySelectorAll('img')].slice(0, -1); setTimeout(() => old.forEach(o => o.remove()), calm ? 0 : 380); }; m.src = `pg-${v}.webp`; };
const step = d => page(views[(views.indexOf(at) + d + views.length) % views.length]);
pick.onchange = () => page(pick.value); $('prev').onclick = () => step(-1); $('nxt').onclick = () => step(1); page('today');

cover(0);

// Practise the Windows box
$('more').onclick = () => { $('info').hidden = $('any').hidden = false; $('more').hidden = true; $('any').focus({ preventScroll: true }); };
$('any').onclick = () => { $('yay').textContent = 'That is all. The journal then sets itself up.'; };

// Pull the sun down and it is night. The moon brings the day back.
for (let i = 0; i < 60; i++) { const s = el('i'); s.style.cssText = `left:${rnd() * 100}%;top:${rnd() * 100}%;scale:${.4 + rnd()}`; $('st').append(s); }
let nt = 0, nf = 0; const sun = $('sun'), drop = () => innerHeight * .74;
const dusk = t => { nt = t; const s = $('dusk').firstElementChild.style; s.setProperty('--n', t * 100 + '%'); $('night').style.clipPath = `circle(${t * 146}% at 0% 100%)`; sun.style.transform = `translateY(${t * drop()}px)`; sun.firstElementChild.style.opacity = 1 - part(t, .75, 1); $('moon').style.transform = `translateY(${(1 - t) * -70}svh)`; $('st').style.opacity = part(t, .4, 1);
  const n = t > .55, w = n ? 'Good night' : 'Pull the sun down'; if ($('dt').textContent !== w) { $('dt').textContent = w; $('dp').textContent = n ? 'This is Dreamscape, for quiet nights. Press the moon for day.' : 'This is Scrapbook, for bright days.'; } $('dt').style.color = $('dp').style.color = n ? '#fbe3f1' : ''; sun.inert = t > .9; $('moon').inert = t < .5; };
$('dp').textContent = 'This is Scrapbook, for bright days.';
const glide = to => { cancelAnimationFrame(nf); if (calm) return dusk(to); const a = nt, ms = 1500 * Math.abs(to - a) + 1; let t0; const f = t => { t0 ??= t; const q = clamp((t - t0) / ms); dusk(a + (to - a) * part(q, 0, 1)); if (q < 1) nf = requestAnimationFrame(f); }; nf = requestAnimationFrame(f); };
let hold = null; sun.onpointerdown = e => { cancelAnimationFrame(nf); sun.setPointerCapture(e.pointerId); hold = [e.clientY, nt, 0]; }; sun.onpointermove = e => { if (!hold) return; const d = e.clientY - hold[0]; if (Math.abs(d) > 5) hold[2] = 1; if (hold[2]) dusk(clamp(hold[1] + d / drop())); };
let slid = 0; sun.onpointerup = sun.onpointercancel = () => { if (!hold) return; slid = hold[2]; hold = null; if (slid) glide(nt > .3 ? 1 : 0); }; sun.onclick = () => { if (slid) { slid = 0; return; } glide(1); }; $('moon').onclick = () => glide(0); dusk(0);

// The balloon rises over the last page.
let run = 0; const land = $('try');
const look = () => { run = 0; const e = land.getBoundingClientRect(); if (!calm && e.top < innerHeight) land.style.setProperty('--p', clamp(1 - e.top / innerHeight)); };
const go = () => { if (!run) run = requestAnimationFrame(look); };
addEventListener('scroll', go, { passive: true }); addEventListener('resize', () => { cover(op); place(); dusk(nt); go(); });

// The hills at the end
[['snowbear', 5], ['mush', 14], ['chick', 22], ['tulip', 30], ['bunny', 66], ['frog', 75], ['bear', 84], ['goose', 93]].forEach(([n, x], i) => { const m = el('img', { src: n + '.webp', alt: '' }); m.style.cssText = `left:${x}%;--d:${i * .09}s`; $('crew').append(m); });
const seeds = ['tulip', 'daisy', 'sunfl', 'mush', 'strawb', 'roses', 'tree', 'butterfly', 'ladybug', 'pumpkin', 'heart', 'star']; let sown = 0;
const plant = (x, y) => { const m = el('img', { src: seeds[sown++ % seeds.length] + '.webp', alt: '', className: 'sown' }); m.style.left = x + 'px'; m.style.top = y + 'px'; m.style.rotate = rnd() * 16 - 8 + 'deg'; $('land').append(m); const all = $('land').querySelectorAll('.sown'); if (all.length > 40) all[0].remove(); };
$('land').onclick = e => { if (e.target.closest('a,button')) return; const r = $('land').getBoundingClientRect(), y = e.clientY - r.top; if (y > r.height * .3) plant(e.clientX - r.left, y); };
$('grow').onclick = () => plant($('land').clientWidth * (.04 + rnd() * .92), $('land').clientHeight * (.45 + rnd() * .22));

// Things slide in when they are reached
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); } }), { threshold: .12 });
seen.observe($('try')); document.querySelectorAll('.in').forEach(e => { e.style.setProperty('--i', [...e.parentNode.children].indexOf(e) % 3); seen.observe(e); });

// Tell it about your week
const D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], full = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const A = [[/college|school|class(es)?\b|universit|stud(y|ies)|exam/, 'gradcap', 'Study'], [/work|office|job|shift/, 'work', 'Work'], [/swim/, 'swim', 'Swim'], [/gym|workout|lift/, 'dumbbell', 'Workout'], [/walk|run|jog|danc/, 'shoe', 'Move'], [/guitar|piano|sing|music|drum/, 'note', 'Practise music'], [/draw|paint|art\b|craft/, 'palette', 'Make something'], [/read|book/, 'library', 'Read'], [/film|movie|cinema/, 'clapper', 'Films'], [/writ|journal/, 'pencil', 'Write'], [/sleep|bed\b/, 'moon', 'Sleep on time'], [/water|drink/, 'drop', 'Water'], [/coffee|tea\b|friend/, 'mug', 'See a friend']];
const find = t => { const d = new Set(); if (/every ?day|daily/.test(t)) D.forEach((_, i) => d.add(i)); if (/weekday/.test(t)) [0, 1, 2, 3, 4].forEach(i => d.add(i)); if (/weekend/.test(t)) d.add(5).add(6);
  const r = t.match(/\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\s*(?:to|-|till|until)\s*(mon|tue|wed|thu|fri|sat|sun)/); if (r) for (let i = full.indexOf(r[1]), n = 0; n < 7; i = (i + 1) % 7, n++) { d.add(i); if (i === full.indexOf(r[2])) break; }
  full.forEach((k, i) => { if (new RegExp('\\b' + k + '(s|day|days|nesday|nesdays|rsday|rsdays|urday|urdays|sday|sdays)?\\b').test(t)) d.add(i); }); return d; };
const say = $('say'), who = $('who'); let old = '', had = new Set(), told = null;
const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]), dayRe = /\b(?:mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?|sun)(?:days?)?\b|every ?day|daily|week(?:day|end)s?/.source;
const shine = new RegExp(`(${dayRe})|(${A.map(a => a[0].source.replace(/\((?!\?)/g, '(?:')).map(s => `\\w*(?:${s})\\w*`).join('|')})`, 'gi');
const tell = () => { const n = $('week').querySelectorAll('button').length, d = $('week').querySelectorAll('[aria-pressed=true]').length; $('done').textContent = !n ? 'Write a day and something you do.' : d ? (d === n ? 'The whole week is done!' : `${d} of ${n} done this week`) : 'Click a picture when it is done.'; };
const title = () => { const n = who.value.trim(), w = n ? n + (/s$/i.test(n) ? '’' : '’s') : 'My'; if (w === told) return; told = w; $('hey').replaceChildren(); $('hey').setAttribute('aria-label', w + ' week'); const a = el('span', { id: 'n1', className: 'row' }), b = el('span', { id: 'n2', className: 'row' }); $('hey').append(a, b); letters('n1', w, 0, 3); letters('n2', 'week', 3, 3); };
const read = () => { const week = D.map(() => new Set()), habs = new Map();
  $('hl').innerHTML = esc(say.value).replace(shine, (m, d) => `<mark class="${d ? 'd' : 'h'}">${m}</mark>`) + '\n'; $('hl').scrollTop = say.scrollTop;
  let last = null; for (const bit of say.value.toLowerCase().split(/[.,;!\n]|\band\b/)) { const d = find(bit), hit = A.filter(a => a[0].test(bit)); hit.forEach(a => habs.set(a[1], a[2])); if (hit.length) last = hit; if (d.size) (hit.length ? hit : last || []).forEach(a => d.forEach(i => week[i].add(a[1]))); }
  const key = JSON.stringify([week.map(s => [...s]), [...habs]]); if (key === old) return; old = key; const now = new Set(), was = new Set([...$('week').querySelectorAll('[aria-pressed=true]')].map(b => b.dataset.k)), fresh = k => { now.add(k); return had.has(k) ? '' : 'pop'; };
  $('week').replaceChildren(...D.map((n, i) => { const c = el('div', { textContent: n }); if (week[i].size) c.className = 'on'; [...week[i]].slice(0, 2).forEach(k => { const b = el('button', { type: 'button', className: fresh(i + k), ariaLabel: `${habs.get(k)}, ${n}` }); b.dataset.k = i + k; b.setAttribute('aria-pressed', was.has(i + k)); b.style.animationDelay = i * 45 + 'ms'; b.append(el('img', { src: k + '.webp', alt: '' })); b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); tell(); }; c.append(b); }); return c; }));
  $('habs').replaceChildren(...[...habs].slice(0, 6).map(([k, n]) => { const c = el('div', { className: fresh(k) }); c.append(el('img', { src: k + '.webp', alt: '' }), n); return c; })); had = now; tell(); };
const E = { Student: "College Monday to Friday. Guitar on Saturday, and I want to read more and sleep on time.", 'Working person': 'I work Monday to Friday. Gym on Tuesday and Thursday, swimming on Sunday.', Artist: 'I draw every day and work on weekdays. Films on Friday, and I dance on weekends.' };
let pen = 0; const stop = () => { clearTimeout(pen); pen = 0; }, write = t => { stop(); if (calm) { say.value = t; return read(); } let n = 0; const f = () => { say.value = t.slice(0, ++n); read(); pen = n < t.length ? setTimeout(f, /[.,]/.test(t[n - 1]) ? 330 : 34) : 0; }; f(); };
for (const k in E) { const b = el('button', { type: 'button', textContent: k }); b.onclick = () => write(E[k]); $('eg').append(b); }
say.onpointerdown = say.onkeydown = stop; say.addEventListener('input', () => { stop(); read(); }); say.onscroll = () => { $('hl').scrollTop = say.scrollTop; }; who.oninput = title; title(); read();
new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); if (!say.value) write(E.Student); } }, { threshold: .4 }).observe(say);

// Water, stars, stickers
let w = 2; const pour = n => { w = clamp(n, 0, 8); $('fill').style.transform = `translateY(${88 - w * 9.2}%)`; $('wc').textContent = w === 8 ? 'All 8 glasses. Lovely.' : `${w} of 8 glasses today`; };
$('glass').onclick = () => pour(w + 1); $('back').onclick = () => pour(w - 1); pour(2);
const lit = () => { const n = $('stars').querySelectorAll('[aria-pressed=true]').length; $('sc').textContent = n === 12 ? 'The whole sky is lit' : `${n} of 12 nights`; };
for (let i = 0; i < 12; i++) { const b = el('button', { type: 'button', ariaLabel: 'Night ' + (i + 1) }); b.setAttribute('aria-pressed', i < 4); b.append(el('img', { src: 'star.webp', alt: '' })); b.onclick = () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); lit(); }; $('stars').append(b); } lit();
[['catmusic', 34, 30], ['strawb', 4, 6], ['butterfly', 66, 4], ['bow', 6, 62], ['daisy', 68, 62]].forEach(([n, x, y]) => { const b = el('button', { type: 'button', ariaLabel: n + ' sticker, move with the arrow keys' }), k = $('desk'); b.style.left = x + '%'; b.style.top = y + '%'; b.append(el('img', { src: n + '.webp', alt: '', draggable: false })); k.append(b); let g = null;
  const put = (l, t) => { b.style.left = clamp(l, -20, k.clientWidth - 68) + 'px'; b.style.top = clamp(t, -20, k.clientHeight - 68) + 'px'; };
  b.onpointerdown = e => { b.setPointerCapture(e.pointerId); g = [e.clientX - b.offsetLeft, e.clientY - b.offsetTop]; k.append(b); }; b.onpointermove = e => g && put(e.clientX - g[0], e.clientY - g[1]); b.onpointerup = b.onpointercancel = () => { g = null; };
  b.onkeydown = e => { const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (m) { e.preventDefault(); put(b.offsetLeft + m[0], b.offsetTop + m[1]); } }; });
}
