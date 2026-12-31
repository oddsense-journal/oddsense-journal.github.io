// Undo and redo, the "removed things" page, stickers you edit on the sticker itself, and paper choices.
// It stands on its own. The hooks it needs in the other files are listed in EDIT-NOTES.md.
const Edit = (() => {
  /* ---------- undo ---------- */
  let past = [], next = [], cur = null, off = false; const put0 = put, HIDE = new Set(['toured', 'bk', 'lk', 'tod', 'ml1', 'ml2', 'ml3', 'ml4', 'ml5', 'ml6']);
  const snap = (k, f) => ({ k, f, had: !!D[k] && f in D[k], v: D[k]?.[f] });
  put = function (k, f, v) {
    if (!off && !HIDE.has(f)) {
      const one = snap(k, f);
      if (JSON.stringify(one.v) !== JSON.stringify(v)) {
        if (!cur) {
          const l = past.at(-1), now = Date.now(), typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName);
          // Letters typed in one go are one step back, not thirty.
          if (typing && l && l.typed && l.a.length === 1 && l.a[0].k === k && l.a[0].f === f && now - l.at < 2500 && now - l.t0 < 15000) { l.at = now; next = []; put0(k, f, v); return; }
          cur = { a: [], at: now, t0: now, typed: typing, view: S.v, d: S.d }; past.push(cur); if (past.length > 200) past.shift(); next = []; setTimeout(() => { cur = null; paint(); });
        }
        if (!cur.a.some(o => o.k === k && o.f === f)) cur.a.push(one);
      }
    }
    put0(k, f, v); if (f === 'x' && v && !off) put0(k, 'xt', Date.now());
  };
  const back = o => {
    if (o.had) put0(o.k, o.f, o.v);
    else if (D[o.k]) { put0(o.k, o.f, null); delete D[o.k][o.f]; if (dirty[o.k]) delete dirty[o.k][o.f]; if (!Object.keys(D[o.k]).length) delete D[o.k]; }
  };
  const go1 = (from, to, word) => {
    if (cur) cur = null; const g = from.pop(); if (!g) return false; off = true; const inv = { ...g, typed: false, a: g.a.map(o => snap(o.k, o.f)) }; g.a.forEach(back); off = false; to.push(inv);
    // Show the page where it happened, so nothing changes out of sight.
    if (g.view && (g.view !== S.v || g.d !== S.d) && V[g.view]) { S.d = g.d; JR.go(g.view); }
    S.stk = null; document.activeElement?.blur?.(); toast(word); JR.render(); return true;
  };
  const undo = () => go1(past, next, 'Undone'), redo = () => go1(next, past, 'Done again');
  const ARR = ['<svg viewBox="0 0 24 24"><path d="M8 5L4 9.500l4 4.500M4.500 9.500H14a5.500 5.500 0 0 1 0 11H9"/></svg>', '<svg viewBox="0 0 24 24"><path d="M16 5l4 4.500-4 4.500M19.500 9.500H10a5.500 5.500 0 0 0 0 11h5"/></svg>'];
  const buttons = () => btn('undo1', '', ARR[0], 'ib', `data-l="Undo" id="b-undo" aria-label="Undo" title="Undo (Ctrl Z)" ${past.length ? '' : 'disabled'}`) + btn('redo1', '', ARR[1], 'ib', `data-l="Redo" id="b-redo" aria-label="Do it again" title="Do it again (Ctrl Y)" ${next.length ? '' : 'hidden'}`);
  const paint = () => { const u = $('b-undo'), r = $('b-redo'); if (u) u.disabled = !past.length; if (r) r.hidden = !next.length; };

  /* ---------- removed things ---------- */
  const KIND = { event: 'Plan', spend: 'Spending', inc: 'Income', bill: 'Bill', sv: 'Savings jar', film: 'Film', book: 'Book', song: 'Song', group: 'Group', comeback: 'Comeback', art: 'Project', gal: 'Picture', person: 'Person', mem: 'Memory', notes: 'Note', quote: 'Words', goal: 'Goal', step: 'Step', vis: 'Vision board', uni: 'University', doc: 'Document', l27: 'List', bucket: 'Bucket list', place: 'Place', wish: 'Wish', pray: 'Prayer', move: 'Workout', shop: 'Shopping', rout: 'Routine', clean: 'Home', mg: 'Month goal', tr: 'Tracker', rem: 'Reminder', choreo: 'Dance', ex: 'Exercise', letter: 'Letter', own: 'Sticker', cat: 'Money kind' };
  const gone = () => Object.keys(D).filter(k => k.startsWith('e_') && D[k].x && KIND[k.split('_')[1]]).map(k => ({ k, ...item(k) })).sort((a, b) => (b.xt || 0) - (a.xt || 0));
  V.removed = () => { const l = gone(); return { t: 'Removed things', sub: l.length ? 'Nothing here is lost. Bring back anything you want' : 'When you remove something, it waits here', nav: '', body: `<div class="g one">${l.length ? sheet('', rows('gone', l, e => `<div class="row erow">${e.ph ? `<img class="ico" src="${esc(picSrc(e.ph))}" alt="">` : ico(ICONS.includes(e.ic) ? e.ic : 'star')}<span><b>${esc(e.t || e.n || e.to || 'Untitled')}</b><small>${KIND[e.k.split('_')[1]]}${e.xt ? ', removed ' + shortD(iso(new Date(e.xt))) : ''}</small></span>${btn('unremove', e.k, 'Bring it back', 'soft')}</div>`, '')) : `<div>${empty('Nothing has been removed.', 'gift')}</div>`}</div>` }; };

  /* ---------- stickers, edited on the sticker ---------- */
  const X = '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>', OK = '<svg viewBox="0 0 16 16"><path d="M3 8.500l3.500 3.500L13 4.500"/></svg>', SZ = '<svg viewBox="0 0 16 16"><path d="M3 3l10 10M3 7.500V3h4.500M13 8.500V13H8.500"/></svg>', RT = '<svg viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.700-3.700M13 2v3h-3"/></svg>';
  const css = ([, x, y, r, w]) => `--w:min(${+w || 84}px,46vw);left:clamp(var(--w)*.5,${+x}%,100% - var(--w)*.5);top:clamp(var(--w)*.46,${+y}%,100% - var(--w)*.46);--r:${+r || 0}deg`;
  // A new sticker looks for the emptiest place on the page, and gets a little smaller when the page is full.
  const spot = (w, ar = 1) => {
    const B = $('stix')?.getBoundingClientRect(); if (!B?.width) return [50, 30, w]; const O = [...document.querySelectorAll('#main :is(input,textarea,button,h2,h3,p,small,b,li,label,canvas,img,svg),#stix .stk')].map(e => { const r = e.getBoundingClientRect(); return [r.left - B.left - 4, r.top - B.top - 4, r.right - B.left + 4, r.bottom - B.top + 4, e.closest('.stk') ? 5 : /^(INPUT|TEXTAREA|BUTTON)$/.test(e.tagName) ? 1.4 : 1]; }).filter(r => r[2] - r[0] > 8 && (r[2] - r[0]) * (r[3] - r[1]) < B.width * B.height * .3);
    let best = [1e9, 50, 30, w]; for (const f of [1, .8, .64]) { const W = w * f, H = W * ar; for (let i = 0; i <= 22; i++) for (let j = 0; j <= 13; j++) { const x = W / 2 + 6 + (B.width - W - 12) * i / 22, y = H / 2 + 6 + (B.height - H - 12) * j / 13; let c = 0; for (const [a, b, d, e, k] of O) { const q = Math.min(d, x + W / 2) - Math.max(a, x - W / 2), v = Math.min(e, y + H / 2) - Math.max(b, y - H / 2); if (q > 0 && v > 0) c += q * v * k; } c = c / (W * H) + (1 - f) * .3 + Math.random() * .02; if (c < best[0]) best = [c, x / B.width * 100, y / B.height * 100, Math.round(W)]; } if (best[0] < .06) break; }
    return [+best[1].toFixed(1), +best[2].toFixed(1), best[3]];
  };
  const stickers = () => `<div id="stix" class="${S.deco ? 'on' : ''}">${stk().map((s, i) => { const im = stkImg(s[0]), on = S.stk === i; return im ? `<div class="stk ${on ? 'sel' : ''}" data-stk="${i}" ${S.deco || on ? 'tabindex="0"' : ''} role="group" style="${css(s)}" aria-label="Sticker. Drag to move, plus and minus to resize, delete to remove">${im}${on ? `<button type="button" class="hx" data-act="stkdel" data-a="${i}" aria-label="Remove sticker" title="Remove">${X}</button><button type="button" class="hk" data-act="stkdone" aria-label="Done" title="Done">${OK}</button><button type="button" class="hr1" data-h="r" tabindex="-1" aria-label="Drag to turn" title="Drag to turn">${RT}</button><button type="button" class="hs" data-h="s" tabindex="-1" aria-label="Drag to make it bigger or smaller" title="Drag to resize">${SZ}</button>` : ''}</div>` : ''; }).join('')}</div>`;
  let eat = false;
  const select = i => { if (S.stk === i) return; S.stk = i; JR.render(); document.querySelector('.stk.sel')?.focus({ preventScroll: true }); };
  const hit = e => [...document.querySelectorAll('#stix .stk')].reverse().find(s => { const r = s.querySelector('.ico').getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; });
  document.addEventListener('pointerdown', e => {
    const s = e.target.closest?.('.stk'); eat = false;
    if (!s) { if (S.stk != null && !e.target.closest('#deck')) { S.stk = null; const o = document.querySelector('.stk.sel'); if (o) { o.classList.remove('sel'); o.querySelectorAll('button').forEach(b => b.remove()); } } return; }
    const h = e.target.closest('[data-h]')?.dataset.h; if (e.target.closest('.hx,.hk') || e.button) return; e.preventDefault();
    const l = stk(), i = +s.dataset.stk, me = l[i], [, a, b, r0, w0] = me.map(Number), B = $('stix').getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, cx = B.left + a / 100 * B.width, cy = B.top + b / 100 * B.height, d0 = Math.max(12, Math.hypot(x0 - cx, y0 - cy)), an = Math.atan2(y0 - cy, x0 - cx); let mv = false;
    const move = q => { if (!mv && Math.hypot(q.clientX - x0, q.clientY - y0) < 4) return; mv = true; q.preventDefault();
      if (h === 's') me[4] = Math.round(Math.max(30, Math.min(520, (w0 || 84) * Math.hypot(q.clientX - cx, q.clientY - cy) / d0)));
      else if (h === 'r') { let r = ((r0 || 0) + (Math.atan2(q.clientY - cy, q.clientX - cx) - an) * 57.2958) % 360; if (Math.abs(r) < 4) r = 0; me[3] = Math.round(r); }
      else { me[1] = Math.max(1, Math.min(99, a + (q.clientX - x0) / B.width * 100)).toFixed(1); me[2] = Math.max(2, Math.min(98, b + (q.clientY - y0) / B.height * 100)).toFixed(1); }
      s.style.cssText = css(me); };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); eat = true; setTimeout(() => { eat = false; }, 80); if (mv) stkSet(l); if (S.stk === i && !mv) return; S.stk = i; setTimeout(() => { JR.render(); document.querySelector('.stk.sel')?.focus({ preventScroll: true }); }); };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }, true);
  document.addEventListener('click', e => {
    if (eat && !e.target.closest('.hx,.hk')) { eat = false; e.stopPropagation(); e.preventDefault(); return; }
    // A tap on a sticker opens it, unless there is something to press or write in under it.
    if (e.target.closest('.stk,#deck,#ov,#rail,#head') || S.ov || e.target.closest('button,input,textarea,select,label,a,[data-act],.pinned')) return; const s = hit(e); if (s) { e.stopPropagation(); select(+s.dataset.stk); }
  }, true);
  for (const t of ['dblclick', 'contextmenu']) document.addEventListener(t, e => { if (S.ov || e.target.closest('.stk,#deck,input,textarea')) return; const s = hit(e); if (s) { e.preventDefault(); select(+s.dataset.stk); } });
  const mod = (n, v) => { const l = stk(), s = l[S.stk]; if (!s) return; if (n === 's') s[4] = Math.round(Math.max(30, Math.min(520, (+s[4] || 84) * v))); else s[3] = (+s[3] || 0) + v; stkSet(l); };
  document.addEventListener('wheel', e => { const s = e.target.closest?.('.stk.sel'); if (!s) return; e.preventDefault(); mod('s', e.deltaY < 0 ? 1.06 : 1 / 1.06); s.style.cssText = css(stk()[S.stk]); }, { passive: false });
  document.addEventListener('keydown', e => {
    if (document.body.classList.contains('opening')) return; const el = document.activeElement, typing = /^(INPUT|TEXTAREA|SELECT)$/.test(el?.tagName), z = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (z === 'z' || z === 'y') && !S.ov) { if (typing && el.dataset.live !== '1' && !el.matches('select')) { const g = past.at(-1), mine = g?.typed && g.a[0]?.k === el.dataset.k && g.a[0]?.f === el.dataset.f; if (!mine && (el.id.startsWith('n-') && el.value || el.id === 'q')) return; } e.preventDefault(); e.stopPropagation(); (z === 'y' || e.shiftKey ? redo : undo)(); return; }
    if (S.stk == null || typing) return; const k = { '+': ['s', 1.1], '=': ['s', 1.1], '-': ['s', 1 / 1.1], '[': ['r', -10], ']': ['r', 10] }[e.key], ar = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === 'Escape' || (e.key === 'Enter' && el?.matches('.stk'))) S.stk = null; else if (k) mod(...k); else if (ar) { const l = stk(), s = l[S.stk]; if (!s) return; s[1] = Math.max(1, Math.min(99, +s[1] + ar[0])).toFixed(1); s[2] = Math.max(2, Math.min(98, +s[2] + ar[1])).toFixed(1); stkSet(l); } else return;
    e.preventDefault(); e.stopPropagation(); JR.render(); document.querySelector('.stk.sel')?.focus({ preventScroll: true });
  }, true);

  /* ---------- paper ---------- */
  const PAPER = [['', 'Straight lines'], ['dash', 'Dotted lines'], ['dots', 'Dots'], ['grid', 'Square grid'], ['plain', 'No lines']], DEF = { vision: 'dots', notes: 'plain' };
  const papOf = v => set()['pap_' + v] ?? DEF[v] ?? '', paper = v => `<span class="paps" role="group" aria-label="Paper">${PAPER.map(([k, n]) => btn('paper', v + '|' + k, `<i class="pp-${k || 'lines'}"></i>`, '', `aria-label="${n}" title="${n}" aria-pressed="${papOf(v) === k}"`)).join('')}</span>`;
  const after = () => { document.body.dataset.pap = papOf(S.v) || 'lines'; };
  const act = { undo1: () => { undo(); return false; }, redo1: () => { redo(); return false; }, unremove: k => { put(k, 'x', null); toast('It is back where it was'); }, stkdone: () => { S.stk = null; }, stksel: i => { S.stk = +i; }, paper: (v, k) => { put('set', 'pap_' + v, k); } };
  return { clear: () => { past.length = 0; next.length = 0; paint(); }, spot, undo, redo, buttons, stickers, paper, after, act };
})();
