// "Restart journal". Everything written goes into a copy first, then every page is empty and the cover asks for a first mood.
const Again = (() => {
  const LAST = 'before-restart'; let kept = null;
  const look1 = () => idb('h', 'readonly', s => s.get(LAST)).then(k => { if (!!k !== !!kept) { kept = k || null; refresh(); } }).catch(() => { });
  const pages = () => Object.keys(D).filter(k => k.startsWith('d_') && Object.keys(D[k]).some(f => D[k][f] && !f.startsWith('at_'))).length;
  const sheet1 = () => { const n = pages(); return `<div class="ov-in small rst" role="dialog" aria-label="Restart journal"><header><h2>Restart the journal?</h2></header><p>Every page will be empty again, with ${n ? `your ${plural(n, 'day')} of writing, ` : ''}plans, lists, pictures, stickers and settings cleared.</p><p>You can bring it all back later from Settings, Saved copies.</p><p class="foot">${btn('close', '', 'Keep my journal', 'solid')}${btn('restart', '', 'Yes, restart it', 'soft')}</p></div>`; };
  const clean = () => { try { ['look', 'th', 'opened'].forEach(k => sessionStorage.removeItem('my.journal.' + k)); } catch { } };
  let going = false;
  async function restart() {
    if (TRIAL) { S.ov = null; JR.render(); return toast('These are example pages. Your own journal is already empty'); } if (going) return; going = true;
    try {
      const d = new Date(), had = Object.keys(D).length > 0;
      if (had) {
        const at = d.getTime(), copy = JSON.parse(JSON.stringify(D));
        if (await picDB) { await idb('h', 'readwrite', s => s.put({ at, D: copy }, LAST)); const back = await idb('h', 'readonly', s => s.get(LAST)); if (!back || back.at !== at) throw new Error('no copy'); }
        else if (!window.desk) throw new Error('no copy');
        if (window.desk && !await window.desk.copy(Keep.name('before starting again'), JR.wholeCopy())) throw new Error('no file');
      }
      clearTimeout(copyT); clearTimeout(flushT); D = {}; dirty = {}; cacheNow(); await idb('h', 'readwrite', s => s.put({}, 'words' + NS)); clean(); location.hash = ''; location.reload();
    } catch { going = false; S.ov = null; JR.render(); toast('I could not save a copy first, so nothing was cleared. Please try again.'); }
  }
  // What was there before comes back, and anything written since stays on top of it.
  async function undo() {
    const k = await idb('h', 'readonly', s => s.get(LAST)).catch(() => null); if (!k) return toast('There is nothing to bring back');
    for (const x in k.D) D[x] = { ...k.D[x], ...D[x] }; D.set = { ...D.set, toured: 1 }; cacheNow(); await idb('h', 'readwrite', s => s.put(JSON.parse(JSON.stringify(D)), 'words' + NS)); await idb('h', 'readwrite', s => s.delete(LAST)); location.reload();
  }
  setTimeout(look1, 900);
  return { sheet: sheet1, act: { askrestart: () => { S.ov = { type: 'restart' }; }, restart: () => { restart(); return false; }, unrestart: () => { undo(); return false; } } };
})();
