// Choosing a day. A click on the date opens a small month right there, and the page you are on stays open.
const Cal = (() => {
  const kept = s => { const d = day(s); return !!(d.w || d.one || d.mood || d.ph || d.dw || d.g1 || d.g2 || d.g3); };
  const X = ['<svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg>', '<svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg>'];
  // The last days with something in them, newest first.
  const lately = n => Object.keys(D).filter(k => /^d_\d{4}-\d\d-\d\d$/.test(k) && k.slice(2) < home() && k.slice(2) >= FIRST && kept(k.slice(2))).map(k => k.slice(2)).sort().reverse().slice(0, n);
  const line = s => { const d = day(s); return esc((d.one || d.w || (d.g1 || d.g2 || d.g3) || (d.mood ? MOODS[d.mood - 1] : 'A photo')).slice(0, 60)); };
  const pop = () => {
    const m = S.cal, y = +m.slice(0, 4), t = today(), l = lately(6);
    return `<div class="cal ${l.length ? '' : 'solo'}" role="dialog" aria-label="Choose a day"><div class="cam"><p>${btn('calgo', '-1', X[0], 'cn', m <= FIRST.slice(0, 7) ? 'disabled aria-label="The month before"' : 'aria-label="The month before"')}<label>${`<select id="calm" aria-label="Month">${MN.map((n, i) => opt(pad(i + 1), n, i + 1 === +m.slice(5))).join('')}</select><select id="caly" aria-label="Year">${Array.from({ length: Math.max(3, y - 2027 + 2) }, (_, i) => opt(2027 + i, 2027 + i, 2027 + i === y)).join('')}</select>`}</label>${btn('calgo', '1', X[1], 'cn', 'aria-label="The next month"')}</p>
      <div class="cad">${WD.map(w => `<small>${w[0]}</small>`).join('')}${'<span></span>'.repeat(lead(m))}${monthDays(m).map(s => btn('calday', s, +s.slice(8) + (kept(s) ? '<i></i>' : ''), s === t ? 'now' : '', `aria-pressed="${s === S.d}" aria-label="${long(s)}${kept(s) ? ', something is written' : ''}"${s < FIRST ? ' disabled' : ''}`)).join('')}</div><p class="caf">${btn('calday', home(), home() === t ? 'Today' : 'The first day', 'soft')}<span><i></i> has something in it</span></p></div>
      ${l.length ? `<div class="cal2"><b>Earlier days</b>${l.map(s => btn('calday', s, `${day(s).mood ? face(day(s).mood - 1) : ico('note')}<span><small>${gap(s, home()) === 1 ? 'Yesterday' : fmt(s, { weekday: 'short', day: 'numeric', month: 'short' })}</small>${line(s)}</span>`)).join('')}</div>` : ''}</div>`;
  };
  // One day, looked at from a bigger page. Its mood and its line can be changed right here.
  const card = (s, x = '') => { const d = day(s), h = holiday(s), td = todos(s), was = s <= today();
    return bare(fmt(s, { weekday: 'long', day: 'numeric', month: 'long' }), `${h ? `<p class="hol">${h}</p>` : ''}${was ? `<div class="mrow">${MOODS.map((n, i) => btn('mood', i + 1, face(i), '', `aria-pressed="${d.mood === i + 1}" aria-label="${n}" title="${n}"`)).join('')}</div>${inp('d_' + s, 'one', 'That day in one line', { cls: 'oneline', max: 120 })}` : ''}${rows('dc' + s, events(s), evRow, td.length ? `${td.filter(t => t.d).length} of ${td.length} tasks done` : was ? 'No plans were written down.' : 'Nothing planned yet.')}<p class="links">${btn('open', s, 'Open this day', 'soft')}${btn('found', 'write|' + s, was ? 'Read or write' : 'Write about it', 'soft')}</p>`, 'dcard', x); };
  const act = {
    cal: () => { S.cal = S.cal ? null : S.m; }, calgo: d => { S.cal = plusM(S.cal, +d); if (S.cal < FIRST.slice(0, 7)) S.cal = FIRST.slice(0, 7); }, calday: s => { S.d = s; S.cal = null; },
  };
  document.addEventListener('change', e => { if (e.target.id === 'calm' || e.target.id === 'caly') { S.cal = $('caly').value + '-' + $('calm').value; if (S.cal < FIRST.slice(0, 7)) S.cal = FIRST.slice(0, 7); JR.render(); } });
  document.addEventListener('pointerdown', e => { if (S.cal && !e.target.closest('.dn2')) { S.cal = null; JR.render(); } }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.cal && !S.ov) { S.cal = null; JR.render(); $('dl')?.focus(); } });
  return { pop, card, act, kept, lately };
})();
