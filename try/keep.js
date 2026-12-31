// Keeping the journal safe, made simple. It saves by itself while you write. The app also keeps one copy for every day it is used,
// named after the day. Going back means choosing a day. What is there now is copied first, so nothing can be lost.
const VERSION = '1.0.0';
const NEWS = ['Your journal is ready for its first year.'];   // shown once after an update, so write here what changed
const CONTACT = '';                                            // the address for "Write to us". Empty hides the button
const Keep = (() => {
  const NAME = /^My Journal, (\d{1,2}) (\w+) (\d{4})(?:, (before starting again|before going back) (\d\d)-(\d\d))?\.json$/;
  const name = (why = '') => { const d = new Date(); return `My Journal, ${d.getDate()} ${MN[d.getMonth()]} ${d.getFullYear()}${why ? `, ${why} ${pad(d.getHours())}-${pad(d.getMinutes())}` : ''}.json`; };
  let L = null, busy = false;
  const load = async () => { if (!window.desk) return; try { L = (await window.desk.copies()).filter(c => NAME.test(c.name)); } catch { L = []; } };
  const label = c => { const [, d, m, y, why, h, mi] = c.name.match(NAME), s = `${y}-${pad(MN.indexOf(m) + 1)}-${pad(d)}`, t = new Date(c.at).toTimeString().slice(0, 5), n = gap(s, today()); return [n === 0 ? 'Today' : n === 1 ? 'Yesterday' : long(s) + (y !== today().slice(0, 4) ? ' ' + y : ''), why ? `${hm(h + ':' + mi)}, ${why === 'before going back' ? 'just before you went back' : 'just before you started again'}` : `saved at ${hm(t)}`]; };
  const row = c => { const [a, b] = label(c); return `<div class="row cpy"><span><b>${a}</b><small>${b}</small></span>${btn('askback', c.name, 'Bring back', 'soft', `aria-label="Bring back the copy from ${a}, ${b}"`)}</div>`; };
  const page = () => {
    if (window.desk && !L) load().then(() => { L ||= []; if (S.v === 'backup') JR.render(); });
    return { t: 'Saved copies', sub: 'Your journal saves by itself', nav: '', body: `<div class="g bak-g">${sheet('Go back to a day', window.desk ? `<p class="mut">The journal keeps a copy of every day you use it. If something went wrong, choose a day.</p>${rows('cpy', L || [], row, L ? 'The first copy appears here a minute after you write something.' : 'Looking for your copies.', 'letter')}` : '<p class="mut">The installed app keeps a copy of every day here.</p>', 'cpl')}
  <div class="col">${bare('Where it is kept', `<p>Only on this computer. No account, no cloud, and the app cannot use the internet.</p><p class="spc" id="space" data-own="1"></p>`)}${bare('Take it with you', `<p>For a new computer or a USB stick. Your copy lands in Downloads.</p><p class="foot">${btn('backup', '', 'Save a copy', 'soft')}${btn('restore', '', 'Open a copy', 'soft')}</p>`)}${bare('Start again', `<p>Every page becomes empty. A copy is kept first.</p><p class="foot">${btn('askrestart', '', 'Empty my journal', 'soft')}</p>`)}<p class="foot">${CONTACT ? btn('write2', '', 'Write to us', 'lk') : ''}${btn('about', '', 'About this app', 'lk')}${btn('intro', '', 'See the cover', 'lk')}</p></div></div>` };
  };
  // Puts one copy in place of what is there now.
  async function put1(text, first = true) {
    if (busy) return false; busy = true;
    try {
      const b = JSON.parse(text); if (!/^my-journal$/.test(b.app) || !b.D || typeof b.D !== 'object') { toast('That file is not a copy of this journal.'); return false; }
      if (first && window.desk && Object.keys(D).some(k => k !== 'set') && !await window.desk.copy(name('before going back'), JR.wholeCopy())) throw 0;
      for (const k in b.P || {}) if (/^pic:\w+$/.test(k) && /^data:image\/[\w+.-]+;base64,[\w+/=]*$/.test(b.P[k])) { PIC[k] = b.P[k]; await idb('p', 'readwrite', s => s.put(b.P[k], k)); }
      const N = {}; for (const k in b.D) if (/^(set|[dwmyep]_[\w.-]+)$/.test(k) && b.D[k] && typeof b.D[k] === 'object') N[k] = b.D[k];
      clearTimeout(copyT); clearTimeout(flushT); D = N; dirty = {}; cacheNow(); await idb('h', 'readwrite', s => s.put(JSON.parse(JSON.stringify(D)), 'words' + NS));
      Edit.clear(); S.ov = null; S.su = null; L = null; JR.render(); toast('Your journal is back'); return true;
    } catch { S.ov = null; JR.render(); toast('That copy could not be opened. Nothing was changed.'); return false; } finally { busy = false; }
  }
  const box = (t, body, foot) => `<div class="ov-in small rst" role="dialog" aria-label="${esc(t)}"><header><h2>${t}</h2></header>${body}<p class="foot">${foot}</p></div>`;
  const sheets = {
    back1: () => { const c = (L || []).find(c => c.name === S.ov.k); if (!c) return ''; const [a, b] = label(c); return box('Go back to this copy?', `<p><b>${a}</b>, ${b}.</p><p>Your journal will look the way it did then. What you have now is saved as a copy first.</p>`, btn('doback', c.name, 'Bring it back', 'solid') + btn('close', '', 'Cancel', 'soft')); },
    news: () => box('What is new', `<ul class="nws">${NEWS.map(n => `<li>${n}</li>`).join('')}</ul>`, btn('close', '', 'Nice', 'solid')),
    about: () => box('About this app', `<p>My Journal ${VERSION}, by Odd Sense.</p><p>Everything you write stays on this computer. The app has no account, no ads and no tracking, and it cannot use the internet.</p><p class="mut">Many stickers are made from Fluent Emoji by Microsoft (MIT licence). The lettering uses open fonts (SIL Open Font Licence). The full texts are in the file LICENCES.txt next to the app’s pages.</p>`, btn('close', '', 'Close', 'solid')),
  };
  const act = { askback: k => { S.ov = { type: 'back1', k }; }, doback: k => { window.desk.readCopy(k).then(t => put1(t)); return false; }, about: () => { S.ov = { type: 'about' }; }, write2: () => { window.desk?.write?.(); return false; } };
  const news = () => { if (!set().setup || set().ver === VERSION) return false; const old = set().ver; put('set', 'ver', VERSION); if (!old) return false; S.ov = { type: 'news' }; return true; };
  return { page, act, sheets, name, put1, news, again: () => { L = null; } };
})();
V.backup = Keep.page;
