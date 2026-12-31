// A password for the journal, only for people who want one. The cover asks for it before anything opens.
// It keeps other people out of the app. It does not scramble the files on the disk, and the page says so.
const Lock = (() => {
  const KEY = 'my.journal.lock', enc = new TextEncoder(), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const hash = async (t, salt) => b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 250000, salt: enc.encode(salt) }, await crypto.subtle.importKey('raw', enc.encode(t), 'PBKDF2', false, ['deriveBits']), 256));
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => ABC[x % ABC.length]).join('');
  const clean = t => t.toUpperCase().replace(/[^A-Z0-9]/g, '');
  let open = false, code = '', next = null;
  const need = () => !open && !!get(), on = () => !!get();
  const set1 = async p => { const salt = rnd(16), c = rnd(12); localStorage.setItem(KEY, JSON.stringify({ salt, p: await hash(p, salt), c: await hash(c, salt) })); open = true; code = c.match(/.{4}/g).join('-'); };
  // What is typed may be the password or the code that was written down. The code also takes the password off.
  const check = async t => { const l = get(); if (!l) return 1; if (await hash(t, l.salt) === l.p) return 1; if (clean(t).length === 12 && await hash(clean(t), l.salt) === l.c) return 2; return 0; };
  const LOCK = '<svg class="lnic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10.500h12v9.500H6zM8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500M12 14.500v2"/></svg>';
  function ask(I, go) {
    if (I.querySelector('.lkf')) return I.querySelector('.lkf input').focus();
    const f = document.createElement('form'); f.className = 'lkf ov-in'; f.innerHTML = `${LOCK}<label for="lkp">${you() ? 'Hello, ' + esc(you()) + '. Your' : 'Your'} password</label><input class="in" id="lkp" type="password" autocomplete="off"><div class="lkm" role="alert"></div><div class="lkb"><button class="solid">Open</button><button type="button" class="lk">I forgot it</button></div>`;
    const i = f.querySelector('input'), m = f.querySelector('.lkm'); let busy = false;
    f.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') f.remove(); }); f.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('.lk')) { m.textContent = 'Type the 12 letters and numbers you wrote down when you chose it.'; i.type = 'text'; i.value = ''; i.focus(); } });
    f.addEventListener('submit', async e => { e.preventDefault(); e.stopPropagation(); if (busy || !i.value) return; busy = true; const r = await check(i.value); busy = false; if (!r) { m.textContent = 'That is not it. Try again.'; i.select(); return; } if (r === 2) { localStorage.removeItem(KEY); setTimeout(() => toast('The password is off. You can choose a new one in Settings, Password'), 2200); } open = true; f.remove(); go(); });
    I.append(f); i.focus();
  }
  const sheets = { lkcode: () => `<div class="ov-in su lkc" role="dialog" aria-label="Write this down"><header><h2>Write this down</h2></header><p>If you ever forget your password, this opens your journal. Nobody else can help you get in, so keep it somewhere safe.</p><p class="lkn">${code}</p><p class="foot">${btn('lkok', '', 'I wrote it down', 'solid')}</p></div>` };
  const page = () => ({ t: 'Password', sub: on() ? 'Your journal asks for it on the cover' : 'Only if you want one', nav: '', body: `<div class="g half">${sheet(on() ? 'Your journal is locked' : 'Choose a password', on() ? `<p>The cover asks for your password each time the journal opens.</p><p class="foot">${btn('lknow', '', 'Lock it now', 'solid')}${btn('lkoff', '', 'Take the password off', 'soft')}</p>` : `<form class="lks1" data-add="lkset"><label class="qa"><span>Password</span><input class="in" id="lk1" type="password" autocomplete="off" aria-label="New password"></label><label class="qa"><span>The same again</span><input class="in" id="lk2" type="password" autocomplete="off" aria-label="The same password again"></label><p class="foot"><button class="solid">Lock my journal</button></p></form>`, 'lkp1')}
  ${bare('Good to know', `<p>It stops other people from opening your journal here. The saved copies on this computer are ordinary files, so someone who knows where to look could still read them.</p>`)}</div>` });
  const act = { lkok: () => { code = ''; S.ov = next; next = null; }, lknow: () => { open = false; JR.act.intro(); }, lkoff: () => { localStorage.removeItem(KEY); toast('The password is off'); } };
  const submit = async () => { const a = $('lk1').value, b = $('lk2').value; if (!a) return $('lk1').focus(); if (a !== b) { toast('The two are not the same'); return $('lk2').focus(); } await set1(a); S.ov = { type: 'lkcode' }; JR.render(); };
  // From the first question: the code is shown, then the intro goes on.
  const first = async p => { await set1(p); next = S.ov; S.ov = { type: 'lkcode' }; JR.render(); };
  return { need, on, ask, page, act, sheets, submit, first };
})();
V.lock = Lock.page;
