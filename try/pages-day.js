// Today and the calendar. A page is { t: title, sub, nav: 'day'|'week'|'month'|'year'|'', body }.
const V = {};
/* ---------- today ---------- */
const T0 = 5, T1 = 24, tx = h => (h - T0) / (T1 - T0) * 100;
const hh = s => { const [a, b] = (s || '0:0').split(':').map(Number); return a + b / 60; };
const nowH = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
const isNow = s => s === today();
const greet = s => { const h = new Date().getHours(), n = you(); return isNow(s) || today() < '2027' && s === '2027-01-01' ? (h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening') + (n ? ', ' + esc(n) : '') : fmt(s, { weekday: 'long' }); };
// After a few quiet days Today says hello and nothing about the gap.
const wasAway = s => { if (!isNow(s) || s !== today()) return false; const used = x => Object.entries(day(x)).some(([f, v]) => f !== 'lk' && !f.startsWith('at_') && v); if (used(s)) return false; for (let i = 1; i < 4; i++) if (plus(s, -i) < FIRST || used(plus(s, -i))) return false; return Object.keys(D).some(k => k.startsWith('d_') && k.slice(2) < s && used(k.slice(2))); };
function nextUp(s) {
  if (wasAway(s)) return 'Welcome back, start from today';
  const h = isNow(s) ? nowH() : 0, e = events(s).find(e => e.h && hh(e.h) > h), hol = holiday(s);
  if (hol) return hol;
  if (e) return `${esc(e.t)} at ${hm(e.h)}`;
  if (isWork(s) && h < WS()) return `${wlab()} from ${hr(WS())} to ${hr(WE())}`;
  const end = isNow(s) && workEnd(s, h); if (end) return end - h < 1 ? `Less than an hour until you are done with ${wlow()}` : `About ${plural(Math.round(end - h), 'hour')} until you are done with ${wlow()}`;
  const t = events(plus(s, 1))[0]; return t ? 'Tomorrow, ' + esc(t.t.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())) + (t.h ? ' at ' + hm(t.h) : '') : isWork(s) ? 'The evening is yours' : 'The day is yours';
}
// The day drawn as a timeline: work, plans, and what got done, with a line for the time now.
function timeline(s) {
  const ev = events(s), timed = ev.filter(e => e.h && hh(e.h) >= T0), d = day(s), ends = [], done = [], lanes = [], starts = [];
  const evs = timed.map((e, i) => { const a = hh(e.h), b = Math.min(T1, a + (+e.len || 1)); let r = ends.findIndex(x => x <= a); if (r < 0) r = ends.length < 2 ? ends.push(0) - 1 : 1; ends[r] = Math.max(b, a + 2.2); lanes.push(r); starts.push(a); return `<button class="ev" data-drag="${e.fixed ? '' : e.k}" data-act="evopen" data-a="${e.k}" style="left:${tx(a)}%;--w:${tx(T0 + b - a)}%;--r:${r}" aria-label="${esc(e.t)} at ${hm(e.h)}">${ico(e.ic || evIcon(e.t))}<span>${esc(e.t)}</span></button>`; });
  // Two plans close together: the first one makes room, so no name is written over another.
  evs.forEach((h, i) => { const j = lanes.findIndex((r, n) => n > i && r === lanes[i]); if (j > 0) evs[i] = h.replace('--r:', `max-width:${tx(T0 + starts[j] - starts[i]) - .3}%;--r:`); });
  for (const t of habits()) if (d['at_' + vf(t)] && tv(t, s)) done.push([hh(d['at_' + vf(t)]), t.ic, t.t]);
  if (d.at_mood && d.mood) done.push([hh(d.at_mood), 'm' + (d.mood - 1), 'Felt ' + MOODS[d.mood - 1].toLowerCase()]);
  done.sort((a, b) => a[0] - b[0]); let last = -9; const dn = done.map(([h, ic, t]) => { const x = Math.max(tx(Math.max(T0, h)), last + 2.6); last = x; return `<span class="dn" style="left:${Math.min(98, x)}%" title="${esc(t)}, ${hm(pad(Math.floor(h)) + ':' + pad(Math.round(h % 1 * 60) % 60))}">${ic[0] === 'm' && ic.length === 2 ? face(+ic[1]) : ico(ic)}</span>`; }).join('');
  const all = ev.filter(e => !e.h);
  return `<section class="tl" id="tl" aria-label="Your day"><div class="tlh"><b>Your day</b>${all.map(e => `<span class="allday">${ico(e.ic || evIcon(e.t))}${esc(e.t)}${e.cls ? btn('go', 'myweek', 'set a time', 'lk') : e.fixed ? '' : del(e.k, e.t)}</span>`).join('')}${Flow.late(s)}<small class="tlt">Tap an empty spot to add a plan</small></div>
  <div class="track" id="track" data-act="tladd"><div class="ruler">${Array.from({ length: T1 - T0 + 1 }, (_, i) => `<i style="left:${tx(T0 + i)}%"${i % 2 ? ' class="odd"' : ''}>${i % 1 ? '' : hr(T0 + i).replace(' ', '')}</i>`).join('')}</div>
  <div class="lay l1">${workSpans(s).map(([a, b]) => `<span class="wk" style="left:${tx(a)}%;width:${tx(T0 + b - a)}%">${b - a < 2 ? '' : ico(wic()) + wlab()}<em>${hr(WS())} to ${hr(WE())}</em></span>`).join('') || `<span class="wk free">${ico('sun')}${noWork() ? 'The day is yours' : 'No ' + wlow() + ' today'}</span>`}</div>
  <div class="lay l2">${evs.join('')}</div><div class="lay l3">${dn || '<span class="hint">What you finish today will land here</span>'}</div>
  <div class="head" id="playhead" aria-hidden="true"><i></i><b></b></div></div></section>`;
}
const topRow = (k, i, ph) => `<div class="row top ${day(k.slice(2))['q' + i] ? 'done' : ''}">${btn('flip', k + '|q' + i, ico('star'), 'st', `aria-pressed="${!!item(k)['q' + i]}" aria-label="Priority ${i + 1} done"`)}${inp(k, 'p' + i, ph, { label: 'Priority ' + (i + 1) })}</div>`;
const todoRow = (k, t) => `<div class="row ${t.d ? 'done' : ''}">${btn('tdone', k + '|' + t.f, '<i></i>', 'tick', `aria-pressed="${!!t.d}" aria-label="Done: ${esc(t.t)}"`)}<input class="in" id="i-${k}-${t.f}" data-k="${k}" data-f="${t.f}" data-s="t" value="${esc(t.t)}" aria-label="To do" autocomplete="off">${btn('tdel', k + '|' + t.f, '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>', 'x', `aria-label="Remove ${esc(t.t)}"`)}</div>`;
const moodRow = s => { const d = day(s), k = 'd_' + s; return `<div class="moods" role="group" aria-label="My mood">${MOODS.map((m, i) => btn('mood', i + 1, face(i) + `<span>${m}</span>`, '', `aria-pressed="${d.mood === i + 1}"`)).join('')}</div>${d.mood ? `<div class="feel">${FEEL[d.mood - 1].map(w => btn('feel', w, w, 'chip', `aria-pressed="${d.feel === w}"`)).join('')}</div>` : ''}`; };
const habitRow = s => { const l = habits(); return l.map(t => { const v = !!tv(t, s); return btn('habit', t.k, `<span class="tk">${ico(t.ic)}</span><em>${esc(t.t)}</em>`, 'hb', `aria-pressed="${v}"`); }).join(''); };
V.today = () => {
  const s = S.d, k = 'd_' + s, d1 = day(s), td = todos(s).sort((a, b) => !!a.d - !!b.d), wd = td.filter(t => t.d).length;
  return { t: isNow(s) ? 'My day at a glance' : fmt(s, { weekday: 'long' }) + ' at a glance', sub: `${isNow(s) ? greet(s) + '. ' : ''}${long(s)}. ${nextUp(s)}.`, nav: 'day', body: `<div class="home">
  <div class="stage" id="hole">${KOI() ? Koi.garden(s) : GL() ? Glow.garden(s) : ''}<div class="hbs">${btn('go', 'habits', 'My habits', 'hbt', 'title="Open My habits"')}${paged('hb', habitRow(s), { cls: 'across' })}</div></div>
  <section class="sheet day">
    <form class="quick" data-add="quick"><input id="n-quick" class="in" value="${esc(S.drafts['n-quick'])}" placeholder="Type anything: call Sam, swim Sat 8am, spent 250 lunch" aria-label="Type anything to add it" autocomplete="off"><button class="solid">Add</button></form>
    <div class="tops"><h2>Top three</h2>${[0, 1, 2].map(i => topRow(k, i, ['The one thing that matters most', 'Then this', 'And this if there is time'][i])).join('')}</div>
    <div class="todo"><header><h2>To do</h2>${td.length ? `<span class="n">${wd} of ${td.length}</span>` : Flow.carry(s)}</header>${paged('todo', td.map(t => todoRow(k, t)).join('') || empty('Nothing here yet. Type something above.'))}</div>
    <div class="how"><header><h2>My mood</h2>${btn('frame', '', hasFrame(s) ? 'Today’s photo' : 'Add today’s photo', 'soft')}</header>${d1.mood ? `<div class="picked">${btn('mood', d1.mood, face(d1.mood - 1) + MOODS[d1.mood - 1], 'now1', 'title="Tap to change" aria-label="' + MOODS[d1.mood - 1] + '. Tap to change"')}${FEEL[d1.mood - 1].map(w => btn('feel', w, w, 'chip', `aria-pressed="${d1.feel === w}"`)).join('')}</div>` : moodRow(s)}</div>
  </section>${Pins.row(s)}${timeline(s)}</div>` };
};

/* ---------- the frame: a twenty second check-in ---------- */
function frameSheet() {
  const s = S.d, k = 'd_' + s, d = day(s), nums = trackers().filter(t => t.ty !== 'yes').slice(0, 5);
  return `<div class="ov-in frs" role="dialog" aria-label="Today’s photo"><div class="fl">${S.dodle ? pad4(s) : frameOf(s, 1)}<p class="fbtn">${btn('dodle', '', S.dodle ? 'Done drawing' : d.dw ? 'Keep drawing' : 'Draw', 'soft')}${btn('photo', 'day', d.ph ? 'Change photo' : 'Add a photo', 'soft')}${d.ph ? btn('clr', k + '|ph', 'Remove photo', 'lk') : ''}</p></div>
  <div class="fr"><header><h2>${long(s)}</h2>${btn('close', '', '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>', 'x', 'aria-label="Close"')}</header>${moodRow(s)}${inp(k, 'one', 'Today in one line', { cls: 'oneline', max: 120 })}
  <div class="steps">${nums.map(t => numRow(t, s)).join('')}</div><p class="foot">${btn('close', '', 'Save', 'solid')}<span>One picture a day. Photos plays the whole month back to you.</span></p></div></div>`;
}
const pad4 = s => `<div class="pad"><canvas id="pad" width="960" height="720" aria-label="Drawing page"></canvas><div class="pens">${PENS.map((c, i) => btn('pen', i, '', 'pen', `style="--c:${c}" aria-pressed="${(S.pen ?? 0) === i}" aria-label="Colour ${i + 1}"`)).join('')}${[3, 7, 14].map(w => btn('penw', w, `<i style="width:${w + 3}px;height:${w + 3}px"></i>`, 'pw', `aria-pressed="${(S.penw || 7) === w}" aria-label="Brush ${w}"`)).join('')}${btn('undo', '', 'Undo', 'lk', day(s).dw ? '' : 'disabled')}${btn('onion', '', 'Onion skin', 'chip', `aria-pressed="${!S.noOnion}" title="Shows your last drawing faintly underneath, like tracing paper"`)}</div></div>`;
const numRow = (t, s) => { const v = tv(t, s), f = vf(t), k = 'd_' + s; return t.ty === 'scale' ? `<div class="nr">${ico(t.ic)}<b>${esc(t.t)}</b><span class="sc" role="group" aria-label="${esc(t.t)}">${[1, 2, 3, 4, 5].map(n => btn('num', k + '|' + f + '|' + (v === n ? '' : n), n, '', `aria-pressed="${v >= n}"`)).join('')}</span></div>` : `<div class="nr">${ico(t.ic)}<b>${esc(t.t)}</b><span class="stp">${btn('step', k + '|' + f + '|-' + (t.st || 1), '&minus;', '', `aria-label="Less ${esc(t.t)}"`)}<output>${v === undefined || v === '' ? 'none' : trim(v)}<small>${esc(v === undefined || v === '' ? '' : t.u || '')}</small></output>${btn('step', k + '|' + f + '|' + (t.st || 1), '+', '', `aria-label="More ${esc(t.t)}"`)}</span></div>`; };

/* ---------- calendar ---------- */
const evForm = s => `<form class="evf" data-add="event|${s}">${draft('ev', 'Add a plan')}<div>${draft('evh', 'Time', { type: 'time' })}<select class="in" id="n-evr" aria-label="Repeat">${opt('', 'Once', 1)}${opt('w', 'Every week')}${opt('y', 'Every year')}</select><button class="solid">Add</button></div></form>`;
const evRow = e => `<div class="row erow">${ico(e.ic || evIcon(e.t))}<span><b>${esc(e.t)}</b><small>${e.h ? hm(e.h) : 'All day'}${e.rep === 'w' ? ', every week' : e.rep === 'y' ? ', every year' : ''}</small></span>${e.fixed ? '' : (e.rep === 'w' ? btn('evskip', e.k + '|' + S.d, 'skip', 'lk', `aria-label="Skip ${esc(e.t)} on this day only"`) : '') + del(e.k, e.t)}</div>`;
V.month = () => {
  const m = S.m, s = S.d, ev = events(s), hol = holiday(s), n = Math.ceil((lead(m) + days(m)) / 7);
  const cell = x => { const e = events(x), h = holiday(x), d = day(x); return btn('pick', x, `<b>${+x.slice(8)}</b>${d.mood ? face(d.mood - 1) : ''}${d.dw ? drawing(d.dw) : ''}${h ? `<em class="hol">${h}</em>` : ''}${e.slice(0, h ? 1 : 2).map(v => `<em class="${v.cls ? 'dc' : ''}">${ico(v.ic || evIcon(v.t))}${esc(v.t)}</em>`).join('')}${e.length + !!h > 2 ? `<small>and ${e.length + !!h - 2} more</small>` : ''}`, `${x === today() ? 'now ' : ''}${isWork(x) ? '' : 'rest'}`, `aria-pressed="${x === s}" aria-label="${long(x)}, ${e.length} plans"`); };
  return { t: MN[+m.slice(5) - 1], sub: doc('m_' + m).aim ? esc(doc('m_' + m).aim) : m.slice(0, 4), nav: 'month', body: `<div class="g cal-g"><section class="sheet calm" style="--n:${n}"><div class="wdh">${WD.map(w => `<span>${w}</span>`).join('')}</div><div class="cells">${'<span></span>'.repeat(lead(m))}${monthDays(m).map(cell).join('')}</div></section>
  ${bare(long(s), `${hol ? `<p class="hol">${hol}</p>` : ''}${rows('ev', ev, evRow, isWork(s) ? 'Just ' + wlow() + ' today. Add something to look forward to.' : 'Nothing planned. That is allowed.')}${evForm(s)}<p class="links">${btn('open', s, 'Open this day', 'soft')}${btn('go', 'write', 'Write about it', 'soft')}</p>`, 'side')}</div>` };
};
V.year = () => {
  const y = S.d.slice(0, 4), t = today(), next = [];
  for (let i = 0, s = t > y + '-01-01' ? t : y + '-01-01'; i < 200 && next.length < 9; i++, s = plus(s, 1)) { if (holiday(s)) next.push([s, holiday(s), holiday(s) === 'Your day' ? 'cake' : 'star']); for (const e of events(s)) if (e.rep !== 'w' && !e.cls) next.push([s, e.t, e.ic || evIcon(e.t)]); }
  return { t: y, sub: doc('y_' + y).word ? 'My word is ' + esc(doc('y_' + y).word) : 'The whole year at once', nav: 'year', body: `<div class="g yr-g"><section class="sheet yr">${MN.map((n, i) => { const m = y + '-' + pad(i + 1); return `<div class="mo">${btn('gom', m, `${ico2(themeOf(m))}${n}`, 'mn')}<div class="md">${'<span></span>'.repeat(lead(m))}${monthDays(m).map(s => { const e = events(s).filter(e => !e.cls && e.rep !== 'w'); return btn('pick', s, +s.slice(8), `${s === t ? 'now ' : ''}${e.length || holiday(s) ? 'has' : ''}`, `aria-pressed="${s === S.d}" aria-label="${long(s)}"${day(s).mood ? ` style="background:${MOODC[day(s).mood - 1][0]}"` : ''} title="${esc([holiday(s), ...e.map(x => x.t)].filter(Boolean).join(', '))}"`); }).join('')}</div></div>`; }).join('')}</section>
  <div class="col">${Cal.card(S.d)}${bare('My word for ' + y, inp('y_' + y, 'word', 'brave, steady, kind', { cls: 'big', max: 24 }))}${bare('Coming up', rows('next', next, ([s, n, ic]) => btn('pick', s, `${ico(ic)}<span><b>${esc(n)}</b><small>${long(s, { weekday: 'short', day: 'numeric', month: 'short' })}, ${inD(gap(t, s))}</small></span>`, 'row erow'), 'Birthdays, trips and big days collect here.'), 'grow')}</div></div>` };
};
const ico2 = th => `<img class="ico" src="${pic(themes()[th].ob[0])}" alt="" draggable="false">`;
V.plan = () => {
  const m = S.m, k = 'm_' + m, name = MN[+m.slice(5) - 1], l = S.plan?.m === m ? S.plan.l : null, n = l?.filter(e => e.on).length;
  return { t: 'Plan ' + name, sub: 'Write it the way you would say it. It turns into plans on your calendar', nav: 'month', body: `<div class="g half">${sheet('My plan for ' + name, `${area(k, 'plan', 'Dentist on the 5th at 4pm. Gym every Monday and Thursday 8pm. Trip to the sea from 14 to 18. Sam’s birthday on the 21st. I want to read two books.', { cls: 'write', rows: 8, label: 'My plan for the month' })}<p class="foot">${btn('planit', '', S.planning ? 'Planning…' : 'Turn it into a plan', 'solid', S.planning ? 'disabled' : '')}${Edit.paper('plan')}</p>`, 'fill')}
  <div class="col">${l ? bare(l.length ? 'Check it, then add it' : 'Nothing found', `${rows('plan', l, (e, i) => `<div class="row ${e.on ? '' : 'off'}">${btn('plon', i, '<i></i>', 'tick', `aria-pressed="${!!e.on}" aria-label="Keep ${esc(e.t)}"`)}<span><b>${esc(e.t)}</b><small>${esc(when(e))}</small></span></div>`, 'Write a sentence or two first.')}<p class="foot">${n ? btn('planadd', '', `Add ${plural(n, 'plan')} to ${name}`, 'solid') : ''}${btn('plclear', '', 'Start over', 'lk')}</p>`, 'grow') : bare('Goals for ' + name, checklist('mg', m, 'Add a goal for the month', 'Two or three are plenty.', 'flag'), 'grow')}
  ${bare('This month I want to feel', inp(k, 'aim', 'rested, proud, calm', { cls: 'big', max: 60 }))}</div></div>` };
};
