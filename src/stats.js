// ============================================================ play statistics for balancing (opt-in, 0.13.0; players and puzzles 0.54.0)
// A player who agrees sends a row when a journey battle starts and ends, for every crossword and every chest or trap,
// and when a journey ends, so the balance simulations (docs/progression-design.md §4b) can be checked against real play.
// Off until the player says yes: once on Nova pot (a small card, never a dialog in the way) and any time in Nastavitve.
// Rows go to the same Google Form as the word reports (src/report.js), with Opomba 'statistika'; the Sheet's tab
// Statistika splits Podatki into columns:
//   Beseda  = začetek (a battle begins), zmaga / poraz (it ends; a začetek with neither was abandoned), križanka, dogodek,
//             pot-rešena / pot-končana (a journey), demo-konec (the PC demo's end at Bled)
//   Kje     = region · kind of battle or event
//   Podatki = key=value pairs: statBase in every row, then what each function below adds. Times leave pauses out, and the
//             word times are measured on the letter mesh only (crosswords left out)
// igralec is a random id made when the player agrees and forgotten when they switch it off; vzdevek is a nickname they may
// add. pot is one journey, boj one battle. No e-mail and none of the words played are sent. This collection must be
// declared in the stores' privacy forms and the privacy policy (docs/platform-roadmap.md).
const ST_OK = 'zg-stats-ok', ST_Q = 'zg-stats', ST_ID = 'zg-player', ST_NICK = 'zg-nick', ST_MAX = 600;
const STATS = loadList(ST_Q);   // [{ w, where, meta, t, sent }]
// '2' = yes to the text below. '1' was a yes to the one before 0.54.0, which had no player id, so those players are asked again.
let STATS_OK = (() => { try { const v = localStorage.getItem(ST_OK); return v === '2' ? true : v === '0' ? false : null; } catch (e) { return null; } })();
const stGet = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
const stPut = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* no storage: kept for this visit */ } };
const randomId = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join('');
let PLAYER = stGet(ST_ID), NICK = stGet(ST_NICK);
const playerId = () => { if (!PLAYER) { PLAYER = randomId(8); stPut(ST_ID, PLAYER); } return PLAYER; };
// letters, digits, space, _ and - only, so it cannot break a row apart (and an e-mail address does not survive)
function setNick(v) { NICK = String(v || '').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20); stPut(ST_NICK, NICK); return NICK; }
const statsOn = () => STATS_OK === true;
function setStats(on) {
  STATS_OK = !!on;
  try { localStorage.setItem(ST_OK, on ? '2' : '0'); } catch (e) { /* no storage: the choice lasts this visit */ }
  if (!on) { STATS.length = 0; saveList(ST_Q, STATS); PLAYER = ''; stPut(ST_ID, ''); setNick(''); }   // saying no drops what was waiting, the id and the nickname
  else { playerId(); flushStats(); }
}
const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
const statDevice = () => window.Capacitor ? 'Android' : S.mobile ? 'telefon' : 'namizje';
const statHeroes = () => S.heroes.map((st, k) => `${HEROES[k].id}(${st.sk.join('')})`).join(' ');
const statBase = () => {
  const R = S.run;
  if (!R.sid) R.sid = randomId(6);
  return [`igralec=${playerId()}`, ...(NICK ? [`vzdevek=${NICK}`] : []), `pot=${R.sid}`, `znanje=${S.know}`, `tempo=${S.mode === 'real' ? 'realni' : 'mirni'}`, `naprava=${statDevice()}`,
    `v=${BUILD.version}${BUILD.commit ? '+' + BUILD.commit : ''}`, ...(EDITION.demo ? ['izdaja=demo'] : []), `raven=${S.heroes.map(st => st.lvl).join('/')}`, `tocke=${S.heroes.map(st => st.pts || 0).join('/')}`, `junaki=${statHeroes()}`, ...bgStatTags()];
};
function queueStat(w, where, meta) {
  if (!statsOn()) return null;
  const r = { w, where, meta, t: Date.now(), sent: false };
  STATS.push(r); if (STATS.length > ST_MAX) STATS.splice(0, STATS.length - ST_MAX);
  saveList(ST_Q, STATS); flushStats();
  return r;
}
const median = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const statCounts = () => { const node = B && B.node; return !!(statsOn() && S.run && node && (node.stop || node.challenge)); };   // practice battles from the menu are not counted
const statWhere = kind => `${WORLD.regions[S.run.ri].name} · ${kind}`;
const battleKind = () => B.node.challenge ? 'bog' : B.node.stop.kind;
const foeNames = () => B.enemies.map(e => e.key + (e.strong ? '*' : '')).join(' ');
const battleId = () => B.sid || (B.sid = randomId(6));
// a battle begins; with no zmaga or poraz of the same boj, the player left it
function statStart() {
  if (!statCounts()) return null;
  return queueStat('začetek', statWhere(battleKind()), statBase().concat([`boj=${battleId()}`, `sovrazniki=${foeNames()}`, `zdravje=${pct(S.partyHp, S.maxHp)}%`]).join(' · '));
}
// Every word's own time (Game Director, 29 Dec 2026: "the actual seconds for each word, so we can compare longer words").
// casi=5x11.4 3x6.2n …: letters x seconds, in the order played, then what helped (nothing when the player found it alone):
//   n namig (the hinted word, or a hint taken while looking), p predlog (the word stood among the suggestions under the
//   mesh), v vrstica (a whole word laid in a row at the start), r razkrite črke (crossword), o opis (a chest's clue)
// The word itself is not kept.
const timeList = T => T && T.length ? [`casi=${T.map(x => `${x.len}x${x.sec.toFixed(1)}${x.help}`).join(' ')}`] : [];
// a word on the mesh, called before its hint is cleared: the seconds since the last one, crosswords and pauses left out
function statWord(w, path) {
  const t = B.meshT || 0, base = x => LEMMA.get(x) || x, at = path.join();
  const help = (B.hintTaken || (B.hint && base(B.hint.w) === base(w)) ? 'n' : '') + (B.propsShown && B.propsShown.has(w) ? 'p' : '')
    + ((B.starters || []).some(x => x.path.join() === at && x.w === w) ? 'v' : '');
  (B.wordTimes || (B.wordTimes = [])).push({ len: w.length, sec: t - (B.wordT || 0), help });
  B.wordT = t; B.hintTaken = false; B.propsShown = null;
}
// a crossword's word: the seconds since the last one, or since it opened
function statEntry(C, len, aided) {
  (C.wordTimes || (C.wordTimes = [])).push({ len, sec: B.time - (C.wordT != null ? C.wordT : C.openedAt || 0), help: aided ? 'r' : '' }); C.wordT = B.time;
}
function wordTimes() {
  const S0 = (B.wordTimes || []).map(x => x.sec);
  return [`predlogi=${B.propsOn ? 'da' : 'ne'}`, ...(S0.length ? [`mediana=${median(S0).toFixed(1)}s`, `najpocasnejsa=${Math.max(...S0).toFixed(1)}s`] : []), ...timeList(B.wordTimes)];
}
// a crossword closes: rešena, čas (it ran out), preskočena, preklicana, prekinjena (by an enemy) or konec-boja
const CW_KIND = { finisher: 'zagovor', lock: 'zaklepanje', ambush: 'zaseda', boss: 'preizkušnja' };
function statCross(C, how) {
  if (!C || C.counted || !statCounts()) return null;
  C.counted = true;
  return queueStat('križanka', statWhere(battleKind()), statBase().concat([`boj=${battleId()}`, `vrsta=${CW_KIND[C.kind] || C.kind}`, `nacin=${C.D.style === 'wheel' ? 'kolo' : 'klasika'}`,
    `izid=${how}`, `cas=${Math.round(B.time - (C.openedAt || 0))}s`, ...(isFinite(C.timerMax) ? [`omejitev=${Math.round(C.timerMax)}s`] : []),
    `resene=${C.solved.size}/${C.D.entries.length}`, `pomoc=${C.revealed.size}`, ...timeList(C.wordTimes)]).join(' · '));
}
// a chest, a rock slide or the spikes: rešen, delno, čas (nothing sent in time) or zgrešen
function statEvent(E) {
  if (!E || !E.done || !statsOn() || !S.run || !(E.node && E.node.stop)) return null;
  const all = E.kind === 'chest' ? E.win : E.kind === 'trap' ? E.broken === E.rocks.length : E.stopped >= E.cols.length;
  const part = E.kind === 'chest' ? !!E.partial : E.kind === 'trap' ? E.broken > 0 : E.stopped > 0;
  const sent = E.kind === 'chest' ? E.win || E.partial : E.kind === 'trap' ? !!E.word : E.time > 0;
  const max = E.kind === 'trap' ? E.fall : E.timeMax, sec = E.kind === 'trap' ? E.time : max - Math.max(0, E.time);
  const word = E.kind === 'darts' ? E.word2 : E.word;   // the word played (on the spikes E.word is the hidden one)
  return queueStat('dogodek', statWhere({ chest: 'skrinja', trap: 'plaz', darts: 'konice' }[E.kind]), statBase().concat([
    `izid=${all ? 'rešen' : part ? 'delno' : sent ? 'zgrešen' : 'čas'}`, `cas=${Math.round(sec)}s`, `omejitev=${Math.round(max)}s`, ...(E.dmg ? [`skoda=${E.dmg}`] : []), ...(word ? timeList([{ len: word.length, sec, help: E.clue ? 'o' : '' }]) : [])]).join(' · '));
}
// one row when a journey battle ends
function statBattle(win) {
  if (!statCounts()) return null;
  if (B.cw) statCross(B.cw, 'konec-boja');
  const R = S.run;
  const was = JSON.parse(B.snap), hp0 = was.reduce((s, x) => s + (x.down ? 0 : x.hp), 0), max0 = was.reduce((s, x) => s + x.maxHp, 0);
  const hp1 = S.heroes.reduce((s, x) => s + (x.down ? 0 : x.hp), 0), max1 = S.heroes.reduce((s, x) => s + x.maxHp, 0);
  const st = B.stats, mesh = B.meshT || 0;
  const meta = statBase().concat([`boj=${battleId()}`, `sovrazniki=${foeNames()}`, `cas=${Math.round(B.time)}s`, `mreza=${Math.round(mesh)}s`, `besede=${st.words}`,
    `s/besedo=${st.words ? (mesh / st.words).toFixed(1) : '-'}`, ...wordTimes(), `najdaljsa=${st.longest.length}`, `krizanke=${st.cw}`,
    `zdravje=${pct(hp0, max0)}→${pct(hp1, max1)}%`, `padli=${S.heroes.filter(x => x.down).length}/${S.heroes.length}`,
    `ostanek=${B.enemies.filter(e => e.hp > 0).map(e => pct(e.hp, e.maxHp) + '%').join(' ') || '-'}`, `umiki=${R.rescues || 0}`]);
  return queueStat(win ? 'zmaga' : 'poraz', statWhere(battleKind()), meta.join(' · '));
}
// one row when a journey ends: the dragon beaten, or the last loss
function statJourney(won, what = won ? 'pot-rešena' : 'pot-končana') {   // the PC demo's end: 'demo-konec'
  const R = S.run;
  if (!statsOn() || !R || R.statDone) return null;
  R.statDone = true;
  const meta = statBase().concat([`bitke=${R.battles}`, `besede=${R.words}`, `umiki=${R.rescues || 0}`, `trajanje=${R.t0 ? Math.round((Date.now() - R.t0) / 60000) + 'min' : '-'}`]);
  return queueStat(what, WORLD.regions[R.ri].name, meta.join(' · '));
}
async function postStat(r) {
  if (!REPORT_FORM.id || !REPORT_FORM.entry.word) return false;
  const E = REPORT_FORM.entry, body = new URLSearchParams();
  body.set('entry.' + E.word, r.w);
  if (E.where) body.set('entry.' + E.where, r.where);
  if (E.note) body.set('entry.' + E.note, 'statistika');
  if (E.meta) body.set('entry.' + E.meta, r.meta);
  try { await fetch(`https://docs.google.com/forms/d/e/${REPORT_FORM.id}/formResponse`, { method: 'POST', mode: 'no-cors', body }); return true; }
  catch (e) { return false; }
}
let statFlushing = null;
function flushStats() {
  if (statFlushing || !statsOn()) return statFlushing;
  statFlushing = (async () => {
    let sent = 0;
    for (const r of STATS.filter(x => !x.sent)) { if (!(await postStat(r))) break; r.sent = true; sent++; }
    if (sent) { for (let i = STATS.length - 1; i >= 0; i--) if (STATS[i].sent) STATS.splice(i, 1); saveList(ST_Q, STATS); }   // sent rows are not kept
    return sent;
  })().finally(() => { statFlushing = null; });
  return statFlushing;
}
setTimeout(() => { if (statsOn() && STATS.some(r => !r.sent)) flushStats(); }, 3500);

