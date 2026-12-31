// Redraws a page by changing only what is different. Rebuilding everything on each tap would
// restart every animation, drop the focus and make pictures blink.
const morph = (() => {
  // Classes the page's own animations put on. They stay until the animation is over.
  const GLASS = new Set(['full']), NONE = new Set(), ONCE = new Set(['nw', 'new']);
  const keyOf = n => n.nodeType !== 1 ? null : n.id || n.dataset?.vis || (n.dataset?.act ? n.dataset.act + '|' + n.dataset.a : n.dataset?.pg ? 'pg|' + n.dataset.pg : n.dataset?.k || null);
  const inner = n => { const k = keyOf(n); if (k) return k; if (n.nodeType !== 1 || /^(BUTTON|INPUT|svg|path|g)$/.test(n.nodeName)) return ''; const f = n.querySelector?.('[data-k]'); return f && f.dataset.k.startsWith('e_') ? 'in|' + f.dataset.k : ''; };
  const alike = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName && (a.nodeType !== 1 || (a.type === b.type || a.nodeName !== 'INPUT') && inner(a) === inner(b) && (keyOf(a) || (a.classList[0] || '') === (b.classList[0] || '')));
  function classes(a, b) {
    const now = [...a.classList], to = [...b.classList], STAY = a.classList.contains('glass') ? GLASS : NONE, bare = l => l.filter(c => !STAY.has(c) && !ONCE.has(c)).join(' '), stay = now.filter(c => STAY.has(c));
    const v = (bare(now) === bare(to) ? [...new Set([...to, ...now.filter(c => ONCE.has(c))])] : to).concat(stay).join(' ');
    if (v !== (a.getAttribute('class') || '')) v || b.hasAttribute('class') ? a.setAttribute('class', v) : a.removeAttribute('class');
  }
  function attrs(a, b) {
    for (const { name } of [...a.attributes]) if (name !== 'class' && !b.hasAttribute(name)) a.removeAttribute(name);
    for (const { name, value } of [...b.attributes]) if (name !== 'class' && a.getAttribute(name) !== value) a.setAttribute(name, value);
    classes(a, b);
  }
  function node(a, b) {
    if (a.dataset?.own) return; // a canvas looks after itself
    if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    attrs(a, b);
    if (a.nodeName === 'TEXTAREA') { if (a.value !== b.value) a.value = b.value; if (a.textContent !== b.textContent) { const v = a.value; a.textContent = b.textContent; if (a.value !== v) a.value = v; } return; }
    if (a.nodeName === 'INPUT') { const v = b.getAttribute('value') || ''; if (a.type !== 'file' && a.value !== v) a.value = v; return; }
    kids(a, b); if (a.nodeName === 'SELECT' && a.value !== b.value) a.value = b.value;
  }
  function kids(a, b) {
    let o = a.firstChild;
    for (const n of [...b.childNodes]) {
      let m = o; while (m && !alike(m, n)) m = m.nextSibling;
      if (!m) { a.insertBefore(n, o); continue; }
      if (m === o) o = o.nextSibling;
      // Things in between that are gone from the new page go; things that only moved are kept.
      else { const later = new Set([...b.childNodes].map(inner).filter(Boolean)); while (o && o !== m && !later.has(inner(o))) { const x = o.nextSibling; o.remove(); o = x; } if (o === m) o = m.nextSibling; else a.insertBefore(m, o); }
      node(m, n);
    }
    while (o) { const x = o.nextSibling; o.remove(); o = x; }
  }
  return (el, html) => { const t = document.createElement('template'); t.innerHTML = html; const b = document.importNode(t.content, true); kids(el, b); };
})();
