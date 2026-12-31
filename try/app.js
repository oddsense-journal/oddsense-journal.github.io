// The shell: rail, header, pages, overlays, and what every button does.
(() => {
  const SEC = {}; NAV.forEach(([n, ic, l], i) => l.forEach(([v]) => SEC[v] = i));
  const lastOf = {}; let kb = false, undo = null, toastT = 0, want = null, opened = false, P0 = [innerWidth / 2, innerHeight / 2], drawn = '';
  const small = () => innerWidth < 900;
  window.toast = (t, f) => { undo = f || null; $('toast').innerHTML = `<span>${esc(t)}</span>${f ? btn('undoit', '', 'Undo') : ''}`; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, f ? 6500 : 3400); };
  const evening = () => tod();
  const CHEV = ['<svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg>', '<svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg>'];
  const move = (n, d) => n === 'day' ? plus(S.d, d) : n === 'week' ? plus(S.d, d * 7) : (m => m === home().slice(0, 7) ? home() : m + '-01')(plusM(S.m, n === 'year' ? d * 12 : d));
  const inView = n => { const t = home(); return n === 'day' ? S.d === t : n === 'week' ? monday(S.d) === monday(t) : n === 'year' ? S.d.slice(0, 4) === t.slice(0, 4) : S.m === t.slice(0, 7); };
  function head(p) {
    const sec = NAV[SEC[S.v]], first = { day: S.d, week: monday(S.d), month: S.m, year: S.d.slice(0, 4) }[p.nav] <= { day: FIRST, week: FIRST, month: FIRST.slice(0, 7), year: FIRST.slice(0, 4) }[p.nav], lab = { day: fmt(S.d, { weekday: 'short', day: 'numeric', month: 'short' }), week: shortD(monday(S.d)), month: MN[+S.m.slice(5) - 1], year: S.d.slice(0, 4) }[p.nav];
    return `<div class="ti"><h1>${p.t}</h1><p>${p.sub || ''}</p></div><div class="hr">${p.nav ? `<div class="dn2">${btn('shift', p.nav + '|-1', CHEV[0], '', first ? 'disabled title="Your journal starts here" aria-label="Your journal starts here"' : `aria-label="Previous ${p.nav}"`)}${btn('cal', '', `${lab}<svg viewBox="0 0 16 16"><path d="M4 6l4 4 4-4"/></svg>`, 'dl', `id="dl" aria-haspopup="dialog" aria-expanded="${!!S.cal}" title="Choose a day"`)}${btn('shift', p.nav + '|1', CHEV[1], '', `aria-label="Next ${p.nav}"`)}${inView(p.nav) ? '' : btn('now', '', 'Today', 'soft')}${S.cal ? Cal.pop() : ''}</div>` : ''}
    ${Pins.button()}${Mood.buttons()}${Edit.buttons()}${btn('ask', '', ASKI(), 'ib', 'data-l="Type" aria-label="Type what you want" title="Type what you want (Ctrl Space)"')}${btn('search', '', '<svg viewBox="0 0 24 24"><circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/></svg>', 'ib', 'data-l="Search" aria-label="Search" title="Search (Ctrl K)"')}${btn('deco', '', ico('bow'), 'ib', `data-l="Stickers" aria-label="Stickers" title="Stickers" aria-pressed="${!!S.deco}"`)}${btn('help', '', '?', 'ib q', 'data-l="Help" aria-label="How this page works" title="How this page works"')}<span id="status" class="${/Saved/.test(status) ? 'ok' : ''}" title="${esc(status)}">${esc(status)}</span></div>
    ${navOf(SEC[S.v]).length > 1 ? `<nav class="tabs" aria-label="${sec[0]}">${navOf(SEC[S.v]).map(([v, n]) => btn('go', v, tabName(v, n), '', v === S.v ? 'aria-current="page"' : '')).join('')}</nav>` : ''}`;
  }
  const rail = () => NAV.map(([n, ic, l], i) => !navOf(i).length ? '' : btn('sec', i, ico(ic) + `<span>${n}</span>`, i === 4 ? 'brk' : '', i === SEC[S.v] ? 'aria-current="true"' : '')).join('');

  /* overlays */
  const OV = {
    rem: () => remSheet(), ask: () => Ask.sheet(), help: () => Help.sheet(), restart: () => Again.sheet(), ...Keep.sheets, ...Lock.sheets, reset5: () => Flow.sheet(), looks: () => Mood.sheet(), pins: () => Pins.sheet(), tour: () => tourCard(), setup: () => setupSheet(),
    frame: () => frameSheet(),
    ev: () => { const e = S.ov.k ? item(S.ov.k) : S.ov, k = S.ov.k; return `<form class="ov-in small" data-add="evsave" role="dialog" aria-label="Plan"><header><h2>${k ? 'Change plan' : long(S.ov.d)}</h2>${btn('close', '', '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>', 'x', 'aria-label="Close"')}</header><input class="in ttl" id="ovt" value="${esc(e.t)}" placeholder="Name of the plan" aria-label="Plan" autocomplete="off"><div class="ovr"><label>Day<input class="in" id="ovd" type="date" min="${FIRST}" value="${esc(e.d)}"></label><label>From<input class="in" id="ovh" type="time" value="${esc(e.h)}"></label><label>For<select class="in" id="ovl">${[['.5', 'half an hour'], ['1', '1 hour'], ['1.5', '1½ hours'], ['2', '2 hours'], ['3', '3 hours'], ['4', '4 hours'], ['8', 'most of the day']].map(([v, n]) => opt(v, n, String(e.len || 1) === v)).join('')}</select></label><label>Repeat<select class="in" id="ovrp">${opt('', 'once', !e.rep)}${opt('w', 'every week', e.rep === 'w')}${opt('y', 'every year', e.rep === 'y')}</select></label></div><p class="foot"><button class="solid">${k ? 'Save' : 'Add plan'}</button>${k ? btn('evdel', k, 'Remove', 'lk') : ''}</p></form>`; },
    search: () => `<div class="ov-in find" role="dialog" aria-label="Search"><input class="in" id="q" value="${esc(S.q)}" placeholder="Search everything you have written" aria-label="Search" autocomplete="off"><div class="res" id="res">${results()}</div></div>`,
    play: () => { const f = monthDays(S.m).filter(hasFrame), i = S.ov.i % f.length; return `<div class="ov-in player" role="dialog" aria-label="My month in photos"><div class="scr p${i % 2}" style="--ft:${Math.min(.5, .45 / (+set().fps || 2))}s">${frameOf(f[i], 1)}</div><div class="bar">${f.map((s, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><p><b>${long(f[i])}</b>${btn('pause', '', S.ov.stop ? 'Play' : 'Pause', 'soft')}${btn('close', '', 'Close', 'lk')}</p></div>`; },
  };
  // The day a found thing belongs to, so the page opens on the right month or year.
  const whenOf = (p, e) => { const s = /^(event|spend|move|gal)$/.test(p) ? e.d : /^(mg|inc)$/.test(p) ? e.g + '-01' : p === 'l27' ? (e.g || '2027') + '-01-01' : p === 'ex' ? e.g : ''; return /^\d{4}-\d\d-\d\d$/.test(s) ? s : ''; };
  const PAGE = { event: 'month', cls: 'myweek', spend: 'money', inc: 'money', bill: 'bills', sv: 'savings', film: 'films', book: 'books', song: 'kpop', group: 'kpop', comeback: 'kpop', art: 'art', gal: 'art', person: 'people', mem: 'memories', notes: 'notes', quote: 'notes', goal: 'goals', step: 'goals', vis: 'vision', uni: 'abroad', doc: 'abroad', l27: 'list27', bucket: 'wishes', place: 'wishes', wish: 'wishes', pray: 'prayer', move: 'move', shop: 'food', rout: 'routines', clean: 'clean', mg: 'plan', tr: 'habits', rem: 'reminders', choreo: 'dance', ex: 'move' };
  const nameOf = v => tabName(v, NAV[SEC[v]][2].find(x => x[0] === v)[1]);
  function results() {
    const q = (S.q || '').trim().toLowerCase(), o = [];
    if (!q) return `<p class="mut">Pages, plans, films, prayers, anything you wrote.</p>`;
    NAV.forEach(([n, ic, l]) => l.forEach(([v, t0]) => { if (!shown(v)) return; const t = tabName(v, t0); if ((t + ' ' + n).toLowerCase().includes(q)) o.push([btn, 'go', v, ic, t, n === t ? 'Page' : 'Page in ' + n]); }));
    for (const k of new Set([...Object.keys(START), ...Object.keys(D)])) {
      if (o.length > 60) break; const e = item(k); if (e.x) continue;
      if (k.startsWith('e_')) { const p = k.split('_')[1]; if (!PAGE[p] || !(e.t || '').toLowerCase().includes(q) && !(e.n && String(e.n).toLowerCase().includes(q))) continue; o.push([btn, 'found', PAGE[p] + '|' + whenOf(p, e) + '|' + (p === 'goal' || p === 'book' ? p + ':' + k : ''), e.ic && ICONS.includes(e.ic) ? e.ic : p === 'event' ? evIcon(e.t) : NAV[SEC[PAGE[p]]][1], e.t || e.n, nameOf(PAGE[p]) + (e.d && String(e.d).length === 10 ? ', ' + shortD(e.d) : '')]); }
      else if (k.startsWith('d_')) { const s = k.slice(2); for (const [f, v] of Object.entries(e)) { const t = f.startsWith('t_') ? v?.t : ['w', 'one', 'g1', 'g2', 'g3', 'sm', 'sn', 'vs', 'p0', 'p1', 'p2'].includes(f) ? v : ''; if (t && String(t).toLowerCase().includes(q)) { const i = t.toLowerCase().indexOf(q); o.push([btn, 'found', (f === 'w' || f[0] === 'g' || f === 'sm' || f === 'one' ? 'write' : f === 'sn' ? 'water' : f === 'vs' ? 'prayer' : 'today') + '|' + s, 'pencil', (i > 30 ? '…' : '') + t.slice(Math.max(0, i - 30), i + 60), long(s)]); } } }
    }
    return o.slice(0, 40).map(([b, a, d, ic, t, w]) => b(a, d, `${ico(ic)}<span><b>${esc(t)}</b><small>${esc(w)}</small></span>`, 'rs')).join('') || '<p class="mut">Nothing with that word yet.</p>';
  }

  /* lists that turn pages instead of scrolling */
  function fit() {
    if (small()) return;
    $$('.pgr').forEach(g => {
      const b = g.firstElementChild, kids = [...b.children], id = g.dataset.pg, ac = g.classList.contains('across'); if (kids.length < 2) return;
      const two = !!g.closest('.todo'), room = ac ? g.clientWidth : g.clientHeight, size = kids.map(e => { const c = getComputedStyle(e); return ac ? e.offsetWidth + parseFloat(c.marginLeft) + parseFloat(c.marginRight) : e.offsetHeight + parseFloat(c.marginTop) + parseFloat(c.marginBottom); }), gp = parseFloat(getComputedStyle(b)[ac ? 'columnGap' : 'rowGap']) || 0, split = R => { const o = [[]]; let u = 0; size.forEach((h, i) => { if (u + h > R + 1 && o.at(-1).length) { o.push([]); u = 0; } o.at(-1).push(i); u += h + gp; }); return o; };
      let pp = two ? (n => { const o = []; for (let i = 0; i < size.length; i += n) o.push(size.map((_, j) => j).slice(i, i + n)); return o; })(2 * Math.max(1, Math.floor((room + 2) / Math.max(...size)))) : split(room); if (!two && pp.length > 1) { if (!ac) g.style.flex = `0 0 ${room}px`; pp = split(room - (ac ? 84 : 38)); }
      if (pp.length < 2) return; let p = Math.max(0, Math.min(S.pg[id] || 0, pp.length - 1));
      if (want) { const i = kids.findIndex(e => e.querySelector(`[data-k="${want}"],[data-a^="${want}"]`) || e.dataset.a?.includes(want)); if (i >= 0) p = pp.findIndex(l => l.includes(i)); }
      S.pg[id] = p; kids.forEach((e, i) => { e.hidden = !pp[p].includes(i); });
      g.insertAdjacentHTML('beforeend', `<span class="pn">${btn('pg', id + '|' + (p - 1), CHEV[0], '', p ? 'aria-label="Earlier ones"' : 'disabled aria-label="Earlier ones"')}<i>${p + 1} of ${pp.length}</i>${btn('pg', id + '|' + (p + 1), CHEV[1], '', p < pp.length - 1 ? 'aria-label="More"' : 'disabled aria-label="More"')}</span>`);
    });
  }
  const theme = () => { const t = themeOf(S.m); Stage.set(t); const r = document.documentElement.style; const T = themes()[t]; r.setProperty('--h', T.h); r.setProperty('--mk', T.mk || T.c[1]); r.setProperty('--h2', T.h2); r.setProperty('--hn', GL() ? T.h : T.h + (((276 - T.h + 540) % 360) - 180) * .72); };
  function spot(now) { const h = $('hole'); if (S.v === 'today' && h && !GL()) { const r = h.getBoundingClientRect(), b = h.querySelector('.hbs').offsetHeight + 10; Stage.place({ left: r.left, top: r.top, width: r.width, height: r.height - b }, 1, now); } else Stage.place(null, 0); }
  // How much room the journal takes, on the backup page.
  const space = async () => { const e = $('space'); if (!e || e.textContent || !window.desk?.space) return; const q = await window.desk.space(), mb = n => n < 1e6 ? 'less than 1 MB' : n < 1e9 ? Math.round(n / 1e6) + ' MB' : (n / 1e9).toFixed(1) + ' GB'; e.innerHTML = `Your words and photos take <b>${mb(q.words)}</b>, the saved copies <b>${mb(q.copies)}</b> and the app itself <b>${mb(q.app)}</b>.`; };
  const headAt = () => { const e = $('playhead'); if (!e) return; const h = nowH(); e.hidden = !isNow(S.d) || h < T0; e.style.left = tx(h) + '%'; e.querySelector('b').textContent = hm(pad(Math.floor(h) % 24) + ':' + pad(Math.floor(h % 1 * 60))); e.classList.toggle('flipd', h > 21.5); e.closest('.tl').classList.toggle('late', !e.hidden && h > 18.4); };
  function render() {
    const a = document.activeElement, id = a?.id, key = a?.dataset?.act && !id ? `[data-act="${a.dataset.act}"][data-a="${CSS.escape(a.dataset.a || '')}"]` : '', sel = a && 'selectionStart' in a ? (() => { try { return [a.selectionStart, a.selectionEnd]; } catch { return null; } })() : null;
    if (!shown(S.v)) S.v = 'today'; const p = V[S.v](); S.nav = p.nav; const at0 = S.v + ({ day: S.v === 'water' ? '' : S.d, week: monday(S.d), month: S.m, year: S.d.slice(0, 4) }[p.nav] || ''), sw = drawn !== at0, M = $('main'); if (sw) S.stk = null; const html = p.body + stickers();
    morph($('rail'), rail()); morph($('head'), head(p));
    // A new page slides in. A change on the same page only touches what is different.
    if (sw) { M.className = 'v-' + S.v; M.innerHTML = html; if (drawn && opened) { void M.offsetWidth; M.classList.add('slide'); } } else morph(M, html);
    morph($('dock'), S.deco ? deckTray() : ''); document.body.classList.toggle('deco', !!S.deco); if (sw && small()) scrollTo(0, 0); drawn = at0;
    const O = $('ov'), on = !!S.ov, oc = on ? 'o-' + S.ov.type : '', oh = on ? OV[S.ov.type]() : ''; O.hidden = !on; $('app').inert = on; if (on && O.className === oc) morph(O, oh); else { O.className = oc; O.innerHTML = oh; }
    theme(); fit(); Stage.light(evening()); Stage.lit(S.d); headAt(); Edit.after(); Water.after(); Koi.after(); Amb.after(); Dance.after(); Rest.show(); space(); Adapt.after(); if (opened) spot(); if (S.ov?.type === 'tour') tourAt(); if (S.ov?.type === 'frame' && S.dodle) padInit();
    const f = want && ($(`i-${want}-t`)) || id && $(id) || key && kb && document.querySelector(key); want = null;
    if (f) { f.focus({ preventScroll: true }); if (sel && f.id === id) try { f.setSelectionRange(...sel); } catch { } } else if (on && !O.contains(document.activeElement)) O.querySelector('input,button')?.focus({ preventScroll: true });
  }
  let rT = 0; window.refresh = () => { clearTimeout(rT); rT = setTimeout(() => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return; render(); }, 120); };
  const go = v => { if (V[v] && !shown(v)) showPage(v); if (v === 'colour') v = 'habits'; S.v = v; lastOf[SEC[v]] = v; S.ov = null; S.cal = null; S.stk = null; S.vis = null; S.vfull = false; try { history.replaceState(null, '', '#' + v); } catch { } };
  const cheer = (n = 7) => Stage.burst(P0[0], P0[1], n);
  const party = t => { Stage.burst(0, 0, 60, true); if (t) toast(t); };
  const at = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };

  /* drawing */
  let ink = null;
  function padInit() {
    const c = $('pad'); if (!c) return; const x = c.getContext('2d'), k = 'd_' + S.d, one = (s, a) => { const [h, p] = s.split('|'), [co, w] = h.split(','); x.globalAlpha = a; x.strokeStyle = PENS[+co]; x.lineWidth = +w; x.stroke(new Path2D(strokeD(p))); };
    const paint = () => { x.setTransform(2, 0, 0, 2, 0, 0); x.lineCap = x.lineJoin = 'round'; x.clearRect(0, 0, 480, 360); if (!S.noOnion) for (let i = 1; i < 32; i++) { const o = day(plus(S.d, -i)).dw; if (o) { o.split(';').forEach(s => one(s, .16)); break; } } (day(S.d).dw || '').split(';').filter(Boolean).forEach(s => one(s, 1)); if (ink) one(ink.h + '|' + ink.p.join(' '), 1); };
    paint(); const pos = e => { const r = c.getBoundingClientRect(); return Math.round((e.clientX - r.left) / r.width * 480) + ',' + Math.round((e.clientY - r.top) / r.height * 360); };
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); ink = { h: (S.pen ?? 0) + ',' + (S.penw || 7), p: [pos(e)] }; paint(); };
    c.onpointermove = e => { if (!ink) return; const q = pos(e); if (q !== ink.p.at(-1)) { ink.p.push(q); paint(); } };
    c.onpointerup = c.onpointercancel = () => { if (!ink) return; const o = day(S.d).dw; put(k, 'dw', (o ? o + ';' : '') + ink.h + '|' + ink.p.join(' ')); ink = null; paint(); const u = document.querySelector('#ov [data-act=undo]'); if (u) u.disabled = false; };
  }
  let playT = 0; const tickPlay = () => { clearTimeout(playT); if (S.ov?.type !== 'play' || S.ov.stop) return; playT = setTimeout(() => { if (S.ov?.type !== 'play' || S.ov.stop) return; S.ov.i++; render(); tickPlay(); }, 1000 / (+set().fps || 2)); };
  const mark = (t, s, v) => { const k = 'd_' + s, was = litUp(s); put(k, vf(t), v); if (v && isNow(s)) put(k, 'at_' + vf(t), at()); if (v) { !was && litUp(s) ? party('Four stickers. That is a good day' + (you() ? ', ' + you() : '')) : cheer(); } };
  const wholeCopy = () => { const used = JSON.stringify(D), P = {}; for (const k in PIC) if (used.includes(k)) P[k] = PIC[k]; return JSON.stringify({ app: 'my-journal', v: PROTO, saved: new Date().toISOString(), D, P }); };
  // The installed app writes today's copy to the journal folder a little after every change.
  let lastCopy = ''; const deskCopy = async () => { if (TRIAL || !window.desk || !Object.keys(D).some(k => k !== 'set')) return; const now = JSON.stringify(D); if (now === lastCopy) return; try { if (await window.desk.copy(Keep.name(), wholeCopy())) { lastCopy = now; Keep.again(); } } catch { } }; if (window.desk) { setInterval(deskCopy, 60000); setTimeout(deskCopy, 8000); document.addEventListener('visibilitychange', () => document.hidden && deskCopy()); }
  const ACT = {
    go, sec: i => go(+i === SEC[S.v] ? navOf(i)[0][0] : lastOf[i] && shown(lastOf[i]) ? lastOf[i] : navOf(i)[0][0]), shift: (n, d) => { S.d = move(n, +d); }, now: () => { S.d = home(); }, open: s => { S.d = s; go('today'); }, open2: s => { S.d = s; }, pick: s => { S.d = s; }, wday1: s => { S.wd = S.wd === s ? '' : s; S.d = s; }, lifeauto: k => { const was = {}, off = {}; LIFE.forEach((_, i) => { was['l' + i] = doc(k)['l' + i] ?? null; off['l' + i] = null; }); putAll(k, off); toast('Back to the first guess', () => putAll(k, was)); }, gom: m => { S.d = m + '-01'; go('month'); },
    found: (v, s, x) => { if (s) S.d = s; if (x) S.sel[x.split(':')[0]] = x.split(':')[1]; go(v); },
    pg: (id, n) => { S.pg[id] = +n; }, sel: (a, b) => { S.sel[a] = b; }, setv: (k, f, v) => { put(k, f, /^-?\d+(\.\d+)?$/.test(v) && v.length < 8 ? +v : v); if (k.startsWith('e_art') && +v === 4) party('Finished. Hang it on the wall'); },
    flip: (k, f) => { const v = item(k)[f] ? 0 : 1; put(k, f, v); if (!v || f === 'off' || f === 'on' || f === 'per') return; const g = k.startsWith('e_goal') && f === 'd'; if (g) return party('You did it. ' + item(k).t); if (k.startsWith('d_') && [0, 1, 2].every(i => day(S.d)['q' + i])) return party('All three. The day is already good'); const r = /^r_/.test(f) && list('rout').find(e => 'r_' + e.k.slice(7) === f); if (r && list('rout', r.g).every(e => day(S.d)['r_' + e.k.slice(7)])) return party(); cheer(); },
    del: k => { put(k, 'x', 1); toast('Removed', () => put(k, 'x', null)); }, rate: (k, n) => put(k, 'r', item(k).r === +n ? 0 : +n), clr: (k, f) => { const o = item(k)[f]; put(k, f, ''); toast('Removed', () => put(k, f, o)); },
    mood: n => { const k = 'd_' + S.d, v = day(S.d).mood === +n ? 0 : +n; putAll(k, { mood: v, feel: '' }); if (v && isNow(S.d)) put(k, 'at_mood', at()); if (v) cheer(5); }, feel: w => put('d_' + S.d, 'feel', day(S.d).feel === w ? '' : w),
    habit: k => { const t = { ...item(k), k }; if (S.v === 'habits' && !tv(t, S.d)) S.fill = { k, m: S.d.slice(0, 7), i: +S.d.slice(8) - 1 }; mark(t, S.d, tv(t, S.d) ? 0 : 1); },
    habadd: t => { add('tr', { t, ty: 'yes', ic: evIcon(t), au: 1, on: 1, o: Date.now() }); S.pg.hab = 99; toast(t + ' added'); }, cell: (k, s) => { const t = { ...item(k), k }, v = tv(t, s) ? 0 : 1; S.d = s; mark(t, s, v); if (S.v === 'habits' && v) { S.fill = { k, m: s.slice(0, 7), i: +s.slice(8) - 1 }; if (cnt(t, S.m) === days(S.m)) party('The whole picture. Every single day'); } },
    num: (k, f, v) => put(k, f, v === '' ? '' : +v), step: (k, f, n) => { const v = item(k)[f], t = list('tr').find(t => vf(t) === f), b = v === undefined || v === '' ? f === 'mg' ? 3 : f === 'ch' ? 1 : (t?.g && t.g > 4 && +n < 1 ? t.g - 1 : 0) : +v; put(k, f, Math.max(f === 'mg' || f === 'ch' ? 1 : 0, Math.round((b + +n) * 100) / 100)); },
    frame: () => { S.ov = { type: 'frame' }; S.dodle = false; }, frameof: s => { S.d = s; S.ov = { type: 'frame' }; S.dodle = false; }, close: () => { const f = S.ov?.type === 'frame' && hasFrame(S.d); S.ov = null; if (f) cheer(12); }, dodle: () => { S.dodle = !S.dodle; }, pen: i => { S.pen = +i; }, penw: w => { S.penw = +w; }, onion: () => { S.noOnion = !S.noOnion; },
    undo: () => { const l = (day(S.d).dw || '').split(';'); l.pop(); put('d_' + S.d, 'dw', l.join(';')); },
    tdone: (k, f) => { const t = doc(k)[f]; put(k, f, { ...t, d: t.d ? 0 : 1 }); if (!t.d) { const l = todos(k.slice(2)); l.length > 2 && l.every(x => x.d) ? party('Everything on the list is done') : cheer(); } }, tdel: (k, f) => { const o = doc(k)[f]; put(k, f, null); toast('Removed', () => put(k, f, o)); },
    evopen: k => { if (k.startsWith('e_cls_')) return go(item(k).k !== 0 && k === danceCls()?.k ? 'dance' : 'myweek'); if (k.startsWith('e_event_')) S.ov = { type: 'ev', k }; else go(PAGE[k.split('_')[1]] || 'month'); }, evskip: (k, s) => { const o = item(k).skip || ''; put(k, 'skip', o + ' ' + s); toast('Skipped on this day only', () => put(k, 'skip', o)); }, evdel: k => { S.ov = null; ACT.del(k); },
    tladd: (a, e, b) => { S.ov = { type: 'ev', d: S.d, h: hAt(e, b) }; }, wkadd: (s, e, b) => { S.ov = { type: 'ev', d: s, h: hAt(e, b) }; },
    planit: () => { const m = S.m, t = (doc('m_' + m).plan || '').trim(); if (!t) { toast('Write a sentence or two first'); return; } S.plan = { m, l: planText(t, m) }; },
    plon: i => { const e = S.plan.l[i]; e.on = e.on ? 0 : 1; }, plclear: () => { S.plan = null; }, planadd: () => { const { m, l } = S.plan, on = l.filter(e => e.on), made = []; on.forEach(e => e.kind === 'goal' ? made.push(add('mg', { t: e.t, g: m })) : e.ds.forEach(d => made.push(add('event', { t: e.t, d, h: e.h, rep: e.rep })))); S.plan = null; S.d = m + '-01'; go('month'); party(); toast(plural(on.length, 'plan') + ' added', () => made.forEach(k => put(k, 'x', 1))); },
    did: k => { const o = item(k).last || ''; put(k, 'last', today()); cheer(); toast(item(k).t + ', done', () => put(k, 'last', o)); }, sweep: p => { const l = list(p).filter(e => e.d); l.forEach(e => put(e.k, 'x', 1)); toast('Cleared', () => l.forEach(e => put(e.k, 'x', null))); },
    deco: () => { S.deco = !S.deco; S.stk = null; }, stk: ic => { const l = stk(), w = ic.startsWith('tape') ? 150 : ic.startsWith('w-') ? 170 : 110, [x, y, W] = Edit.spot(w); l.push([ic, x, y, Math.round(Math.random() * 16 - 8), W]); stkSet(l); S.stk = l.length - 1; }, stkdel: i => { const l = stk(), o = l.map(x => [...x]); l.splice(+i, 1); stkSet(l); S.stk = null; toast('Sticker removed', () => stkSet(o)); },
    sip: n => { const t = waterT(), g = +t.g || 8, v = +tv(t, S.d) || 0, w = Math.max(0, v + +n); if (w === v) return; put('d_' + S.d, vf(t), w); if (+n > 0) { const f = w === g ? () => party('A full glass. Well done') : null; if (S.v === 'water') Water.sip(f); else f ? f() : cheer(5); } },
    exlast: d => { list('ex', d).forEach(e => add('ex', { g: S.d, t: e.t, s: e.s ?? '', r: e.r ?? '', w: e.w ?? '' })); },
    remdone: k => { const e = item(k); if (!e.d && e.rep && e.dt) { const n = nextRep(e.dt, e.rep); put(k, 'dt', n); cheer(); return toast(`Done. Next one ${remWhen({ dt: n })}`, () => put(k, 'dt', e.dt)); } put(k, 'd', e.d ? '' : today()); if (!e.d) { cheer(12); toast('Done', () => put(k, 'd', '')); } }, remopen: k => { S.ov = { type: 'rem', k }; }, remcat: c => { const o = { t: $('ovt').value, dt: $('ovd').value, h: $('ovh').value, rep: $('ovrp').value }; putAll(S.ov.k, { ...o, c }); }, remclear: () => { const l = list('rem').filter(e => e.d); l.forEach(e => put(e.k, 'x', 1)); toast('Cleared', () => l.forEach(e => put(e.k, 'x', null))); },
    tour: () => { go('today'); S.ov = { type: 'tour', i: 0 }; }, tnext: () => { if (++S.ov.i >= tourL().length) ACT.tskip(); }, tskip: () => { S.ov = null; put('set', 'toured', 1); },
    play: () => { S.ov = { type: 'play', i: 0 }; tickPlay(); }, pause: () => { S.ov.stop = !S.ov.stop; tickPlay(); }, answer: k => { const v = item(k).d ? '' : today(); put(k, 'd', v); if (v) party('Answered'); }, locked: k => toast(`Not yet. It opens in ${plural(gap(today(), item(k).o), 'day')}`),
    setic: (k, i) => { put(k, 'ic', i); S.sel.pickic = ''; },
    danceon: () => { Dance.play(); return false; }, seen: k => { put(k, 'd', today()); cheer(16); toast('A ticket for ' + item(k).t); }, fin: k => { const v = item(k).d ? '' : today(); put(k, 'd', v); if (v) party('On the shelf'); }, bkst: (k, v) => { const o = item(k); if (v === 'd') { if (!o.d) { putAll(k, { d: today(), rd: '' }); party('Finished. Well read'); } } else putAll(k, { d: '', rd: v ? 1 : '' }); }, pickfilm: () => { const l = list('film').filter(e => !e.d); toast('Tonight: ' + l[Math.floor(Math.random() * l.length)].t); }, takeout: k => { const j = item(k), f = Object.keys(j).filter(x => /^s\d{6}$/.test(x) && +j[x]).sort().at(-1), o = j[f]; put(k, f, 0); toast('Taken out', () => put(k, f, o)); },
    notetodo: k => { const t = item(k).t; put('d_' + home(), 't_' + uid(), { t }); put(k, 'x', 1); toast(today() < FIRST ? 'It is on the list for 1 January' : 'It is on today’s list', () => put(k, 'x', null)); },
    reshuf: () => { put('set', 'rs', 1 + Math.floor(Math.random() * 1e6)); Mood.free(); Mood.dress(); toast('New surprise themes for the year. The months you chose yourself stay'); }, theme: (m, t, l) => { if (m === home().slice(0, 7)) Mood.free(); if (t) Mood.keepIt(m, l === 'glow' ? 'glow' : '', t); else putAll('m_' + m, { sty: '', look: '', look2: '' }); toast(`${MN[+m.slice(5) - 1]} wears ${LOOKS[look(m)].n}, ${LOOKS[look(m)].T[themeOf(m, look(m))].n}`); }, style: k => { Mood.free(); if (k === styleAll()) return; put('set', 'style', k); toast(LOOKS[k].n + ' is on'); }, line: () => { Glow.next(); Koi.next(); },
    wday: d => { const w = workdays(); put('set', 'wd', w.includes(d) ? w.replace(d, '') || 'x' : w.replace('x', '') + d); }, cday: (k, d) => { const w = item(k).wd || ''; put(k, 'wd', w.includes(d) ? w.replace(d, '') : w + d); }, page: v => { showPage(v, !shown(v)); }, ...SETUP,
    search: () => { S.ov = { type: 'search' }; S.q = ''; }, photo: (p, k) => { S.photoFor = [p, k]; $('f-photo').value = ''; $('f-photo').multiple = p === 'vis'; $('f-photo').click(); return false; }, restore: () => { $('f-back').value = ''; $('f-back').click(); return false; }, undoit: () => { const f = undo; undo = null; $('toast').hidden = true; f?.(); },
    
    backup: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([wholeCopy()], { type: 'application/json' })); a.download = Keep.name(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); put('set', 'bk', today()); toast('Your copy is in Downloads'); },
    intro: () => { S.v = 'today'; opened = false; render(); start(true); return false; },
  };
  Object.assign(ACT, Mood.act, Pins.act, Edit.act, Board.act, Ask.act, Help.act, Again.act, Flow.act, Keep.act, Lock.act, Cal.act, WeekAct);
  const hAt = (e, b) => { if (!e || !e.clientX) return ''; const r = b.getBoundingClientRect(), h = Math.max(T0, Math.min(23.5, T0 + (e.clientX - r.left) / r.width * (T1 - T0))), q = Math.floor(h * 2) / 2; return pad(Math.floor(q)) + ':' + (q % 1 ? '30' : '00'); };
  let skip = false;
  document.addEventListener('keydown', () => { kb = true; }, true);
  document.addEventListener('pointerdown', e => { kb = false; P0 = [e.clientX, e.clientY]; }, true);
  document.addEventListener('click', e => {
    if (skip) { skip = false; return; } if (e.target === $('ov')) { if (/tour|setup/.test(S.ov?.type)) return; ACT.close(); return render(); }
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const f = ACT[b.dataset.act], r = /^(tladd|wkadd)$/.test(b.dataset.act) ? f(b.dataset.a, e, b) : f(...(b.dataset.a || '').split('|')); if (r !== false) render();
  });
  document.addEventListener('submit', async e => {
    e.preventDefault(); const [kind, a = '', g = ''] = e.target.dataset.add.split('|'), i = e.target.querySelector('input,textarea'), t = i.value.trim(), v = x => ($('n-' + x)?.value || '').trim(), wipe = (...l) => l.forEach(x => { delete S.drafts['n-' + x]; if ($('n-' + x)) $('n-' + x).value = ''; });
    if (kind === 'letter') { const b = v('lbody'); if (!b) return $('n-lbody').focus(); add('letter', { to: v('lto'), o: v('lop') || S.d.slice(0, 4) + '-12-31', b, f: today() }); wipe('lto', 'lop', 'lbody'); party('Sealed'); return render(); }
    if (kind === 'move') { add('move', { t: a, d: S.d, m: v('mvm'), n: v('mvn') }); const h = list('tr').find(x => !x.off && x.ty === 'yes' && x.t.toLowerCase() === a.toLowerCase()); if (h) mark(h, S.d, 1); wipe('mvm', 'mvn'); cheer(14); toast(a + ' logged'); return render(); }
    if (kind === 'ask') { Ask.submit(); return render(); }
    if (kind === 'evsave') { const o = { t: $('ovt').value.trim(), d: $('ovd').value || S.d, h: $('ovh').value, len: $('ovl').value, rep: $('ovrp').value }; if (!o.t) return $('ovt').focus(); if (S.ov.k) putAll(S.ov.k, o); else add('event', o); S.ov = null; return render(); }
    if (kind === 'remsave') { const o = { t: $('ovt').value.trim(), dt: $('ovd').value, h: $('ovh').value, rep: $('ovrp').value }; if (!o.t) return $('ovt').focus(); if ((o.h || o.rep) && !o.dt) o.dt = today(); putAll(S.ov.k, o); S.ov = null; return render(); }
    if (kind.startsWith('su')) return setupSubmit(kind, a, t) === false ? i.focus() : render();
    if (kind === 'lkset') return Lock.submit();
    if (!t) return i.focus();
    if (kind === 'rem') { const { kind: _, ...o } = remind(t); if (S.sel.rc) o.c = S.sel.rc; add('rem', o); toast(`${o.t}: ${remWhen(o)}`); }
    else if (kind === 'hw') { const { kind: _, ...o } = remind(t); add('rem', { ...o, c: 'study' }); toast(`${o.t}: ${remWhen(o)}`); }
    else if (kind === 'exam') { const q = quick(t), d = v('exd') || (q.dated ? [...q.ds].sort()[0] : ''); if (!d) { toast('Which day is it?'); return $('n-exd').focus(); } add('event', { t: q.kind === 'event' ? q.t : t, d, h: q.h || '', ic: 'gradcap', ex: 1 }); wipe('exd'); toast('It is on your calendar'); }
    else if (kind === 'quick') { if (!Ask.bar(t)) return i.focus(); }
    else if (kind === 'item') want = add(a, g ? { t, g } : { t });
    else if (kind === 'tr') { want = add('tr', { t, ty: 'yes', ic: evIcon(t), au: 1, on: 1, o: Date.now() }); want = null; S.pg.hab = 99; toast(t + ' added'); }
    else if (kind === 'wkq') { const q = quick(t, a); if (q.kind === 'event') add('event', { t: q.t, d: q.dated ? [...q.ds].sort()[0] : a, h: q.h, rep: q.rep || '' }); else put('d_' + a, 't_' + uid(), { t }); }
    else if (kind === 'event') { const q = quick(t), h = v('evh') || q.h || ''; add('event', { t: q.kind === 'event' ? q.t : t, d: a, h, rep: v('evr') }); wipe('ev', 'evh', 'evr'); }
    else if (kind === 'spend') { const n = +t; if (!(n > 0)) return i.focus(); const w = v('st'); add('spend', { a: n, t: w, c: v('sc') || (w ? catOf(w) : 'e_cat_00'), d: v('sd') || S.d }); wipe('sa', 'st', 'sd', 'sc'); if ($('n-sc')) $('n-sc').value = ''; S.pg.sp = 0; toast(cur(n) + ' added'); }
    else if (kind === 'inc') { const n = +t; if (!(n > 0)) return i.focus(); add('inc', { a: n, t: v('it'), g: S.m }); wipe('ia', 'it'); }
    else if (kind === 'bill') { want = add('bill', { t, a: v('ba'), dy: v('bd') || 1, mo: S.m.slice(5) }); wipe('bt', 'ba', 'bd'); }
    else if (kind === 'comeback') { want = add('comeback', { t, d: v('cbd') }); wipe('cbt', 'cbd'); }
    else if (kind === 'put') { const n = +t; if (!n) return i.focus(); const f = 's' + S.m.replace('-', ''), o = +item(a)[f] || 0; put(a, f, o + n); cheer(18); toast(cur(n) + ' in the jar', () => put(a, f, o)); }
    else if (kind === 'goal') { S.sel.goal = add('goal', { t }); }
    else if (kind === 'pray') { want = add('pray', { t, f: today() }); }
    else if (kind === 'uni') { want = add('uni', { t }); S.pg.uni = 99; }
    else if (kind === 'sv') { want = add('sv', { t }); S.pg.sv = 99; }
    else if (kind === 'visw') add('vis', { t, ...Board.room() });
    else if (kind === 'notes') { add('notes', { t }); S.pg.nt = 0; }
    if (a === 'person') S.pg.ppl = 99;
    delete S.drafts[i.id]; i.value = ''; const keep = want; want = null; render2(keep); $(i.id)?.focus({ preventScroll: true });
  });
  const render2 = k => { want = k; const g = $; render(); };
  document.addEventListener('input', e => { const t = e.target, { k, f, s } = t.dataset; if (t.id === 'q') { S.q = t.value; $('res').innerHTML = results(); return; } if (k) { put(k, f, s ? { ...doc(k)[f], [s]: t.value } : t.type === 'number' && t.value !== '' ? +t.value : t.value); if (f === 'w' && $('wc')) $('wc').textContent = t.value.trim() ? plural(t.value.trim().split(/\s+/).length, 'word') : ''; } else if (t.id.startsWith('n-')) { S.drafts[t.id] = t.value; if (t.id === 'n-about') setupLive(); } });
  document.addEventListener('change', e => { const t = e.target; if (t.dataset.bd) { const d = $('bdd').value, m = $('bdm').value; if (S.ov?.type === 'setup') S.su.bd = [d, m]; else if (d && m || !d && !m) put('set', 'bday', d ? m + '-' + pad(Math.min(+d, days('2028-' + m))) : ''); return; } if (t.dataset.su) { setupChange(t); return render(); } if (t.dataset.live || t.tagName === 'SELECT' && t.dataset.k) setTimeout(render, 160); });
  document.addEventListener('mouseover', e => { const t = e.target.closest?.('[data-tip]'), b = $('tip'); if (!t) { b.hidden = true; return; } b.textContent = t.dataset.tip; b.hidden = false; const r = t.getBoundingClientRect(), w = b.offsetWidth; b.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; b.style.top = Math.max(8, r.top - 36) + 'px'; });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ACT.search(); return render(); }
    if (e.key === 'Escape' && S.ov) { if (S.ov.type === 'setup') { if (!set().setup) return; S.ov = null; } else if (S.ov.type === 'tour') ACT.tskip(); else ACT.close(); return render(); } if (e.key === 'Escape' && S.deco) { ACT.deco(); return render(); }
    const el = document.activeElement, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName);
    if ((e.key === 'Enter' || e.key === ' ') && el?.matches?.('g[data-act],path[data-act]')) { e.preventDefault(); el.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
    if (/^(Delete|Backspace)$/.test(e.key) && el?.dataset?.stk) { ACT.stkdel(el.dataset.stk); return render(); }
    if (typing || S.ov || document.body.classList.contains('opening') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'n') { e.preventDefault(); go('today'); render(); $('n-quick')?.focus(); }
    const p = /^Arrow(Left|Right)$/.test(e.key) && V[S.v]().nav; if (p && !el?.closest?.('.pinned,.stk')) { S.d = move(p, e.key === 'ArrowLeft' ? -1 : 1); render(); }
  });
  /* dragging: plans on the timeline, stickers, and the vision board */
  document.addEventListener('pointerdown', e => {
    const ev = e.target.closest('.ev[data-drag]'); let moved = false; const x0 = e.clientX, y0 = e.clientY;
    const run = (el, on, off) => { const mv = q => { if (!moved && Math.hypot(q.clientX - x0, q.clientY - y0) < 5) return; moved = true; q.preventDefault(); on(q); }, up = q => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (moved) { skip = q.type === 'pointerup'; setTimeout(() => { skip = false; }, 60); off(q); } }; addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up); };
    if (ev && ev.dataset.drag) { const r = $('track').getBoundingClientRect(), k = ev.dataset.drag, a = hh(item(k).h); let n = a; run(ev, q => { n = Math.max(T0, Math.min(23.5, Math.round((a + (q.clientX - x0) / r.width * (T1 - T0)) * 4) / 4)); ev.style.left = tx(n) + '%'; ev.classList.add('mv'); ev.querySelector('span').textContent = hm(pad(Math.floor(n)) + ':' + pad(n % 1 * 60)); }, () => { put(k, 'h', pad(Math.floor(n)) + ':' + pad(n % 1 * 60)); render(); }); }
  });
  const readPicture = async f => { const im = await createImageBitmap(f), z = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = im.width * z; c.height = im.height * z; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return savePicture(c); };
  $('f-photo').addEventListener('change', async e => {
    const f = e.target.files[0], [p, k] = S.photoFor || []; if (!f) return; toast('Adding your photo');
    try { if (p === 'vis') return Board.bring(e.target.files); const v = await readPicture(f); if (p === 'day') put('d_' + S.d, 'ph', v); else if (p === 'me') put('p_me', 'ph', v); else if (p === 'per') put(k, 'ph', v); else if (p === 'own') { add('own', { ph: v }); S.sel.deck = 'My own'; } else add(p, { ph: v, d: S.d }); toast('Photo added'); render(); }
    catch { toast('That picture could not be opened. Try a JPG or PNG.'); }
  });
  $('f-back').addEventListener('change', async e => {
    const f = e.target.files[0]; if (f) Keep.put1(await f.text());
  });
  let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (!/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) render(); else if (opened) spot(); }, 120); }); addEventListener('scroll', () => opened && small() && spot(true), { passive: true });
  setInterval(() => { headAt(); ring(); newDay(); }, 20000); setTimeout(ring, 4000);
  let seenDay = today(); const newDay = () => { if (!document.hidden && seenDay !== today()) { if (S.d === seenDay || seenDay < FIRST && S.d === FIRST) S.d = home(); seenDay = today(); refresh(); } }; document.addEventListener('visibilitychange', newDay);

  // The cover shows every time the journal is opened, and again when it was left alone for some hours into a new day.
  const cameIn = () => { try { return !!sessionStorage.getItem('my.journal.opened'); } catch { return true; } };
  let left = 0, leftOn = ''; document.addEventListener('visibilitychange', () => { if (document.hidden) { left = Date.now(); leftOn = today(); } else if (opened && left && leftOn !== today() && Date.now() - left > 3 * 3600e3 && !S.ov) ACT.intro(); });
  async function start(full) {
    if (full || !cameIn()) { opened = false; const early = await Stage.open(); try { sessionStorage.setItem('my.journal.opened', '1'); } catch { } opened = true; render(); spot(true); if (early) { ACT.cal(); render(); } }
    else { window.desk?.ready?.(); document.body.classList.remove('opening'); opened = true; theme(); spot(true); }
    document.body.classList.add('ready'); if (opened && !set().setup && !S.ov) { ACT.setup(); render(); } else if (opened && !S.ov && Keep.news()) render(); else if (opened && !set().toured && today() && !S.ov) { ACT.tour(); render(); }
  }
  const v0 = location.hash.slice(1); if (V[v0]) go(v0);
  if (!set().rs) { put('set', 'rs', 1 + Math.floor(Math.random() * 1e6)); undo = null; }
  opened = cameIn(); Stage.init(); render(); loadPictures().then(() => { if (Object.keys(PIC).length) refresh(); });
  if (S.v !== 'today' && !cameIn()) go('today'), render();
  start(); rescue(); connect(); navigator.storage?.persist?.().catch(() => { }); window.JR = { cheer, render, S, Stage, go, act: ACT, readPicture, wholeCopy };
})();
// Words that do not fit show in full when you rest the mouse on them.
document.addEventListener('pointerover', e => {
  const t = e.target.closest?.('input,b,small,span,em,p,figcaption,.ev'); if (!t || t.dataset.full === undefined && t.title) return;
  const cut = t.scrollWidth > t.clientWidth + 1 && t.clientWidth > 0 && getComputedStyle(t).overflowX !== 'visible' || t.matches('input') && t.scrollWidth > t.clientWidth + 1;
  if (cut) { t.title = (t.value ?? t.textContent).trim(); t.dataset.full = ''; } else if (t.dataset.full !== undefined) { t.removeAttribute('title'); delete t.dataset.full; }
});