const STAT_TEXT = 'Razvijalec dobi podatke o bojih, križankah, skrinjah in pasteh: pokrajino, nasprotnike, izid, trajanje, število besed, dolžino vsake in čas zanjo, uporabljeno pomoč, junake z ravnmi in veščinami, zdravje, Znanje, tempo, vrsto naprave ter različico igre in ozadja. Dodana je naključna oznaka igralca, po kateri vidi, katere igre so tvoje, in vzdevek, če ga vpišeš. Podatki se shranijo v njegovi Googlovi preglednici. Besed, ki jih sestaviš, igra pri tem ne pošilja, tudi za e-pošto te ne vpraša.';
// the optional nickname, under the switch in Nastavitve and on Nova pot's card after a yes
function nickField() {
  const keep = e => { const v = setNick(e.target.value); if (e.type === 'change') e.target.value = v; };
  return h('div', { class: 'stat-nick' },
    h('label', { for: 'stat-nick' }, 'Vzdevek ', h('span', { class: 'muted' }, '(neobvezno)')),
    h('input', { type: 'text', id: 'stat-nick', maxlength: 20, value: NICK, autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-describedby': 'stat-nick-h',
      oninput: keep, onchange: keep, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } } }),
    h('small', { id: 'stat-nick-h' }, 'Če te razvijalec pozna, bo vedel, da igraš ti. Ne vpisuj polnega imena ali e-pošte.'));
}
// Nastavitve: the switch, what is sent, the nickname, the id (to ask for one's rows to be deleted) and how much is waiting
function statsSection() {
  const waiting = STATS.filter(r => !r.sent).length;
  const sec = h('section', { class: 'stats-set' }, h('h2', {}, 'Pomoč pri uravnoteženju'),
    h('label', { class: 'toggle' },
      h('input', { type: 'checkbox', class: 'set-stats', checked: statsOn(), onchange: e => { setStats(e.target.checked); const s = statsSection(); sec.replaceWith(s); s.querySelector('.set-stats').focus({ preventScroll: true }); } }),
      h('span', {}, 'Pošiljaj statistiko igranja', h('small', {}, STAT_TEXT))),
    statsOn() ? nickField() : null,
    statsOn() ? h('p', { class: 'muted stat-id' }, 'Tvoja oznaka: ', h('b', {}, playerId()), '. Če želiš izbris poslanih podatkov, jo sporoči razvijalcu, preden pošiljanje izklopiš: z izklopom se izbriše.') : null,
    statsOn() && waiting ? h('p', { class: 'muted stat-wait' }, `Čaka na pošiljanje: ${waiting}.`) : null);
  return sec;
}
// Nova pot: asked once, until the player answers (either way the card goes and Nastavitve keeps the switch)
function statsAsk() {
  if (STATS_OK !== null) return null;
  let card;
  const answer = on => { setStats(on); sfx('sel', { vol: .5 }); card.replaceWith(h('div', { class: 'note stat-done' },
    h('p', { role: 'status' }, on ? 'Hvala! Statistiko lahko kadar koli izklopiš v Nastavitvah.' : 'V redu, nič se ne pošilja. Premisliš si lahko v Nastavitvah.'), on ? nickField() : null)); };
  return card = h('section', { class: 'stat-ask', 'aria-labelledby': 'stat-ask-h' },
    h('h2', { id: 'stat-ask-h' }, 'Pomagaš uravnotežiti igro?'),
    h('p', {}, STAT_TEXT),
    h('div', { class: 'row' },
      h('button', { class: 'btn small primary', onclick: () => answer(true) }, 'Da, pošiljaj'),
      h('button', { class: 'btn small', onclick: () => answer(false) }, 'Ne, hvala')));
}
