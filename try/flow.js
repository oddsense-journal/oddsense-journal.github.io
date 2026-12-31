// Ideas from the reels: "Running late" on Today, unfinished things in one tap, and the Sunday reset in five steps.
const Flow = (() => {
  // Plans that belong to other people or places keep their time.
  const STAY = /dentist|doctor|exam|test\b|class|flight|train|bus\b|interview|meeting|appointment|lunch|dinner|breakfast|brunch|party|wedding|movie|film|concert|show\b|visa|embassy|church|mass|birthday|with /i;
  const q15 = h => Math.ceil(h * 4 - .001) / 4, clock = h => pad(Math.floor(h)) + ':' + pad(Math.round(h % 1 * 60));
  const today1 = s => events(s).filter(e => e.h && !e.fixed && e.k.startsWith('e_event_'));
  const free = s => today1(s).filter(e => !e.rep && !STAY.test(e.t) && hh(e.h) + (+e.len || 1) > nowH() - 3);
  const late = s => isNow(s) && free(s).length ? btn('runlate', '', 'Running late', 'soft rl', 'title="Moves your own plans later. Appointments stay where they are"') : '';
  function runlate() {
    const s = S.d, n = nowH(), mv = free(s); if (!mv.length) return toast('There is nothing to move');
    const first = Math.min(...mv.map(e => hh(e.h))), by = first < n ? q15(n + .1) - first : .5, was = mv.map(e => [e.k, e.h, e.d]), out = [];
    // A plan moves only as far as the one before it needs, and nothing goes past eleven at night.
    let end = first + by, n1 = 0;
    for (const e of mv.sort((a, b) => hh(a.h) - hh(b.h))) { const h = Math.max(hh(e.h), end); if (h === hh(e.h)) break; n1++; end = h + (+e.len || 1); if (h > 23) { put(e.k, 'd', plus(s, 1)); out.push(e.t); end = 0; } else put(e.k, 'h', clock(h)); }
    const m = n1 - out.length, stay = events(s).filter(e => e.h && hh(e.h) > n && !was.slice(0, n1).some(x => x[0] === e.k)).length;
    toast([m ? m === 1 ? `${mv[0].t} moved to ${hm(item(mv[0].k).h)}` : `${m} plans moved, starting at ${hm(item(mv[0].k).h)}` : '', out.length ? `${plural(out.length, 'plan')} moved to tomorrow` : '', stay ? 'the rest stays' : ''].filter(Boolean).join(', '), () => was.forEach(([k, h, d]) => putAll(k, { h, d })));
  }
  /* what was left on earlier days */
  const left = (s, n = 14) => { const l = []; for (let i = 1; i <= n; i++) { const d = plus(s, -i); if (d < FIRST) break; todos(d).filter(t => !t.d).forEach(t => l.push([d, t])); } return l; };
  const carry = s => { const l = left(s); return l.length ? btn('carry', s, l.length === 1 ? 'Bring over 1 unfinished thing' : `Bring over ${l.length} unfinished things`, 'lk') : ''; };
  const bring = (s, n) => { const l = left(s, n), made = []; l.forEach(([d, t]) => { const f = 't_' + uid(); put('d_' + s, f, { t: t.t }); put('d_' + d, t.f, null); made.push([f, d, t]); }); return () => made.forEach(([f, d, t]) => { put('d_' + s, f, null); put('d_' + d, t.f, { t: t.t }); }); };
  const lates = l => { const t = today(), x = l.filter(e => e.dt && e.dt < t); return x.length ? `<p class="lates">${btn('remlate', '', x.length === 1 ? 'Move the late one to today' : `Move ${x.length} late ones to today`, 'soft')}</p>` : ''; };
  /* Sunday reset */
  const ST = ['The week', 'In your words', 'Loose ends', 'Next week', 'Done'];
  const few = () => innerHeight < 700 ? 4 : 6;
  const wk = () => S.ov.w, all = () => [0, 1, 2, 3, 4, 5, 6].map(i => plus(wk(), i)).filter(s => s >= FIRST);
  const flower = i => `<svg viewBox="0 0 120 150" class="wfl" aria-hidden="true"><path d="M60 148C58 120 62 100 60 74" fill="none" stroke="var(--fl2)" stroke-width="5" stroke-linecap="round"/><path d="M60 122c-20 2-30-8-34-22 18 0 32 6 34 22zM60 108c18 0 28-8 32-20-18 0-30 6-32 20z" fill="var(--fl2)"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<ellipse cx="60" cy="22" rx="${11 + i}" ry="21" fill="var(--fl)" transform="rotate(${a} 60 44)"/>`).join('')}<circle cx="60" cy="44" r="12" fill="var(--fl3)"/></svg>`;
  const STEP = [
    () => { const l = all(), hs = habits(), n = l.reduce((a, s) => a + hs.filter(t => tv(t, s)).length, 0), td = l.flatMap(s => todos(s)), mv = list('move').filter(e => l.includes(e.d)), sp = list('spend').filter(e => l.includes(e.d)).reduce((a, e) => a + +e.a, 0), sl = list('tr').find(t => t.k === 'e_tr_008'), sv = sl ? l.map(s => +tv(sl, s)).filter(Boolean) : [];
      return `<h3>What the week held</h3><div class="rdays">${[0, 1, 2, 3, 4, 5, 6].map(i => { const s = plus(wk(), i), m = day(s).mood; return `<span>${m ? face(m - 1) : '<i></i>'}<small>${WD[i]}</small></span>`; }).join('')}</div><div class="rnum"><p><b>${n}</b>habits ticked</p><p><b>${td.filter(t => t.d).length}</b>to-dos done</p><p><b>${mv.reduce((a, e) => a + (+e.m || 0), 0)}</b>minutes moving</p>${sv.length ? `<p><b>${(sv.reduce((a, b) => a + b, 0) / sv.length).toFixed(1)}</b>hours of sleep a night</p>` : `<p><b>${cur(sp)}</b>spent</p>`}</div>`; },
    () => { const k = 'w_' + wk(); return `<h3>Put it into words</h3><label class="rl1">What was good${area(k, 'good', 'One thing is enough', { rows: 2 })}</label><label class="rl1">What was heavy${area(k, 'hard', 'You can leave it here', { rows: 2 })}</label>`; },
    () => { const n = plus(wk(), 7), l = left(n, 7); return `<h3>Loose ends</h3>${l.length ? `<p>These were not finished. Bring them into next week, or let them go.</p><div class="rlst">${l.slice(0, few()).map(([d, t]) => `<div class="row"><span>${esc(t.t)}</span><small>${WD[(dt(d).getDay() + 6) % 7]}</small>${btn('tdel', 'd_' + d + '|' + t.f, 'Let it go', 'lk')}</div>`).join('')}</div>${l.length > few() ? `<p class="mut">And ${l.length - few()} more.</p>` : ''}${btn('rsbring', '', l.length === 1 ? 'Move it to Monday' : `Move all ${l.length} to Monday`, 'soft')}` : empty('Nothing is left over. Lovely.', 'sun')}`; },
    () => { const n = plus(wk(), 7), k = 'w_' + n, ev = [0, 1, 2, 3, 4, 5, 6].flatMap(i => events(plus(n, i)).filter(e => !e.cls).map(e => [i, e])).slice(0, 4); return `<h3>Next week I want to</h3>${[0, 1, 2].map(i => `<div class="row top"><span class="nb">${i + 1}</span>${inp(k, 'p' + i, ['Finish', 'Make time for', 'Look after myself by'][i], { label: 'Aim ' + (i + 1) })}</div>`).join('')}${ev.length ? `<p class="mut">Already planned: ${ev.map(([i, e]) => `${esc(e.t)} on ${fmt(plus(n, i), { weekday: 'long' })}`).join(', ')}.</p>` : ''}`; },
    () => { const v = doc('w_' + wk()).how; return `<h3>Close the week</h3>${v ? flower(v % 3) : ''}<div class="moods">${MOODS.slice(0, 6).map((m, i) => btn('rshow', i + 1, face(i) + `<span>${m}</span>`, '', `aria-pressed="${v === i + 1}"`)).join('')}</div><p>${v ? `The week is closed. Rest now${you() ? ', ' + esc(you()) : ''}.` : 'Tap a face to close the week.'}</p>`; },
  ];
  const sheet1 = () => { const i = S.ov.i; return `<div class="ov-in small rset" role="dialog" aria-label="Sunday reset"><header><h2>Sunday reset</h2>${btn('close', '', '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>', 'x', 'aria-label="Close"')}</header><ol class="rst5">${ST.map((t, j) => `<li class="${j < i ? 'past' : j === i ? 'on' : ''}">${btn('rsgo', j, `<i>${j + 1}</i>${t}`, '', j === i ? 'aria-current="step"' : '')}</li>`).join('')}</ol><div class="rbody">${STEP[i]()}</div><p class="foot">${btn('rsgo', i - 1, 'Back', 'soft', i ? '' : 'disabled')}${i < 4 ? btn('rsgo', i + 1, 'Next', 'solid') : btn('close', '', 'Finish', 'solid')}</p></div>`; };
  const act = {
    runlate, carry: s => { const n = left(s).length, un = bring(s); toast(plural(n, 'thing') + ' moved to this day', un); },
    remlate: () => { const t = today(), x = list('rem').filter(e => !e.d && e.dt && e.dt < t && (!S.sel.rc || e.c === S.sel.rc)), was = x.map(e => [e.k, e.dt]); x.forEach(e => put(e.k, 'dt', t)); toast(plural(x.length, 'reminder') + ' moved to today', () => was.forEach(([k, d]) => put(k, 'dt', d))); },
    reset5: () => { S.ov = { type: 'reset5', i: 0, w: monday(S.d) }; }, rsgo: i => { S.ov.i = cl5(+i); }, rsbring: () => { const n = plus(S.ov.w, 7), l = left(n, 7).length, un = bring(n, 7); toast(plural(l, 'thing') + ' moved to Monday', un); },
    rshow: n => { const k = 'w_' + S.ov.w, v = doc(k).how === +n ? 0 : +n; put(k, 'how', v); if (v) JR.cheer(10); },
  };
  const cl5 = i => Math.max(0, Math.min(4, i));
  return { late, carry, lates, sheet: sheet1, act };
})();
