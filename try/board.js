// The vision board. Pictures, words and little objects that are edited on the board itself, like the stickers.
const Board = (() => {
  const SV = d => `<svg viewBox="0 0 16 16"><path d="${d}"/></svg>`, X = SV('M4 4l8 8M12 4l-8 8'), OK = SV('M3 8.500l3.500 3.500L13 4.500'), SZ = SV('M3 3l10 10M3 7.500V3h4.500M13 8.500V13H8.500'), RT = SV('M13 8a5 5 0 1 1-1.700-3.700M13 2v3h-3');
  const num = k => [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7), wOf = e => +e.w || (e.ph ? 220 : 120), rOf = e => e.ro !== undefined && e.ro !== null ? +e.ro : e.ic ? 0 : num(e.k) % 9 - 4, cOf = e => +(e.c ?? num(e.k) % 5);
  const pieces = () => list('vis').sort((a, b) => (+a.z || 0) - (+b.z || 0)), top = () => Math.max(0, ...list('vis').map(e => +e.z || 0)) + 1;
  const css = (x, y, r, w) => `left:${x}%;top:${y}%;--r:${r}deg;--n:${w};--w:calc(${w}cqw/11.8)`;
  const CUT = [['', 'Instant photo'], ['cut', 'Just the picture'], ['round', 'Round']];
  const one = e => {
    const on = S.vis === e.k, k = e.k;
    return `<div class="pinned ${e.ph ? 'pp f-' + (e.fr || 'inst') : e.ic ? 'pi' : 'pt'} t${cOf(e)} ${on ? 'sel' : ''}" data-vis="${k}" tabindex="0" role="group" style="${css(+e.px || 0, +e.py || 0, rOf(e), wOf(e))}" aria-label="${esc(e.t || (e.ic ? 'Object' : 'Picture'))}. Drag to move, plus and minus to resize, delete to remove">${e.ph ? `<img src="${esc(picSrc(e.ph))}" alt="${esc(e.t)}" draggable="false">${e.t && e.fr !== 'round' && e.fr !== 'cut' ? `<em>${esc(e.t)}</em>` : ''}` : e.ic ? ico(e.ic) : `<span>${esc(e.t) || '&nbsp;'}</span>`}${on ? `<button type="button" class="hx" data-act="vdel" data-a="${k}" aria-label="Remove from the board" title="Remove">${X}</button><button type="button" class="hk" data-act="vdone" aria-label="Done" title="Done">${OK}</button><button type="button" class="hr1" data-h="r" tabindex="-1" aria-label="Drag to turn" title="Drag to turn">${RT}</button><button type="button" class="hs" data-h="s" tabindex="-1" aria-label="Drag to make it bigger or smaller" title="Drag to resize">${SZ}</button>` : ''}</div>`;
  };
  const chips = () => { const have = list('vis').map(e => e.t); return `<div class="vst"><p>Start with a word</p><div>${BOARD_IDEAS.filter(t => !have.includes(t)).map(t => btn('vword', t, esc(t), 'soft')).join('')}</div></div>`; };
  V.vision = () => {
    const l = pieces(), s = l.find(e => e.k === S.vis), f = S.vfull;
    const bar = s ? `<div class="tools ved">${s.ic ? '' : inp(s.k, 't', s.ph ? 'Write on the photo' : 'The word', { live: 1, max: 60 })}${s.ph ? `<span class="seg" role="group" aria-label="Shape">${CUT.map(([v, n]) => btn('vset', s.k + '|fr|' + v, n, 'soft', `aria-pressed="${(s.fr || '') === v}"`)).join('')}</span>` : s.ic ? '' : `<span class="vcl" role="group" aria-label="Colour">${[0, 1, 2, 3, 4].map(i => btn('vset', s.k + '|c|' + i, '', 't' + i, `aria-label="Colour ${i + 1}" aria-pressed="${cOf(s) === i}"`)).join('')}</span>`}${btn('vz', s.k + '|1', 'Bring to front', 'soft')}${btn('vz', s.k + '|-1', 'Send to back', 'soft')}${btn('vdone', '', 'Done', 'solid')}</div>`
      : `<div class="tools">${addForm('visw', 'A word: Paris, brave, my own studio')}${btn('photo', 'vis', 'Add photos', 'solid')}${btn('sel', 'vtray|' + (S.sel.vtray === '1' ? '' : '1'), 'Add an object', 'soft', `aria-expanded="${S.sel.vtray === '1'}"`)}${Edit.paper('vision')}${l.length ? btn('vfull', '', 'See it big', 'soft') : ''}</div>${S.sel.vtray === '1' ? `<div class="tray vtr">${ICONS.map(i => btn('visic', i, ico(i), '', `aria-label="${i}"`)).join('')}</div>` : ''}`;
    return { t: 'Vision board', sub: l.length ? 'Tap anything to change it. Drag it until it feels right' : 'Pictures and words for the life you are building', nav: '', body: `<div class="g one"><section class="sheet board ${f ? 'full' : ''}" id="board">${l.map(one).join('') || `<div class="empty">${ico('polaroid')}<p>Drop pictures here from any folder, paste one with Ctrl V, or press Add photos.</p>${chips()}</div>`}${f ? btn('vfull', '', 'Back to my journal', 'solid', 'id="b-vback"') : ''}</section>${bar}</div>` };
  };
  /* ---------- moving, resizing, turning ---------- */
  let eat = false; const el = () => document.querySelector('.pinned.sel');
  const pick1 = k => { S.vis = k; S.sel.vtray = ''; JR.render(); el()?.focus({ preventScroll: true }); };
  document.addEventListener('pointerdown', e => {
    if (S.v !== 'vision' || S.ov) return; const p = e.target.closest('.pinned'); eat = false; if (e.target.closest('.hx,.hk') || e.button) return;
    if (!p) { if (S.vis && e.target.closest('#board')) { S.vis = null; setTimeout(() => JR.render()); } return; }
    e.preventDefault(); e.stopPropagation(); document.activeElement?.blur?.();
    const h = e.target.closest('[data-h]')?.dataset.h, k = p.dataset.vis, o = item(k), B = $('board').getBoundingClientRect(), R = p.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, cx = R.left + R.width / 2, cy = R.top + R.height / 2, px = +o.px || 0, py = +o.py || 0, r0 = rOf({ ...o, k }), w0 = wOf(o), d0 = Math.max(14, Math.hypot(x0 - cx, y0 - cy)), an = Math.atan2(y0 - cy, x0 - cx); let x = px, y = py, r = r0, w = w0, mv = false;
    const pw = p.offsetWidth / B.width * 100, ph = p.offsetHeight / B.height * 100;
    const move = q => {
      if (!mv && Math.hypot(q.clientX - x0, q.clientY - y0) < 5) return; mv = true; q.preventDefault(); p.classList.add('mv');
      if (h === 's') { w = Math.round(Math.max(50, Math.min(760, w0 * Math.hypot(q.clientX - cx, q.clientY - cy) / d0))); const z = w / w0 - 1; x = +(px - pw * z / 2).toFixed(1); y = +(py - ph * z / 2).toFixed(1); }
      else if (h === 'r') { r = (r0 + (Math.atan2(q.clientY - cy, q.clientX - cx) - an) * 57.2958) % 360; r = Math.abs(r) < 3 ? 0 : Math.round(r); }
      else { x = +Math.max(-pw / 2, Math.min(100 - pw / 2, px + (q.clientX - x0) / B.width * 100)).toFixed(1); y = +Math.max(-ph / 2, Math.min(100 - ph / 2, py + (q.clientY - y0) / B.height * 100)).toFixed(1); }
      p.style.cssText = css(x, y, r, w);
    };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); eat = true; setTimeout(() => { eat = false; }, 80); if (mv) putAll(k, h === 's' ? { w, px: x, py: y } : h === 'r' ? { ro: r } : { px: x, py: y }); if (S.vfull) { p.classList.remove('mv'); return; } setTimeout(() => pick1(k)); };
    addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }, true);
  document.addEventListener('click', e => { if (eat && !e.target.closest('.hx,.hk')) { eat = false; e.stopPropagation(); e.preventDefault(); } }, true);
  const size = (k, f) => put(k, 'w', Math.round(Math.max(50, Math.min(760, wOf(item(k)) * f))));
  document.addEventListener('wheel', e => { if (!e.target.closest?.('.pinned.sel') || !S.vis) return; e.preventDefault(); size(S.vis, e.deltaY < 0 ? 1.05 : 1 / 1.05); const o = { ...item(S.vis), k: S.vis }; el().style.cssText = css(+o.px || 0, +o.py || 0, rOf(o), wOf(o)); }, { passive: false });
  document.addEventListener('keydown', e => {
    if (S.v !== 'vision' || S.ov || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape' && (S.vis || S.vfull)) { if (S.vis) S.vis = null; else S.vfull = false; e.preventDefault(); e.stopPropagation(); return JR.render(); }
    const a = document.activeElement; if (!a?.matches?.('.pinned')) return; const k = a.dataset.vis, o = { ...item(k), k }, ar = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (e.key === 'Enter') return e.preventDefault(), pick1(S.vis === k ? null : k);
    if (ar) putAll(k, { px: (+o.px || 0) + ar[0], py: (+o.py || 0) + ar[1] }); else if (/^[+=-]$/.test(e.key)) size(k, e.key === '-' ? 1 / 1.1 : 1.1); else if (/^[[\]]$/.test(e.key)) put(k, 'ro', rOf(o) + (e.key === '[' ? -5 : 5)); else if (/^(Delete|Backspace)$/.test(e.key)) { S.vis = null; JR.act.del(k); } else return;
    e.preventDefault(); e.stopPropagation(); JR.render(); document.querySelector(`[data-vis="${k}"]`)?.focus({ preventScroll: true });
  }, true);
  /* ---------- pictures dropped or pasted ---------- */
  const room = () => { const n = list('vis').length; return { px: 5 + (n * 23) % 66, py: 6 + (n * 31) % 48, z: top() }; };
  const bring = async (files, at) => { const l = [...files].filter(f => /^image\//.test(f.type)); if (!l.length) return; toast(l.length > 1 ? 'Adding ' + l.length + ' photos' : 'Adding your photo'); let n = 0; for (const f of l) { const v = await JR.readPicture(f).catch(() => null); if (!v) continue; add('vis', { ph: v, ...room(), ...(at ? { px: at[0] + n * 4, py: at[1] + n * 4 } : {}) }); n++; } toast(n === l.length ? (n > 1 ? n + ' photos added' : 'Photo added') : 'Some pictures could not be opened. Try a JPG or PNG.'); JR.render(); };
  for (const t of ['dragover', 'drop']) document.addEventListener(t, e => { e.preventDefault(); const b = S.v === 'vision' && !S.ov && $('board'); if (e.dataTransfer) e.dataTransfer.dropEffect = b ? 'copy' : 'none'; if (t === 'drop' && b && e.dataTransfer?.files.length) { const r = b.getBoundingClientRect(); bring(e.dataTransfer.files, [Math.max(0, Math.min(80, (e.clientX - r.left) / r.width * 100 - 8)), Math.max(0, Math.min(70, (e.clientY - r.top) / r.height * 100 - 10))].map(v => +v.toFixed(1))); } });
  document.addEventListener('paste', e => { const f = e.clipboardData?.files; if (S.v === 'vision' && !S.ov && f?.length) { e.preventDefault(); bring(f); } });
  const act = {
    vdone: () => { S.vis = null; }, vdel: k => { S.vis = null; JR.act.del(k); }, vset: (k, f, v) => put(k, f, v), vz: (k, d) => { const z = list('vis').map(e => +e.z || 0); put(k, 'z', +d > 0 ? Math.max(...z) + 1 : Math.min(...z) - 1); },
    vfull: () => { S.vfull = !S.vfull; S.vis = null; S.sel.vtray = ''; }, vword: t => { add('vis', { t, ...room() }); }, visic: i => { S.vis = add('vis', { ic: i, ...room() }); S.sel.vtray = ''; }
  };
  return { act, room, bring };
})();
