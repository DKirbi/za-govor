// ============================================================ achievements, story cards and skill cards (25 Nov 2026)
// The catalogue is data (data/achievements.json, from Codex's docs/achievements-design.md): each achievement has a typed
// rule, so the Godot game can read the same file. This module keeps the player's profile, counts what happens on a real
// journey and unlocks: a short toast, queued, never a dialog during a puzzle.
// The profile (localStorage zg-dosezki) survives new journeys; only Ponastavi in Nastavitve clears it.
//   counters  lifetime numbers (words, len6, foe:volkodlak, chests …)   sets  ids seen (foeTypes, godsBeaten, knowsWon …)
//   words     the base forms already used (LEMMA), for the unique-word goals
//   unlocked  {achievement id: time}   cards.skill {"krpan:1": time}   cards.story {krpan: time}   cards.rival {"perun-veles": time}
//   seen      first encounters whose card has flashed in: seen.hero {krpan: time}, seen.foe (enemies, still to come);
//             seen.skill {"krpan:2": time}: skills ever learned, so their cards stay in colour outside a journey
// Nothing counts in test mode or outside a journey (practice battles): achOn().
const ACH = (() => { try { return JSON.parse($('#achdata').textContent); } catch (e) { return { achievements: [], groups: [] }; } })();
// Every skill card is an achievement too, won when the hero first uses the skill in a journey battle (Game Director,
// 22 Dec 2026): three for each hero, made here from the heroes' own skills, so a renamed skill needs no second edit.
const skillAchId = (id, tier) => `karta-${id}-${tier}`;
CHARS.forEach(c => c.moves.forEach((m, i) => ACH.achievements.push({ id: skillAchId(c.id, i + 1), title: m, text: `${c.name} v bitki na poti prvič uporabi veščino ${m}.`,
  group: 'Karte veščin', tier: ['bronasta', 'srebrna', 'zlata'][i], rule: { event: 'skillUsed', hero: c.id, tier: i + 1 }, skill: [c.id, i + 1], icon: (BGX.cards[`${c.id}:${i + 1}`] || {}).src || null })));
const ACH_KEY = 'zg-dosezki', ACH_WORDS_MAX = 5000;   // enough for Tisoč obrazov with room; the list stays a few tens of KB
const achBlank = () => ({ v: 1, counters: {}, sets: {}, words: [], unlocked: {}, cards: { skill: {}, story: {}, rival: {} }, seen: { hero: {}, foe: {}, skill: {} } });
// a card achievement: a story card (Zgodbe, a hero's) or a duel card (Spopadi, ally-rival: Spopad bogov, 30 Nov 2026)
const achCardKind = a => a.card ? (a.group === 'Zgodbe' ? 'story' : a.group === 'Spopadi' ? 'rival' : null) : null;
const achDuelLine = a => `${GOD[a.rule.ally].name} proti ${GOD[a.rule.rival].to}`;
let ACHP = (() => {
  try {
    const v = JSON.parse(localStorage.getItem(ACH_KEY) || 'null');
    if (v && v.v === 1) { const b = achBlank(); return { ...b, ...v, cards: { ...b.cards, ...(v.cards || {}) }, seen: { ...b.seen, ...(v.seen || {}) } }; }
  } catch (e) { /* no storage or a broken profile: start again */ }
  return achBlank();
})();
// cards collected before they were achievements count as won on the day they were collected
Object.entries(ACHP.cards.skill).forEach(([k, at]) => { const id = skillAchId(...k.split(':')); if (!ACHP.unlocked[id]) ACHP.unlocked[id] = at; });
const ACH_WORDS = new Set(ACHP.words);
function achSave() { ACHP.words = [...ACH_WORDS]; try { localStorage.setItem(ACH_KEY, JSON.stringify(ACHP)); } catch (e) { /* no storage: kept for this visit */ } }
function achReset() { ACHP = achBlank(); ACH_WORDS.clear(); try { localStorage.removeItem(ACH_KEY); } catch (e) { /* no storage */ } }
const achOn = () => !!(S.run && !S.testMode);
const achCount = (k, n = 1) => { ACHP.counters[k] = (ACHP.counters[k] || 0) + n; };
const achSetAdd = (k, id) => { const s = ACHP.sets[k] || (ACHP.sets[k] = []); if (!s.includes(id)) s.push(id); };
const ACH_CZS = /[čšž]/i;
const ACH_LEN = w => [...w].length;   // Č, Š and Ž are one letter each (one code point in the word list)
const ACH_TIERS = { bronasta: 'bronasta', srebrna: 'srebrna', zlata: 'zlata' };

