// The first run. Someone writes a few lines about their days, the journal reads them, shows what it understood,
// and sets itself up. The reading happens here, with plain word rules. Nothing leaves the device.

/* ---------- what it can recognise ---------- */
// Things people practise: [words, name, icon]
const HOB = [
  [/\b(?:danc(?:e|ing)|ballet|zumba|salsa|hip ?hop|bharatanatyam|kathak)\b/, 'Dance', 'dancer'], [/\bpiano|keyboard lessons?\b/, 'Piano', 'note'], [/\bguitar\b/, 'Guitar', 'note'], [/\bviolin\b/, 'Violin', 'note'], [/\bcello\b/, 'Cello', 'note'], [/\bflute\b/, 'Flute', 'note'], [/\bdrums?(?:ming)?\b/, 'Drums', 'boombox'], [/\bukulele\b/, 'Ukulele', 'note'], [/\b(?:choir|singing|sing|vocal)\b/, 'Singing', 'headphones'], [/\b(?:my |a |the )band\b|band practice/, 'Band', 'boombox'], [/\bmusic (?:class|lesson|practice)/, 'Music', 'note'],
  [/\bfootball\b/, 'Football', 'ball'], [/\bsoccer\b/, 'Soccer', 'ball'], [/\bcricket\b/, 'Cricket', 'ball'], [/\btennis\b/, 'Tennis', 'ball'], [/\bbadminton\b/, 'Badminton', 'ball'], [/\bbasketball\b/, 'Basketball', 'ball'], [/\bvolleyball\b/, 'Volleyball', 'ball'], [/\bhockey\b/, 'Hockey', 'ball'], [/\brugby\b/, 'Rugby', 'ball'], [/\bnetball\b/, 'Netball', 'ball'], [/\bgolf\b/, 'Golf', 'flag'],
  [/\b(?:karate|judo|taekwondo|jiu.?jitsu|bjj|martial arts|kick ?boxing|boxing|muay thai)\b/, '$', 'flag'], [/\b(?:rock )?climbing\b|\bbouldering\b/, 'Climbing', 'flag'], [/\bskat(?:e|ing|eboarding)\b/, 'Skating', 'shoe'], [/\bgymnastics\b/, 'Gymnastics', 'mat'],
  [/\bchess\b/, 'Chess', 'knight'], [/\b(?:pottery|ceramics)\b/, 'Pottery', 'vase'], [/\b(?:drama|theatre|theater|acting)\b/, 'Theatre', 'clapper'], [/\bphotography\b|\btake photos\b/, 'Photography', 'polaroid'],
];
const isHob = t => HOB.some(h => h[0].test(t.toLowerCase())), hobIcon = t => { const l = t.toLowerCase(), h = HOB.find(h => h[0].test(l)) || ACTS.find(a => a.c && a.w.test(l)); return h ? h[2] || h.c[1] : evIcon(t); };
// Everything else: w words, h habits to turn on, p pages, c a weekly thing [name, icon] when it has a day, m a kind of workout.
const ACTS = [
  { w: /\bgym\b|\bwork(?:ing)? ?out\b|\bexercis|\bweights\b|\bcrossfit\b|\bweight ?lifting\b|\bstrength training\b/, h: 'gym', p: 'move', c: ['Gym', 'kettle'], m: 'Gym' },
  { w: /\bswim|\bpool\b/, h: 'swim', p: 'move', c: ['Swim', 'swim'], m: 'Swim' }, { w: /\brun(?:s|ning)?\b(?! (?:a|my|the|an|our|errands|late|out|into|it)\b)|\bjog|\bmarathon\b|\b[51]0?k\b/, h: 'run', p: 'move', c: ['Run', 'shoe'], m: 'Run' },
  { w: /\bwalk(?:s|ing)?\b(?! (?:the|my|our) dogs?)|\bhik(?:e|es|ing)\b|\bsteps\b/, h: 'walk', p: 'move', c: ['Walk', 'shoe'], m: 'Walk' }, { w: /\byoga\b|\bpilates\b|\bstretch/, h: 'yoga', p: 'move', c: ['Yoga', 'mat'], m: 'Yoga' }, { w: /\bcycling\b|\bbike\b|\bbiking\b|\bcycle to\b/, p: 'move', c: ['Cycling', 'flag'], m: 'Cycle' },
  { w: /\bchurch\b|\bbible\b|\bjesus\b|\bchristian\b|\bmass\b(?= on| every|$)/, h: 'pray verse', p: 'prayer', c: ['Church', 'cross'], f: 'cross' }, { w: /\bnamaz\b|\bsalah\b|\bquran\b|\bqur'an\b|\bmosque\b|\bmuslim\b|\bjumu'?ah\b/, h: 'pray verse', p: 'prayer', c: ['Mosque', 'moon'], f: 'moon' }, { w: /\btemple\b|\bpuja\b|\bpooja\b|\bgurdwara\b|\bsynagogue\b|\bshul\b/, h: 'pray', p: 'prayer', c: ['$', 'sun'], f: 'sun' },
  { w: /\bpray(?:er|ers|ing|s)?\b|\bgod\b|\bscripture\b|\bdevotion/, h: 'pray', p: 'prayer' }, { w: /\bmeditat|\bmindful|\bbreathing\b/, h: 'quiet' },
  { w: /\bread(?:s|ing)?\b(?! (?:the|my) (?:bible|quran))|\bnovels?\b|\bbook ?club\b/, h: 'read', p: 'books', c: ['Book club', 'book'], only: /book ?club/ }, { w: /\bdraw(?:s|ing)?\b|\bpaint(?:s|ing)?\b|\bsketch|\bcraft|\bknit|\bcrochet|\bsew(?:ing)?\b|\billustrat|\banimation\b|\bart\b/, h: 'draw', p: 'art', c: ['Art class', 'palette'], only: /art class|(?:drawing|painting|craft|sewing) (?:class|lesson)/ },
  { w: /\bwrit(?:e|ing) (?!about my day)|\bwriter\b|\bblog|\bpoetry\b|\bpoems?\b/, h: 'write' }, { w: /\bcod(?:e|ing)\b|\bprogramming\b/, h: 'code' }, { w: /\b(?:learn(?:ing)?|practi[sc]e|practi[sc]ing|study(?:ing)?|speak(?:ing)?) (?:some |my )?(?:spanish|french|german|korean|japanese|english|italian|mandarin|chinese|hindi|arabic|portuguese|a (?:new )?language)\b|\bduolingo\b|\blanguage class/, h: 'lang', c: ['Language class', 'globe'], only: /class|lesson/ },
  { w: /\bmovies?\b|\bfilms?\b|\bcinema\b|\bnetflix\b|\banime\b|\bk-?dramas?\b|\b(?:tv )?series\b|\btv shows?\b/, p: 'films' }, { w: /\bk-?pop\b|\bbts\b|\bblackpink\b/, p: 'music', k: 1 }, { w: /\bconcerts?\b|\blisten(?:ing)? to (?:\w+ )?music\b|\blove music\b|\bplaylists?\b|\bmusic\b/, p: 'music' },
  { w: /\bcook(?:s|ing)?\b|\bbak(?:e|es|ing)\b|\bmeal ?prep|\brecipes?\b|\bmeals?\b|\bgroceries\b/, h: 'cook', p: 'food' }, { w: /\beat(?:ing)? (?:better|healthy|healthier|well|clean)|\bveg(?:etables|gies)\b|\bfruit\b|\bdiet\b|\blose weight\b/, h: 'veg', p: 'food' },
  { w: /\b(?:medicines?|medications?|meds|pills?|tablets?|vitamins?|insulin)\b/, h: 'med', r: 'Take my medicine' }, { w: /\bstudy(?:ing)?\b(?! abroad)|\bhomework\b|\bexams?\b|\bassignments?\b|\brevision\b/, h: 'study studyh', p: 'study', c: ['Study', 'pencil'] }, { w: /\bskin ?care\b/, h: 'skin' }, { w: /\bclean(?:s|ing)?\b(?! eating)|\btid(?:y|ying)\b|\blaundry\b|\bchores\b|\bhousework\b|\bdeclutter/, h: 'tidy', p: 'clean' },
  { w: /\b(?:dogs?|cats?|puppy|kitten|pets?|rabbit|hamster)\b/, h: 'pet' }, { w: /\bplants\b|\bgarden(?:ing)?\b/, h: 'plants' }, { w: /\b(?:kids?|children|son|daughter|baby|toddler|husband|wife|parents|family)\b/, h: 'fam' }, { w: /\bcall (?:my |home|mum|mom|dad|grand)/, h: 'call' },
  { w: /\bbudget|\bmoney\b|\bspend(?:ing)?\b(?! (?:more |some |a lot of |most of )?(?:my )?(?:time|the|an? |hours|evenings?|weekends?|mornings?))|\bexpenses\b|\bdebts?\b/, h: 'spend', p: 'money bills' }, { w: /\bsav(?:e|ing) (?:up|for|money|more)|\bsavings\b/, p: 'money savings' },
  { w: /\b(?:quit|stop|stopped|give up|less) (?:smoking|vaping|cigarettes)\b|\bsmoke ?free\b/, h: 'smoke' }, { w: /\b(?:less|reduce|too much|off|cut down(?: on)?)(?: \w+){0,2} (?:phone|screen|social media|instagram|tiktok|scrolling)\b|\bscreen time\b|\bscroll(?:ing)?\b|\b(?:phone|instagram|tiktok) (?:less|too much)\b/, h: 'phone' },
  { w: /\bsleep(?:s|ing)?\b(?! at)|\binsomnia\b|\btired\b/, h: 'bed' }, { w: /\bstress(?:ed|ful)?\b|\banxi(?:ous|ety)\b|\bburn(?:t|ed)? ?out\b|\boverwhelmed\b/, h: 'stress quiet' }, { w: /\bovertime\b|\bwork(?:ing)? late\b/, h: 'over' }, { w: /\boutside\b|\bfresh air\b|\bnature\b/, h: 'out' },
  { w: /\bapply(?:ing)? (?:to|for) (?:a |an |the |my )?(?:\w+ )?(?:college|university|uni|masters?|grad|phd|degree)|\bstudy(?:ing)? (?:abroad|in another country)\b|\bget into (?:a |an )?(?:\w+ )?(?:college|university|uni|masters?|grad)/, p: 'abroad' }, { w: /\bvision board\b|\bmanifest/, p: 'vision' }, { w: /\broutines?\b/, p: 'routines' }, { w: /\bbucket list\b/, p: 'yearlist' },
  { w: /\bperiods?\b(?= (?:track|cramps|pain)|s? are)|\bmy period\b|\btrack(?:ing)? my (?:period|cycle)\b|\bmenstrua|\bpcos\b/, p: 'cycle' },
];

