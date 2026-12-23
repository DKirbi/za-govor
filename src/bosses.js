
// ============================================================ bosses: health bars and timed letter-wheel events
// Game Director, 24 Nov 2026 (docs/progression-design.md §12), built on 28 Nov 2026 ("implement bosses and minibosses
// (gods including) multiple healthbars and minigames"):
// - the mini-bosses (the gods as challengers, Povodni mož) have two health bars, the Lintvern three;
// - the letter mesh takes a boss to the middle of a bar; there a timed event starts on the letter wheel (Kolo črk,
//   about a minute) and its words take the rest of that bar. Like every crossword it follows Nastavitve → Križanke
//   (Game Director, 28 Nov 2026: "If in settings the user selects the crossword, they will get the crossword. But we
//   are putting the circle letter as a default"): Kolo črk (default) the wheel, Klasična križanka a typed crossword
//   with clues, Oboje takes turns with the other crosswords. Damage outside the event stops at the middle, so one big
//   word cannot skip an event (PROPOSED on 24 Nov, built);
// - while an event lasts, the boss hits every hero about every 15 s (Mirni način: after every 3 words sent), and the
//   other enemies wait; if time runs out, the rest of that bar is fought on the mesh and the next event still waits
//   at the middle of the next bar (PROPOSED, built); the last event lands the last blow;
// - each event's key word is one part of the boss's theme (POVODNI + MOŽ; ZMAJ, OGENJ, GRAD; a god's two words).
// The Volkodlak stays an ordinary enemy for now (OPEN in §12).
// Charging (Game Director, 6 Dec 2026, supersedes "damage outside the event stops at the middle"): the gold mark in the
// middle of a bar is where the boss starts to gather strength for its event. A gold ring over it fills for GATHER.sec
// seconds by Znanje (Mirni način: GATHER.words words); while it gathers it does not strike, and the player's blows run on
// to the end of that bar (the word whose blow reaches the mark stops there: the window opens after it, so one strong word
// cannot run through a charge the player never sees, 7 Dec 2026). Emptying the bar breaks the charge and the event is skipped ("this is the player's chance to
// skip the minigame"); otherwise, when the ring is full, the event opens and its words take what is left of the bar.
// The rules are told once, before the duel (Kako se igra: naboj, src/playtest.js); in the fight only the ring, the gold
// pulse and the striped open part of the bar show it. Companions (Povodni mož's vile, the wyverns) still strike.
const GATHER = { sec: { malcek: 30, ucenjak: 20, molj: 15 }, words: { malcek: 6, ucenjak: 4, molj: 3 } };
const gatherMax = () => S.mode === 'real' ? (GATHER.sec[S.know] || GATHER.sec.malcek) : (GATHER.words[S.know] || GATHER.words.malcek);
// hit: the blow of Povodni mož and the Lintvern on every hero, × their attack (PROPOSED from the simulator, 28 Nov:
// 0.5 made the Lintvern a first-try win on Malček only a third of the time, 0.3 about half; a god strikes with their special)
const BOSS_EVENT = { sec: 60, every: 15, calmEvery: 3, hit: 0.3 };
const BOSS_KEYS = { povodni: ['povodni', 'mož'], lintvern: ['zmaj', 'ogenj', 'grad'], perun: ['strela', 'nevihta'], svarog: ['jeklo', 'kovač'],
  mokos: ['zemlja', 'vreteno'], veles: ['medved', 'živina'], dazbog: ['zarja', 'sonce'], stribog: ['veter', 'burja'] };
const BOSS_EVENT_NAME = { povodni: 'Vrtinec', lintvern: 'Ognjeni vihar' };   // a god's event is named after their third skill
const evName = e => e.god ? CHARS.find(c => c.id === e.god).moves[2] : BOSS_EVENT_NAME[e.key] || 'Dvoboj';
const barSize = e => e.maxHp / (e.bars || 1);
const evMid = (e, i) => Math.round(e.maxHp - (i + 0.5) * barSize(e));    // where event i starts
const evEnd = (e, i) => Math.max(0, Math.round(e.maxHp - (i + 1) * barSize(e)));   // where its bar ends
const inBossEvent = e => !!(B && B.cw && B.cw.kind === 'boss' && B.cw.enemy === e);
// the lowest health that damage outside an event may leave: the mark in the middle of the next event's bar; while the
// boss gathers strength, the end of that bar (but not for the rest of the word that started it); once the ring is full
// and its event waits, where it stands
const bossFloor = e => {
  if (!(e.bars > 1) || (e.evDone || 0) >= e.bars) return 0;
  if (e.gather) return e.gather.word && e.gather.word === B.actWord ? e.hp : evEnd(e, e.gather.i);
  if (e.eventDue) return e.hp;
  return evMid(e, e.evDone || 0);
};