// ---------------------------------------------------------------- the toasts: one at a time, in one place
// The browser prototype's stand-in: the shipping builds use each platform's native achievement pop-up instead (Game
// Director, 28 Nov 2026; docs/achievements-platforms.md). The unlocks themselves (achCheck) are decided here either way.
// Game Director, 28 Nov 2026: on a phone at the top in the middle, on a computer at the middle of the right side; one
// toast at a time, three seconds at most, then the next one takes the same place, so no letters are covered. They let
// taps through, and the other toasts keep the bottom of the screen. The journey's end lists them all again
// (achJourneyGot). t: { kind, title, sub, tier, icon }; its whole sentence is the toast's aria-label.
const ACH_QUEUE = [];
const ACH_TOASTS = { max: 1, life: 2700, out: 300 };   // life + out = 3 s
const achLine = t => [t.kind, t.title].filter(Boolean).join(': ') + (t.sub ? ` · ${t.sub}` : '');
function achToast(t) { ACH_QUEUE.push(t); achPump(); }
function achPump() {
  let col = document.querySelector('.ach-stack');
  if (!col) { col = h('div', { class: 'ach-stack' }); document.body.append(col); }
  while (ACH_QUEUE.length && col.children.length < ACH_TOASTS.max) {
    const t = ACH_QUEUE.shift();
    const el = h('div', { class: 'ach-toast' + (t.tier ? ' t-' + t.tier : '') + (t.card ? ' is-card' : ''), role: 'status', 'aria-label': achLine(t) },
      h('span', { class: 'at-icon', 'aria-hidden': 'true' }, t.icon ? h('img', { src: t.icon, alt: '' }) : (t.card ? '❖' : '★')),
      h('span', { class: 'at-body' }, h('small', {}, t.kind), h('b', {}, t.title), t.sub ? h('span', {}, t.sub) : null));
    col.append(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => { el.remove(); achPump(); }, ACH_TOASTS.out); }, ACH_TOASTS.life);
  }
}

// ---------------------------------------------------------------- rules
// where a counted or collected goal stands: [have, need]
function achProgress(a) {
  const r = a.rule;
  if (r.count) return [Math.min(r.min, r.count === 'uniqueWords' ? ACH_WORDS.size : ACHP.counters[r.count] || 0), r.min];
  if (r.set) {
    const have = r.set === 'unlocked' ? r.all.filter(id => UNLOCKED.has(id)) : (ACHP.sets[r.set] || []).filter(id => r.all.includes(id));
    return [have.length, r.all.length];
  }
  return null;
}
// whether an event goal is met by this moment (ctx: what happened)
function achEventMet(r, ev, x) {
  if (r.event !== ev) return false;
  switch (ev) {
    case 'word': return !r.battleUnique || x.battleUnique >= r.battleUnique;
    case 'kill': return (!r.wordMin || (x.word && ACH_LEN(x.word) >= r.wordMin)) && (!r.domain || x.domain) && (!r.foe || x.foe === r.foe) && (!r.noRepeat || x.noRepeat);
    case 'battleWon': return (!r.boss || x.boss) && (!r.noneFell || !x.fell) && (!r.noDamage || !x.hurt) && (!r.revived || x.revived);
    case 'regionLeft': case 'regionEntered': return x.region === r.region;
    case 'skillTop': return true;
    case 'rivalFought': return true;
    case 'rivalWon': return x.ally === r.ally && x.rival === r.rival;
    case 'journeyWon': {
      const full = x.alive.length >= (ACH.fullParty || 3) && x.alive.length === x.party.length;
      return (!r.noWithdraw || !x.withdrew) && (!r.partyAlive || full) && (!r.solo || x.solo) && (!r.noGod || x.noGod)
        && (!r.know || x.know === r.know) && (!r.mode || x.mode === r.mode) && (!r.alive || x.alive.includes(r.alive))
        && (!r.storyCards || ACH.achievements.filter(b => b.card && b.group === 'Zgodbe').every(b => ACHP.cards.story[b.card]))
        && (!r.lastWordMin || (x.lastWord && ACH_LEN(x.lastWord) >= r.lastWordMin)) && (!r.lastWordCzs || (x.lastWord && ACH_CZS.test(x.lastWord)));
    }
  }
  return false;
}
// everything still locked that this moment (or the counters now) earns
function achCheck(ev, x) {
  const got = [];
  ACH.achievements.forEach(a => {
    if (ACHP.unlocked[a.id]) return;
    const p = achProgress(a);
    if (p ? p[0] >= p[1] : ev && achEventMet(a.rule, ev, x || {})) got.push(a);
  });
  got.forEach(a => {
    ACHP.unlocked[a.id] = Date.now(); achGot({ a: a.id });
    const kind = achCardKind(a);
    if (kind) (ACHP.cards[kind] = ACHP.cards[kind] || {})[a.card] = ACHP.unlocked[a.id];
    achToast(kind === 'story' ? { kind: 'Nova karta zgodbe', title: a.title, sub: CHARS.find(c => c.id === a.card).name, card: true }
      : kind === 'rival' ? { kind: 'Nova karta spopada', title: a.title, sub: achDuelLine(a), card: true }
      : { kind: 'Dosežek', title: a.title, sub: ACH_TIERS[a.tier], tier: a.tier, icon: a.icon });
  });
  achSave();
  return got;
}