/* ---------- days and times ---------- */
const DN = { sun: 0, mon: 1, tue: 2, tues: 2, wed: 3, weds: 3, thu: 4, thur: 4, thurs: 4, fri: 5, sat: 6 }, DAYW = '(?:sun|mon|tues?|weds?|wednes|thu(?:rs?)?|fri|sat(?:ur)?)(?:days?)?', dnum = w => ({ su: 0, mo: 1, tu: 2, we: 3, th: 4, fr: 5, sa: 6 }[w.slice(0, 2)]);
const between7 = (a, b) => { let o = '', i = a; for (let n = 0; n < 7; n++) { o += i; if (i === b) break; i = (i + 1) % 7; } return o; };
// Finds the days in a phrase: '' when it names none, all seven for "every day".
function daysIn(t) {
  let o = new Set(), m; const all = s => [...s].forEach(x => o.add(x));
  const ex = (m = t.match(new RegExp(`\\b(?:except|but not|not on|apart from)\\s+(?:on\\s+)?((?:${DAYW}(?:\\s*(?:,|and|or|&)\\s*)?)+|weekends?)`))) ? m[1] : ''; if (ex) t = t.replace(m[0], ' ');
  t = t.replace(new RegExp(`\\b(${DAYW})\\s*(?:to|-|–|through|till|until)\\s*(${DAYW})\\b`, 'g'), (_, a, b) => { all(between7(dnum(a), dnum(b))); return ' '; });
  if (/\bweekdays?\b|\bweek ?days\b|\bduring the week\b/.test(t)) all('12345'); if (/\bweekends?\b/.test(t)) all('60');
  if (m = t.match(/\b([3-7]|three|four|five|six|seven) days (?:a|per|each|every) week\b/)) all({ 3: '135', three: '135', 4: '1245', four: '1245', 5: '12345', five: '12345', 6: '123456', six: '123456' }[m[1]] || '1234560');
  // Whole names always count. Short ones only next to a word or mark that makes them a day, so "the sun" and "I sat" do not.
  for (m of t.matchAll(/\b(sun|mon|tues|wednes|thurs|fri|satur)days?\b/g)) o.add(String(dnum(m[1])));
  for (m of t.matchAll(/(?:\b(?:on|every|each|and|also)\s+|[,/&+(]\s*)(sun|mon|tues?|weds?|thu(?:rs?)?|fri|sat)s?\b(?!\s+(?:down|up|is|was))/g)) o.add(String(dnum(m[1])));
  if (o.size) for (m of t.matchAll(/\b(mon|tues?|weds?|thu(?:rs?)?|fri)s?\s*(?=[,/&+]|and\b)/g)) o.add(String(dnum(m[1])));
  if (!o.size && (ex || /\b(?:every ?day|everyday|daily|each day|seven days|all week|every (?:single )?(?:morning|night|evening|afternoon))\b/.test(t))) all('1234560');
  if (ex) [...daysIn(ex.replace(/^(?=\w)/, 'on '))].forEach(x => o.delete(x));
  return [1, 2, 3, 4, 5, 6, 0].filter(d => o.has(String(d))).join('');
}
const T1R = '(\\d{1,2})(?:[:.](\\d\\d))?\\s*(am|pm)?', UNIT = '(?!\\s*(?:%|k\\b|kg|km|miles?|minutes?|mins?|hours?|hrs?|glass|cups?|pages?|times?|days?|years?|weeks?|months?|steps|people|kids|st\\b|nd\\b|rd\\b|th\\b|litres?|liters?|percent|\\/))';
const cands = (h, mi, ap) => { h = +h; const f = (+mi || 0) / 60; if (h > 23) return []; if (h > 12 || h === 0) return [h + f]; const am = h % 12 + f, pm = h % 12 + 12 + f; return ap === 'am' ? [am] : ap === 'pm' ? [pm] : [am, pm]; };
// "10 to 7", "9:30am - 6", "8pm to 6am". Picks the reading that makes a sensible stretch of the day.
function rangeIn(t) {
  const night = /\bnights?\b|\bovernight\b|\bgraveyard\b/.test(t), eve = /\bevenings?\b|\bafter school\b|\bafter work\b/.test(t); let best = null;
  for (const m of t.matchAll(new RegExp(`\\b${T1R}\\s*(?:to|-|–|till|until|til)\\s*(?:about |around )?${T1R}\\b${UNIT}`, 'g'))) for (const a of cands(m[1], m[2], m[3])) for (const b of cands(m[4], m[5], m[6])) {
    const len = (b - a + 24) % 24; if (len < .5 || len > 14) continue; let s = 0; if (night) s += a >= 17 ? 5 : 0; else if (eve) s += a >= 15 ? 4 : 0; else s += a >= 6 && a <= 14 ? 4 : a >= 5 && a < 20 ? 2 : 0; if (len >= 3 && len <= 11) s += 2; if (b > a) s += 1;
    if (!best || s > best.s) best = { s, a, b, len, all: m[0] };
  }
  return best;
}
// One time: "at 5", "6:30 am", "by 11", "noon".
function timeIn(t) {
  if (/\bnoon\b|\bmidday\b/.test(t)) return 12; if (/\bmidnight\b/.test(t)) return 0;
  const m = t.match(new RegExp(`\\b(\\d{1,2})(?:[:.](\\d\\d))?\\s*(am|pm)\\b`)) || t.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/) || t.match(new RegExp(`\\b(?:at|by|around|from|before|after|until|till|about)\\s+(\\d{1,2})\\b${UNIT}(?!\\s*[:.]\\d)`)); if (!m) return null;
  const c = cands(m[1], m[2], m[3]); if (!c.length) return null; if (c.length === 1) return c[0];
  if (/\bmornings?\b|\bwake|\bget up|\bbefore (?:work|school|college)/.test(t)) return c[0]; if (/\bevenings?\b|\bnights?\b|\bafter (?:work|school|college)|\bbed\b|\bsleep\b/.test(t)) return c[0] < 4 ? c[0] : c[1];
  return c[0] >= 7 && c[0] < 12 ? c[0] : c[1];
}
const hmOf = h => h === null || h === undefined ? '' : pad(Math.floor(h) % 24) + ':' + pad(Math.round(h % 1 * 60));

