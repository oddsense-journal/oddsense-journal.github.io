// The collage on Today, the paper confetti and the cover.
const Stage = (() => {
  const lerp = (a, b, t) => a + (b - a) * t, still = matchMedia('(prefers-reduced-motion:reduce)'), q = s => document.querySelector(s);
  let eve = false, th = '', shown = '', box = { x: 0, y: 0, s: 1, o: 0 }, to = { ...box }, last = 0, C, pcx, line = -1;
  /* paper confetti */
  let P = [];
  const PCS = ['#e3a3b5', '#efc65a', '#8eafd0', '#a9bb7e', '#c4495f', '#b9afd9', '#fbf4e6'], PCG = ['#ffb3cb', '#fff1f6', '#d2c0ff', '#ffdf9f', '#ff93b4', '#b4c4ff', '#ffe3ec'];
  function burst(x, y, n, rain, quick) { if (still.matches) return; for (let i = 0; i < n && P.length < 170; i++) { const g = { r: 6 + Math.random() * 8, a: Math.random() * 6, f: Math.random() * 6, c: (GL() ? PCG : PCS)[Math.floor(Math.random() * 7)], k: i % 4, l: 1, q: quick ? .024 : 0 }; P.push(rain ? { ...g, x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .7, vx: (Math.random() - .3) * .5, vy: .9 + Math.random() * 1.1, s: (Math.random() - .5) * .05 } : { ...g, x, y, vx: (Math.random() - .5) * 7, vy: -2 - Math.random() * 4.5, s: (Math.random() - .5) * .14 }); } }
  function confetti(dt) {
    if (!P.length) { if (C.dataset.on) { pcx.clearRect(0, 0, C.width, C.height); C.dataset.on = ''; } return; }
    const z = Math.min(2, devicePixelRatio || 1); if (C.width !== Math.round(innerWidth * z) || C.height !== Math.round(innerHeight * z)) { C.width = Math.round(innerWidth * z); C.height = Math.round(innerHeight * z); }
    C.dataset.on = 1; pcx.setTransform(z, 0, 0, z, 0, 0); pcx.clearRect(0, 0, innerWidth, innerHeight); const k = dt / 16;
    P = P.filter(p => {
      p.vy = Math.min(2, p.vy + .08 * k); p.vx *= Math.pow(.985, k); p.f += .05 * k; p.x += (p.vx + Math.sin(p.f) * .9) * k; p.y += p.vy * k; p.a += p.s * k; p.l -= p.q * k; if (p.y > innerHeight - 90) p.l -= .02 * k; if (p.l <= 0 || p.y > innerHeight + 30) return false;
      const r = p.r; pcx.save(); pcx.globalAlpha = Math.max(0, p.l); pcx.translate(p.x, p.y); pcx.rotate(p.a); pcx.scale(1, .3 + Math.abs(Math.cos(p.f)) * .7); pcx.beginPath();
      if (p.k === 0) { pcx.moveTo(0, r); pcx.bezierCurveTo(-r * 1.7, -r * .3, -r * .8, -r * 1.3, 0, -r * .5); pcx.bezierCurveTo(r * .8, -r * 1.3, r * 1.7, -r * .3, 0, r); } else if (p.k === 1) pcx.arc(0, 0, r * .7, 0, 7); else { pcx.moveTo(-r, -r * .5); pcx.lineTo(r * .9, -r * .65); pcx.lineTo(r, r * .5); pcx.lineTo(-r * .85, r * .6); }
      pcx.closePath(); pcx.fillStyle = p.c; pcx.fill(); if (!GL()) { pcx.lineWidth = 1.6; pcx.strokeStyle = '#fffaf0'; pcx.stroke(); } pcx.restore(); return true;
    });
  }
  function loop(t) {
    if (t - last < 7) return requestAnimationFrame(loop);
    const dt = Math.min(50, t - last || 16); last = t; const g = still.matches ? 1 : 1 - Math.pow(1 - .16, dt / 16);
    let mv = 0; for (const f of ['x', 'y', 's', 'o']) if (Math.abs(to[f] - box[f]) > .0005) { box[f] = lerp(box[f], to[f], g); mv = 1; }
    if (mv) { const e = $('stage'); e.style.transform = `translate(${box.x.toFixed(2)}px,${box.y.toFixed(2)}px) scale(${box.s.toFixed(4)})`; e.style.opacity = box.o.toFixed(3); e.style.visibility = box.o < .02 ? 'hidden' : 'visible'; }
    confetti(dt); requestAnimationFrame(loop);
  }
  // Puts the 1300 by 690 picture inside a box on the screen.
  function place(r, o = 1, now) { const s = r ? Math.min(r.width / 1300, r.height / 690) : box.s; to = r ? { x: r.left + r.width / 2 - 650 * s, y: r.top + r.height / 2 - 345 * s, s, o } : { x: box.x, y: box.y, s, o: 0 }; if (now) box = { ...to, o: to.o + .001 }; else if (!r) box = { ...box, o: .001 }; else if (r && box.o < .05) box = { ...to, y: to.y + 14, o: box.o }; $('stage').classList.toggle('off', !o || !r); }
  const hop = e => { e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); };
  const say = n => { line = ((n % LINES.length) + LINES.length) % LINES.length; q('#say span').textContent = LINES[line]; };
  function init() {
    C = $('petals'); pcx = C.getContext('2d');
    $('stage').innerHTML = `<img class="pile" alt=""><img class="spr" src="pic/x-sprig.webp" alt=""><div id="wday"></div><button type="button" id="tile" aria-label="This month’s picture"><span><img alt="" draggable="false"></span><em></em></button><img class="clp" src="pic/x-clip.webp" alt=""><button type="button" id="say" aria-label="Another little line"><span></span></button><div id="tkt"><b></b><span></span><i></i></div><div id="got"><b>Today’s stickers</b><span></span></div><button type="button" class="ob o1"></button><div class="stmp"><button type="button" class="ob o2"></button><svg viewBox="0 0 120 60"><path d="M4,14q14,-10 28,0t28,0t28,0t28,0M4,28q14,-10 28,0t28,0t28,0t28,0M4,42q14,-10 28,0t28,0t28,0t28,0"/></svg></div>
    <svg class="dood" viewBox="0 0 1300 690"><path d="M862,300c22,22 46,24 74,10m-16,-14l18,13l-17,16"/><path d="M640,540c-9,-17 -32,-7 -22,11c5,9 14,16 23,22c8,-7 16,-15 20,-25c6,-17 -16,-26 -21,-8z"/><path d="M1238,118l6,15l16,1l-12,10l5,16l-15,-9l-14,9l4,-16l-12,-10l16,-2z"/><path d="M900,560c10,-12 20,12 30,0s20,12 30,0"/></svg>`;
    $('stage').addEventListener('click', e => { const o = e.target.closest('.ob,#say,#tile'); if (!o) return; hop(o); if (o.id === 'say') { setTimeout(() => say(line + 1), still.matches ? 0 : 150); return; } const r = o.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 5); });
    requestAnimationFrame(loop);
  }
  // The heart-shaped padlock and its button, the same on all three covers. The words change with the hour.
  const lockUp = () => { const h = new Date().getHours(), g = GL() ? 'glow' : 'pic'; return `<button type="button" id="start"><i class="lok"><img class="ls" src="${g}/locks.webp" alt=""><img class="lb" src="${g}/lockb.webp" alt=""><img class="ky" src="${g}/key.webp" alt=""></i><span>Start journal</span></button>`; };
  const hello = () => { const h = new Date().getHours(); return h < 5 ? 'The quiet hours are yours' : h < 12 ? 'A new day, a clean page' : h < 17 ? 'Take five minutes for yourself' : h < 21 ? 'The evening is yours' : 'Put the day down here'; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  return {
    init, place, burst, lockUp, hello, still: () => still.matches,
    set(t) {
      const g = GL(), lk = look(), pd = g && t === 'pond', id = lk + t + (pd ? pondKey() : ''); if (th === id) return; th = id; shown = ''; const T = themes()[t], r = document.documentElement.style; document.body.classList.toggle('glow', g); document.body.classList.toggle('koi', pd); r.setProperty('--wall', `url(${pd ? 'koi/bg-' + pondKey() : (lk || 'pic') + '/bg-' + t}.webp)`); document.body.dataset.th = t; r.setProperty('--tint', `url(pic/p-t-${t}.webp)`); if (g) return; q('#stage .pile').src = `pic/x-pile-${t}.webp`;
      [1, 2].forEach(i => { q('#stage .o' + i).innerHTML = `<img src="${pic(T.ob[i])}" alt="" draggable="false">`; q('#stage .o' + i).setAttribute('aria-label', T.ob[i]); }); q('#tile img').src = `pic/tile-${t}.webp`;
    },
    light(k) { const g = GL(); eve = g || k === 'night'; const c = document.body.classList; c.toggle('eve', eve); for (const x of ['day', 'eve', 'night']) c.toggle('l-' + x, k === x); q('meta[name=theme-color]').content = eve ? '#2f2c46' : '#f3e6d6'; }, get night() { return eve ? 1 : 0; },
    // Every habit you tick sticks its picture on the page.
    lit(s) {
      if (GL()) { shown = ''; return; }
      const same = s === shown; if (!same) { shown = s; const w = fmt(s, { weekday: 'long' }); $('wday').innerHTML = cut(w, w.length * 7 + w.charCodeAt(0)); $('tkt').innerHTML = `<b>${+s.slice(8)}</b><span>${MN[+s.slice(5, 7) - 1]}<small>${s.slice(0, 4)}</small></span><i>day<br>${gap(s.slice(0, 4) + '-01-01', s) + 1}</i>`; q('#tile em').textContent = MN[+s.slice(5, 7) - 1]; say(gap('2027-01-01', s) + 60); }
      const l = habits().filter(t => tv(t, s)).slice(0, 8), G = q('#got span'), had = new Set($$('img', G).map(e => e.dataset.k));
      G.className = l.length > 4 ? 'many' : ''; morph(G, l.length ? l.map((t, i) => `<img data-k="${t.k}" class="${same && !had.has(t.k) ? 'new' : ''}" src="${icoSrc(t.ic)}" alt="${esc(t.t)}" style="--r:${[-7, 5, -3, 8, 6, -5, 4, -8][i]}deg">`).join('') : '<em>Tap something below when you have done it, and its sticker lands here.</em>');
    },
    // The cover. It stays until "Start journal" is pressed, then the lock opens and the journal behind it shows.
    async open() {
      const I = $('intro'); I.className = ''; document.body.classList.add('opening'); I.hidden = false; const draw = () => {
        const T = themes()[themeOf(S.m)], cast = [...new Set([T.ob[0], 'catmusic', T.ob[1], T.ob[2]])];
        I.innerHTML = (KOI() ? Koi.cover() : GL() ? Glow.cover() : `<div class="cvr">${Amb.canvas('amb0')}<div class="cpage"><img class="tp a" src="pic/tape0.webp" alt=""><img class="tp b" src="pic/tape2.webp" alt=""><h1 style="--len:${Math.max(1, owner().length / 11)}">${cut(owner(), 11)}${cut('Journal', 29)}</h1><p class="feb">${S.d.slice(0, 4)}</p>
        ${lockUp()}<p class="keep">${hello()}<small>Keep out. This one is mine.</small></p></div>
        ${['heart', 'cherry', 'bow', 'daisy', 'butterfly', 'star'].map((k, i) => `<img class="dd d${i}" src="pic/${k}.webp" alt="">`).join('')}${cast.map((o, i) => `<img class="cst k${i}" src="${pic(o)}" alt="">`).join('')}</div>`) + `<div class="cws"><div role="group" aria-label="Style for today">${Mood.worlds()}</div>${Mood.chooser('data-st')}</div>`; Amb.after();
        if (KOI()) Koi.pond($('pond0'), { on: Array(9).fill(true), size: Math.max(110, Math.min(200, innerWidth * .11)) });
      };
      // Nothing shows before every picture and letter is ready, so the cover arrives whole. The pictures of the unlocking are fetched here too.
      Mood.dress(); draw(); const bg = I.firstElementChild.style.backgroundImage || getComputedStyle(document.documentElement).getPropertyValue('--wall'), url = (bg.match(/url\(["']?([^"')]+)/) || [])[1], load = u => { const i = new Image(); i.src = u; return i.decode().catch(() => { }); };
      await Promise.race([Promise.all([...[...I.querySelectorAll('img')].map(i => i.decode().catch(() => { })), url && load(url), document.fonts.ready]), sleep(2500)]); I.classList.add('set'); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); window.desk?.ready?.(); await sleep(window.desk ? 180 : 40); I.classList.add('on');
      await new Promise(ok => {
        const k = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest?.('.cws')) { e.preventDefault(); done(); } }, done = () => { if (Lock.need()) return Lock.ask(I, done); removeEventListener('keydown', k); I.removeEventListener('click', tap); ok(); };
        const tap = e => { const w = e.target.closest('[data-w]'), st = e.target.closest('[data-st]'), f = document.activeElement?.closest?.('[data-st]')?.dataset.st; if (w || st) { if (st?.dataset.st === '0') return; if (w && Mood.world() === w.dataset.w) return; if (w) Mood.wear(Mood.keyOf(w.dataset.w)); else Mood.step(+st.dataset.st); I.classList.add('quick'); draw(); if (f) I.querySelector(`[data-st="${f}"]`)?.focus(); } else if (e.target.closest('#start')) done(); }; addEventListener('keydown', k); I.addEventListener('click', tap);
      });
      // The key goes in and turns and the ring springs up. Then the paper tears down the middle, the light spreads, or the lock sinks into the pond.
      let at = null; if (!still.matches) { I.classList.remove('quick'); I.classList.add('unlock'); const r = I.querySelector('.lok').getBoundingClientRect(); at = [r.left + r.width * .5, r.top + r.height * .66]; I.style.setProperty('--x', at[0] + 'px'); I.style.setProperty('--y', at[1] + 'px'); await sleep(760); burst(at[0], at[1], KOI() ? 0 : 16, false, true); if (!GL()) { await sleep(300); tear(I); } else { I.insertAdjacentHTML('beforeend', KOI() ? '<div class="rip"><i></i><i></i><i></i></div>' : '<div class="blo"></div>'); if (KOI()) Koi.drop(...at); I.classList.add('melt'); await sleep(430); } }
      const early = (set().setup ? await Mood.ask(I, at) : false); I.classList.remove('quick'); I.classList.add('go'); document.body.classList.remove('opening'); I.classList.add('bye'); I.querySelectorAll('canvas').forEach(c => c.removeAttribute('id')); Amb.after(); Koi.after();
      setTimeout(() => { I.hidden = true; I.classList.remove('unlock', 'melt'); I.innerHTML = ''; }, still.matches ? 0 : 1150); return early;
    },
  };
  // The cover tears from top to bottom. Each half shows a rim of white paper, like a real tear.
  function tear(I) {
    const V = I.querySelector('.cvr'), n = 26, X = i => 50 + (i % 2 ? .55 : -.5) + Math.sin(i * 1.9) * .75 + Math.sin(i * .7) * .9, e = Array.from({ length: n + 1 }, (_, i) => [X(i), i / n * 100]), poly = (side, d) => 'polygon(' + (side ? '101% -1%,101% 101%,' : '-1% -1%,-1% 101%,') + [...e].reverse().map(([x, y]) => `calc(${x.toFixed(2)}% + ${side ? d : -d}px) ${y.toFixed(1)}%`).join() + ')';
    V.classList.add('lone'); for (const s of [0, 1]) { const h = document.createElement('div'), c = V.cloneNode(true); c.classList.remove('lone'); c.querySelector('#start')?.remove(); c.querySelector('canvas')?.remove(); c.style.clipPath = poly(s, 5); h.className = 'torn h' + s; h.style.clipPath = poly(s, 0); h.append(c); V.before(h); }
  }
})();