// ---------------------------------------------------------------- what the game reports (hooks in src/game.js, journey.js, shrines.js)
// an accepted word in a journey battle; dom: it is one of a party hero's own words
function achWord(w) {
  if (!achOn() || !B) return;
  const lem = LEMMA.get(w) || w, n = ACH_LEN(w);
  achCount('words');
  if (n === 6) achCount('len6');
  if (n >= 9) achCount('len9');
  if (ACH_CZS.test(w)) achCount('czs');
  if (!ACH_WORDS.has(lem) && ACH_WORDS.size < ACH_WORDS_MAX) ACH_WORDS.add(lem);
  const seen = B.achLems || (B.achLems = new Set());
  if (seen.has(lem)) B.achRepeat = true;   // a base word used twice in this battle
  seen.add(lem);
  B.achWord = w;
  B.achDomain = HEROES.some(hr => hr.domain && (hr.domain.includes(lem) || hr.domain.includes(w)));
  achCheck('word', { battleUnique: seen.size });
}
// an enemy beaten; byWord: by the attack of the last word (not a burn or a god's gift)
function achKill(e, byWord) {
  if (!achOn() || !B) return;
  achCount('foe:' + e.key); achSetAdd('foeTypes', e.key);
  const w = byWord ? B.achWord : null;
  if (e.key === 'lintvern' && w) S.run.achLastWord = w;
  achCheck('kill', { foe: e.key, word: w, domain: !!(w && B.achDomain), noRepeat: !B.achRepeat });
}
// a hero falls, a hero is raised, a hero loses health in this battle
function achFell() { if (B) B.achFell = true; }
function achRevived() { if (B) B.achRevived = true; }
function achHurt() { if (B) B.achHurt = true; }
// a battle won (before the fallen rise); boss: a boss stop
function achBattleWon(node) {
  if (!achOn() || !B) return;
  achCount('battlesWon');
  const fin = node.stop && node.stop.kind === 'boss' && S.run.ri === WORLD.regions.length - 1;
  if (fin) S.run.achFinal = { party: HEROES.map(hr => hr.id), alive: HEROES.filter((hr, k) => !S.heroes[k].down).map(hr => hr.id) };
  achCheck('battleWon', { boss: !!(node.stop && node.stop.kind === 'boss'), fell: !!B.achFell, hurt: !!B.achHurt, revived: !!B.achRevived });
}
// a god beaten in a shrine's challenge
function achGodBeaten(id) { if (!achOn()) return; achSetAdd('godsBeaten', id); achCheck(); }
// Spopad bogov fought (src/shrines.js): ally = the god of the pact, rival = the god who came; won or lost
function achRival(ally, rival, won) {
  if (!achOn()) return;
  achCount('rivalDuels'); achCheck('rivalFought', {});
  if (won) { achSetAdd('rivalsWon', ally + '-' + rival); achCheck('rivalWon', { ally, rival }); }
}
// a chest opened with the right word; a rock slide survived without a wound
function achChest() { if (!achOn()) return; achCount('chests'); achCheck(); }
function achSlide() { if (!achOn()) return; achCount('slides'); achCheck(); }
// a hero joins on the road (not the one you start with); a god travelling with the party
function achRecruit(id) { if (!achOn()) return; achCount('recruits'); if (isGod(id)) S.run.achGod = true; achCheck(); }
function achWithdraw() { if (S.run) S.run.achWithdrew = true; }
function achGift() { if (S.run) S.run.achGift = true; }
// leaving region i for i + 1
function achRegion(from, to) {
  if (!achOn()) return;
  achCheck('regionLeft', { region: WORLD.regions[from].id });
  achCheck('regionEntered', { region: WORLD.regions[to].id });
}
// the journey won: Lintvern beaten (src/journey.js renderEnding); who was alive is taken at the win, before anyone rose
function achJourneyWon() {
  const R = S.run;
  if (!achOn() || R.achDone) return;
  R.achDone = true;
  const F = R.achFinal || { party: HEROES.map(hr => hr.id), alive: HEROES.filter((hr, k) => !S.heroes[k].down).map(hr => hr.id) };
  achSetAdd('knowsWon', S.know);
  F.party.forEach(id => achSetAdd(isGod(id) ? 'godsWon' : 'folkWon', id));
  achCheck('journeyWon', { party: F.party, alive: F.alive, withdrew: !!R.achWithdrew, solo: (R.achMaxParty || HEROES.length) === 1,
    noGod: !R.achGod && !F.party.some(isGod) && !R.achGift, know: S.know, mode: S.mode, lastWord: R.achLastWord || null });
}
// the party's size through the journey (for Sam na poti)
function achParty() { if (S.run) S.run.achMaxParty = Math.max(S.run.achMaxParty || 0, HEROES.length); }

