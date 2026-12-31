// The glass on the Water page. One small clock moves the water, the jug and the falling drops, and it keeps its own
// memory of where the water stands. So a second tap in the middle of a pour carries on from what is on the screen.
const Water = (() => {
  const still = matchMedia('(prefers-reduced-motion:reduce)'), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  let hit = 0, key = '', cur = 0, vel = 0, to = 0, pour = false, extra = 0, jug = 0, amp = 0, a = 0, b = 0, va = 0, vb = 0, run = false, drops = [], done = null, last = 0, raf = 0, T = 0;
  const rest = () => { vel = 0; pour = false; extra = 0; jug = 0; amp = 0; run = false; a = b = va = vb = 0; drops = []; };
  // Called while the page is drawn: which glass this is, and how full it should be.
  const at = (k, p) => { if (!key || still.matches) { cur = to = p; rest(); fin(); } else if (k !== key) { pour = false; extra = 0; drops = []; done = null; } key = k; to = p; return cur; };
  const fin = () => { const f = done; done = null; f?.(); };
  // One more glass. `f` runs when the water has reached the top.
  const sip = f => { if (still.matches) return f?.(); done = f || done; if (GL()) { pour = true; extra = Math.max(extra, .3); } else if (drops.length < 6) drops.push({ t: drops.length ? Math.min(0, drops.at(-1).t - .16) : 0, x: (Math.random() - .5) * 16, r: (Math.random() - .5) * 16 }); };
  // Paper glass: how far down the water starts, in percent. The first sip already shows.
  const lvl = v => 100 - 12 * Math.min(1, v / .05) - 76 * v;
  const SX = 184, SY = 147, yOf = v => v > .002 ? 588 - v * 336 : 640, inn = t => t * t * t * (t * (t * 6 - 15) + 10);
  function step(dt) {
    T += dt;
    if (GL()) {
      const top = Math.min(585, yOf(cur)), wet = run && b >= top - 1, want = pour && (cur < to - .0005 || extra > 0);
      jug = cl(jug + (want || run && a <= SY ? dt / .78 : -dt / .95), 0, 1);
      if (want && jug >= .9 && (!run || a > SY)) { if (!run) { run = true; b = SY; vb = 260; } a = SY; va = 0; }
      if (run) { vb += 1500 * dt; b = Math.min(top, b + vb * dt); if (!want) { va = Math.max(va, 200) + 1500 * dt; a += va * dt; if (a >= b) { run = false; a = b = 0; vb = 0; } } }
      if (wet) { extra = Math.max(0, extra - dt); amp += (1 - amp) * Math.min(1, dt * 3.5); } else amp *= Math.exp(-dt * 1.5);
      // The level starts and stops softly: its speed follows the aim instead of jumping to it.
      const aim = wet && cur < to ? cl((to - cur) * 2.3, .035, .46) : 0; if (cur <= to) { vel += (aim - vel) * Math.min(1, dt * (aim ? 5 : 9)); cur = Math.min(to, cur + vel * dt); if (cur >= to) vel = 0; }
      if (!want && !run) pour = false;
      if (cur > to) { vel = 0; cur = Math.max(to, cur - Math.max(.02, (cur - to) * 3.2) * dt); }
    } else {
      for (const d of drops) d.t += dt;
      const n = drops.length; drops = drops.filter(d => d.t < .62); if (drops.length < n) { hit = 1; }
      hit *= Math.exp(-dt * 5); amp += (Math.min(1, hit * 1.6) - amp) * Math.min(1, dt * (hit > amp ? 14 : 1.7)); const go = !drops.length || cur > to || n > drops.length || vel, goal = drops.length && !go ? cur : to;
      vel += ((goal - cur) * 27 - vel * 10.4) * dt; cur += vel * dt; if (Math.abs(goal - cur) < .0008 && Math.abs(vel) < .004) { cur = goal; vel = 0; } cur = cl(cur, 0, 1.03);
    }
    if (done && cur >= to - .004 && !drops.length && (!pour || extra <= 0)) fin();
  }
  function draw() {
    const G = document.getElementById('wglass'); if (!G) return false; const q = s => G.querySelector(s);
    G.classList.toggle('full', to >= 1 && cur >= .985);
    if (GL()) {
      const y = yOf(cur), w1 = q('.wv.a'), w2 = q('.wv.b'), k = 1 + amp * .9; if (!w1) return true;
      q('.lvl').setAttribute('transform', `translate(0,${y.toFixed(2)})`); w1.setAttribute('transform', `translate(${(T * 29 + amp * Math.sin(T * 9) * 5) % 260},0) scale(1,${k.toFixed(3)})`); w2.setAttribute('transform', `translate(${260 - T * 20 % 260},-7) scale(1,${k.toFixed(3)})`);
      const e = inn(jug), ang = -56 * e; q('.jug').setAttribute('transform', `translate(${(-162 * e).toFixed(2)},${(-378 * Math.min(1, e * 1.12) + 40 * e).toFixed(2)}) rotate(${ang.toFixed(2)} 506 470)`); q('.jw').setAttribute('transform', `rotate(${(-ang).toFixed(2)} 506 470) translate(${(T * 11 % 130).toFixed(1)},${(8 + (1 - e) * 2).toFixed(1)})`);
      const s = q('.strm'); if (run && b > a + 1) { let d = ''; for (let i = 0; i <= 12; i++) { const Y = a + (b - a) * i / 12, z = Math.min(1, (Y - SY) / 60), X = SX - 16 * (1 - (1 - z) * (1 - z)) + Math.sin(Y * .05 - T * 16) * 1.2 * z; d += (i ? 'L' : 'M') + X.toFixed(1) + ',' + Y.toFixed(1); } s.setAttribute('d', d); s.style.opacity = .95; } else s.style.opacity = 0;
      G.querySelectorAll('.bb').forEach((c, i) => { const u = ((T / 5.5 + i * .37) % 1), h = Math.min(1, cur) * 300; c.setAttribute('transform', `translate(${(Math.sin(T + i) * 4).toFixed(1)},${(-u * h).toFixed(1)})`); c.style.opacity = cur < .06 ? 0 : (u < .1 ? u * 5 : u > .75 ? (1 - u) * 2 : .5).toFixed(2); });
    } else {
      const i = q('.gin i'); if (!i) return true; i.style.transform = `translate(${(-(1 - Math.cos(T * .45)) * 5.4 + amp * Math.sin(T * 11) * .8).toFixed(3)}%,${(lvl(cur) + amp * Math.sin(T * 13) * .7).toFixed(3)}%)`;
      const im = G.querySelectorAll('.wdp'); im.forEach((e, n) => { const d = drops[n]; if (!d || d.t < 0) { e.style.opacity = 0; return; } const g = Math.min(1, d.t / .16), f = Math.max(0, d.t - .14) / .48, lv = Math.min(96, lvl(cur)), y = 3 + (lv - 3) * f * f; e.style.opacity = f > .9 ? (1 - f) * 10 : 1; e.style.transform = `translate(${d.x}%,0) rotate(${d.r}deg) scale(${(g * (1 + f * .12)).toFixed(3)},${(g * (1 + f * .3)).toFixed(3)})`; e.style.top = y.toFixed(2) + '%'; });
    }
    return true;
  }
  function loop(t) { if (t - last < 7) { raf = requestAnimationFrame(loop); return; } const dt = cl((t - last) / 1000, 0, .05); last = t; step(dt); if (draw()) raf = requestAnimationFrame(loop); else { raf = 0; cur = to; rest(); fin(); } }
  // Called after every redraw, before the screen shows it.
  const after = () => { if (S.v !== 'water') { if (key) { key = ''; if (!raf) { rest(); fin(); } } return; } draw(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  return { lvl, at, sip, after, get level() { return cur; }, get busy() { return pour || run || jug > 0 || !!drops.length || Math.abs(cur - to) > .001; } };
})();
