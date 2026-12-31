// What makes this journal somebody's own: their name, their days, what happens every week, and which pages they keep.
const you = () => String(set().name || '').trim(), owner = () => { const n = you(); return n ? n + (/s$/i.test(n) ? '’' : '’s') : 'My'; };
const GUESS = (() => { const l = (navigator.language || '').toUpperCase(), r = l.split('-').at(-1); return { cur: { IN: '₹', GB: '£', US: '$', CA: '$', AU: '$', JP: '¥', KR: '₩', BR: 'R$', PH: '₱', NG: '₦' }[r] || (/^(DE|FR|ES|IT|NL|PT|FI|EL)/.test(l) ? '€' : '$'), hol: { IN: 'in', GB: 'gb', US: 'us' }[r] || 'xx' }; })();
const CURS = [['$', 'Dollars $'], ['€', 'Euros €'], ['£', 'Pounds £'], ['₹', 'Rupees ₹'], ['¥', 'Yen or yuan ¥'], ['₩', 'Won ₩'], ['R$', 'Reais R$'], ['₱', 'Pesos ₱'], ['₦', 'Naira ₦'], ['', 'No sign']], HOLS = [['xx', 'Only the big ones'], ['gb', 'United Kingdom'], ['in', 'India'], ['us', 'United States']];
const numLoc = () => (set().cur ?? GUESS.cur) === '₹' ? 'en-IN' : 'en-GB';
// The main block of the day: work, school or college. No days means there is none. It may run past midnight.
const wlab = () => set().wl || 'Work', wlow = () => wlab().toLowerCase(), wic = () => ({ School: 'pencil', College: 'gradcap' }[wlab()] || 'work');
const overnight = () => WE() <= WS(), noWork = () => workdays() === 'x';
const workSpans = s => { const o = []; if (overnight() && isWork(plus(s, -1)) && WE() > T0) o.push([T0, WE()]); if (isWork(s)) o.push([Math.max(T0, WS()), overnight() ? T1 : Math.min(T1, WE())]); return o.filter(([a, b]) => b > a); };
// Until when today's work lasts, seen from hour h. 0 when there is none right now.
const workEnd = (s, h) => overnight() && isWork(plus(s, -1)) && h < WE() ? WE() : isWork(s) && h >= WS() && h < WE() + (overnight() ? 24 : 0) ? WE() + (overnight() ? 24 : 0) : 0;
// Things that happen every week: classes, clubs, practice.
const classes = () => list('cls'), classOn = (c, s) => (c.wd || '').includes(dt(s).getDay()) && !(c.skip || '').includes(s);
const danceCls = () => classes().find(c => /danc|ballet/i.test(c.t)), danceDays = () => danceCls()?.wd || '', danceAt = () => danceCls()?.h || '';
// Which pages are in the journal. A page that is put away keeps whatever was written in it.
const CORE = 'today write week month year reminders habits themes guide mypages mytrackers myweek removed backup lock'.split(' '), OFF0 = 'dance prayer abroad cycle study';
const hiddenV = () => (set().hide ?? OFF0).split(' ').filter(Boolean), shown = v => CORE.includes(v) || !hiddenV().includes(v);
const showPage = (v, on = true) => { const h = new Set(hiddenV()); on ? h.delete(v) : h.add(v); put('set', 'hide', [...h].join(' ') || '-'); };
const navOf = i => NAV[i][2].filter(([v]) => shown(v));
const HRS = Array.from({ length: 48 }, (_, i) => [String(i / 2), hr(i / 2)]);
const d7 = (v, act, pre = '') => `<div class="d7">${[1, 2, 3, 4, 5, 6, 0].map((d, i) => btn(act, pre + d, WD[i], '', `aria-pressed="${(v || '').includes(d)}"`)).join('')}</div>`;
const bdPick = () => { const [m, d] = S.ov?.type === 'setup' ? [S.su.bd[1], S.su.bd[0]] : (set().bday || '').slice(-5).split('-'); return `<span class="bdp"><select class="in" id="bdd" data-bd="d" aria-label="Birthday, day">${opt('', 'day', !d)}${Array.from({ length: 31 }, (_, i) => opt(pad(i + 1), i + 1, d === pad(i + 1))).join('')}</select><select class="in" id="bdm" data-bd="m" aria-label="Birthday, month">${opt('', 'month', !m)}${MN.map((n, i) => opt(pad(i + 1), n, m === pad(i + 1))).join('')}</select></span>`; };