// ---------------------------------------------------------------- skill cards: Codex's painting of each skill, collected on
// real journeys (practice battles and test mode do not count)
const skillCardKey = (id, tier) => `${id}:${tier}`;
const hasSkillCard = (id, tier) => !!ACHP.cards.skill[skillCardKey(id, tier)];
// ---------------------------------------------------------------- first encounters: a card flashes in, once ever
// Game Director, 8 Dec 2026 (supersedes 28 Nov: a skill's card when the skill is learned, the first skill's card when a
// hero starts or joins a journey; and, with it, 25 Nov's "a card waits for the battle's end"):
//  - a hero's card the first time the hero comes into the party: the starter as a journey begins (newRun), a hero who
//    joins on the road or at a shrine (joinHero);
//  - a skill's card the first time the skill fires in a journey battle (heroAct): that is when the card is collected.
//    It comes a moment after the blow (ENC_BEAT), so the strike is seen first, and leaves by itself after CV_FLASH
//    (22 Dec 2026); Enter or a tap beside it sends it off sooner, and turning it over to read keeps it.
// While a card is up the whole game holds (G.card, src/playtest.js): every clock, the delayed blows, the walk; the
// puzzle is blurred as in a pause. Enter, a click beside the card or Naprej go on (cardViewer). Seen once on this
// device it never flashes again (the profile: ACHP.seen.hero; a skill's collected card, ACHP.cards.skill). Enemies are
// to come the same way (ACHP.seen.foe, a kind 'foe' in the queue). Test mode and practice battles show and record
// nothing (achOn). S.revealOff (tests) records them with a toast instead of the card.
const ENC = [], ENC_BEAT = 550;   // waiting cards: { kind: 'hero', id } or { kind: 'skill', id, tier }
function encHero(id) {
  if (!achOn() || ACHP.seen.hero[id] || !CHARS.some(c => c.id === id)) return;
  ACHP.seen.hero[id] = Date.now(); achSave();
  if (S.revealOff) { const ch = CHARS.find(c => c.id === id); achToast({ kind: 'Prvo srečanje', title: ch.name, sub: ch.sub, card: true }); return; }
  encPush({ kind: 'hero', id });
}
function encSkill(id, tier) {
  const key = skillCardKey(id, tier);
  if (!achOn() || !BGX.cards[key] || ACHP.cards.skill[key]) return;
  ACHP.cards.skill[key] = ACHP.unlocked[skillAchId(id, tier)] = Date.now(); achSave(); achGot({ c: id, t: tier });
  if (S.revealOff) { skillAchToast(id, tier); return; }
  encPush({ kind: 'skill', id, tier });
}
// the achievement's own toast, once its card has left the screen and the game runs again
function skillAchToast(id, tier) { const a = ACH.achievements.find(b => b.id === skillAchId(id, tier)), ch = CHARS.find(c => c.id === id);
  achToast({ kind: 'Dosežek · nova karta', title: a.title, sub: ch.name, tier: a.tier, card: true, icon: a.icon }); }
function encPush(x) {
  ENC.push(x);
  if (G.card) return;   // a card is up or waiting: this one follows it
  G.card = true; dropFocus(); applyHeld();
  encNext();
}
// the next card; another window first (the bag, the pause, a puzzle intro, the exit question): try again shortly
function encNext() {
  if (!S.run) ENC.length = 0;   // the journey was left while a card waited: it is collected, it need not flash on the menu
  const x = ENC[0];
  if (!x) { G.card = false; applyHeld(); if (S.screen === 'battle' && B && !B.over) refocusPuzzle(true); fitSoon(); return; }
  if (S.bagEl || S.exitEl || G.paused || G.tut) { setTimeout(encNext, 300); return; }
  ENC.shift();
  const opt = { reveal: true, beat: x.kind === 'skill' && S.screen === 'battle' ? ENC_BEAT : 0, auto: x.kind === 'skill' ? CV_FLASH : 0,
    onClose: () => { if (x.kind === 'skill') skillAchToast(x.id, x.tier); encNext(); } };
  let shown;
  try { shown = x.kind === 'hero' ? openHeroCard(x.id, opt) : openSkillCard(x.id, x.tier, opt); }
  catch (err) { console.error(err); encNext(); return; }   // never leave the game held behind a card that could not be drawn
  if (!shown) { ENC.unshift(x); setTimeout(encNext, 300); }
}
// a skill fired at its highest stopnja in a journey battle: Mojster veščine (Game Director, 27 Nov 2026)
function achSkillRank(id, tier, rank) { if (achOn() && rank >= MAX_RANK) achCheck('skillTop', { hero: id, tier }); }

