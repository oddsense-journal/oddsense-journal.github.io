// Pins on Today. What you pin by hand stays where you put it. The free places go to what you really used in the last two weeks,
// counted from the journal itself. Nothing is sent anywhere.
const Pins = (() => {
  const PIN = '<svg viewBox="0 0 24 24"><path d="M9 3.500h6l-.8 6 3.300 3.500H6.500L9.800 9.500z"/><path d="M12 13v7.500"/></svg>', X = '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
  const slp = () => list('tr').find(t => !t.off && t.ty === 'num' && /sleep/i.test(t.t)), cnt1 = (l, w) => l ? plural(l, w) : '';
  // The meal that comes next: by the clock today, otherwise the first empty one.
  const mealOf = s => { const m = monday(s), i = gap(m, s), M = [['Breakfast', 'w_' + m, 'f' + i + 'b'], ['Lunch', 'w_' + m, 'f' + i + 'l'], ['Snacks', 'd_' + s, 'sn'], ['Dinner', 'w_' + m, 'f' + i + 'd']]; if (isNow(s)) { const h = nowH(); return M[h < 11 ? 0 : h < 16 ? 1 : h < 19 ? 2 : 3]; } return M.find(([, k, f]) => !doc(k)[f]) || M[3]; };
  const routOf = s => { const h = isNow(s) ? nowH() : 8; return h < 12 ? ['rm', 'Morning'] : h < 21 ? ['ra', noWork() ? 'Afternoon' : 'After ' + wlow()] : ['rn', 'Night']; };
  // id: [page, picture, name, what it says today, days it was used]
  const DEF = {
    glass: ['water', 'glass', 'Water', s => { const t = waterT(); return t ? `${+tv(t, s) || 0} of ${+t.g || 8}` : ''; }, s => { const t = waterT(); return t && +tv(t, s); }],
    meal: ['water', 'croissant', 'Food', null, s => { const m = monday(s), i = gap(m, s), w = doc('w_' + m); return day(s).sn || ['b', 'l', 'd'].some(f => w['f' + i + f]); }],
    write: ['write', 'pencil', 'Journal', s => { const n = ((day(s).w || '').match(/\S+/g) || []).length; return n ? plural(n, 'word') : 'A clean page'; }, s => day(s).w],
    routines: ['routines', 'sprout', 'Routines', s => { const [g, n] = routOf(s), l = list('rout', g), d = l.filter(e => day(s)['r_' + e.k.slice(7)]).length; return l.length ? `${n}, ${d} of ${l.length}` : 'Add a step'; }, s => Object.keys(day(s)).some(f => /^r_/.test(f) && day(s)[f])],
    move: ['move', 'kettle', 'Workout', s => { const m = monday(s), n = list('move').filter(e => e.t !== 'Dance' && e.d >= m && e.d <= plus(m, 6)).length; return `${n} of ${+(set().mg || 3)} this week`; }, s => list('move').some(e => e.t !== 'Dance' && e.d === s)],
    dance: ['dance', 'dancer', 'Dance', s => { for (let i = 0; i < 14; i++) if (danceDays().includes(dt(plus(s, i)).getDay())) return i ? 'Class on ' + fmt(plus(s, i), { weekday: 'long' }) : 'Class today'; return 'Log a dance'; }, s => list('move').some(e => e.t === 'Dance' && e.d === s)],
    prayer: ['prayer', 'candle', 'Faith', s => day(s).vs ? esc(day(s).vs) : 'Words for today', s => day(s).vs || day(s).vt || list('pray').some(e => e.f === s)],
    sleep: ['body', 'moon', 'Sleep', s => { const t = slp(), v = t && tv(t, s); return v ? trim(v) + ' hours' : 'Hours last night'; }, s => { const t = slp(); return t && +tv(t, s); }],
    money: ['money', 'gift', 'Money', s => { const q = sumM(s.slice(0, 7)); return q.inc ? (q.left < 0 ? cur(-q.left) + ' over' : cur(q.left) + ' left') : cur(q.out) + ' spent'; }, s => list('spend').some(e => e.d === s)],
    reminders: ['reminders', 'bell', 'Reminders', s => { const n = list('rem').filter(e => !e.d && e.dt && e.dt <= s).length; return n ? plural(n, 'thing') + ' due' : 'Nothing due'; }, s => list('rem').some(e => e.d === s)],
    habits: ['habits', 'star', 'Habits', s => `${doneOn(s)} of ${habits().length} today`, s => 0],
    goals: ['goals', 'balloon', 'Goals', () => { const g = list('goal').filter(e => !e.d); return g.length ? esc(g[0].t) : 'Add a goal'; }, () => 0],
    savings: ['savings', 'jar', 'Savings', () => cnt1(list('sv').length, 'jar') || 'Start a jar', () => 0],
    food: ['food', 'macaron', 'Meal plan', s => cnt1(list('shop').filter(e => !e.d).length, 'thing') + (list('shop').some(e => !e.d) ? ' to buy' : 'Plan the week'), () => 0],
    clean: ['clean', 'spray', 'Tidying', () => { const n = list('clean').filter(e => e.last && gap(today(), plus(e.last, +e.n || 7)) <= 0).length; return n ? plural(n, 'thing') + ' due' : 'Nothing waiting'; }, s => list('clean').some(e => e.last === s)],
    kpop: ['kpop', 'lightstick', 'Music', () => { const c = list('comeback').filter(e => e.d >= today()).sort((a, b) => a.d < b.d ? -1 : 1)[0]; return c ? `${esc(c.t)} ${inD(gap(today(), c.d))}` : 'Add a concert or album'; }, () => 0],
    films: ['films', 'clapper', 'Films and series', () => cnt1(list('film').filter(e => !e.d).length, 'title') + (list('film').some(e => !e.d) ? ' to watch' : 'Add a film or series'), s => list('film').some(e => e.d === s)],
    books: ['books', 'book', 'Books', () => cnt1(list('book').filter(e => !e.d).length, 'book') + (list('book').some(e => !e.d) ? ' waiting' : 'Add a book'), () => 0],
    art: ['art', 'palette', 'Art', () => { const a = list('art').filter(e => +e.st < 4)[0]; return a ? esc(a.t) : 'Start a project'; }, () => 0],
    abroad: ['abroad', 'plane', 'Study abroad', () => { const u = list('uni').filter(e => e.dl >= today()).sort((a, b) => a.dl < b.dl ? -1 : 1)[0]; return u ? 'Closes ' + inD(gap(today(), u.dl)) : 'Add a university'; }, () => 0],
    people: ['people', 'heart', 'People', () => { const p = list('person').sort((a, b) => (a.last || '') < (b.last || '') ? -1 : 1)[0]; return p ? 'Call ' + esc(p.t) : 'Add someone'; }, s => list('person').some(e => e.last === s)],
    notes: ['notes', 'note', 'Notes', () => cnt1(list('notes').length, 'note') || 'Keep a thought', () => 0],
  };
  const FIRST6 = ['glass', 'write', 'routines', 'meal', 'move', 'dance', 'prayer', 'sleep', 'reminders', 'money', 'clean', 'goals'], idsNow = () => Object.keys(DEF).filter(i => shown(DEF[i][0]));
  const mine = () => (set().pins || '').split(',').filter(i => DEF[i] && shown(DEF[i][0])), gone = () => (set().nopins || '').split(',').filter(Boolean), save = l => put('set', 'pins', l.join(','));
  const room = () => (innerWidth < 1420 ? 5 : 6) * (two() ? 2 : 1);
  const two = () => innerHeight >= 780;
  // How often each thing was used in the fourteen days before this one.
  const used = i => { let n = 0; for (let d = 1, s; d < 15 && (s = plus(home(), -d)) >= FIRST; d++) if (DEF[i][4](s)) n++; return n; };
  const pinned = () => { const m = mine().slice(0, 6), g = gone(), u = {}; idsNow().forEach(i => { u[i] = used(i) + (FIRST6.includes(i) ? (12 - FIRST6.indexOf(i)) / 100 : 0); }); const auto = idsNow().filter(i => !m.includes(i) && !g.includes(i) && u[i] > 0).sort((a, b) => u[b] - u[a]); return [...m.map(i => [i, 1]), ...auto.slice(0, Math.max(0, room() - m.length)).map(i => [i, 0])]; };
  const tile = ([i, hand], s) => {
    const [page, ic, n, say] = DEF[i], g = t => btn('go', page, t, 'pgo', `aria-label="Open ${n}"`), ctl = `<span class="pct">${btn(hand ? 'unpin' : 'pin', i, PIN, hand ? 'on' : '', `aria-label="${hand ? 'Let ' + n + ' move by itself' : 'Keep ' + n + ' here'}" title="${hand ? 'Pinned. Tap to let it move by itself' : 'Keep it here'}"`)}${btn('pinoff', i, X, '', `aria-label="Take ${n} off this page" title="Take it off"`)}</span>`;
    let mid, end = '';
    if (i === 'glass') { const t = waterT(); if (!t) return ''; const v = +tv(t, s) || 0, p = Math.min(1, v / (+t.g || 8)); mid = g(`<span class="mg">${GL() ? Glow.glass(p, 'gwp') : `<span class="gin"><i style="transform:translateY(${Water.lvl(p)}%)"></i></span><img src="pic/glassrim.webp" alt="">`}</span><span class="ptx"><small>Water</small><b>${say(s)}</b></span>`); end = `<span class="pend">${btn('sip', -1, '&minus;', 'rnd', `aria-label="One glass less" ${v ? '' : 'disabled'}`)}${btn('sip', 1, '+', 'rnd go', 'aria-label="One more glass"')}</span>`; }
    else if (i === 'meal') { const [w, k, f] = mealOf(s); mid = btn('go', page, ico(ic), 'pgo ic', 'aria-label="Open Food and water"') + `<label class="ptx"><small>${w}</small>${inp(k, f, 'Write it here', { label: w })}</label>`; }
    else if (i === 'sleep' && slp()) { const t = slp(), k = 'd_' + s; mid = g(`${ico(ic)}<span class="ptx"><small>${n}</small><b>${say(s)}</b></span>`); end = `<span class="pend">${btn('step', k + '|' + vf(t) + '|-.5', '&minus;', 'rnd', 'aria-label="Half an hour less"')}${btn('step', k + '|' + vf(t) + '|.5', '+', 'rnd go', 'aria-label="Half an hour more"')}</span>`; }
    else mid = g(`${ico(ic)}<span class="ptx"><small>${n}</small><b>${say(s)}</b></span>`);
    return `<div class="pin p-${i}" data-k="pin${i}">${mid}${end}${ctl}</div>`;
  };
  const row = s => { const l = pinned(); return `<section class="pinr ${two() ? 'two' : ''}" aria-label="Pinned" style="--n:${Math.ceil(l.length / (two() ? 2 : 1))}">${l.map(x => tile(x, s)).join('')}${btn('pins', '', PIN + '<span>Pins</span>', 'pmore', 'aria-label="Choose what is pinned"')}</section>`; };
  const sheet1 = () => { const m = mine(), g = gone(), sh = pinned().map(x => x[0]); return `<div class="ov-in pnsh" role="dialog" aria-label="Pins"><header><h2>Pinned on Today</h2>${btn('close', '', X, 'x', 'aria-label="Close"')}</header><p>Tap what you want to keep in sight, up to six. The other places fill themselves with what you use most.</p><div class="pnl">${idsNow().map(i => btn(m.includes(i) ? 'unpin' : 'pin', i, `${ico(DEF[i][1])}<span><b>${DEF[i][2]}</b><small>${m.includes(i) ? 'pinned' : sh.includes(i) ? 'there now' : g.includes(i) ? 'taken off' : ''}</small></span>${PIN}`, '', `aria-pressed="${m.includes(i)}"`)).join('')}</div><p class="foot">${btn('close', '', 'Done', 'solid')}${m.length || g.length ? btn('pinauto', '', 'Let the journal choose them all', 'lk') : ''}</p></div>`; };
  // The pin at the top of a page.
  const OF = { water: ['glass', 'meal'], body: ['sleep'] }, of = v => OF[v] || (DEF[v] ? [v] : []);
  const button = () => { const l = of(S.v); if (!l.length) return ''; const on = l.every(i => mine().includes(i)); return btn('pinpage', S.v, PIN, 'ib pn1', `data-l="${on ? 'Pinned' : 'Pin'}" aria-pressed="${on}" aria-label="${on ? 'Unpin from Today' : 'Pin to Today'}" title="${on ? 'Pinned on Today' : 'Pin to Today'}"`); };
  const back = i => put('set', 'nopins', gone().filter(x => x !== i).join(','));
  const pin = i => { const m = mine(); if (m.includes(i)) return true; if (m.length >= 6) { toast('Six fit on Today. Unpin one first'); return false; } back(i); save([...m, i]); return true; };
  const act = {
    pins: () => { S.ov = { type: 'pins' }; }, pin: i => { if (pin(i) && !S.ov) toast(DEF[i][2] + ' stays here now'); }, unpin: i => { save(mine().filter(x => x !== i)); if (!S.ov) toast(DEF[i][2] + ' can move by itself now'); },
    pinoff: i => { const a = set().pins || '', b = set().nopins || ''; save(mine().filter(x => x !== i)); put('set', 'nopins', [...gone().filter(x => x !== i), i].join(',')); toast(DEF[i][2] + ' is off Today', () => putAll('set', { pins: a, nopins: b })); },
    pinauto: () => putAll('set', { pins: '', nopins: '' }), pinpage: v => { const l = of(v), on = l.every(i => mine().includes(i)); if (on) { save(mine().filter(x => !l.includes(x))); toast('Unpinned from Today'); } else if (l.every(pin)) toast('Pinned to Today'); },
  };
  return { row, sheet: sheet1, button, act, shown: pinned, get ids() { return idsNow(); }, DEF };
})();
