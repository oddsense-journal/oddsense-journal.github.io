// The dancer on the Dance page: cut-out pieces joined at the shoulders, elbows, hips and knees, moving on the beat.
// She sways while you read. When you have danced, or when you tap the floor, she does the whole routine.
const Dance = (() => {
  const TAU = Math.PI * 2, RAD = Math.PI / 180, still = matchMedia('(prefers-reduced-motion:reduce)'), BEAT = .56, cl = (v, a, b) => v < a ? a : v > b ? b : v, r = n => { const v = Math.sin(n * 91.7 + 47.3) * 43758.5453; return v - Math.floor(v); };
  let C = null, x, w = 0, h = 0, z = 1, last = 0, run = 0, T = 0, amp = 0, until = 0, was = null, SP = {}, spk = [], sk = 0, skv = 0, bn = 0, bnv = 0, px = 0, note = null;
  /* the pieces, drawn once. Points go round the shape; the joint is at 0,0 */
  const skin = '#e0a878', hair = '#5d3d31', red = '#c23a55', pink = '#e9a5c0';
  const E = (rx, ry, cx = 0, cy = 0, n = 22) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * TAU) * rx, cy + Math.sin(i / n * TAU) * ry]);
  const limb = (l, a, b) => [...Array.from({ length: 6 }, (_, i) => { const q = Math.PI + i / 5 * Math.PI; return [Math.cos(q) * a, Math.sin(q) * a * .8]; }), [b, l], ...Array.from({ length: 5 }, (_, i) => { const q = i / 4 * Math.PI; return [Math.cos(q) * b, l + Math.sin(q) * b * .8]; })];
  const PART = { ua: [limb(33, 8, 6.5), skin], fa: [limb(33, 6.5, 5), skin], th: [limb(42, 10, 7.5), skin], sh: [limb(40, 7.5, 5), skin], shoe: [[[-7, -7], [6, -7], [9, 1], [9, 9], [-15, 9], [-15, 4], [-7, 0]], red], top: [[[-20, -52], [-9, -56], [9, -56], [20, -52], [18, -22], [15, 4], [-15, 4], [-18, -22]], red], neck: [[[-6, -8], [6, -8], [7, 8], [-7, 8]], skin], hairb: [E(26, 27, 0, -24), hair], bun: [E(14, 13.5), hair], face: [E(18.5, 20, 0, -19), skin] };
  function sprite(id) {
    const g = GL(), k = id + g; if (SP[k]) return SP[k]; const [P, c] = PART[id], q = 5, R = 74, cv = document.createElement('canvas'); cv.width = cv.height = R * 2 * q; const v = cv.getContext('2d'); v.scale(q, q); v.translate(R, R - (id === 'th' || id === 'sh' || id === 'ua' || id === 'fa' ? 20 : 0)); const oy = id === 'th' || id === 'sh' || id === 'ua' || id === 'fa' ? 20 : 0, mx = P.reduce((a, p) => a + p[0], 0) / P.length, my = P.reduce((a, p) => a + p[1], 0) / P.length;
    // the outline, sampled closely so that its edge can be torn
    const L = []; P.forEach((p, i) => { const o = P[(i + 1) % P.length], d = Math.hypot(o[0] - p[0], o[1] - p[1]), n = Math.max(1, Math.round(d / 1.7)); for (let j = 0; j < n; j++) L.push([p[0] + (o[0] - p[0]) * j / n, p[1] + (o[1] - p[1]) * j / n]); });
    const path = (o, j) => { v.beginPath(); L.forEach((p, i) => { const a = L[(i + L.length - 2) % L.length], b = L[(i + 2) % L.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = o + (r(i * 3 + id.length * 7 + j) - .5) * j; v[i ? 'lineTo' : 'moveTo'](p[0] + (b[1] - a[1]) / d * e, p[1] - (b[0] - a[0]) / d * e); }); v.closePath(); };
    if (g) { const G = v.createLinearGradient(0, my - 34, 0, my + 34), m = { [skin]: ['#ffd9dc', '#d79aae'], [hair]: ['#c46f9c', '#8a4a86'], [red]: ['#ff86ac', '#d8487e'], [pink]: ['#ffc2dd', '#e277ab'] }[c]; G.addColorStop(0, m[0]); G.addColorStop(1, m[1]); path(0, 0); v.fillStyle = G; v.fill(); v.lineWidth = 1.3; v.strokeStyle = '#ffeef6'; v.stroke(); }
    else {
      v.shadowColor = 'rgba(40,16,40,.42)'; v.shadowBlur = 10; v.shadowOffsetY = 7; path(id === 'face' ? 0 : 2.1, id === 'face' ? .5 : 1.9); v.fillStyle = id === 'face' ? c : '#fbf3e6'; v.fill(); v.shadowColor = '#0000'; path(0, .7); v.fillStyle = c; v.fill(); v.save(); v.clip(); for (let i = 0; i < 900; i++) { v.globalAlpha = .05 + r(i) * .07; v.fillStyle = i % 2 ? '#fff' : '#3a1420'; v.fillRect(mx + (r(i + 2000) - .5) * 104, my + (r(i + 4000) - .5) * 96, .6 + r(i + 9) * 2.4, .5); } v.restore();
    }
    if (id === 'face') { v.globalAlpha = 1; v.strokeStyle = '#4a2a26'; v.lineWidth = 1.5; v.lineCap = 'round'; for (const s of [-1, 1]) { v.beginPath(); v.arc(s * 7.5, -19, 2.9, .15 * Math.PI, .85 * Math.PI); v.stroke(); } v.beginPath(); v.arc(0, -13.5, 4, .16 * Math.PI, .84 * Math.PI); v.stroke(); v.fillStyle = '#e8788c'; v.globalAlpha = .5; for (const s of [-1, 1]) { v.beginPath(); v.ellipse(s * 11.5, -13, 3.2, 2.2, 0, 0, TAU); v.fill(); } }
    return SP[k] = { cv, R, oy };
  }
  /* eight counts. x, lean, head, then arm and forearm, thigh and shin for each side, and how high she jumps */
  const J = ['x', 'ln', 'hd', 'ul', 'fl', 'ur', 'fr', 'tl', 'sl', 'tr', 'sr', 'up'], REST = [0, 0, 0, 16, -12, -16, 12, 7, 0, -7, 0, 0];
  const flip = p => [-p[0], -p[1], -p[2], -p[5], -p[6], -p[3], -p[4], -p[9], -p[10], -p[7], -p[8], p[11]];
  const a1 = [-18, -7, 9, 44, -108, -152, -22, 5, 0, -26, 16, 0], a2 = [0, 0, 0, 148, 18, -148, -18, 25, -4, -25, 4, 20], a3 = [0, 0, -3, 58, -128, -58, 128, 42, -58, -42, 58, 0], a4 = [-10, -11, 12, 98, 10, -88, -26, 3, 0, -78, 12, 0], a5 = [12, 8, -9, 36, 74, -166, 4, 20, -14, -11, 0, 0];
  const SET = [a1, flip(a1), a3, a2, a4, flip(a4), a5, flip(a5)], SWAY = [[-7, -3, 5, 26, -34, -12, 22, 9, -4, -10, 9, 0], [7, 3, -5, 12, -22, -26, 34, 10, -9, -9, 4, 0]];
  const snap = u => { const v = cl(u / .62, 0, 1), c = 1.5; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); }, soft = u => .5 - .5 * Math.cos(cl(u, 0, 1) * Math.PI);
  const from = (L, b, j, e) => { const n = Math.floor(b), u = b - n, m = L.length, q = L[((n - 1) % m + m) % m][j], p = L[((n % m) + m) % m][j]; return q + (p - q) * e(u); };
  const LAG = { fl: .1, fr: .1, hd: .08, ul: .03, ur: .03, sl: .04, sr: .04 };
  const pose = b => { const p = {}; J.forEach((k, j) => { const d = LAG[k] || 0, i = from(SWAY, b / 2 - d, j, soft); let v = from(SET, b - d, j, snap); if (k === 'up') { const n = Math.floor(b), u = b - n, H = SET[((n % 8) + 8) % 8][11]; v = H * Math.sin(cl(u / .7, 0, 1) * Math.PI); } p[k] = i + (v - i) * amp; }); return p; };
  const at = (id, X, Y, a, sx = 1, sy = 1) => { const s = sprite(id); x.save(); x.translate(X, Y); x.rotate(a * RAD); x.scale(sx, sy); x.drawImage(s.cv, -s.R, -s.R + s.oy, s.R * 2, s.R * 2); x.restore(); };
  const end = (X, Y, a, l) => [X - Math.sin(a * RAD) * l, Y + Math.cos(a * RAD) * l];
  // The skirt is cut again for every frame: its two corners lie over the thighs, and the hem hangs between them.
  function skirt(p) {
    const L = p.ln * RAD, W = (X, Y) => [X * Math.cos(L) - Y * Math.sin(L), X * Math.sin(L) + Y * Math.cos(L)], q = (a, b, c, u) => [0, 1].map(i => (1 - u) * (1 - u) * a[i] + 2 * u * (1 - u) * b[i] + u * u * c[i]);
    const side = (e, t) => { const a = t * RAD, out = Math.max(0, -e * t), lift = cl(out / 60, 0, 1), dx = -Math.sin(a), dy = Math.cos(a), nx = e * dy, ny = -e * dx, off = 15 + 19 * (1 - lift) + p.up * .35, l = 37 - 2 * lift, sw = -Math.sin(sk * RAD) * 26 * (1 - lift * .7); return { c: [e * 9 + dx * l + nx * off + sw, 4 + dy * l + ny * off - p.up * .5], h: [e * 9 + dx * 8 + nx * 14, 4 + dy * 8 + ny * 14] }; };
    const l = side(-1, p.tl), r1 = side(1, p.tr), w0 = W(-16, -5), w1 = W(16, -5), low = Math.max(l.c[1], r1.c[1]), mid = [(l.c[0] + r1.c[0]) / 2, low + 9 + (low - Math.min(l.c[1], r1.c[1])) * .22], P = [], n = 16;
    for (let i = 0; i <= n; i++) P.push(q(w0, l.h, l.c, i / n)); const H = []; for (let i = 0; i <= 48; i++) { const u = i / 48, a = q(l.c, mid, r1.c, u); a[1] += Math.abs(Math.sin(u * Math.PI * 5)) * 5 - 2; H.push(a); } P.push(...H); for (let i = n; i >= 0; i--) P.push(q(w1, r1.h, r1.c, i / n));
    const g = GL(), path = (j = 0) => { x.beginPath(); P.forEach((a, i) => x[i ? 'lineTo' : 'moveTo'](a[0] + (r(i * 3) - .5) * j, a[1] + (r(i * 5 + 2) - .5) * j)); x.closePath(); }; x.lineJoin = 'round';
    if (g) { const G = x.createLinearGradient(0, -8, 0, 46); G.addColorStop(0, '#ffc2dd'); G.addColorStop(1, '#e277ab'); path(); x.fillStyle = G; x.fill(); x.lineWidth = 1.3; x.strokeStyle = '#ffeef6'; x.stroke(); }
    else { x.save(); x.shadowColor = 'rgba(40,16,40,.4)'; x.shadowBlur = 3 * z; x.shadowOffsetY = 2 * z; path(1.2); x.lineWidth = 4.4; x.strokeStyle = '#fbf3e6'; x.stroke(); x.restore(); path(.5); x.fillStyle = pink; x.fill(); }
    // a few folds, from the waist to the hem
    x.lineCap = 'round'; x.lineWidth = 1.3; x.strokeStyle = g ? '#ffffff66' : '#b9688c66'; for (const u of [.2, .4, .6, .8]) { const a = q(l.c, mid, r1.c, u), b = [w0[0] + (w1[0] - w0[0]) * u, w0[1] + (w1[1] - w0[1]) * u + 9]; x.beginPath(); x.moveTo(b[0], b[1]); x.quadraticCurveTo(b[0] + (a[0] - b[0]) * .3, b[1] + (a[1] - b[1]) * .6, a[0], a[1] - 4); x.stroke(); }
  }
  function dancer(b, dt) {
    const p = pose(b), leg = (t, s, X) => { const k = end(X, 4, t, 40), f = end(k[0], k[1], t + s, 40); return [k, f]; }, l = leg(p.tl, p.sl, -9), q = leg(p.tr, p.sr, 9), low = Math.max(l[1][1], q[1][1]) + 9, U = h / 330;
    // the skirt and the bun follow a moment later
    const v = (p.x - px) / Math.max(dt, .008); px = p.x; skv += ((-cl(v * .1, -16, 16) - sk) * 90 - skv * 11) * dt; sk += skv * dt; bnv += ((-cl(v * .12, -16, 16) + p.hd - bn) * 130 - bnv * 11) * dt; bn += bnv * dt;
    x.save(); x.translate(w / 2, h * .915); x.scale(U, U); const sh = 1 - p.up / 60; x.globalAlpha = .3; x.fillStyle = '#1c0b2c'; x.beginPath(); x.ellipse(p.x, 4, 48 * sh, 8 * sh, 0, 0, TAU); x.fill(); x.globalAlpha = 1; x.translate(p.x, -low - p.up);
    for (const [X, t, s, [k, f]] of [[-9, p.tl, p.sl, l], [9, p.tr, p.sr, q]]) { at('th', X, 4, t); at('sh', k[0], k[1], t + s); at('shoe', f[0], f[1], (t + s) * .8, X < 0 ? 1 : -1); }
    skirt(p); x.save(); x.rotate(p.ln * RAD); const S1 = [-17, -47], S2 = [17, -47]; at('neck', 0, -58, p.hd * .4); at('top', 0, 0, 0);
    x.save(); x.translate(0, -62); x.rotate(p.hd * RAD); at('hairb', 0, 0, 0); at('face', 0, 0, 0); at('bun', 17, -47, bn * .9); x.restore();
    for (const [X, u, f] of [[S1, p.ul, p.fl], [S2, p.ur, p.fr]]) { const e = end(X[0], X[1], u, 31); at('fa', e[0], e[1], u + f); at('ua', X[0], X[1], u); }
    x.restore(); x.restore();
  }
  function stage(b) {
    const n = Math.floor(b), u = b - n, F = h * .58, hit = Math.pow(1 - u, 2);
    // squares of the floor light up on the beat
    for (let j = 0; j < 2; j++) for (let i = 0; i < 7; i++) { const cx = Math.floor((r(i * 7 + (n - j) * 13) - .5) * w / 42), cy = Math.floor(r(i * 11 + (n - j) * 5) * (h - F) / 28), a = (j ? .3 * (1 - u) : .3 + .3 * hit) * (.25 + .75 * amp); x.globalAlpha = a; x.fillStyle = ['#fff3b8', '#ffd0e6', '#d6ccff'][(i + n) % 3]; const Y = h - (cy + 1) * 28, off = Math.abs(cx * 42 + 21); if (Y < h * .86 && off > w * .2 && off < w * .43) continue; x.fillRect(w / 2 + cx * 42, Math.max(F, Y), 42, 28 - Math.max(0, F - Y)); }
    // light from the mirror ball
    x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const a = i * .7 + T * .32, X = w * (.5 + .62 * Math.sin(a + r(i) * 3)), Y = h * (.08 + .86 * r(i + 30)); x.globalAlpha = (.07 + .13 * amp) * (.5 + .5 * Math.sin(T * 1.7 + i)); x.fillStyle = i % 2 ? '#ffe9f6' : '#fff5cf'; x.beginPath(); x.ellipse(X, Y, 12, 7.5, -.35, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over';
    // notes drift up from the speakers
    if (note?.complete && note.naturalWidth) for (let i = 0; i < 4; i++) { const q = ((T * .17 + i / 4) % 1), s = i % 2 ? 1 : -1, X = w * (.5 + s * .3) + Math.sin(q * 7 + i) * 15, Y = h * (.5 - q * .42), S = h * .085; x.globalAlpha = Math.sin(q * Math.PI) * (.35 + .6 * amp); x.save(); x.translate(X, Y); x.rotate(Math.sin(q * 6 + i) * .25); x.drawImage(note, -S / 2, -S / 2, S, S); x.restore(); }
    x.globalAlpha = 1; spk.forEach((e, i) => { e.style.transform = `scale(${(1 + hit * .045 * (.25 + .75 * amp)).toFixed(4)})`; });
  }
  function size() { const b = C.getBoundingClientRect(); if (!b.width) return false; if (Math.abs(b.width - w) < 1 && Math.abs(b.height - h) < 1) return true; w = b.width; h = b.height; C.width = Math.round(w * z); C.height = Math.round(h * z); return true; }
  const paint = dt => { x.setTransform(z, 0, 0, z, 0, 0); x.clearRect(0, 0, w, h); const b = T / BEAT; stage(b); dancer(b, dt); };
  function tick(t) {
    if (!C || !C.isConnected) { run = 0; C = null; was = null; return; } requestAnimationFrame(tick); if (t - last < 7 || document.hidden) { if (document.hidden) last = t; return; }
    const dt = Math.min(.04, (t - last) / 1000); last = t; T += dt; amp += cl((T < until ? 1 : 0) - amp, -dt * 1.1, dt * 2.2); if (size()) paint(dt);
  }
  const play = (n = 32) => { until = (Math.ceil(T / BEAT / 8) * 8 + n) * BEAT; if (amp < .1) until = T + n * BEAT; };
  function after() {
    const c = $('dcr'); if (!c) { was = null; return; } const go = c.closest('.floor').classList.contains('go');
    if (C !== c) { C = c; x = c.getContext('2d'); z = Math.min(2, devicePixelRatio || 1); w = h = 0; T = 0; amp = 0; until = 0; sk = skv = bn = bnv = px = 0; was = null; }
    spk = [...c.closest('.floor').querySelectorAll('.spk')]; const src = pic('note'); if (!note || !note.src.endsWith(src)) { note = new Image(); note.src = src; }
    if (go && was !== true) play(was === null ? 16 : 32); was = go; if (still.matches) { amp = 1; T = BEAT * .9; if (size()) paint(.016); return; } if (!run) { run = 1; last = performance.now(); requestAnimationFrame(tick); }
  }
  return { after, play };
})();