// ---------------------------------------------------------------- the page: Dosežki in junaki
// a card of a hero the player has not met: ???
const achHeroUnknown = a => a.skill ? !UNLOCKED.has(a.skill[0]) && !ACHP.unlocked[a.id] : !!a.card && a.group === 'Zgodbe' && !UNLOCKED.has(a.card);
function achSection() {
  const all = ACH.achievements, done = all.filter(a => ACHP.unlocked[a.id]).length;
  const item = a => {
    const got = !!ACHP.unlocked[a.id], p = achProgress(a), secret = a.hidden && !got;
    const lockedHero = achHeroUnknown(a);
    const title = secret || lockedHero ? '???' : a.title;
    const text = secret ? 'Skrivni dosežek.' : lockedHero ? 'Karta junaka, ki ga še ne poznaš.' : a.text;
    return h('li', { class: 'ach t-' + a.tier + (got ? ' got' : '') + (secret || lockedHero ? ' secret' : ''), 'data-ach': a.id, role: 'button', tabindex: '0',
      'aria-label': `${title}: odpri kot karto`, onclick: () => openAchCard(a), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAchCard(a); } } },
      h('span', { class: 'ach-icon', 'aria-hidden': 'true' }, a.icon && !lockedHero ? h('img', { src: a.icon, alt: '', loading: 'lazy' }) : (secret || lockedHero ? '?' : a.group[0])),
      h('div', { class: 'ach-body' },
        h('b', {}, title, h('span', { class: 'ach-tier' }, ACH_TIERS[a.tier])),
        h('span', { class: 'ach-text' }, text),
        p && !got && !secret ? h('div', { class: 'ach-bar', title: `${p[0]} od ${p[1]}` }, h('i', { style: { width: (100 * p[0] / p[1]) + '%' } }), h('span', {}, `${p[0]}/${p[1]}`)) : null,
        got ? h('span', { class: 'ach-when' }, 'Doseženo ' + new Date(ACHP.unlocked[a.id]).toLocaleDateString('sl-SI')) : null));
  };
  const skills = all.filter(a => a.skill), cards = all.filter(a => a.group === 'Zgodbe'), duels = all.filter(a => achCardKind(a) === 'rival');
  return h('section', { class: 'achs' },
    h('h2', {}, 'Dosežki', h('span', { class: 'tag' }, `${done} od ${all.length}`)),
    h('p', { class: 'muted sec-lead' }, 'Štejejo le bitke na poti, ne vadba in ne preizkusni način. Napredek ostane tudi, ko začneš novo pot.'),
    ACH.groups.filter(g => g !== 'Zgodbe').map(g => h('div', { class: 'achgroup' }, h('h3', {}, g),
      h('ul', { class: 'achlist' }, all.filter(a => a.group === g && !achCardKind(a)).map(item)))),
    h('div', { class: 'achgroup' }, h('h3', {}, 'Karte veščin', h('span', { class: 'tag' }, `${skills.filter(a => ACHP.unlocked[a.id]).length} od ${skills.length}`)),
      h('p', { class: 'muted sec-lead' }, 'Karto veščine dobiš, ko jo junak prvič uporabi v bitki na poti.'),
      h('ul', { class: 'achlist skillachs' }, skills.map(item))),
    h('div', { class: 'achgroup' }, h('h3', {}, 'Karte zgodb', h('span', { class: 'tag' }, `${cards.filter(a => ACHP.cards.story[a.card]).length} od ${cards.length}`)),
      h('p', { class: 'muted sec-lead' }, 'Karto zgodbe dobi junak, ki je živ v družini, ko pade Lintvern. Slike kart še nastajajo.'),
      h('ul', { class: 'achlist storycards' }, cards.map(item))),
    h('div', { class: 'achgroup' }, h('h3', {}, 'Karte spopadov bogov', h('span', { class: 'tag' }, `${duels.filter(a => (ACHP.cards.rival || {})[a.card]).length} od ${duels.length}`)),
      h('p', { class: 'muted sec-lead' }, 'Karto spopada dobiš, ko bog iz zaveze premaga svojega tekmeca. Bog se ti pridruži, če ga po izzivu v svetišču povabiš v družino namesto darú. Slike kart še nastajajo.'),
      h('ul', { class: 'achlist storycards duelcards' }, duels.map(item))),
    h('div', { class: 'achreset' }, achResetButton()));
}
// Ponastavi: two presses, so the profile is never cleared by one stray tap
function achResetButton() {
  const b = h('button', { class: 'btn small', onclick: () => {
    if (!b.classList.contains('sure')) { b.classList.add('sure'); b.textContent = 'Res izbrišem vse dosežke in karte? Pritisni še enkrat.'; return; }
    achReset(); go('heroes');
  } }, 'Ponastavi dosežke');
  return b;
}