// called by damageEnemy (src/game.js) for a boss with bars: how much of `a` lands
function bossClamp(e, a, opts) {
  const C = B.cw;
  if (opts.event && inBossEvent(e)) return Math.max(0, Math.min(a, e.hp - evEnd(e, C.evI)));
  const floor = inBossEvent(e) ? e.hp : bossFloor(e);   // during its event only the event's words hurt it
  return Math.max(0, Math.min(a, e.hp - floor));
}
// called by damageEnemy after a blow on a boss with bars has landed: at the mark the charge starts; a charge whose bar
// is emptied breaks
function bossAfterHit(e) {
  if (!(e.bars > 1) || inBossEvent(e)) return;
  if (e.gather) { if (e.hp <= evEnd(e, e.gather.i)) breakGather(e); return; }
  const i = e.evDone || 0;
  if (e.hp > 0 && i < e.bars && !e.eventDue && e.hp <= evMid(e, i)) startGather(e, i);
}
function startGather(e, i) {
  const max = gatherMax();
  e.gather = { i, left: max, max, word: B.actWord || 0 }; e.charge = 0;   // no blow builds while it gathers
  log(`${e.name} zbira moč za ${evName(e)} (${S.mode === 'real' ? max + ' s' : max + ' ' + wordsWord(max)}): ta čas ne napada.`);
  sfx('bad', { rate: .55 });
  renderEnemies(); Stage.wake();   // the warning grows behind the actors
  showTut('naboj');   // the first time on a journey, if the duel's intro was not shown (the clock stops)
}
// a word's own blows (heroAct, giftStrike from playWord in src/game.js) run under its number, for bossFloor
function wordBlows(wn, fn) { const b = B; b.actWord = wn; try { fn(); } finally { b.actWord = 0; } }
const wordsWord = n => n === 1 ? 'besedo' : n === 2 ? 'besedi' : n <= 4 ? 'besede' : 'besed';
// real time (battleTick): the ring fills; full, the event is due
function gatherTick(dt) {
  for (const e of B.enemies) if (e.gather && e.hp > 0) {
    e.gather.left -= dt;
    if (e.gather.left <= 0) endGather(e); else gatherPaint(e);
    if (!B || B.over) return;
  }
}
// Mirni način (calmAfterWord): every word sent fills the ring by one; true while the enemy gathers (it does not act)
function gatherWord(e) {
  if (!e.gather) return false;
  if (--e.gather.left <= 0) endGather(e);
  return true;
}
function endGather(e) {
  e.gather = null; e.eventDue = true;
  renderEnemies();
  bossEventMaybe();   // now, unless another crossword is open: then as it closes
}
// the bar was emptied while the boss gathered: no event, the next bar is fought on the mesh to its mark
function breakGather(e) {
  const i = e.gather.i; e.gather = null; e.evDone = Math.max(e.evDone || 0, i + 1);
  if (e.hp > 0) {
    actionNote(leadEl(), { tier: 3, c: 'var(--gold)', name: 'Družina', move: 'Napad prekinjen', extra: `${evName(e)} · ${i + 1}. vrstica zdravja je padla`, portrait: '✶' });
    log(`${e.name} ne zbere moči: napad ${evName(e)} je prekinjen, ${i + 1}. vrstica zdravja je padla brez križanke.`);
    sfx('ok', { rate: .8 });
    if (e.phase2 && !e.phase2on && e.hp / e.maxHp <= e.phase2.at) enterPhase2(e);   // the Lintvern enrages now, as after an event
    e.charge = Math.min(e.charge, 0.3);
  }
  renderEnemies();
}
// the gold ring over a gathering boss (in place of its crown): seconds left, or words left in Mirni način
function gatherRing(e) {
  const G = e.gather, C = 2 * Math.PI * 15;
  const svg = svgEl('svg', { viewBox: '0 0 40 40', 'aria-hidden': 'true' });
  svg.append(svgEl('circle', { class: 'bk', cx: 20, cy: 20, r: 19 }), svgEl('circle', { class: 'tr', cx: 20, cy: 20, r: 15 }),
    e.ringArc = svgEl('circle', { class: 'pg', cx: 20, cy: 20, r: 15, 'stroke-dasharray': C.toFixed(2), 'stroke-dashoffset': C.toFixed(2) }));
  e.ringNum = h('b', {}, '');
  e.ringEl = h('span', { class: 'gring', role: 'img' }, svg, e.ringNum);
  gatherPaint(e);
  return e.ringEl;
}
function gatherPaint(e) {
  const G = e.gather; if (!G || !e.ringEl) return;
  const p = clamp(1 - G.left / G.max, 0, 1), n = Math.max(1, Math.ceil(G.left));
  e.ringArc.setAttribute('stroke-dashoffset', (2 * Math.PI * 15 * (1 - p)).toFixed(2));
  e.ringNum.textContent = n;
  e.ringEl.setAttribute('aria-label', `${e.name} zbira moč: še ${n} ${S.mode === 'real' ? 's' : wordsWord(n)}`);
  if (e.el) e.el.classList.toggle('late', p > 0.75);   // the pulse quickens near the end
}
// an event waits while another crossword (the zagovor, a lock) is open, and starts when it closes
function bossEventMaybe() {
  if (!B || B.over || B.cw || S.screen !== 'battle') return;
  const e = B.enemies.find(x => x.hp > 0 && x.eventDue);
  if (e) openBossEvent(e);
}
function openBossEvent(e) {
  const i = e.evDone || 0, id = e.god || e.key, keys = BOSS_KEYS[id] || [], key = keys[i] || keys[keys.length - 1];
  e.eventDue = false;
  const L = { ...WL(), count: Math.max(4, WL().count - 1) }, title = `${evName(e)} · ${i + 1}/${e.bars}`;
  // the wheel or the typed crossword, as Nastavitve → Križanke says (src/wheel.js); typed also when no wheel can be made
  const D = (wheelNext() && makeWheel(null, 'boss', L, { keys: key ? [key] : [], title })) || makeCrossword('boss', id, { key, title });
  if (!D || !D.entries.length) { e.evDone = i + 1; return; }   // no puzzle could be made: the bar is fought on the mesh
  // the event's words share what the charge left of the bar
  openCrossword('boss', id, { enemy: e, D, boss: { evI: i, share: Math.max(1, e.hp - evEnd(e, i)), letters: D.entries.reduce((s, x) => s + [...x.answer].length, 0), hitT: 0, sent: 0 } });
  actionNote(e.el, { tier: 3, foe: true, name: e.name, move: evName(e), extra: `${i + 1}. od ${e.bars}: sestavi besede, preden te premaga`, portrait: e.name[0] });
  log(`${e.name}: ${evName(e)}! ${S.mode === 'real' ? 'Minuta časa: vsakih 15 sekund udari vso družino.' : 'Na vsake tri besede udari vso družino.'} Besede s kolesa mu vzamejo preostanek ${i + 1}. vrstice zdravja.`);
  sfx('bad', { rate: .7 });
}
// a word of the event: its share of the half bar, by its letters (half with a revealed letter)
function bossWordHit(C, x, aided) {
  const e = C.enemy; if (!e || e.hp <= 0) return 0;
  const d = Math.max(1, Math.round(C.share * [...x.answer].length / C.letters * (aided ? 0.5 : 1)));
  return damageEnemy(e, d, { event: true });
}
// the boss strikes during its event: a god with their special, the others with a blow on every hero
function bossEventHit(e) {
  if (!e || e.hp <= 0 || !B || B.over) return;
  staged({ foe: e, act: e.god ? 'special' : 'event' }, () => bossEventBlow(e));
  renderEnemies(); renderPartyHp(); if (B.cw) cwPaint();   // the wheel or the typed crossword
}
function bossEventBlow(e) {
  if (!REC) { e.atkT = performance.now(); e.atkTier = 3; }
  if (e.god) godSpecial(e);
  else {
    const d = hurtEach(living().map(() => Math.round(e.atk * BOSS_EVENT.hit)), e);
    actionNote(e.el, { tier: 3, foe: true, name: e.name, move: evName(e), value: d ? `−${d} vsem` : 'ščit ujame', portrait: e.name[0] });
    log(d ? `${e.name}: ${evName(e)} (−${d} vsem).` : `${e.name}: ${evName(e)} — ščit ujame udarec.`);
  }
}
function bossEventTick(dt) {   // real time (battleTick)
  const C = B.cw; if (!C || C.kind !== 'boss') return;
  C.hitT += dt;
  if (C.hitT >= BOSS_EVENT.every) { C.hitT = 0; bossEventHit(C.enemy); }
  C.stripAcc = (C.stripAcc || 0) + dt;
  if (B.cw === C && C.stripAcc >= 0.25) { C.stripAcc = 0; bossStrip(); }   // four times a second is enough for seconds
}
function bossEventSent() {   // Mirni način: every third word sent on the wheel (src/wheel.js), or solved typed (cwCheck)
  const C = B.cw; if (!C || C.kind !== 'boss' || S.mode === 'real') return;
  if (++C.sent % BOSS_EVENT.calmEvery === 0) bossEventHit(C.enemy);
}
// the end of an event: won (the bar's end and the last blow) or out of time (the rest goes back to the mesh)
function bossEventDone(C, won) {
  const e = C.enemy; if (!e) return;
  e.evDone = Math.max(e.evDone || 0, C.evI + 1);
  if (won && e.hp > 0) { const rest = e.hp - evEnd(e, C.evI); if (rest > 0) damageEnemy(e, rest, { event: true, last: true }); }
  if (e.hp > 0) {
    actionNote(leadEl(), { tier: 3, c: 'var(--gold)', name: 'Družina', move: won ? `${evName(e)} premagan` : `${evName(e)} mine`, extra: won ? `${C.evI + 1}. vrstica zdravja je padla` : 'preostanek vrstice na mreži', portrait: '✶' });
    log(won ? `${evName(e)} premagan: ${e.name} izgubi ${C.evI + 1}. vrstico zdravja.` : `Čas je potekel: preostanek ${C.evI + 1}. vrstice zdravja ${e.f ? 'ji' : 'mu'} vzameš na mreži.`);
    if (e.phase2 && !e.phase2on && e.hp / e.maxHp <= e.phase2.at) enterPhase2(e);   // the Lintvern enrages after the event, not in it
    e.charge = Math.min(e.charge, 0.3);   // a breath before the mesh's fight goes on
  }
  renderEnemies(); checkEnd();
}
// the health bar of a boss: one segment per bar, a mark where the next event starts. It drains as one bar, from the
// right: the first bar to fall is the rightmost, the full ones stay on the left (Game Director, 28 Nov 2026)
function bossBar(e, width) {
  const n = e.bars, size = barSize(e);
  return h('div', { class: 'hpbar bossbar', style: { width, '--n': n } }, Array.from({ length: n }, (_, p) => {
    const j = n - 1 - p, low = e.maxHp - (j + 1) * size, fill = clamp((e.hp - low) / size, 0, 1);   // p: place from the left, j: the bar
    const open = e.gather && e.gather.i === j;   // the part of the bar the charge leaves open: striped
    return h('span', { class: 'seg' + (fill <= 0 ? ' gone' : '') + (open ? ' open' : ''), 'data-bar': j }, h('i', { style: { width: (100 * fill) + '%' } }),
      j >= (e.evDone || 0) ? h('b', { class: 'evmark' + (open ? ' live' : ''), title: 'tu začne zbirati moč' }) : null);
  }));
}
// over the wheel during an event: the boss's bars, the time, the next blow and the party's health
function bossStrip() {
  const C = B.cw, el = UI.bossStrip; if (!C || !el) return;
  const e = C.enemy;
  el.innerHTML = '';
  el.append(h('div', { class: 'bsrow' }, h('b', {}, e.name), bossBar(e, '100%'), h('span', { class: 'hpnum' }, `${e.hp}/${e.maxHp}`)),
    h('div', { class: 'bsrow' }, S.mode === 'real'
      ? [h('span', { class: 'bst' }, `${Math.max(0, Math.ceil(C.timer))} s`), h('div', { class: 'bstime' }, h('i', { style: { width: clamp(100 * C.timer / C.timerMax, 0, 100) + '%' } })),
        h('span', { class: 'bsnext', title: 'do naslednjega udarca' }, `udarec čez ${Math.max(0, Math.ceil(BOSS_EVENT.every - C.hitT))} s`)]
      : h('span', { class: 'bsnext' }, `udarec čez ${BOSS_EVENT.calmEvery - C.sent % BOSS_EVENT.calmEvery} ${BOSS_EVENT.calmEvery - C.sent % BOSS_EVENT.calmEvery === 1 ? 'besedo' : 'besede'}`)),
    h('div', { class: 'bsparty' }, HEROES.map((hr, k) => { const st = S.heroes[k];
      return h('span', { class: 'bsh' + (st.down ? ' down' : ''), style: { '--c': ownC(k) } }, h('b', {}, hr.name.split(' ').pop()), h('i', {}, h('u', { style: { width: (100 * st.hp / Math.max(1, st.maxHp)) + '%' } }))); })));
}
