// The theme "Koi pond" of Dreamscape. On Today every habit is a koi: until it is done it is a shadow near the bottom, then it comes up in colour.
// Tap the water and the koi swim to your finger.
const Koi = (() => {
  const TAU = Math.PI * 2, N = 15, still = matchMedia('(prefers-reduced-motion:reduce)'), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  /* ten koi. b: body, p: patches [along the body 0 to 1, side -1 to 1, length, width, colour] */
  const KIND = [
    { b: '#fbf4ea', f: '#fff', p: [[.16, 0, .1, .62, '#e4502c'], [.42, .1, .13, .95, '#e4502c'], [.72, -.15, .1, .9, '#dd4526']] },
    { b: '#f0b03a', f: '#ffe2a0', m: 1, p: [[.1, 0, .12, .8, '#ffd77e']] },
    { b: '#fdf8f0', f: '#fff', p: [[.13, 0, .062, .52, '#d93a2a']] },
    { b: '#2b2a33', f: '#dcd6da', p: [[.22, .35, .1, .7, '#ea5a30'], [.4, -.5, .09, .7, '#f7efe4'], [.55, .35, .11, .8, '#ea5a30'], [.76, -.2, .08, .9, '#f7efe4'], [.07, 0, .04, .5, '#f7efe4']] },
    { b: '#8fb0c6', f: '#f6b184', net: 1, p: [[.4, 1.05, .34, .5, '#ec8148'], [.4, -1.05, .34, .5, '#ec8148'], [.1, 0, .09, .7, '#dbe7ec']] },
    { b: '#fbf5ec', f: '#fff', p: [[.18, .15, .11, .8, '#e2492c'], [.52, -.2, .13, .95, '#e2492c'], [.34, .6, .035, .3, '#26252c'], [.46, .5, .03, .28, '#26252c'], [.68, -.5, .04, .34, '#26252c'], [.78, .35, .03, .4, '#26252c']] },
    { b: '#f2a06a', f: '#ffdcbf', net: 1, p: [[.1, 0, .1, .8, '#fbc59b']] },
    { b: '#f7f3f5', f: '#fff', m: 1, p: [[.3, .4, .12, .5, '#f9d5dc'], [.62, -.4, .12, .5, '#f9d5dc']] },
    { b: '#f4c64a', f: '#fff0bd', p: [[.2, -.4, .08, .8, '#2b2a33'], [.44, .4, .1, .8, '#2b2a33'], [.68, -.3, .08, .9, '#2b2a33']] },
    { b: '#e8562f', f: '#ffc3a3', p: [[.08, 0, .06, .7, '#fff1e2'], [.8, 0, .09, 1, '#fff1e2']] },
  ];
  // Half the width of the body at u, 0 nose to 1 tail.
  const wid = u => u < .3 ? .42 + .58 * Math.sin(Math.min(1, u / .3 + .02) * Math.PI / 2) : 1 - .8 * Math.pow((u - .3) / .7, 1.35);
  const ctx0 = {};
  function draw(x, f, t) {
    const L = f.len, W = L * .128, P = f.P, k = KIND[f.kind], up = f.up, sp = f.v / 60;
    // the spine, with a wave that grows towards the tail
    const am = L * (.035 + Math.min(.05, sp * .045)), pts = P.map((p, i) => { const q = P[Math.max(0, i - 1)], r = P[Math.min(N - 1, i + 1)], a = Math.atan2(q[1] - r[1], q[0] - r[0]), u = i / (N - 1), o = Math.sin(f.ph - u * 4.2) * am * Math.pow(u, 1.6) - Math.sin(f.ph) * am * .12 * (1 - u); return [p[0] - Math.sin(a) * o, p[1] + Math.cos(a) * o, a]; });
    const at = (u, v) => { const q = cl(u, 0, 1) * (N - 1), i = Math.min(N - 2, Math.floor(q)), m = q - i, a = pts[i], b = pts[i + 1], X = a[0] + (b[0] - a[0]) * m, Y = a[1] + (b[1] - a[1]) * m, an = Math.atan2(a[1] - b[1], a[0] - b[0]), w = v * wid(cl(u, 0, 1)) * W, ex = u < 0 ? -u * L : u > 1 ? (1 - u) * L : 0; return [X - Math.sin(an) * w + Math.cos(an) * ex, Y + Math.cos(an) * w + Math.sin(an) * ex]; };
    const line = l => { x.beginPath(); l.forEach((p, i) => { if (!i) return x.moveTo(p[0], p[1]); const q = l[i - 1]; x.quadraticCurveTo(q[0], q[1], (q[0] + p[0]) / 2, (q[1] + p[1]) / 2); }); };
    const S = []; for (let i = 0; i <= 18; i++) S.push(at(i / 18, 1)); for (let i = 18; i >= 0; i--) S.push(at(i / 18, -1)); const nose = at(-.022, 0);
    const body = () => { x.beginPath(); x.moveTo(nose[0], nose[1]); for (let i = 0; i < S.length; i++) { const q = S[(i + 1) % S.length]; x.quadraticCurveTo(S[i][0], S[i][1], i === S.length - 1 ? nose[0] : (S[i][0] + q[0]) / 2, i === S.length - 1 ? nose[1] : (S[i][1] + q[1]) / 2); } x.closePath(); };
    const tail = pts[N - 1], ta = pts[N - 1][2] + Math.PI + Math.sin(f.ph - 4.9) * .42, fan = (l, sprd) => { const e = (a, r) => [tail[0] + Math.cos(ta + a) * r, tail[1] + Math.sin(ta + a) * r], a1 = e(sprd, l), a2 = e(-sprd, l), n1 = e(0, l * .5), c1 = e(sprd * 1.25, l * .5), c2 = e(-sprd * 1.25, l * .5); x.beginPath(); x.moveTo(tail[0], tail[1]); x.quadraticCurveTo(c1[0], c1[1], a1[0], a1[1]); x.quadraticCurveTo(e(sprd * .3, l * .74)[0], e(sprd * .3, l * .74)[1], n1[0], n1[1]); x.quadraticCurveTo(e(-sprd * .3, l * .74)[0], e(-sprd * .3, l * .74)[1], a2[0], a2[1]); x.quadraticCurveTo(c2[0], c2[1], tail[0], tail[1]); x.closePath(); };
    const fin = (u, sd, l, w, o) => { const b = at(u, sd * .82), i = Math.round(u * (N - 1)), a = pts[i][2] + Math.PI - sd * (o + Math.sin(f.ph * .55 + u * 5) * .13), tip = [b[0] + Math.cos(a) * l, b[1] + Math.sin(a) * l], n = [-Math.sin(a), Math.cos(a)], c = q => [b[0] + Math.cos(a) * l * .62 + n[0] * w * q, b[1] + Math.sin(a) * l * .62 + n[1] * w * q]; x.beginPath(); x.moveTo(b[0], b[1]); const g = c(1), h = c(-1); x.bezierCurveTo(b[0] + n[0] * w * .3, b[1] + n[1] * w * .3, g[0], g[1], tip[0], tip[1]); x.bezierCurveTo(h[0], h[1], b[0] - n[0] * w * .3, b[1] - n[1] * w * .3, b[0], b[1]); x.closePath(); return [b, tip, n]; };
    const FN = [[.27, 1, L * .2, L * .068, .95], [.27, -1, L * .2, L * .068, .95], [.56, 1, L * .1, L * .036, .62], [.56, -1, L * .1, L * .036, .62]];
    // shadow on the bottom
    x.save(); x.translate(L * .1, L * .17); x.fillStyle = '#021a1c'; x.globalAlpha = .1 + .1 * up; body(); x.fill(); fan(L * .27, .5); x.fill(); FN.slice(0, 2).forEach(q => { fin(...q); x.fill(); }); x.restore();
    if (up < .98) { x.save(); x.globalAlpha = .34 * (1 - up); x.fillStyle = '#04262b'; body(); x.fill(); fan(L * .27, .5); x.fill(); FN.forEach(q => { fin(...q); x.fill(); }); x.restore(); }
    if (up < .02) return;
    x.save(); x.globalAlpha = up; x.lineCap = 'round';
    // fins
    const ga = x.globalAlpha; FN.forEach(q => { const [b, tip, n] = fin(...q); x.globalAlpha = ga * .62; x.fillStyle = k.f; x.fill(); x.globalAlpha = ga * .5; x.strokeStyle = k.b === '#2b2a33' ? '#8d8790' : '#fff'; x.lineWidth = Math.max(.5, L * .004); x.beginPath(); for (let i = -2; i <= 2; i++) { x.moveTo(b[0], b[1]); x.lineTo(tip[0] + (b[0] - tip[0]) * .12 * Math.abs(i) + n[0] * q[3] * .3 * i, tip[1] + (b[1] - tip[1]) * .12 * Math.abs(i) + n[1] * q[3] * .3 * i); } x.stroke(); });
    fan(L * .3, .5); x.globalAlpha = ga * .66; x.fillStyle = k.f; x.fill(); x.globalAlpha = ga * .45; x.strokeStyle = '#fff'; x.beginPath(); for (let i = -3; i <= 3; i++) { x.moveTo(tail[0], tail[1]); x.lineTo(tail[0] + Math.cos(ta + i * .14) * L * (.17 + .025 * Math.abs(i)), tail[1] + Math.sin(ta + i * .14) * L * (.17 + .025 * Math.abs(i))); } x.stroke(); x.globalAlpha = ga;
    body(); x.fillStyle = k.b; x.fill(); x.save(); body(); x.clip();
    for (const [u, v, l, w, c] of k.p) { x.beginPath(); for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU, r = 1 + .13 * Math.sin(a * 3 + u * 30) + .08 * Math.sin(a * 5 + v * 9), q = at(u + Math.cos(a) * l * r, v + Math.sin(a) * w * r); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); } x.closePath(); x.fillStyle = c; x.fill(); }
    // scales, a soft edge and a light along the back
    x.strokeStyle = k.b === '#2b2a33' ? '#ffffff' : '#5a2a10'; x.globalAlpha = ga * (k.net ? .3 : .11); x.lineWidth = Math.max(.5, L * .0045); x.beginPath(); for (let i = 0; i < 15; i++) for (let j = -2; j <= 2; j++) { const u = .24 + i * .048, v = j * .4 + (i % 2 ? .2 : 0), a = at(u, v - .2), b = at(u + .034, v), c = at(u, v + .2); x.moveTo(a[0], a[1]); x.quadraticCurveTo(b[0], b[1], c[0], c[1]); } x.stroke();
    x.globalAlpha = ga * .16; x.strokeStyle = '#3a1c18'; x.lineWidth = W * .5; body(); x.stroke(); x.lineWidth = W * .22; x.stroke();
    x.globalAlpha = ga * (k.m ? .6 : .38); x.strokeStyle = '#fff'; x.lineWidth = W * .22; line([.1, .25, .4, .55, .7, .85].map(u => at(u, -.3))); x.stroke(); x.restore();
    // the fin on the back, the eyes
    line([.33, .42, .52, .62, .7].map((u, i) => at(u, Math.sin(f.ph - u * 4) * .12 * i))); x.globalAlpha = ga * .75; x.strokeStyle = k.f; x.lineWidth = W * .17; x.stroke();
    x.globalAlpha = ga; x.fillStyle = '#1c1a20'; for (const s of [-1, 1]) { const e = at(.085, s * .74); x.beginPath(); x.arc(e[0], e[1], W * .105, 0, TAU); x.fill(); }
    x.restore();
  }
  /* a lily pad for every habit. Its lotus opens when the habit is done, and tapping the pad ticks it */
  const LOT = [['#ffe9ef', '#ee8fae'], ['#fff6e2', '#eec27a'], ['#ece4ff', '#a08be0'], ['#ffe6da', '#ee8d6c']], SP = {};
  const petal = (x, r, w, a) => { x.save(); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(w, -r * .3, w * .95, -r * .75, 0, -r); x.bezierCurveTo(-w * .95, -r * .75, -w, -r * .3, 0, 0); x.fill(); x.globalAlpha = .35; x.lineWidth = 1; x.stroke(); x.globalAlpha = 1; x.restore(); };
  const sprite = (k, f) => SP[k] || (SP[k] = (() => { const c = document.createElement('canvas'); c.width = c.height = 240; const q = c.getContext('2d'); q.translate(120, 120); f(q); return c; })());
  const padS = i => sprite('p' + i % 3, q => { const g = q.createRadialGradient(0, 0, 10, 0, 0, 108); g.addColorStop(0, ['#6fa56c', '#5f9a72', '#7aa863'][i % 3]); g.addColorStop(1, ['#2f6b4e', '#2a6457', '#3d7048'][i % 3]); q.rotate(i * 1.3 + .4); q.fillStyle = g; q.beginPath(); q.moveTo(8, 0); q.arc(0, 0, 108, .16, TAU - .16); q.closePath(); q.fill(); q.strokeStyle = '#d9efc2'; q.globalAlpha = .28; q.lineWidth = 2; for (let j = 1; j < 12; j++) { const a = .16 + j * (TAU - .32) / 12; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(a) * 98, Math.sin(a) * 98); q.stroke(); } q.globalAlpha = .5; q.beginPath(); q.arc(0, 0, 106, .18, TAU - .18); q.stroke(); });
  const lotS = i => sprite('l' + i % 4, q => { const [a, b] = LOT[i % 4]; q.strokeStyle = b; for (const [n, r, w, o] of [[10, 104, 27, 0], [9, 82, 23, .3], [7, 58, 18, .1]]) { const g = q.createRadialGradient(0, 0, 8, 0, 0, r); g.addColorStop(0, b); g.addColorStop(.55, a); g.addColorStop(1, a); q.fillStyle = g; for (let j = 0; j < n; j++) petal(q, r, w, o + j * TAU / n); } q.fillStyle = '#f2b632'; q.beginPath(); q.arc(0, 0, 17, 0, TAU); q.fill(); q.fillStyle = '#ffe79a'; for (let j = 0; j < 9; j++) { q.beginPath(); q.arc(Math.cos(j * .7) * 10, Math.sin(j * .7) * 10, 2.6, 0, TAU); q.fill(); } });
  const budS = i => sprite('b' + i % 4, q => { const [a, b] = LOT[i % 4]; q.fillStyle = b; q.strokeStyle = a; for (let j = 0; j < 6; j++) petal(q, 86, 32, j * TAU / 6); q.fillStyle = a; for (let j = 0; j < 5; j++) petal(q, 54, 20, .4 + j * TAU / 5); });
  const spot = (i, n) => { const r = Math.min(w * .054, h * .118), u = (i + .5) / n; return [w * (.05 + .9 * u), h * (i % 2 ? .64 : .845), r]; };
  function lilies(t) {
    F.forEach((f, i) => { const [X, Y, r] = spot(i, F.length), o = cl(f.up, 0, 1), e = 1 - Math.pow(1 - o, 3), wob = still.matches ? 0 : Math.sin(t / 1900 + i * 1.7), hot = tip === i ? 1.06 : 1;
      x.save(); x.translate(X + wob * 1.6, Y + Math.cos(t / 2300 + i) * 1.4); x.rotate(wob * .03); x.fillStyle = '#021a1c'; x.globalAlpha = .28; x.beginPath(); x.ellipse(r * .16, r * .24, r, r * .96, 0, 0, TAU); x.fill(); x.globalAlpha = 1;
      const s = r * 1.11 * hot; x.drawImage(padS(i), -s, -s, s * 2, s * 2); if (o < .9) { const b = r * .36 * (1 - o); x.globalAlpha = 1 - o; x.drawImage(budS(i), -b, -b, b * 2, b * 2); x.globalAlpha = 1; }
      if (o > .02) { const l = r * (.25 + .72 * e); x.globalAlpha = Math.min(1, o * 2.5); x.rotate((1 - e) * -.9); x.drawImage(lotS(i), -l, -l, l * 2, l * 2); } x.restore(); });
  }
  const pad1 = (X, Y) => W0 ? F.findIndex((f, i) => { const s = spot(i, F.length); return Math.hypot(X - s[0], Y - s[1]) < s[2] * 1.1; }) : -1;
  // Two small lanterns on the water in the evening.
  function lamps(t) {
    [[.41, .3, 0], [.73, .46, 2]].forEach(([u, v, p]) => { const X = w * u + (still.matches ? 0 : Math.sin(t / 3100 + p) * 5), Y = h * v + Math.cos(t / 2700 + p) * 3, k = 1 + (still.matches ? 0 : Math.sin(t / 640 + p) * .025), r = h * .5 * k, g = x.createRadialGradient(X, Y, 2, X, Y, r); g.addColorStop(0, 'rgba(255,196,104,.62)'); g.addColorStop(.3, 'rgba(250,160,80,.27)'); g.addColorStop(1, 'rgba(240,140,70,0)'); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over';
      const s = Math.max(7, h * .038); x.save(); x.translate(X, Y); x.rotate(.18 + p * .2 + Math.sin(t / 3700 + p) * .05); x.fillStyle = '#8a4a1c'; x.beginPath(); x.roundRect(-s * 1.12, -s * 1.12, s * 2.24, s * 2.24, s * .4); x.fill(); x.fillStyle = '#ffd98a'; x.beginPath(); x.roundRect(-s * .9, -s * .9, s * 1.8, s * 1.8, s * .3); x.fill(); x.fillStyle = '#fffbe6'; x.beginPath(); x.arc(0, 0, s * .42, 0, TAU); x.fill(); x.restore(); });
  }
  const night = () => { if (set().tod) return tod() === 'night'; const n = new Date().getHours(); return n >= 18 || n < 6; };
  let W0 = false, tap = null;
  /* the water: one clock for whichever pond is on the screen */
  let C = null, x, F = [], R = [], food = null, w = 0, h = 0, z = 1, last = 0, run = 0, slow = 0, tip = -1, key = '';
  const mk = (i, o) => { const a = Math.random() * TAU, X = w * (.2 + .6 * Math.random()), Y = h * (.3 + .5 * Math.random()), len = o.size * (.86 + (i * 37 % 10) / 28); return { i, kind: i % 10, name: o.names?.[i], on: o.on[i], up: o.on[i] ? 1 : 0, len, a, v: 20, ph: Math.random() * 9, w: Math.random() * 99, P: Array.from({ length: N }, (_, j) => [X - Math.cos(a) * j * len / (N - 1), Y - Math.sin(a) * j * len / (N - 1)]) }; };
  const ring = (X, Y, n = 3, s = 1) => { for (let i = 0; i < n; i++) R.push({ x: X, y: Y, t: -i * .22, s }); if (R.length > 40) R.splice(0, R.length - 40); };
  function move(f, dt) {
    const p = f.P[0], M = Math.min(w, h) * .2, up0 = f.up; f.w += dt; f.up = cl(f.up + (f.on ? 1 : -1) * dt * .9, 0, 1); if (f.on && up0 < .3 && f.up >= .3) { if (W0) { const s = spot(f.i, F.length); ring(s[0], s[1], 3, .9); } else ring(p[0], p[1], 3, .9); }
    let turn = Math.sin(f.w * .31 + f.i * 2.1) * .5 + Math.sin(f.w * .83 + f.i) * .28, want = f.on ? 24 + 9 * Math.sin(f.w * .4 + f.i) : 12;
    const to = (X, Y, g) => { let d = Math.atan2(Y - p[1], X - p[0]) - f.a; d = Math.atan2(Math.sin(d), Math.cos(d)); turn += cl(d, -1.4, 1.4) * g; };
    const out = Math.max(M - p[0], p[0] - (w - M), M - p[1], p[1] - (h - M)); if (out > 0) to(w / 2, h / 2, 1.1 * Math.min(1.6, out / M + .35));
    if (food && f.on) { const d = Math.hypot(food.x - p[0], food.y - p[1]); if (d > f.len * .45) { to(food.x, food.y, 2.4); want = 46 + Math.min(80, d * .4); } else want = 14; }
    for (const g of F) if (g !== f) { const dx = p[0] - g.P[3][0], dy = p[1] - g.P[3][1], d = Math.hypot(dx, dy), n = f.len * .75; if (d < n && d > 1) to(p[0] + dx, p[1] + dy, .8 * (1 - d / n)); }
    f.v += (want * (f.len / 110) - f.v) * Math.min(1, dt * 1.8); const tm = cl(f.v / (f.len * .4), .3, 2.1); f.a += cl(turn, -tm, tm) * dt; f.ph += dt * (2.6 + f.v * .075);
    p[0] += Math.cos(f.a) * f.v * dt; p[1] += Math.sin(f.a) * f.v * dt; const sg = f.len / (N - 1); for (let i = 1; i < N; i++) { const a = f.P[i - 1], b = f.P[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; b[0] = a[0] + dx / d * sg; b[1] = a[1] + dy / d * sg; }
  }
  function paint(t) {
    x.setTransform(z, 0, 0, z, 0, 0); x.clearRect(0, 0, w, h); if (W0 && night()) lamps(t); [...F].sort((a, b) => a.up - b.up).forEach(f => draw(x, f, t)); if (W0) lilies(t);
    x.lineWidth = 1.6; for (const r of R) { if (r.t < 0) continue; const q = r.t / 1.9; x.strokeStyle = `rgba(240,252,250,${(.62 * (1 - q) * (1 - q)).toFixed(3)})`; x.beginPath(); x.ellipse(r.x, r.y, (6 + 92 * q) * r.s, (5 + 82 * q) * r.s, 0, 0, TAU); x.stroke(); }
    const f = F[tip]; if (f && f.name) { const p = W0 ? spot(f.i, F.length) : f.P[3]; x.font = '500 14px Fig,sans-serif'; const tw = x.measureText(f.name).width + 22, X = cl(p[0] - tw / 2, 6, w - tw - 6), Y = Math.max(6, W0 ? p[1] - p[2] - 32 : p[1] - f.len * .42 - 14); x.fillStyle = 'rgba(253,247,236,.96)'; x.beginPath(); x.roundRect(X, Y, tw, 28, 14); x.fill(); x.fillStyle = '#17383c'; x.textBaseline = 'middle'; x.fillText(f.name, X + 11, Y + 15); }
  }
  function size() { const r = C.getBoundingClientRect(); if (!r.width || Math.abs(r.width - w) < 1 && Math.abs(r.height - h) < 1 && C.width === Math.round(w * z)) return false; const ow = w, oh = h; w = r.width; h = r.height; C.width = Math.round(w * z); C.height = Math.round(h * z); if (ow) F.forEach(f => { const dx = f.P[0][0] * (w / ow - 1), dy = f.P[0][1] * (h / oh - 1); f.P.forEach(p => { p[0] += dx; p[1] += dy; }); }); return true; }
  function tick(t) {
    if (!C || !C.isConnected) { run = 0; C = null; return; } requestAnimationFrame(tick); if (t - last < 7) return; if (document.hidden || C.offsetParent === null && !C.closest('#intro')) { last = t; return; }
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; const a = performance.now(); if (food && (food.t -= dt) <= 0) food = null; F.forEach(f => move(f, dt)); R.forEach(r => { r.t += dt; }); R = R.filter(r => r.t < 1.9); paint(t);
    // A slower laptop gets a lighter picture rather than a jumpy one.
    slow = slow * .95 + (performance.now() - a) * .05; if (slow > 9 && z > 1) { z = 1; w = 0; const k = F; size(); F = k; }
  }
  // Puts a pond on a canvas. o: { on: [is it done?], names, size }
  function pond(c, o) {
    if (!c) return; const k = c.id + o.on.length; W0 = !!o.tap; tap = o.tap; if (C !== c || key !== k) { C = c; x = c.getContext('2d'); key = k; z = Math.min(2, devicePixelRatio || 1); w = h = 0; R = []; food = null; tip = -1; size(); o.size ||= cl(Math.min(w * .125, h * .34), 74, 150); F = o.on.map((_, i) => mk(i, o)); for (let i = 0; i < 90; i++) F.forEach(f => move(f, .05)); R = []; F.forEach(f => { f.up = f.on ? 1 : 0; }); wire(c); }
    else size(); F.forEach((f, i) => { f.on = o.on[i]; f.name = o.names?.[i]; if (still.matches) f.up = f.on ? 1 : 0; });
    if (still.matches) return paint(0); if (!run) { run = 1; last = performance.now(); requestAnimationFrame(tick); }
  }
  function wire(c) {
    if (c.dataset.wired) return; c.dataset.wired = 1; const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('pointerdown', e => { const [X, Y] = at(e), i = pad1(X, Y); if (i >= 0) return tap(i); food = { x: X, y: Y, t: 4.5 }; ring(X, Y, 4, 1); });
    c.addEventListener('pointermove', e => { const [X, Y] = at(e); tip = pad1(X, Y); c.style.cursor = tip >= 0 ? 'pointer' : 'default'; if (!W0) tip = F.findIndex(f => f.P.some((p, i) => i % 3 === 0 && Math.hypot(p[0] - X, p[1] - Y) < f.len * .15)); if (still.matches) paint(0); }); c.addEventListener('pointerleave', () => { tip = -1; if (still.matches) paint(0); });
  }
  let line = -1, shown = '';
  const float = t => `<img class="flt" src="koi/f-${t}.webp" alt="" draggable="false">`;
  const garden = s => {
    const l = habits().slice(0, 10), on = l.filter(t => tv(t, s)), t = pondKey(); if (shown !== s) line = ((gap('2027-01-01', s) + 60) % LINES.length + LINES.length) % LINES.length; shown = s;
    return `<div class="scn pnd${night() ? ' nite' : ''}" style="background-image:url(koi/w-${t}.webp)"><canvas id="pond" data-own="1" aria-hidden="true"></canvas>${float(t)}<div class="sct"><b>${fmt(s, { weekday: 'long' })}</b>${btn('line', '', LINES[line], 'ln', 'aria-label="Another little line"')}</div><p class="blm">${on.length ? on.length === l.length ? 'Every lotus is open' : `${on.length} of ${l.length} lotuses are open` : 'Tap a lily pad to make it bloom'}</p></div>`;
  };
  const cover = () => `<div class="gcv pnd" style="background-image:url(koi/w-${pondKey()}.webp)"><canvas id="pond0" data-own="1" aria-hidden="true"></canvas>${float(pondKey())}<p class="g27">${S.d.slice(0, 4)}</p><h1 style="--len:${Math.max(1, owner().length / 12)}"><em>${esc(owner())}</em><span>Journal</span></h1>${Stage.lockUp()}<p class="keep">${Stage.hello()}<small>Keep out. This one is mine.</small></p></div>`;
  const after = () => { if (!KOI()) return; const c = $('pond'); if (c) { const l = habits().slice(0, 10); pond(c, { on: l.map(t => !!tv(t, S.d)), names: l.map(t => t.t), tap: i => { const t = habits()[i]; if (!t) return; JR.act.habit(t.k); JR.render(); } }); } };
  return { garden, cover, after, pond, next: () => { line = (line + 1) % LINES.length; }, drop: (X, Y) => { food = { x: X, y: Y, t: 3 }; ring(X, Y, 4, 2.2); }, get fish() { return F; } };
})();