// ---------------------------------------------------------------- the skill cards on the hero's card and in Veščine
// Game Director, 22 Dec 2026: a small card stands before each skill's text, on the back of the hero's card (cardBackTabs,
// src/game.js) and in Veščine (skillPanel, src/skills.js). In colour once the skill is unlocked, black and white until
// then: on a journey what the hero knows now, outside one what they ever learned. It supersedes the dark ??? boards here
// (battles and Liki in karte keep ??? for a skill without a painting). A card in colour opens full screen.
const heroHasPaintings = id => [1, 2, 3].some(t => BGX.cards[skillCardKey(id, t)]);
const skillCardText = (id, t) => fxText(isReviewed(id) ? rankText(id, t, 1) : SKILL_TEXT[id][t - 1]);
const skillCardOpen = (id, t, st) => S.run && st && st.sk ? st.sk[t - 1] > 0 : t === 1 || hasSkillCard(id, t) || !!ACHP.seen.skill[skillCardKey(id, t)];
function achLearned(id, t) { if (!achOn()) return; const k = skillCardKey(id, t); if (!ACHP.seen.skill[k]) { ACHP.seen.skill[k] = Date.now(); achSave(); } }
function skillCardPic(id, t, st = null) {
  const P = BGX.cards[skillCardKey(id, t)], name = CHARS.find(c => c.id === id).moves[t - 1];
  // no painting yet: a plain board with the skill's number (Game Director, 6 Dec 2026)
  if (!P) return h('div', { class: 'sc-pic tbd' }, h('div', { class: 'sc-board', 'aria-hidden': 'true' }, h('span', { class: 'sc-num' }, ['I', 'II', 'III'][t - 1])));
  if (!skillCardOpen(id, t, st)) return h('div', { class: 'sc-pic locked' }, h('img', { src: P.src, alt: `${name}: veščina še ni odklenjena`, draggable: 'false' }));
  return h('div', { class: 'sc-pic' }, h('button', { class: 'sc-open', 'aria-label': `${name}: odpri karto čez ves zaslon`,
    onclick: e => { e.stopPropagation(); openSkillCard(id, t); },   // on the hero's card a tap elsewhere turns it over
    onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); } }, h('img', { src: P.src, alt: '', draggable: 'false' })));
}
// ---------------------------------------------------------------- what a journey unlocked, all of it again at its end
// Game Director, 28 Nov 2026: the toasts are short, so the end of a journey — the Lintvern won (renderEnding) or the
// last battle lost (renderJourneyEnd) — shows every achievement and new card of the journey. Kept in the save (R.got).
function achGot(x) { if (S.run) (S.run.got = S.run.got || []).push(x); }
function achJourneyGot(got) {
  const list = (got || []).filter(x => x.a ? ACH.achievements.some(a => a.id === x.a) : BGX.cards[skillCardKey(x.c, x.t)]);
  if (!list.length) return null;
  const tile = x => {
    if (x.a) {
      const a = ACH.achievements.find(b => b.id === x.a), kind = achCardKind(a), story = !!kind;
      return h('button', { class: 'gottile t-' + a.tier + (story ? ' is-card' : ''), onclick: () => openAchCard(a), 'aria-label': `${a.title}: odpri kot karto` },
        h('span', { class: 'gt-icon', 'aria-hidden': 'true' }, a.icon ? h('img', { src: a.icon, alt: '' }) : (story ? '❖' : '★')),
        h('span', { class: 'gt-body' }, h('small', {}, kind === 'story' ? 'Karta zgodbe' : kind === 'rival' ? 'Karta spopada' : 'Dosežek'), h('b', {}, a.title),
          h('span', {}, kind === 'story' ? CHARS.find(c => c.id === a.card).name : kind === 'rival' ? achDuelLine(a) : ACH_TIERS[a.tier])));
    }
    const ch = CHARS.find(c => c.id === x.c), name = ch.moves[x.t - 1];
    return h('button', { class: 'gottile is-card skill', onclick: () => openSkillCard(x.c, x.t), 'aria-label': `${name} (${ch.name}): odpri karto` },
      h('span', { class: 'gt-icon', 'aria-hidden': 'true' }, h('img', { src: BGX.cards[skillCardKey(x.c, x.t)].src, alt: '' })),
      h('span', { class: 'gt-body' }, h('small', {}, 'Nova karta'), h('b', {}, name), h('span', {}, ch.name)));
  };
  const n = list.length;
  return h('div', { class: 'endgot' }, h('h3', {}, 'Na tej poti odklenjeno', h('span', { class: 'muted' }, ` · ${n}`)),
    h('p', { class: 'muted' }, 'Pritisni dosežek ali karto, da jo odpreš.'), h('div', { class: 'gotgrid' }, list.map(tile)));
}

