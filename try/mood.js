// Today's look. It is chosen on the cover, or with the picture button at the top of any page, and it lasts for that day.
// Months keep their own style and theme in Settings.
const Mood = (() => {
  // The two styles. The koi pond is one of the themes of Dreamscape.
  const WORLD = [['scrap', 'Scrapbook'], ['glow', 'Dreamscape']];
  const world = () => GL() ? 'glow' : 'scrap';
  // The theme this look wears in this month.
  const own = l => last[l] || themeOf(home().slice(0, 7), l), last = {};
  const keyOf = w => w.includes(':') ? w : w === 'glow' ? 'glow:' + own('glow') : ':' + own('');
  const tileOf = w => { const [l, t] = keyOf(w).split(':'); return LOOKS[l].tile(t, home().slice(0, 7)); };
  const nameOf = k => { const [l, t] = k.split(':'); return LOOKS[l].T[t].n; };
  // A look that suits each mood. It is only offered, with one button.
  const FIT = ['scrap', 'scrap', 'glow:pond', 'glow:pond', 'glow:velvet', 'glow:pond'], WHY = ['Something bright for a day like this', 'A page to stick good things on', 'A quiet pond for an ordinary day', 'Something slow and quiet', 'Soft lights for a heavy day', 'Watch the water for a minute first'];
  const dress = () => { const w = themeOf(S.m), T = themes()[w], r = document.documentElement.style; Stage.set(w); r.setProperty('--h', T.h); r.setProperty('--mk', T.mk || T.c[1]); r.setProperty('--h2', T.h2); r.setProperty('--hn', GL() ? T.h : T.h + (((276 - T.h + 540) % 360) - 180) * .72); Stage.light(tod()); };
  const free = () => { if (doc('d_' + home()).lk) put('d_' + home(), 'lk', null); };
  // k is a look and a theme: "glow:pond", ":snow". A look alone keeps this month's theme.
  const wear = k => { const [l, t] = (k || '').split(':'), L = LOOKS[l] ? l : ''; if (S.m !== home().slice(0, 7)) S.d = home(); const th = t && LOOKS[L].T[t] ? t : own(L); last[L] = th; put('d_' + home(), 'lk', L + ':' + th); dress(); };
  // One theme along, for the arrows on the cover.
  const step = d => { const l = look(), O = Object.keys(LOOKS[l].T), i = O.indexOf(themeOf(S.m)); wear(l + ':' + O[(i + d + O.length) % O.length]); };
  const chooser = a => { const l = look(), O = Object.keys(LOOKS[l].T), i = O.indexOf(themeOf(S.m)), T = themes(), ar = (d, p, n) => `<button type="button" class="car" ${a}="${d}" aria-label="${n}"><svg viewBox="0 0 16 16"><path d="${p}"/></svg></button>`; return `<b class="cwn" aria-live="polite">${T[O[i]].n}</b><div class="cwt" role="group" aria-label="Theme">${ar(-1, 'M10 3L5 8l5 5', 'The theme before')}${[-2, -1, 0, 1, 2].map(d => { const t = O[(i + d + O.length) % O.length]; return `<button type="button" class="cth" ${a}="${d}" title="${T[t].n}" aria-label="${T[t].n}" aria-pressed="${!d}">${Amb.pict(l + ':' + t, home().slice(0, 7))}</button>`; }).join('')}${ar(1, 'M6 3l5 5-5 5', 'The next theme')}</div>`; };
  const worn = () => look() + ':' + themeOf(S.m);
  const back = (k, t) => k && t === 'pond' ? `<div class="mbg pnd" data-l="glowpond" style="background-image:url(koi/w-${pondKey()}.webp)"><canvas id="pond1" aria-hidden="true"></canvas><img class="flt" src="koi/f-${pondKey()}.webp" alt=""></div>` : `<div class="mbg" data-l="${k + t}" style="background-image:url(${k ? 'glow/sc' : 'pic/bg'}-${t}.webp)">${Amb.canvas('amb1')}</div>`;
  const swap = I => { const k = look(), t = themeOf(S.m), B = I.querySelector('.mbk'), old = [...B.children]; if (old.at(-1)?.dataset.l === k + t) return; old.forEach(e => e.querySelector('canvas')?.removeAttribute('id')); B.insertAdjacentHTML('beforeend', back(k, t)); if (KOI()) Koi.pond($('pond1'), { on: Array(7).fill(true), size: Math.max(100, Math.min(180, innerWidth * .1)) }); Amb.after(); setTimeout(() => old.forEach(e => e.remove()), Stage.still() ? 0 : 750); };
  /* the pieces both places share */
  const worlds = (a = '') => WORLD.map(([w, n]) => `<button type="button" ${a}data-w="${w}" data-k="w${w}" aria-pressed="${world() === w}">${Amb.pict(keyOf(w), home().slice(0, 7))}<b>${n}</b></button>`).join('');
  const small = () => Object.entries(themes()).map(([t, T]) => `<button type="button" data-lt="${t}" data-k="t${look()}${t}" title="${T.n}" aria-label="${T.n}" aria-pressed="${themeOf(S.m) === t}">${Amb.pict(look() + ':' + t, home().slice(0, 7))}</button>`).join('');
  const SUN = { day: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.600"/><path d="M12 2.500v2.600M12 18.900v2.600M2.500 12h2.600M18.900 12h2.600M5.300 5.300l1.800 1.800M16.900 16.900l1.800 1.800M18.700 5.300l-1.800 1.800M7.100 16.900l-1.800 1.800"/></svg>', eve: '<svg viewBox="0 0 24 24"><path d="M7 16a5 5 0 0 1 10 0M12 4v3.500M4.600 8.600l2.300 2.100M19.400 8.600l-2.300 2.100M2.500 16h2M19.500 16h2M4.500 20h15"/></svg>', night: '<svg viewBox="0 0 24 24"><path d="M19.500 14.700A8 8 0 0 1 9.300 4.500a8 8 0 1 0 10.200 10.200z"/><path d="M17 4.200v3M15.500 5.700h3"/></svg>' };
  const lights = a => `<div class="tods" role="group" aria-label="Light">${Object.keys(TOD).map(k => `<button type="button" ${a ? `data-act="tod" data-a="${k}"` : `data-td="${k}"`} data-k="d${k}" aria-pressed="${tod() === k}">${SUN[k]}<span>${TOD[k]}</span></button>`).join('')}</div>`;
  // After the lock: one question. In Dreamscape it floats up over the same place, in the scrapbook it lies under the torn cover.
  function ask(I, at) {
    const real = today() >= FIRST, k0 = 'd_' + home(), was = worn(); let m = real ? +day(home()).mood || 0 : 0, early = false;
    const hint = () => { const f = m && FIT[m - 1], fit = f && keyOf(f); return worn() !== was ? `<span>Wearing ${nameOf(worn())}</span><button type="button" class="soft" data-w="${was}"><img src="${tileOf(was)}" alt="">Go back to ${nameOf(was)}</button>` : f && !(f === 'scrap' ? !GL() : fit === worn()) ? `<span>${WHY[m - 1]}, if you like</span><button type="button" class="soft" data-w="${fit}"><img src="${tileOf(f)}" alt="">Try ${nameOf(fit)}</button>` : `<span>${m ? real ? 'Saved on today’s page' : 'Your journal starts on 1 January. This is only for trying' : 'Tap one, or skip it and just open'}</span>`; };
    const card = () => `<h1>What’s today’s mood like?</h1><div class="mfs" role="group" aria-label="Mood">${MOODS.map((n, i) => `<button type="button" data-m="${i + 1}" data-k="m${i}" aria-pressed="${m === i + 1}">${face(i)}<span>${n}</span></button>`).join('')}</div>
      <p class="mhint">${hint()}</p>
      <p class="mgo"><button type="button" class="solid" id="mgo">Open my journal</button>${Object.keys(D).some(k => k[1] === '_' && k[0] === 'd' && k.slice(2) < home()) ? '<button type="button" class="lk" id="mearly">Change an earlier day</button>' : ''}</p>`;
    // The scene of the cover stays where it is until another look is chosen.
    const keep = at && GL() ? I.querySelector('.gcv') : null, base = keep ? worn() : '', old = [...I.children].filter(e => e !== keep); if (!keep) old.forEach(e => e.querySelectorAll('canvas').forEach(c => c.removeAttribute('id')));
    I.insertAdjacentHTML('beforeend', `<div class="mdq${at ? ' door' : ''}"><div class="mbk"></div><section class="mdc" role="dialog" aria-label="Today’s mood"></section></div>`); const Q = I.lastElementChild, C = Q.querySelector('.mdc'), show = () => { morph(C, card()); if (!keep || worn() !== base || Q.querySelector('.mbg')) { swap(I); if (keep?.isConnected) { keep.querySelectorAll('canvas').forEach(c => c.removeAttribute('id')); Amb.after(); setTimeout(() => keep.remove(), 800); } } };
    show(); setTimeout(() => old.forEach(e => e.remove()), at ? 1500 : 0); requestAnimationFrame(() => Q.classList.add('on'));
    return new Promise(ok => {
      const go = () => { removeEventListener('keydown', key, true); I.removeEventListener('click', tap); if (m && real) { if (+day(home()).mood !== m) putAll(k0, { mood: m, feel: '' }); const d = new Date(); put(k0, 'at_mood', pad(d.getHours()) + ':' + pad(d.getMinutes())); } ok(early); };
      const tap = e => { const b = e.target.closest('.mdq button'); if (!b) return; if (b.id === 'mgo') return go(); if (b.id === 'mearly') { early = true; return go(); } if (b.dataset.m) m = m === +b.dataset.m ? 0 : +b.dataset.m; else if (b.dataset.w) wear(b.dataset.w); show(); };
      const key = e => { if (e.key >= '1' && e.key <= '6') { e.preventDefault(); I.querySelector(`[data-m="${e.key}"]`)?.click(); } else if (e.key === 'Enter' && !e.target.closest?.('.mdc button')) { e.preventDefault(); go(); } };
      setTimeout(() => { I.addEventListener('click', tap); addEventListener('keydown', key, true); }, 60);
    });
  }
  /* the same choice, on any page */
  const X = '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
  const sheet1 = () => { const n = MN[+home().slice(5, 7) - 1], w = !!wearOf(home().slice(0, 7)); return `<div class="ov-in lksh" role="dialog" aria-label="Look for today"><header><h2>Look for today</h2>${btn('close', '', X, 'x', 'aria-label="Close"')}</header><div class="lks">${worlds().replace(/data-w="(\w+)"/g, 'data-act="world" data-a="$1"')}</div>
    <div class="lts" role="group" aria-label="Theme">${small().replace(/data-lt="(\w+)"/g, 'data-act="wearth" data-a="$1"')}</div><p class="ltn">Theme: <b>${themes()[themeOf(S.m)].n}</b>${KOI() ? '. The pond changes with the month' : ''}</p>${GL() ? lights(1) : ''}
    <p class="foot">${btn('wearkeep', '', `Keep it for all of ${n}`, 'solid', w ? '' : 'disabled')}${w ? btn('wearoff', '', `Back to ${n}’s own look`, 'lk') : `<span>This is ${n}’s own look.</span>`}${btn('go', 'themes', 'All the months', 'lk')}</p></div>`; };
  const keepIt = (m, l, t) => putAll('m_' + m, { sty: l || 'scrap', [LOOKS[l].f]: t });
  const act = {
    mstyle: (m, k) => { const l = k === 'glow' ? 'glow' : ''; if (styleOf(m) === l && !wearOf(m)) return; if (m === home().slice(0, 7)) free(); put('m_' + m, 'sty', k); toast(`${MN[+m.slice(5) - 1]} wears ${LOOKS[l].n}`); },
    styleall: k => { const y = +S.d.slice(0, 4), l = k === 'glow' ? 'glow' : ''; free(); put('set', 'style', l); for (let a = 2027; a <= y; a++) for (let i = 1; i < 13; i++) if (doc(`m_${a}-${pad(i)}`).sty) put(`m_${a}-${pad(i)}`, 'sty', ''); toast(`Every month is ${LOOKS[l].n} now`); },
    looks: () => { S.d = S.m === home().slice(0, 7) ? S.d : home(); S.ov = { type: 'looks' }; }, world: w => wear(keyOf(w)), wearth: t => wear(look() + ':' + t),
    wearoff: () => { free(); }, wearkeep: () => { const m = home().slice(0, 7), l = look(m), t = themeOf(m); keepIt(m, l, t); free(); S.ov = null; toast(`${MN[+m.slice(5) - 1]} wears ${LOOKS[l].n}, ${LOOKS[l].T[t].n}`); },
    tod: k => { if (!GL()) return toast('The scrapbook is always in daylight. Dreamscape has the other lights'); put('set', 'tod', k); }, todn: () => { const l = Object.keys(TOD), k = l[(l.indexOf(tod()) + 1) % 3]; put('set', 'tod', k); toast(TOD[k] + ' light'); },
  };
  const buttons = () => btn('looks', '', `<img src="${LOOKS[look()].tile(themeOf(S.m), S.m)}" alt="">`, 'ib lkb', 'data-l="Look" aria-label="Look for today" title="Look for today"') + (!GL() ? '' : btn('todn', '', SUN[tod()], 'ib', `data-l="${TOD[tod()]}" aria-label="${TOD[tod()]} light. Tap to change" title="${TOD[tod()]} light. Tap to change"`));
  return { ask, wear, free, dress, act, sheet: sheet1, buttons, keyOf, world, worlds, chooser, step, keepIt, SUN, lights };
})();