/* ---------- reading a few lines ---------- */
const JOB = /\bwork(?:s|ing)?\b(?! ?outs?\b|ing out\b| on\b)|\bjob\b|\boffice\b|\bshifts?\b|\bfreelanc|\bmy (?:own )?(?:business|shop|company)\b|\bnine to five\b|\bi(?:'m| am) an? (?:\w+ ){0,3}(?:nurse|teacher|doctor|engineer|developer|designer|manager|chef|driver|lawyer|accountant|barista|artist|consultant|writer|analyst|cashier|electrician|plumber|carer|pharmacist|dentist|assistant)\b|\bi teach\b/;
const COLL = /\b(?:college|uni|university|campus|lectures?|undergrad|degree|phd|masters?)\b/, SCH = /\b(?:school|homeschool|\d+(?:st|nd|rd|th) (?:grade|standard)|sixth form|year (?:[7-9]|1[0-3])|a-?levels|gcses?|high ?schooler)\b/;
const NOT = /\b(?:don'?t|do not|doesn'?t|can'?t|cannot|never|no longer|not|isn'?t|hate|no|without)\b/, WISH = /\benough\b|\bas (?:much|often)\b|\bregularly\b|\bwant\b|\bwish\b|\bneed\b|\bshould\b|\bproperly\b|\bwell\b/;
const cap = s => s.replace(/^./u, c => c.toUpperCase());
function readLines(raw) {
  const r = { kind: '', wd: '', ws: 9, we: 17, cls: [], hab: new Set(), pages: new Set(), mv: new Set(), goals: [], rem: [], fic: '', kpop: 0, own: [], notes: [], up: null, bed: null, t0: 5 };
  let txt = ' ' + raw.toLowerCase().replace(/[‘’]/g, "'").replace(/\b([ap])\.\s?m\b\.?/g, '$1m').replace(/\bo'?clock\b/g, '').replace(/\bhalf past (\d{1,2})\b/g, '$1:30').replace(/\bnoon\b/g, '12pm').replace(/\b(nine|ten|eight) to (five|six|seven)\b/g, (_, a, b) => `${{ eight: 8, nine: 9, ten: 10 }[a]} to ${{ five: 5, six: 6, seven: 7 }[b]}`).replace(/\b9-to-5\b/g, '9 to 5').replace(/[ \t]+/g, ' ') + ' ';
  const low = raw.toLowerCase().replace(/[‘’]/g, "'"), blocks = [], sents = txt.split(/[;!?\n]+|\.(?!\d)/).map(s => s.trim()).filter(Boolean);
  const want = (w, s) => { const b = s.slice(0, w).split(/,|\bbut\b|\band\b/).at(-1); return !NOT.test(b) || WISH.test(s.slice(w)) || WISH.test(b); };
  for (const s of sents) {
    let m, u;
    // Goals, in the person's own words.
    if (m = s.match(/(?:\bi(?:'d| would)? (?:really )?(?:want|like|love|hope|plan|need|wish)|\bi(?:'m| am) (?:trying|hoping|planning)|\btrying|\bmy (?:big |main )?goals? (?:is|are|this year is)|\bhoping)\s+to\s+(.{3,140})$/)) for (const g of m[1].split(/,\s*(?:and\s+)?(?:to\s+)?|\s+and\s+(?:to\s+)?(?=(?:be|get|learn|save|run|read|write|start|stop|quit|find|finish|travel|make|lose|eat|sleep|swim|drink|go|build|move|buy|spend|cook|practi[sc]e|draw|paint|visit|become|join|apply|publish|walk|run|call|see|try|pray|dance|sing|work|exercise|keep|have|grow|drink)\b)/)) { const q = g.replace(/^(?:also|then|maybe|finally|just)\s+/, '').trim(); if (q.length > 2 && r.goals.length < 6) { const at = low.indexOf(q); r.goals.push(cap((at < 0 ? q : raw.slice(at, at + q.length)).slice(0, 80))); } }
    // Waking up and going to bed.
    if (m = s.match(/\b(?:wake|waking|get|getting|up) (?:up )?(?:\w+ )?(?:at|by|around|before)\s+[^,]*?(?=,| and |$)/)) { const h = timeIn(m[0] + ' wake'); if (h !== null && h < 14) { r.up = h; r.hab.add('up'); r.pages.add('routines'); } }
    if (m = s.match(/\b(?:(?:go|going|get|be|in) (?:to |in )?bed|sleep|asleep)\s+(?:at|by|around|before|about)\s+[^,]*?(?=,| and |$)/)) { const h = timeIn(m[0]); if (h !== null) { r.bed = h; r.hab.add('bed'); r.pages.add('routines'); } }
    // Cut the sentence into pieces that each hold one activity, and hand the days and times to the right one.
    const parts = []; for (const p of s.split(/,\s*|\s+(?:and|then|but|plus|while|also)\s+(?=\D)/)) {
      const hit = find(p); if (parts.length && !hit.length) parts.at(-1).t += ', ' + p; else parts.push({ t: p, hit });
    }
    if (!parts.length) continue; let lead = '';
    if (!parts[0].hit.length && parts.length > 1) lead = parts.shift().t; else if (parts[0].hit.length && (m = parts[0].t.match(new RegExp(`^(?:so |and |then )?(?:on |every |during (?:the )?)?(?:weekends?|weekdays?|week|${DAYW})(?: (?:mornings?|evenings?|nights?|afternoons?))?\\b(?=.*\\bi\\b)`)))) lead = m[0].replace(/^(?=\w{3})/, 'on ');
    const ld = lead ? daysIn(lead) : '';
    parts.forEach((p, i) => {
      const own = daysIn(p.t), dd = own || ld || (i && !p.hit.some(h => h.job) && parts[i - 1].dd !== '1234560' && /\b(?:class|lesson|practice|training)\b/.test(p.t) ? parts[i - 1].dd : ''), rg = rangeIn(p.t), h1 = rg ? null : timeIn(p.t.replace(/\b(?:wake|get) up\b.*?(?=,|$)/, '')); p.dd = dd;
      for (const h of p.hit) {
        if (!want(h.at, p.t)) continue;
        if (h.job) { blocks.push({ kind: h.job, dd: own || (ld !== '1234560' ? ld : ''), rg, h1, t: p.t }); continue; }
        if (h.hob) { if (h.name === 'Dance') r.pages.add('dance'); const daily = dd === '1234560'; push({ t: h.name, ic: h.ic, wd: dd, h: hmOf(rg ? rg.a : h1), len: rg ? Math.min(8, rg.len) : 1, pr: 1 }); if (h.name === 'Dance') r.hab.add('dance'); else if (!dd || daily || [...dd].length > 1) r.hab.add('prac'); if (/^(?:Football|Soccer|Cricket|Tennis|Badminton|Basketball|Volleyball|Hockey|Rugby|Netball)$/.test(h.name)) { r.mv.add('Sport'); r.pages.add('move'); } continue; }
        const a = h.a; (a.h || '').split(' ').filter(Boolean).forEach(x => r.hab.add(x)); (a.p || '').split(' ').filter(Boolean).forEach(x => r.pages.add(x)); if (a.m) r.mv.add(a.m); if (a.f && !r.fic) r.fic = a.f; if (a.k) r.kpop = 1;
        if (a.r && h1 !== null) r.rem.push({ t: a.r, h: hmOf(h1), rep: 'd' });
        if (a.c && dd && dd !== '1234560' && (!a.only || a.only.test(p.t))) push({ t: a.c[0] === '$' ? cap(h.word) : a.c[0], ic: a.c[1], wd: dd, h: hmOf(rg ? rg.a : h1), len: rg ? Math.min(8, rg.len) : 1 });
      }
      // Anything else that is clearly a class or a club: "robotics club on Friday".
      if (dd && dd !== '1234560' && !p.hit.some(h => h.hob || h.a?.c) && (m = p.t.match(/\b([a-z][a-z-]{2,})\s+(class(?:es)?|lessons?|club|training|practice|rehearsals?|tuition|therapy|group)\b/)) && !/^(?:the|have|has|some|extra|other|online|evening|morning|take|teach|attend|for|and|with|every|our|her|his|their|work|support)$/.test(m[1])) { push({ t: cap(m[1] + ' ' + m[2].replace(/^classes$/, 'class').replace(/^lessons$/, 'lesson').replace(/^rehearsals$/, 'rehearsal')), ic: evIcon(p.t), wd: dd, h: hmOf(rg ? rg.a : h1), len: rg ? Math.min(8, rg.len) : 1, ...(/club|training|practice|class|lesson/.test(m[2]) ? { pr: 1 } : {}) }); }
    });
  }
  function find(p) {
    const o = [], add = (w, x) => { const m = p.match(w); if (m) o.push({ at: m.index, word: m[0], ...x }); };
    const plans = /\b(?:apply(?:ing)?|get(?:ting)? into|abroad|applications?|looking for|job hunt|before|after|back from|home from|when i get|finished)\b[^,]*$/, jm = p.match(JOB), cm = p.match(COLL), sm = p.match(SCH), free = m => m && !plans.test(p.slice(0, m.index)) && !/\babroad\b/.test(p.slice(m.index));
    if (free(jm)) o.push({ at: jm.index, job: 'Work' }); else if (free(cm)) o.push({ at: cm.index, job: 'College' }); else if (free(sm) && !/\b(?:kids?|children|son|daughter|them|him|her)\b/.test(p.slice(0, sm.index))) o.push({ at: sm.index, job: 'School' });
    if (jm && (free(cm) || free(sm)) && !o.some(x => x.job !== 'Work') && /\bstudent\b|\bstudy\b/.test(p)) o.push({ at: 0, job: cm ? 'College' : 'School' });
    if (!o.length && /\bstudent\b/.test(p)) o.push({ at: p.indexOf('student'), job: 'College' });
    for (const [w, n, ic] of HOB) add(w, { hob: 1, name: n, ic }); o.forEach(h => { if (h.name === '$') h.name = cap(h.word); });
    for (const a of ACTS) add(a.w, { a }); if (o.some(x => x.a?.k)) return o.filter(x => !(x.a?.p === 'music' && !x.a.k)); return o;
  }
  function push(c) { const e = r.cls.find(x => x.t === c.t); if (!e) return r.cls.push(c); if (!e.wd) Object.assign(e, c); else if (c.wd && c.h === e.h) e.wd = [1, 2, 3, 4, 5, 6, 0].filter(d => (e.wd + c.wd).includes(d)).join(''); else if (c.wd && !e.h) e.h = c.h; else if (c.wd && c.wd !== e.wd) r.cls.push(c); }

  // The main block: the one with the clearest hours. A second one becomes a weekly thing.
  const none = /\b(?:don'?t work|not working|retired|unemployed|between jobs|stay[- ]at[- ]home|no job|on (?:maternity|parental|a) (?:leave|break))\b/.test(txt), roll = /\b(?:shifts?|hours|rota|schedule) (?:always |often |keeps? )?(?:chang|var|rotat)|\b(?:rotating|irregular|different|flexible|no (?:fixed|set|regular)) (?:shifts?|hours|schedule|rota)\b/.test(txt);
  const kinds = [...new Set(blocks.map(b => b.kind))].filter(k => !(none && k === 'Work')).map(k => { const l = blocks.filter(b => b.kind === k), x = l.find(b => b.rg) || l.find(b => b.h1 !== null) || l[0]; return { ...x, dd: x.dd || l.map(b => b.dd).find(Boolean) || '' }; });
  kinds.sort((a, b) => (/part[- ]time/.test(a.t) - /part[- ]time/.test(b.t)) || (!!b.rg - !!a.rg) || (a.kind === 'Work' ? 1 : 0) - (b.kind === 'Work' ? 1 : 0));
  const main = kinds[0]; if (main) {
    r.kind = main.kind; r.wd = main.dd || '12345'; if (main.rg) { r.ws = main.rg.a; r.we = main.rg.b % 24; r.timed = 1; } else { [r.ws, r.we] = { Work: [9, 17], School: [8, 15], College: [9, 16] }[main.kind]; if (/\bnights?\b/.test(main.t) && main.kind === 'Work') [r.ws, r.we] = [21, 6]; else if (main.h1 !== null && main.h1 < 14) { r.we = Math.min(23, main.h1 + r.we - r.ws); r.ws = main.h1; } }
    if (roll) { r.wd = 'x'; r.notes.push('Your hours change, so I left them off. Add each shift as a plan on the calendar.'); }
    for (const k of kinds.slice(1)) if (k.dd || k.rg) push({ t: k.kind, ic: { Work: 'work', School: 'pencil', College: 'gradcap' }[k.kind], wd: k.dd || '12345', h: hmOf(k.rg ? k.rg.a : k.h1), len: k.rg ? Math.min(8, k.rg.len) : 1 });
  }
  if (kinds.some(k => k.kind !== 'Work') || /\bstudent\b|\bexams?\b|\bhomework\b|\bassignments?\b/.test(txt)) { r.hab.add('study'); r.hab.add('studyh'); r.pages.add('study'); }
  if (r.up !== null && r.up < 5) r.t0 = Math.max(0, Math.floor(r.up));
  // An early or late night worker's evening ends elsewhere, so the day strip starts a little earlier for them.
  if (r.kind && r.wd !== 'x' && r.ws < 5) r.t0 = Math.min(r.t0, Math.floor(r.ws));
  r.found = !!(r.kind || r.cls.length || r.hab.size || r.pages.size || r.goals.length);
  return r;
}
/* ---------- the three steps ---------- */
const FILL = ['walk', 'read', 'bed', 'call', 'out'];
// The pages worth asking about on the first day. Every other page is there, and Settings, My pages, has the full list.
const EXTRA = () => [['study', 'Study'], ['move', 'Workout'], ['dance', 'Dance'], ['prayer', 'Faith'], ['cycle', 'Period'], ['food', 'Meal plan'], ['clean', 'Home'], ['money', 'Money'], ['vision', 'Vision board'], ['abroad', 'Study abroad'], ['kpop', 'Music'], ['films', 'Films'], ['books', 'Books'], ['art', 'Art'], ['people', 'People'], ['letters', 'Letters']];
const WITH = { money: ['bills', 'savings'] };
const SUK = [['School', 'School', 'pencil'], ['College', 'College', 'gradcap'], ['Work', 'Work', 'work'], ['', 'Home, or a mix', 'island']];
const sampleOf = k => SAMPLE[{ Work: 0, College: 1, '': 2, School: 3 }[k ?? 'Work']];
const SAMPLE = [
  'I work 9 to 5 on weekdays. Gym on Monday and Thursday at 7pm. I want to read more and sleep by 11. I have a cat.',
  'I’m in college Monday to Friday, 10 to 4. Guitar on Saturdays at 11. I have exams in May, I love films, and I want to save up for a trip.',
  'I look after my kids at home. Yoga on Tuesday and Friday at 6 in the morning, church on Sundays at 10. I want to cook more and scroll less.',
  'School is Monday to Friday, 8 to 3. Football on Tuesday at 4 and piano on Saturday at 11. I have maths exams in March. I want to draw more and sleep by 10.',
];
const dayWords = w => { const l = [1, 2, 3, 4, 5, 6, 0].filter(d => (w || '').includes(d)), n = d => WD[(d + 6) % 7]; return !l.length ? 'no fixed day' : l.length === 7 ? 'every day' : l.join('') === '12345' ? 'Mon to Fri' : l.join('') === '60' ? 'weekends' : l.length > 2 && (l.at(-1) || 7) - l[0] === l.length - 1 ? `${n(l[0])} to ${n(l.at(-1))}` : l.map(n).join(', '); };
const newSu = () => { const b = (set().bday || '').split('-'); return { step: set().setup ? 0 : -1, bd: [b[1] || '', b[0] || ''], cur: set().cur ?? GUESS.cur, hol: set().hol || GUESS.hol, k0: set().setup ? (noWork() ? '' : wlab()) : null, hp: 0 }; };
function heard(r) {
  const o = [], P = Object.fromEntries(EXTRA()); if (r.kind) o.push([{ Work: 'work', School: 'pencil', College: 'gradcap' }[r.kind], r.wd === 'x' ? r.kind + ', changing hours' : `${r.kind}, ${dayWords(r.wd)}${r.timed ? `, ${hr(r.ws)} to ${hr(r.we)}` : ''}`]);
  r.cls.forEach(c => o.push([c.ic, `${c.t}, ${dayWords(c.wd)}${c.h ? ' at ' + hm(c.h) : ''}`])); r.goals.forEach(g => o.push(['balloon', g])); TRK.filter(t => r.hab.has(t[1])).forEach(t => o.push([t[2], t[0]]));
  [['prayer', 'candle'], ['abroad', 'plane'], ['cycle', 'heart']].forEach(([v, ic]) => r.pages.has(v) && o.push([ic, P[v] + ' page'])); return o;
}
const heardHTML = t => { const l = heard(readLines(t)); return l.length ? l.slice(0, 14).map(([ic, x]) => `<span>${ico(ICONS.includes(ic) || STK.has(ic) ? ic : 'star')}${esc(x)}</span>`).join('') + (l.length > 14 ? `<span>and ${l.length - 14} more</span>` : '') : `<em>${t.trim().length > 25 ? 'Nothing I know yet. Try naming your days, times and hobbies, or just go on and choose by hand.' : 'What I understand will show up here while you write.'}</em>`; };
let liveT = 0; const setupLive = () => { clearTimeout(liveT); liveT = setTimeout(() => { if ($('heard')) $('heard').innerHTML = heardHTML($('n-about').value); }, 180); };
// Turns what was read, plus anything already in the journal, into choices to look over.
function propose(text) {
  const r = readLines(text), u = S.su; if (!r.kind && u.k0) { r.kind = u.k0; r.wd = '12345'; [r.ws, r.we] = { Work: [9, 17], School: [8, 15], College: [9, 16] }[u.k0]; }
  if (/School|College/.test(r.kind) || r.cls.some(c => /^(?:School|College)$/.test(c.t))) { r.pages.add('study'); ['study', 'studyh'].forEach(h => r.hab.add(h)); }
  const again = !!set().setup, now = again ? classes().map(c => ({ ...c })) : [];
  const on = new Set(again ? trackers().filter(t => t.ty !== 'yes' || t.on).map(t => aliasOf(t.k)) : TRK.filter(t => t[3] !== 'yes' && t[4].def).map(t => t[1])); r.hab.forEach(h => on.add(h)); if (!again) for (const f of FILL) if ([...on].filter(h => TRK.find(t => t[1] === h)?.[3] === 'yes').length < 4) on.add(f);
  const ids = TRK.map(t => t[1]), pg = new Set(EXTRA().map(x => x[0]).filter(shown)); r.pages.forEach(p => pg.add(p));
  Object.assign(u, { step: 2, hp: 0, text, note: r.notes.join(' '), found: r.found, kind: r.kind || (again && workdays() !== 'x' ? wlab() : ''), wd: r.kind ? r.wd : again ? workdays() : '12345', ws: r.kind ? r.ws : WS(), we: r.kind ? r.we : WE(), cls: [...now, ...r.cls.filter(c => !now.some(n => n.t.toLowerCase() === c.t.toLowerCase() && (n.wd || '') === c.wd))], hab: on, order: [...ids.filter(i => on.has(i)), ...ids.filter(i => !on.has(i))], pages: pg, goals: r.goals.filter(g => !list('goal').some(x => x.t === g)), rem: r.rem, mv: [...r.mv], fic: r.fic, up: r.up, bed: r.bed, t0: r.t0 });
}
function applySetup() {
  const u = S.su, off = [...hiddenV().filter(v => v !== '-' && !EXTRA().some(x => x[0] === v || WITH[x[0]]?.includes(v))), ...EXTRA().map(x => x[0]).filter(v => !u.pages.has(v)).flatMap(v => [v, ...(WITH[v] || [])])], first = !set().setup, bd = u.bd[0] && u.bd[1] ? u.bd[1] + '-' + pad(Math.min(+u.bd[0], days('2028-' + u.bd[1]))) : '';
  putAll('set', { wl: u.kind || 'Work', wd: u.kind ? u.wd || 'x' : 'x', ws: u.ws, we: u.we, hide: off.join(' ') || '-', about: u.text,  setup: 1, name: u.name, cur: u.cur, hol: u.hol, bday: bd });
  TRK.forEach(([t, id, ic, ty]) => { const k = trKey(id), w = u.hab.has(id), e = item(k); if (!!e.off === w || e.x && w) put(k, 'off', w ? 0 : 1); if (w && e.x) put(k, 'x', null); if (w && ty === 'yes' && !e.on) put(k, 'on', 1); });
  if (u.fic === 'cross') putAll(trKey('verse'), { t: 'Read my Bible', ic: 'bible' }), put(trKey('pray'), 'ic', 'cross');
  if (u.bed !== null) put(trKey('bed'), 't', 'In bed by ' + hr(u.bed)); if (u.up !== null) put(trKey('up'), 't', 'Up by ' + hr(u.up));
  const only = u.cls.filter(c => c.pr); if (only.length === 1 && u.hab.has('prac')) putAll(trKey('prac'), { t: only[0].t, ic: only[0].ic });
  classes().forEach(c => { if (!u.cls.some(x => x.k === c.k)) put(c.k, 'x', 1); }); u.cls.forEach(({ k, ...c }) => { if (!k) add('cls', c); });
  u.goals.forEach(t => add('goal', { t })); u.rem.forEach(e => { if (!list('rem').some(x => x.t === e.t)) add('rem', { ...e, dt: e.h > new Date().toTimeString().slice(0, 5) && today() >= FIRST ? today() : plus(home(), today() < FIRST ? 0 : 1), c: 'body' }); });
  const rt = (g, t) => { if (!list('rout', g).some(x => x.t === t)) add('rout', { g, t }); }; if (first) { if (u.hab.has('pray')) rt('rm', 'Pray'); if (u.hab.has('med')) rt('rm', 'Take my medicine'); if (u.kind) rt('rm', 'Pack my bag'); if (u.hab.has('pet')) rt('rm', 'Feed my pet'); if (u.hab.has('skin')) rt('rn', 'Skincare'); }
  if (first) Edit.clear(); S.su = null; S.drafts['n-about'] = ''; S.ov = null; S.v = 'today'; S.d = home();
}
const SETUP = {
  setup: () => { S.su = newSu(); if (set().setup) S.su.step = 1; S.drafts['n-about'] = set().about || ''; S.drafts['n-suname'] = you(); S.ov = { type: 'setup' }; },
  suback: () => { S.su.step--; }, suex: () => { S.drafts['n-about'] = sampleOf(S.su.k0); if ($('n-about')) $('n-about').value = S.drafts['n-about']; }, suhi: () => { S.su.step = 0; }, suk: v => { S.su.k0 = v; S.su.name = $('n-suname').value.trim().slice(0, 24); S.drafts['n-suname'] = S.su.name; }, suclose: () => { S.ov = null; S.su = null; },
  suskip: () => { S.su.name ??= you(); propose(S.drafts['n-about'] = ''); }, sukind: k => { S.su.kind = k; }, suday: d => { const w = S.su.wd.replace('x', ''); S.su.wd = w.includes(d) ? w.replace(d, '') : w + d; }, sucls: i => { S.su.cls.splice(+i, 1); }, sugoal: i => { S.su.goals.splice(+i, 1); },
  suhab: id => { const h = S.su.hab; h.has(id) ? h.delete(id) : h.add(id); }, suhp: n => { S.su.hp = +n; }, supg: v => { const p = S.su.pages; p.has(v) ? p.delete(v) : p.add(v); },
  sth: x => { const k = 'd_' + S.d, f = 'v_' + trKey('studyh').slice(5); put(k, f, Math.max(0, (+day(S.d)[f] || 0) + +x) || ''); if (+x > 0) JR.cheer(8); },
  sudone: () => { applySetup(); render0(); },
};
const render0 = () => { setTimeout(() => { JR.Stage.burst(0, 0, 60, true); if (!set().toured) { S.ov = { type: 'tour', i: 0 }; JR.render(); } else toast('Your journal has changed to fit'); }, 30); };
const setupChange = t => { const k = t.dataset.su; S.su[k] = /^w[se]$/.test(k) ? +t.value : t.value; };
function setupSubmit(kind, a, t) {
  const u = S.su; if (kind === 'suname') { u.name = t.slice(0, 24); u.step = 1; const w = $('n-supw')?.value; delete S.drafts['n-supw']; if (w) Lock.first(w); return; }
  if (kind === 'suabout') { u.name ??= you(); if (!t) { toast('Write a line or two, or choose by hand'); return false; } propose(t); }
}
const suSel = (k, l, v, lab) => `<select class="in" id="su-${k}" data-su="${k}" aria-label="${lab}">${l.map(([a, n]) => opt(a, n, String(v) === a)).join('')}</select>`;
function setupSheet() {
  const u = S.su, dots = `<span class="dots" aria-label="Step ${u.step + 1} of 3">${[0, 1, 2].map(i => `<i class="${i <= u.step ? 'on' : ''}"></i>`).join('')}</span>`, x = set().setup ? btn('suclose', '', 'Never mind', 'lk') : '';
  if (u.step === -1) return `<div class="ov-in su su0 suw" role="dialog" aria-label="Welcome"><h1>${GL() ? 'Welcome' : cut('Welcome', 5)}</h1><p class="lead">This is your own journal. One calm place for your whole life, made to fit you.</p><div class="suh3">${[['calendar', 'Plan', 'Your days, school or work, and everything coming up.'], ['sprout', 'Grow', 'Habits, moods, goals and money, one small step at a time.'], ['pencil', 'Remember', 'Write, add photos, and send letters to your later self.']].map(([i, h, t]) => `<div>${ico(i, 'xl')}<b>${h}</b><span>${t}</span></div>`).join('')}</div><p class="mut">Everything you write stays on this computer. No account, no internet.</p><p class="foot">${btn('suhi', '', 'Let’s begin', 'solid', 'autofocus')}${btn('restore', '', 'I have a saved copy', 'lk')}</p></div>`;
  if (u.step === 0) return `<form class="ov-in su su0" data-add="suname" role="dialog" aria-label="Set up, step 1 of 3"><img class="sup" src="${pic('chick')}" alt=""><h1>${GL() ? 'Hello' : cut('Hello', 5)}</h1><p class="lead">Two small questions, and this journal is yours.</p><label class="qa"><span>What should I call you?</span><input class="in ttl" id="n-suname" maxlength="24" value="${esc(S.drafts['n-suname'])}" placeholder="Your name, or leave it empty" autocomplete="off"></label>${set().setup || Lock.on() ? '' : `<label class="qa supw"><span>A password, only if you want a lock</span><input class="in" id="n-supw" type="password" value="${esc(S.drafts['n-supw'])}" placeholder="Leave it empty for no lock" autocomplete="off"></label>`}<p class="suq">What fills most of your days?</p><div class="suk">${SUK.map(([v, n, ic]) => btn('suk', v, ico(ic) + `<span>${n}</span>`, '', `aria-pressed="${u.k0 === v}"`)).join('')}</div><p class="foot"><button class="solid">Next</button>${x}${dots}</p></form>`;
  if (u.step === 1) return `<form class="ov-in su su1" data-add="suabout" role="dialog" aria-label="Set up, step 2 of 3"><h2>${u.name ? esc(u.name) + ', tell' : 'Tell'} me about your days</h2><p class="lead">A few lines, the way you would say it. Your days, your hobbies, what you want more of.</p><textarea class="ta write" id="n-about" rows="5" maxlength="4000" placeholder="${sampleOf(u.k0)}" aria-label="About your days">${esc(S.drafts['n-about'])}</textarea><div class="heard" id="heard" aria-live="polite">${heardHTML(S.drafts['n-about'] || '')}</div><p class="foot"><button class="solid">Make it mine</button>${btn('suex', '', 'Show me an example', 'soft')}${x || btn('suskip', '', 'Skip, I will choose by hand', 'lk')}${dots}</p><p class="mut priv">This is read on your own device. It is never sent anywhere.</p></form>`;
  const nm = [['Work', 'Work'], ['School', 'School'], ['College', 'College'], ['', 'Nothing fixed']], per = 12, hs = u.order.slice(u.hp * per, (u.hp + 1) * per), HP = Math.ceil(u.order.length / per), P = EXTRA(), yes = [...u.hab].filter(h => TRK.find(t => t[1] === h)?.[3] === 'yes').length;
  return `<div class="ov-in su su2" role="dialog" aria-label="Set up, step 3 of 3"><header><h2>${u.found ? 'Here is what I understood' : 'Choose what you want in it'}</h2><p class="mut">Tap anything to change it. You can always change it later in Settings.</p></header><div class="sug">
  <section><h3>My days</h3><div class="chips">${nm.map(([v, n]) => btn('sukind', v, n, 'chip', `aria-pressed="${u.kind === v}"`)).join('')}</div>${u.kind ? `${d7(u.wd, 'suday')}<p class="line2"><label>From ${suSel('ws', HRS, u.ws, 'Starts')}</label><label>to ${suSel('we', HRS, u.we, 'Ends')}</label></p>` : ''}${u.note ? `<p class="mut">${esc(u.note)}</p>` : ''}<h3>Every week</h3>${u.cls.length ? `<div class="sul">${u.cls.slice(0, 6).map((c, i) => `<div class="row">${ico(c.ic)}<span><b>${esc(c.t)}</b><small>${dayWords(c.wd)}${c.h ? ' at ' + hm(c.h) : ''}</small></span>${btn('sucls', i, '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>', 'x', `aria-label="Remove ${esc(c.t)}"`)}</div>`).join('')}${u.cls.length > 6 ? `<p class="mut">and ${u.cls.length - 6} more</p>` : ''}</div>` : '<p class="mut">No classes or clubs yet. Add them any time in Settings, My days.</p>'}${u.goals.length ? `<h3>Goals I heard</h3><div class="sul">${u.goals.slice(0, 4).map((g, i) => `<div class="row">${ico('balloon')}<span><b>${esc(g)}</b></span>${btn('sugoal', i, '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>', 'x', `aria-label="Remove ${esc(g)}"`)}</div>`).join('')}</div>` : ''}</section>
  <section><h3>Track every day</h3><div class="suh">${hs.map(id => { const t = TRK.find(t => t[1] === id); return btn('suhab', id, `${ico(t[2])}<span>${t[0]}</span>`, '', `aria-pressed="${u.hab.has(id)}"`); }).join('')}</div><p class="suhp">${btn('suhp', (u.hp + 1) % HP, u.hp + 1 < HP ? 'More ideas' : 'Back to the first ones', 'soft')}<span class="mut">${yes > 8 ? `${yes} habits is a lot to start with. Six is plenty` : plural(yes, 'habit') + ' chosen'}</span></p></section>
  <section><h3>Pages</h3><div class="chips pgs">${P.map(([v, n]) => btn('supg', v, n, 'pgt', `aria-pressed="${u.pages.has(v)}"`)).join('')}</div><p class="mut">The rest is always there. Settings, My pages, has the full list.</p></section></div>
  <p class="foot">${btn('sudone', '', set().setup ? 'Change my journal' : 'Open my journal', 'solid')}${btn('suback', '', 'Back', 'soft')}${x}${dots}</p></div>`;
}

/* ---------- settings: my days, my pages ---------- */
V.study = () => {
  const t = today(), hw = list('rem').filter(e => e.c === 'study' && !e.d).sort((a, b) => (a.dt || '9') < (b.dt || '9') ? -1 : 1), done = list('rem').filter(e => e.c === 'study' && e.d).length, ex = list('event').filter(e => (e.ex || /\b(?:exams?|test|quiz|midterm|finals?)\b/i.test(e.t)) && e.d >= t).sort((a, b) => a.d < b.d ? -1 : 1), k = trKey('studyh'), n = +day(S.d)['v_' + k.slice(5)] || 0, m = monday(S.d), wk = [0, 1, 2, 3, 4, 5, 6].map(i => +day(plus(m, i))['v_' + k.slice(5)] || 0), sum = wk.reduce((a, b) => a + b, 0), top = Math.max(2, ...wk);
  return { t: 'Study', sub: ex.length ? `${esc(ex[0].t)} ${gap(t, ex[0].d) ? 'in ' + plural(gap(t, ex[0].d), 'day') : 'is today'}` : hw.length ? plural(hw.length, 'thing') + ' to hand in' : 'Homework and exams in one place', nav: 'day', body: `<div class="g three std">${sheet('To hand in', rows('hwk', hw, e => `<div class="row rem ${e.dt && e.dt < t ? 'late' : ''}">${btn('remdone', e.k, '<i></i>', 'tick', `aria-pressed="false" aria-label="Done: ${esc(e.t)}"`)}${btn('remopen', e.k, `<span><b>${esc(e.t)}</b><small>${esc(remWhen(e))}</small></span>`, 'rmb', `aria-label="Change ${esc(e.t)}"`)}${del(e.k, e.t)}</div>`, 'Nothing to hand in.', 'sun') + (done ? `<p class="mut">${plural(done, 'thing')} finished</p>` : '') + addForm('hw', 'History essay Friday'), 'hwk')}
  ${sheet('Exams', rows('exm', ex, e => `<div class="row exr"><b class="exn">${gap(t, e.d) || '!'}<small>${gap(t, e.d) === 1 ? 'day' : gap(t, e.d) ? 'days' : 'today'}</small></b>${btn('evopen', e.k, `<span><b>${esc(e.t)}</b><small>${long(e.d)}${e.h ? ', ' + hm(e.h) : ''}</small></span>`, 'rmb', `aria-label="Change ${esc(e.t)}"`)}${del(e.k, e.t)}</div>`, 'No exams coming.', 'gradcap') + addForm('exam', 'Maths exam', { more: draft('exd', 'Day', { type: 'date', label: 'Exam day' }) }), 'exm')}
  <div class="col">${sheet('Study time', `<p class="sthn"><b>${n}</b> ${n === 1 ? 'hour' : 'hours'} ${S.d === t ? 'today' : 'on ' + shortD(S.d)}</p><p class="foot">${btn('sth', '-.5', 'Take half an hour off', 'soft', n ? '' : 'disabled')}${btn('sth', '.5', 'Add half an hour', 'solid')}</p><div class="stb" role="img" aria-label="${sum} hours this week">${wk.map((h, i) => `<span><i style="height:${Math.round(h / top * 92)}px"></i>${WD[i][0]}</span>`).join('')}</div><p class="mut">${sum} ${sum === 1 ? 'hour' : 'hours'} this week</p>`, 'sth')}</div></div>` };
};
V.myweek = () => { const l = classes(); return { t: 'My days', sub: 'The journal draws your days around this', nav: '', body: `<div class="g three wk3">${sheet(wlab(), `${ico(wic(), 'xl')}<label class="qa"><span>My days are mostly</span>${pick('set', 'wl', [['Work', 'Work'], ['School', 'School'], ['College', 'College']], { label: 'Kind of day' })}</label><p class="mut">Days. Turn them all off if there are none</p>${d7(workdays(), 'wday')}<p class="line2"><label>From ${pick('set', 'ws', HRS, { v: '9', label: 'Starts' })}</label><label>to ${pick('set', 'we', HRS, { v: '17', label: 'Ends' })}</label></p>${noWork() ? '' : btn('flip', 'd_' + S.d + '|off', day(S.d).off ? shortD(S.d) + ' is a day off' : 'Take ' + shortD(S.d) + ' off', 'soft')}`)}${sheet('Every week', `${rows('cls', l, c => `<div class="clr"><p>${ico(c.ic || evIcon(c.t))}${inp(c.k, 't', 'What')}${inp(c.k, 'h', '', { type: 'time', label: 'Time', live: 1 })}${del(c.k, c.t)}</p>${d7(c.wd, 'cday', c.k + '|')}</div>`, 'Classes, clubs, practice. Add one and choose its days.', 'boombox')}${addForm('item|cls|', 'Piano, football, choir')}`, 'fill')}${sheet('Me', `<label class="qa"><span>Call me</span>${inp('set', 'name', 'My name', { live: 1, max: 24 })}</label><label class="qa"><span>My birthday</span>${bdPick()}</label><label class="qa"><span>Money is in</span>${pick('set', 'cur', CURS, { v: GUESS.cur, label: 'Currency' })}</label><label class="qa"><span>Holidays from</span>${pick('set', 'hol', HOLS, { v: GUESS.hol, label: 'Holidays' })}</label><p class="foot">${btn('setup', '', 'Tell it about my days again', 'soft')}</p>`)}</div>` }; };
V.mypages = () => ({ t: 'My pages', sub: 'Keep only the pages you want. Putting one away never deletes what is in it', nav: '', body: `<div class="g one"><section class="sheet mpg">${NAV.map(([n, ic, l]) => { const c = l.filter(([v]) => !CORE.includes(v)).concat(n === 'Monthly' ? [['cycle', 'Period']] : []); return c.length ? `<div>${ico(ic)}<h2>${n}</h2><p>${c.map(([v, t]) => btn('page', v, tabName(v, t), 'pgt', `aria-pressed="${shown(v)}"`)).join('')}</p></div>` : ''; }).join('')}</section></div>` });