// ---------------------------------------------------------------- one card over the whole screen (Game Director, 28 Nov 2026)
// The front; a tap (or Space) turns it over to read more. Game Director, 8 Dec 2026: every card closes from the keyboard
// with Enter and with a click or tap anywhere beside it (Esc only leaves full screen on a computer, so it is not taught,
// though it still closes); on a computer a Naprej button with a shaking Enter key stands under the card's right edge.
// ✕ Zapri stays on top. reveal: a card won for the first time flashes in; the menu shows the same card without the
// effects. beat (ms): a reveal over a battle waits this long, invisible, so the blow that won it is seen first; it owns
// the keys from the start, and Enter or a click only close it once it has landed (so the Enter that sent a word, or a
// tap meant for a letter, does not throw it away unseen). Returns false if another window is open.
const CV_FLASH = 3000;   // ms a skill's first card stays after it lands, unless it is turned over to read
const CV_ARM = 700;   // ms after the card lands before Enter or a click beside it close a reveal
function cardViewer({ label, front, back, kicker = '', reveal = false, tone = '', beat = 0, auto = 0, live = false, onClose }) {
  if (S.bagEl) return false;
  let turned = false, timer = 0;
  const armAt = performance.now() + (reveal ? beat + CV_ARM : 0), armed = () => performance.now() >= armAt;
  const turn = () => { clearTimeout(timer); turned = !turned; if (live) backEl.inert = !turned; ov.classList.toggle('turned', turned); if (!live) card.setAttribute('aria-pressed', String(turned)); sfx('sel', { rate: turned ? 1.15 : .9 }); };
  const close = () => { if (!ov.isConnected) return; clearTimeout(timer); ov.remove(); S.bagEl = null; S.overlayKey = null; if (onClose) onClose(); };
  // live: the back has its own tabs and buttons, so the card itself is no button (Space or a click still turns it)
  const T = live ? 'div' : 'span', backEl = h(T, { class: 'cv-face cv-back' }, back);
  if (live) backEl.inert = true;
  const card = h(live ? 'div' : 'button', { class: 'cv-card', ...(live ? { role: 'group', 'aria-label': label } : { 'aria-pressed': 'false', 'aria-label': `${label}: obrni karto` }), onclick: turn },
    h(T, { class: 'cv-inner' }, h(T, { class: 'cv-face cv-front' }, front), backEl));
  // the Enter key drawn as a key, so it reads the same on every keyboard (Enter, Return, ↵)
  const enterKey = () => { const ic = svgEl('svg', { viewBox: '0 0 16 16', 'aria-hidden': 'true' });
    ic.append(svgEl('path', { d: 'M12.5 3v5.5H4M6.8 5.6 3.8 8.5l3 2.9', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    return h('span', { class: 'cv-key', 'aria-hidden': 'true' }, ic); };
  const next = S.mobile ? null : h('button', { class: 'btn primary cv-next', 'aria-keyshortcuts': 'Enter', onclick: close }, enterKey(), h('span', {}, 'Naprej'));
  const ov = h('div', { class: 'cardview cv2' + (reveal ? ' reveal' : '') + (beat && reveal ? ' beat' : '') + (tone ? ' ' + tone : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': label, tabindex: '-1',
    style: beat && reveal ? { '--beat': beat + 'ms' } : null,
    // a click or tap beside the card (not on it, not on a button) closes it
    onclick: e => { if (armed() && !e.target.closest('.cv-card, button')) close(); } },
    h('div', { class: 'cv-top' }, h('span', { class: 'cv-kicker' }, kicker), h('button', { class: 'btn cv-close', onclick: close }, '✕ Zapri')),
    h('div', { class: 'cv-stage' }, reveal ? h('span', { class: 'cv-flash', 'aria-hidden': 'true' }) : null, card),
    h('div', { class: 'cv-foot' },
      h('span', { class: 'cv-hint' }, S.mobile ? 'Tapni karto, da jo obrneš. Tapni ob karti, da nadaljuješ.' : 'Klikni karto ali pritisni presledek, da jo obrneš.'),
      next));
  document.body.append(ov); S.bagEl = ov; ov.focus();
  S.overlayKey = e => {
    if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); if (armed()) close(); }
    else if (e.key === ' ') { e.preventDefault(); if (armed()) turn(); }
  };
  if (auto) timer = setTimeout(close, beat + auto);
  if (reveal) setTimeout(() => { if (ov.isConnected) chorus(); }, beat);   // the short chorus of a new level, as the card lands
  return true;
}
// a skill's card: Codex's painting in front; on the back the skill, what it does at each stopnja, when it was won
function openSkillCard(id, t, opt = {}) {
  const ch = CHARS.find(c => c.id === id), P = BGX.cards[skillCardKey(id, t)], name = ch.moves[t - 1], got = ACHP.cards.skill[skillCardKey(id, t)];
  const ranks = isReviewed(id) ? [1, 2, 3].map(r => h('li', {}, h('b', {}, `${r}. stopnja`), ' ', fxText(rankText(id, t, r)))) : [h('li', {}, skillCardText(id, t))];
  return cardViewer({ label: `${name} (${ch.name})`, reveal: !!opt.reveal, beat: opt.beat || 0, auto: opt.auto || 0, onClose: opt.onClose, kicker: opt.reveal ? 'Nova karta veščine' : `Karta veščine · ${ch.name}`,
    front: [h('img', { src: P.src, alt: `${name} — ${ch.name}`, draggable: 'false' }), h('span', { class: 'cv-plate' }, h('b', {}, name), ` · ${ch.name}`)],
    back: h('span', { class: 'cv-sheet', style: { '--c': ch.c } }, h('small', {}, `${ch.name} · veščina ${t}`), h('b', { class: 'cv-name' }, name),
      h('ul', { class: 'cv-ranks' }, ranks), h('small', { class: 'cv-when' }, got ? 'Zbrana ' + new Date(got).toLocaleDateString('sl-SI') : 'Še ni uporabljena v bitki na poti')) });
}
// A hero's shared folk card: the story painting in front, with skill descriptions and sourced trivia on the back.
const heroCardArt = id => {
  const P = BGX.characterCards[id];
  if (P) return h('span', { class: 'cv-board' }, h('img', { src: P.src, alt: P.alt, draggable: 'false' }));
  const s = h('span', { class: 'cv-board' }); s.innerHTML = CardArt.svg(id, 1); return s;
};
function openHeroCard(id, opt = {}) {
  const ch = CHARS.find(c => c.id === id), met = ACHP.seen.hero[id], k = S.run ? HEROES.findIndex(x => x.id === id) : -1;
  const what = isGod(id) ? (heroF(id) ? 'boginja' : 'bog') : heroF(id) ? 'junakinja' : 'junak';
  return cardViewer({ label: ch.name, reveal: !!opt.reveal, beat: opt.beat || 0, onClose: opt.onClose, live: true, tone: 'hero-cv', kicker: opt.reveal ? `Prvo srečanje · ${what}` : `Karta junaka · ${ch.name}`,
    front: h('span', { class: 'cv-hero', style: { '--c': ch.c } }, heroCardArt(id),
      h('span', { class: 'cv-heroplate' }, h('b', {}, ch.name), h('small', {}, ch.sub),
        h('span', { class: 'cv-moves' }, ch.moves.map((m, i) => h('em', {}, h('i', { 'aria-hidden': 'true' }, '●'.repeat(i + 1)), m))))),
    // the same back as on the hero screens: Veščine and Zanimivosti, on a journey with the hero's own stopnje
    back: h('div', { class: 'hc-back' }, heroCardBack(id, k >= 0 ? S.heroes[k] : null, 'cv', met ? 'Prvo srečanje: ' + new Date(met).toLocaleDateString('sl-SI') : null)) });
}
// an achievement (or a story card) as a card: its medal in front, what it asks and how far you are on the back
function openAchCard(a) {
  if (a.skill && ACHP.unlocked[a.id]) return openSkillCard(...a.skill);
  const got = ACHP.unlocked[a.id], p = achProgress(a), secret = a.hidden && !got, lockedHero = achHeroUnknown(a);
  const title = secret || lockedHero ? '???' : a.title, text = secret ? 'Skrivni dosežek: kaj zahteva, izveš, ko ga dosežeš.' : lockedHero ? 'Karta junaka, ki ga še ne poznaš.' : a.text;
  return cardViewer({ label: title, kicker: a.group === 'Zgodbe' ? 'Karta zgodbe' : a.group === 'Spopadi' && a.card ? `Karta spopada · ${achDuelLine(a)}` : `Dosežek · ${a.group}`, tone: 'ach-cv t-' + a.tier + (got ? ' got' : ' locked'),
    front: h('span', { class: 'cv-medal' }, h('span', { class: 'cv-icon', 'aria-hidden': 'true' }, a.icon && !secret && !lockedHero ? h('img', { src: a.icon, alt: '' }) : (secret || lockedHero ? '?' : a.group[0])),
      h('b', {}, title), h('small', {}, ACH_TIERS[a.tier] + (got ? '' : ' · še ni doseženo'))),
    back: h('span', { class: 'cv-sheet' }, h('small', {}, a.group), h('b', { class: 'cv-name' }, title), h('span', { class: 'cv-text' }, text),
      p && !got && !secret ? h('span', { class: 'ach-bar' }, h('i', { style: { width: (100 * p[0] / p[1]) + '%' } }), h('span', {}, `${p[0]}/${p[1]}`)) : null,
      h('small', { class: 'cv-when' }, got ? 'Doseženo ' + new Date(got).toLocaleDateString('sl-SI') : 'Še ni doseženo')) });
}
// Liki in karte (developer gallery): all of Codex's skill cards, collected or not
function galleryPaintedCards() {
  const keys = Object.keys(BGX.cards);
  if (!keys.length) return [];
  return [h('h2', {}, 'Ljudske karte veščin (Codex)'),
    h('p', { class: 'lead' }, `Vseh ${keys.length} slik kart veščin. V bitki jih junaki pokažejo pri vsaki kakovosti slik; veščina brez slike pokaže prazno karto z ???. Na zaslonu junaka se zbirajo.`),
    h('div', { class: 'gpaint' }, CHARS.filter(c => heroHasPaintings(c.id)).map(c => [1, 2, 3].map(t => {
      const P = BGX.cards[skillCardKey(c.id, t)]; if (!P) return null;
      return h('figure', {}, h('button', { class: 'sc-open', onclick: () => openSkillCard(c.id, t) }, h('img', { src: P.src, alt: '', loading: 'lazy' })),
        h('figcaption', {}, `${c.name}: ${c.moves[t - 1]}`, hasSkillCard(c.id, t) ? ' ✓' : ''));
    })))];
}
