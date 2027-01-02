// ============================================================ journey: one walk across Slovenia
// The game is a single side-scrolling road: region after region (data/world.json), each with
// stops — battles with random enemies, chests, rock slides, wells, pedlars, heroes to meet and
// shrines of challenge (src/shrines.js). You start with one hero; up to three travel together (PARTY_MAX,
// Game Director, 24 Nov 2026; four before) and only one of them may be a god. Health does not come back after a battle: it is restored at wells (which
// stand by chance, like chests: planStops), by a new level and at the end of every region (restAfterRegion);
// none of these raise the fallen (that takes a healer, Mrtva voda or a beaten god; see DIFFS in src/game.js).
const WORLD = JSON.parse($('#worlddata').textContent);
const ITEMS = Object.fromEntries(WORLD.items.map(it => [it.id, it]));
const TV_SPEED = 240;                      // walking speed, world pixels per second
function has(id) { return !!(S.run && S.run.relics.includes(id)); }

// ------------------------------------------------------------ who can start a journey
// Martin Krpan, Zeleni Jurij and Kurent can start the first journey. Everyone else is unknown
// (a silhouette on the start screen) until they travel with you: a hero is unlocked for later
// journeys when they join the party (greeting them is not enough), a god when you beat them in
// the challenge after praying at their shrine. Remembered in this browser.
const STARTERS = ['krpan', 'jurij', 'kurent'];
const UNLOCKED = new Set(STARTERS);
try { JSON.parse(localStorage.getItem('zg-unlocked') || '[]').forEach(id => { if (ROSTER[id]) UNLOCKED.add(id); }); } catch (e) { /* no storage */ }
function unlock(id) {
  if (UNLOCKED.has(id)) return false;
  UNLOCKED.add(id); try { localStorage.setItem('zg-unlocked', JSON.stringify([...UNLOCKED])); } catch (e) { /* no storage */ }
  return true;
}
// heroines and the goddess: the lines about them need feminine forms
const FEMALE = new Set(['vida', 'ajda', 'mokos']), heroF = id => FEMALE.has(id);
const canStart = id => setupVal('testMode') || UNLOCKED.has(id);   // the test mode chosen on Nova pot counts already
// while a pact waits (src/shrines.js), no god can start: the god of the pact comes along, and a party has one god
const pactBars = id => !!(isGod(id) && pactNext());
const starterChoices = () => CHARS.filter(c => canStart(c.id) && !pactBars(c.id)).map(c => c.id);

// what the four heroes added with the journey say. Only their lines: their story, skills and trivia are in LORE (src/game.js);
// a whole entry here used to replace those, so their cards had no skills and no Zanimivosti (fixed 22 Dec 2026)
Object.entries({
  erazem: { meet: 'Moj grad ne pade. Če greste na zmaja, grem z vami — rov poznam le jaz.', after: 'Leto in dan sem zdržal. To je bila malenkost.' },
  klepec: { meet: 'Majhen sem, a drevo izrujem z eno roko. Smem zraven?', after: 'Vile bi bile zadovoljne.' },
  vida: { meet: 'Predolgo sem gledala čez morje. Grem z vami, da spet vidim dom.', after: 'Morje je mirno. Za zdaj.' },
  ajda: { meet: 'Vidim, kam vodi vaša pot. Pol mene je že kamen — druga polovica gre z vami.', after: 'Skala pomni. Tudi tole si bo zapomnila.' },
}).forEach(([id, lines]) => Object.assign(LORE[id], lines));

// ------------------------------------------------------------ small helpers
const itemIcon = id => h('i', { class: 'icon', style: { 'background-image': `url(${ICONS[id]})` } });
// a still sprite for things on the road; frame 1 is the second state (open chest, drawn bucket)
function objEl(id, frame = 0, cls = '') {
  return h('div', { class: 'actor spr obj ' + cls, style: { '--art': SPR_SIZE[id] } },
    h('i', { class: 'sp', style: { 'background-image': `url(${SPRITES[id]})`, 'background-position': frame ? '100% 0' : '0 0' } }));
}
// The pedlar (Game Director, 27 Nov 2026): at most four things, and each can be bought once. Gold comes from chests;
// a won battle pays only a little (BATTLE_GOLD a defeated enemy, a boss BOSS_GOLD).
const SHOP_MAX = 4, SHOP_HEALS = 2, BATTLE_GOLD = 1, BOSS_GOLD = 5;
const itemTag = it => it.kind === 'relic' ? 'predmet' : it.kind === 'heal' ? 'zdravilo' : it.poison ? 'strup' : 'napoj';
function gainGold(n) { const g = Math.round(n * (has('velesov-rog') ? 1.5 : 1)); if (S.run) S.run.gold += g; return g; }
function giveItem(id) {
  const R = S.run, it = ITEMS[id]; if (!R || !it) return;
  noteItem(id);   // its card in Predmeti (src/collection.js)
  if (it.kind === 'relic') {
    if (R.relics.includes(id)) return;
    R.relics.push(id);
    if (id === 'alatir') S.heroes.forEach(st => { const mh = heroMaxHp(st.id, st.lvl); if (!st.down) st.hp += mh - st.maxHp; st.maxHp = mh; });
  } else R.bag[id] = (R.bag[id] || 0) + 1;
}
// know: how often an item comes up on this Znanje (0-1, data/world.json; without it always). only: 'shop' = never in a
// chest or from a boss.
const itemOffered = (it, shop) => (shop || it.only !== 'shop') && (!it.know || Math.random() < (it.know[S.know] || 0));
// a random item the party does not own yet (relics are never doubled)
function randomItem(kind) {
  const R = S.run; if (!R) return null;
  const k = kind || (Math.random() < 0.4 ? 'relic' : 'use');
  const pool = WORLD.items.filter(it => (it.kind === k || (k === 'use' && it.kind === 'heal')) && !R.relics.includes(it.id) && itemOffered(it));   // a remedy counts as a potion
  return pool.length ? pick(pool) : pick(WORLD.items.filter(it => it.kind === 'use' && !it.know));
}
// can this item be used by hand right now? (Živa voda is drunk automatically in battle)
const bagCount = () => S.run ? Object.values(S.run.bag).reduce((a, n) => a + n, 0) : 0;

// ------------------------------------------------------------ potions and poisons work by themselves
// What a potion does. `arg` is a hero index or an enemy, chosen by the trigger in autoItems.
// Returns a line of text, or null when it would change nothing (then it is not spent).
function applyItem(id, arg) {
  const foes = B ? B.enemies.filter(e => e.hp > 0) : [];
  if (id === 'ziva-voda') { const st = S.heroes[arg]; if (!st || st.down || st.hp >= st.maxHp) return null;
    const got = Math.min(st.maxHp - st.hp, Math.round(st.maxHp * POTION_HEAL)); st.hp += got; return `${HEROES[arg].name} popije živo vodo: +${got} zdravja.`; }
  if (id === 'mrtva-voda') { const st = S.heroes[arg]; if (!st || !st.down) return null; st.down = false; st.hp = Math.max(1, Math.round(st.maxHp * 0.5)); return `Mrtva voda: ${HEROES[arg].name} spet vstane.`; }
  if (!B) return null;
  if (id === 'perunova-medica') { B.boost = 3; return 'Perunova medica: prve tri besede udarijo močneje.'; }
  if (id === 'triglavov-napoj') { if (B.meter >= METER_MAX) return null; B.meter = METER_MAX; return 'Triglavov napoj: zagovor je poln.'; }
  if (id === 'vesnin-venec') { B.shield = Math.min(30, B.shield + 15); return 'Vesnin venec: ščit družine +15.'; }
  if (id === 'rusalkina-solza') { B.grid.forEach(x => { x.lockUntil = 0; x.lockWords = 0; x.flood = false; x.scorch = false; }); B.sleep = {}; return 'Rusalkina solza: črke so čiste, junaki budni.'; }
  if (id === 'velesov-strup') { if (!arg) return null; applyBurn(arg, 2.8, 'zastrupljen', true); return `Velesov strup: ${arg.name} je zastrupljen.`; }
  if (id === 'volcja-jagoda') { if (!arg) return null; arg.atk = Math.max(1, Math.round(arg.atk * 0.7)); return `Volčja jagoda: ${arg.name} napada šibkeje.`; }
  if (id === 'morin-prah') { if (!foes.length) return null; foes.forEach(e => { if (S.mode === 'real') e.stunUntil = Math.max(e.stunUntil, B.time + 8); else e.stunWords = Math.max(e.stunWords, 2); }); return 'Morin prah: nasprotniki zaspijo.'; }
  if (id === 'kresna-zerjavica') { if (!foes.length) return null; foes.forEach(e => applyBurn(e, 2.5)); return 'Kresna žerjavica: vsi nasprotniki gorijo.'; }
  return null;
}
// Heroes use what the party carries without being told. `when`:
//   'start' — a battle begins: one opening potion in an ordinary battle, every kind against an ambush or a boss
//   'tick'  — during a battle (twice a second and after every hit): hurt or fallen heroes, locked letters
//   'road'  — outside battles: only the two waters
function autoItems(when) {
  const R = S.run; if (!R) return [];
  const inB = !!B && S.screen === 'battle' && !B.over, used = [];
  const spend = (id, arg) => {
    if (!(R.bag[id] > 0)) return false;
    const msg = applyItem(id, arg); if (!msg) return false;
    R.bag[id]--; used.push(id); sfx(ITEMS[id].poison ? 'venom' : 'heal', { vol: .7 });
    if (inB) { log(msg); fb(msg, 'ok'); if (UI.party) floatOn(typeof arg === 'number' && UI.heroEls[arg] ? UI.heroEls[arg] : arg && arg.el ? arg.el : UI.party, ITEMS[id].name, ITEMS[id].poison ? 'burn' : 'heal'); }
    else R.lastAuto = msg;
    return true;
  };
  if (when === 'start') {
    if (!inB) return used;
    const foes = B.enemies.filter(e => e.hp > 0), big = !!(B.node.stop && B.node.stop.kind !== 'battle');
    const top = key => foes.slice().sort((a, b) => b[key] - a[key])[0];
    for (const id of ['triglavov-napoj', 'perunova-medica', 'kresna-zerjavica', 'velesov-strup', 'volcja-jagoda']) {
      if (spend(id, id === 'velesov-strup' ? top('hp') : id === 'volcja-jagoda' ? top('atk') : null) && !big) break;
    }
  } else {
    S.heroes.forEach((st, k) => { if (st.down) spend('mrtva-voda', k); });
    S.heroes.forEach((st, k) => { if (!st.down && st.hp > 0 && st.hp <= st.maxHp * POTION_AT) spend('ziva-voda', k); });
    if (inB && when === 'tick') {
      const low = f => living().some(k => S.heroes[k].hp <= S.heroes[k].maxHp * f);
      if (B.shield <= 0 && low(0.5) && !B.usedVenec && spend('vesnin-venec')) B.usedVenec = true;
      if (low(0.4) && !B.usedPrah && spend('morin-prah')) B.usedPrah = true;
      if ((B.grid.filter(isLocked).length >= 4 || Object.keys(B.sleep).length) && !B.cw) spend('rusalkina-solza');
    }
  }
  if (used.length && inB) { renderParty(); renderEnemies(); renderSide(); renderPartyHp(); if (!B.cw) renderPuzzle(); }
  return used;
}

// The bag only shows what the party carries: relics work all the time, potions wait for their moment.
function openBag() {
  const R = S.run; if (!R || S.bagEl) return;
  const inB = !!B && S.screen === 'battle' && !B.over;
  if (inB && B.cw) return;
  const was = inB ? B.paused : false; if (inB) B.paused = true;
  const close = () => { ov.remove(); S.bagEl = null; S.overlayKey = null; if (inB && B) B.paused = was; };
  const held = Object.keys(R.bag).filter(id => R.bag[id] > 0), uses = held.filter(id => ITEMS[id].kind !== 'heal'), heals = held.filter(id => ITEMS[id].kind === 'heal');
  const row = (id, n) => h('div', { class: 'itemrow' }, itemIcon(id), h('div', {}, h('b', {}, ITEMS[id].name, n > 1 ? ` ×${n}` : ''), h('span', {}, ITEMS[id].text)));
  // a remedy (Game Director, 27 Nov 2026; 6 Dec 2026: on the road and in battle): Uporabi closes the bag and the remedy
  // hovers over the scene until a hero is tapped (healAimStart)
  const healList = h('div', { class: 'itemlist' });
  const paintHeals = () => {
    healList.innerHTML = '';
    Object.keys(R.bag).filter(id => R.bag[id] > 0 && ITEMS[id].kind === 'heal').forEach(id => {
      const it = ITEMS[id], need = S.heroes.some(st => !st.down && st.hp < st.maxHp);
      healList.append(h('div', { class: 'itemrow heal' }, itemIcon(id),
        h('div', {}, h('b', {}, it.name, R.bag[id] > 1 ? ` ×${R.bag[id]}` : ''), h('span', {}, it.text)),
        h('button', { class: 'btn small', disabled: !need, title: !need ? 'Vsi junaki so zdravi.' : '',
          onclick: () => { close(); healAimStart(id); } }, need ? 'Uporabi' : 'vsi zdravi')));
    });
  };
  paintHeals();
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) close(); } }, h('div', { class: 'dialog bag' },
    h('h2', {}, 'Torba', h('span', { class: 'goldtag' }, h('i', { class: 'coin' }), R.gold)),
    heals.length ? [h('h4', {}, 'Zdravila (izberi zdravilo, nato tapni junaka)'), healList] : null,
    h('h4', {}, 'Napoji in strupi (junaki jih uporabijo sami)'),
    uses.length ? h('div', { class: 'itemlist' }, uses.map(id => row(id, R.bag[id]))) : h('p', { class: 'muted' }, heals.length ? 'Napojev in strupov ni.' : 'Torba je prazna. Napoje, strupe in zdravila prodaja krošnjar, nekaj jih je tudi v skrinjah.'),
    h('h4', {}, 'Predmeti (delujejo ves čas)'),
    R.relics.length ? h('div', { class: 'itemlist' }, R.relics.map(id => row(id, 1))) : h('p', { class: 'muted' }, 'Še nobenega predmeta.'),
    h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: close }, 'Zapri ', keycap('Esc')))));
  document.body.append(ov); S.bagEl = ov;
  S.overlayKey = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); close(); } };
}

// ------------------------------------------------------------ choosing the first hero
// Game Director, 27 Nov 2026: no lead text; the chosen hero comes first, in one row (the sprite 40 %, the details
// 60 %); attacks and words as chips; the special effects in plain words with icons; each hero's role (PLAYSTYLE),
// shown only there, not on the cards in the list (15:12, same day).
const roleTag = id => { const r = roleOf(id); return h('span', { class: 'rtag', style: { '--tc': r.col } }, pxIcon(r.icon), roleName(id, heroF(id))); };
// A hero's details beside the sprite. `ghost`: only takes up its room (renderPick).
function pickDetails(ch, ghost) {
  const K = ROSTER[ch.id], fx = (PLAYSTYLE[ch.id] || { fx: [] }).fx;
  const sec = (label, body) => h('div', { class: 'psec' }, h('h3', {}, label), body);
  return h('div', { class: 'pdet' + (ghost ? ' ghost' : ''), 'aria-hidden': ghost ? 'true' : null },
    h('h2', {}, ch.name),
    h('div', { class: 'ptags' }, roleTag(ch.id),
      h('span', { class: 'php', title: 'zdravje', 'aria-label': `zdravje ${HERO_HP[ch.id]}` }, pxIcon('heart'), HERO_HP[ch.id]),
      isGod(ch.id) ? h('span', { class: 'gtag', style: { '--tc': ST_LABEL.bog[1] } }, ST_LABEL.bog[0]) : null),
    h('p', { class: 'psub' }, ch.sub.split(' · ')[0]),
    sec('Napadi', h('div', { class: 'pchips' }, ch.moves.map(m => h('span', { class: 'pchip' }, m)))),
    fx.length ? sec(fx.length > 1 ? 'Posebni učinki' : 'Posebni učinek', h('ul', { class: 'pfx' }, fx.map(([ic, t]) => h('li', {}, pxIcon(ic), h('span', {}, t))))) : null,
    sec(`${heroF(ch.id) ? 'Njene' : 'Njegove'} besede · ×1,5`, h('div', { class: 'pchips' }, K.domain.slice(0, 5).map(w => h('span', { class: 'pchip w' }, w)))));
}
function renderPick() {
  const ids = starterChoices(), list = ids.map(id => CHARS.find(c => c.id === id));
  S.pickSel = clamp(S.pickSel, 0, list.length - 1);
  const ch = list[S.pickSel];
  SCR.append(h('div', { class: 'pick' },
    h('h1', { class: 'logo pick-h' }, 'Kdo gre na pot?'),
    pactNext() ? h('p', { class: 'pactnote' }, godSign(pactNext().god), h('span', {}, (P => `Zaveza: ${GOD[P.god].name} gre s teboj in na poti izzove ${GOD[P.rival].acc} na spopad bogov. Drugi bogovi na to pot ne morejo.`)(pactNext()))) : null,
    h('div', { class: 'pickinfo', style: { '--c': ch.c } },
      h('div', { class: 'spirit' }, spriteEl(ch.id, ch.c)),
      // every character's details lie invisibly under the chosen one's, so the panel is always as tall as the tallest and
      // the buttons and the list never move (Game Director, 23 Dec 2026)
      h('div', { class: 'pdets' }, pickDetails(ch), CHARS.filter(c => c !== ch).map(c => pickDetails(c, true))),
      h('div', { class: 'pickgo' },
        h('button', { class: 'btn primary', onclick: startJourney }, 'Na pot ', keycap('Enter')),
        h('button', { class: 'btn', onclick: () => go('newrun') }, 'Nazaj'))),
    h('div', { class: 'pickgrid' }, CHARS.map(c => { const i = ids.indexOf(c.id);
      if (i < 0 && canStart(c.id) && pactBars(c.id)) return h('div', { class: 'pickcard off god', style: { '--c': c.c }, title: pactNext().god === c.id ? 'Gre s teboj po zavezi' : 'Na tej poti je bog že v družini' },
        h('i', { style: { 'background-image': `url(${SPRITES[c.id]})` } }), h('b', {}, c.name), h('span', {}, pactNext().god === c.id ? 'gre s teboj' : 'ne tokrat'));
      return i < 0 ? h('div', { class: 'pickcard locked', title: 'Še neznan: srečaš ga na poti' }, h('i', { class: 'shade', style: { 'background-image': `url(${SPRITES[c.id]})` } }), h('b', {}, '???'), h('span', {}, 'še neznan'))
        : h('button', { class: 'pickcard' + (i === S.pickSel ? ' on' : '') + (isGod(c.id) ? ' god' : ''), style: { '--c': c.c }, 'aria-pressed': i === S.pickSel ? 'true' : 'false',
          onclick: () => { if (S.pickSel === i) return startJourney(); rePick(i); } },
          h('i', { style: { 'background-image': `url(${SPRITES[c.id]})` } }), h('b', {}, c.name)); }))));
}
// another hero chosen: the screen is drawn again, so it is also fitted again (without it, fullscreen lost its scale)
function rePick(i) { S.pickSel = i; sfx('sel'); mountShell(); renderPick(); fitScreen(); pickShow(); }
// a hero tapped low in the list: bring the chosen hero's details (now at the top) back into view
function pickShow() {
  const p = $('.pickinfo'); if (!p || p.getBoundingClientRect().top >= 0) return;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  p.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
}
function pickKey(e) {
  const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
  if (d) { e.preventDefault(); const n = starterChoices().length; rePick((S.pickSel + d + n) % n); }
  else if (e.key === 'Enter') { e.preventDefault(); startJourney(); }
  else if (e.key === 'Escape') go('newrun');
}
function startJourney() { const ids = starterChoices(), id = ids[clamp(S.pickSel, 0, ids.length - 1)]; applySetup(); clearSave(); newRun(id); S.pickSel = 0; go('travel'); }

// ------------------------------------------------------------ a run and its regions
// Heroes on the road: one waits at Ptuj, and two more in other regions picked at random, so a journey
// never meets everyone and the next one meets others. Each place favours its own hero (HERO_HOME).
const HERO_MEETS = 3;
// the most heroes in a party (24 Nov 2026: three, "a fun number"; three enemies stand on screen at most, too).
// A save from before keeps a party of four until a hero leaves it (src/save.js).
const PARTY_MAX = 3;
const HERO_HOME = { ptuj: 'kurent', peca: 'matjaz', triglav: 'ajda', gozd: 'krpan', piran: 'vida', predjama: 'erazem', barje: 'jurij', reka: 'klepec' };   // the legends of the places (README)
// the boss's crown (pixel art, src/effects.js), floating over its head on the road and in battle
const bossCrown = () => h('i', { class: 'crown', 'aria-label': 'Šef', role: 'img', style: { 'background-image': `url(${pxUrl('crown')})` } });
function planHeroes() {
  const slots = WORLD.regions.map((r, i) => r.stops.includes('hero') ? i : -1).filter(i => i > 0 && inDemo(i));
  return [0, ...shuffle(slots).slice(0, HERO_MEETS - 1)].sort((a, b) => a - b);
}
function pickHero(regionId) {
  const R = S.run, free = CHARS.filter(c => !isGod(c.id) && !R.met.includes(c.id) && !HEROES.some(x => x.id === c.id)).map(c => c.id);
  if (!free.length) return null;
  const w = free.map(id => (HERO_HOME[regionId] === id ? 6 : 1) * (UNLOCKED.has(id) ? 1 : 2));   // at home: 6×; not yet unlocked: 2×
  let r = Math.random() * w.reduce((a, x) => a + x, 0);
  for (let i = 0; i < free.length; i++) { r -= w[i]; if (r <= 0) return free[i]; }
  return free[free.length - 1];
}
// Wells: every region has a slot (its stops in data/world.json), and not every slot is filled on every journey.
// When the journey starts, each slot stays with a chance set by Znanje (data/world.json → chance: fewer on higher
// Znanje). A journey always keeps at least one well in each half of the road, so the second half never goes without one.
// Returns the indices of the regions where that stop stands on this journey.
const CHANCE = WORLD.chance || {};
function planStops(kind, know = S.know) {
  const slots = WORLD.regions.map((r, i) => r.stops.includes(kind) ? i : -1).filter(i => i >= 0 && inDemo(i));
  const odds = CHANCE[kind] || {}, p = odds[know] != null ? odds[know] : 0.6;
  const at = slots.filter(() => Math.random() < p);
  if (kind === 'well') {
    const half = (roadEnd() + 1) / 2;   // the halves of the road this build walks (a demo cut at Bled: Ptuj–Peca and Triglav–Bled)
    [slots.filter(i => i < half), slots.filter(i => i >= half)].forEach(part => {
      if (part.length && !part.some(i => at.includes(i))) at.push(pick(part));
    });
  } else if (!at.length && slots.length) at.push(pick(slots));
  return at.sort((a, b) => a - b);
}
function planWells(know) { return planStops('well', know); }
// Chests and traps (balance E, Game Director 20 Nov 2026): every region has one event slot, a chest or a trap, never
// both. The slot is a chest with the chance `chest` by Znanje, else a rock slide or a wall of spikes (`traps`); Ptuj's
// is always a chest. Returns the event of each region (null: the region has no slot).
function planEvents(know = S.know) {
  const odds = CHANCE.chest || {}, p = odds[know] != null ? odds[know] : 0.5, traps = CHANCE.traps || ['trap', 'darts'];
  return WORLD.regions.map((r, i) => !r.stops.includes('event') ? null : i === 0 && CHANCE.firstChest ? 'chest' : Math.random() < p ? 'chest' : pick(traps));
}
function planChests(know) { return planEvents(know).map((k, i) => k === 'chest' ? i : -1).filter(i => i >= 0); }
function newRun(starterId) {
  S.run = { ri: 0, x: 0, endX: 0, stops: [], gold: S.testMode ? 200 : 20, relics: [], bag: {}, rozaUsed: false, jurijUsed: false,
    battles: 0, words: 0, firstBattle: true, met: [starterId], walking: false, prompt: null, starter: starterId, heroAt: null,
    shrines: null, prayers: [], giftUntil: {}, gifts: [], t0: Date.now() };   // levels and skill points are each hero's own (balance E)
  S.run.heroAt = planHeroes(); S.run.shrines = planShrines(starterId); S.run.eventAt = planEvents(); S.run.wellAt = planWells();
  forgetNextGift();   // 24 Nov: a beaten god's gift no longer carries into the next journey (src/shrines.js)
  setParty([starterId]); S.meterBonus = 0;
  startPact(S.run);   // a god invited on the last journey comes along, and their rival waits on this one (src/shrines.js)
  enterRegion(0);
}
// ------------------------------------------------------------ who blocks the road (balance D, data/world.json → balance)
const BAL = WORLD.balance || {};
const regionIndex = id => Math.max(0, WORLD.regions.findIndex(r => r.id === id));
// The PC demo (EDITION.demo, data/world.json → demo): the same road and rules as the full game. With `last` before the
// final region (Bled until 8 Dec 2026) it ends after that region, at its signpost, with the demo's own ending, and the
// heroes, shrines, wells and a pact's rival of a journey are planned within the demo's regions. With `last` the final
// region (Ljubljanski grad, Game Director 8 Dec 2026) the demo walks the whole road and ends with the full game's
// victory; it still keeps its own storage, hides test mode and marks its statistics izdaja=demo.
// DEMO_END is the index of the region the demo is cut after, -1 when nothing is cut (the full game, or a whole-road
// demo); roadEnd() is the last region this build walks.
const DEMO = WORLD.demo || {}, DEMO_CUT = WORLD.regions.findIndex(r => r.id === DEMO.last);
const DEMO_END = EDITION.demo && DEMO_CUT >= 0 && DEMO_CUT < WORLD.regions.length - 1 ? DEMO_CUT : -1;
const inDemo = i => DEMO_END < 0 || i <= DEMO_END;
const roadEnd = () => DEMO_END < 0 ? WORLD.regions.length - 1 : DEMO_END;
// how much the enemies of region ri have grown (bosses and the dragon's wyverns ignore it: makeEnemy)
// (their health follows the party: foePool, src/game.js)
const regionScale = ri => ({ atk: (BAL.atk || [])[ri] || 1 + 0.06 * ri });
// how many enemies a battle has: the region's fixed sizes (Ptuj: 1, 1, 2, 2), else one against a lone hero, two
// otherwise, and three from Bled on once the party has three or more heroes (an ambush never has fewer than two)
function groupSize(reg, ri, kind, nth) {
  if (reg.sizes && reg.sizes[nth] != null) return reg.sizes[nth];
  const n = HEROES.length;
  if (n <= 1 && kind !== 'elite') return 1;
  return n >= 3 && BAL.thirdFrom && ri >= regionIndex(BAL.thirdFrom) ? 3 : 2;
}
// at most one of the `single` enemies (the Pesjan) in one battle
function rollFoe(pool, have) {
  const one = BAL.single || [], left = pool.filter(k => !(one.includes(k) && have.includes(k)));
  return pick(left.length ? left : pool);
}
// the Lintvern's wyverns: one per hero beyond the first, at most `max`, on both sides of him
const addsFor = reg => reg.adds ? Math.min(reg.adds.max || 2, Math.max(0, HEROES.length - 1)) : 0;
function bossGroup(reg) {
  const n = addsFor(reg); if (!n) return reg.boss.slice();
  const left = Math.ceil(n / 2), add = reg.adds.key;
  return Array(left).fill(add).concat(reg.boss, Array(n - left).fill(add));
}
function enemyGroup(reg, ri, kind, nth = 0) {
  const R = S.run;
  if (kind === 'boss') return bossGroup(reg);
  if (R.firstBattle && ri === 0 && !R.stops.length) return [reg.pool[0]];          // the very first fight is one škrat
  const out = [], n = groupSize(reg, ri, kind, nth);
  while (out.length < n) out.push(rollFoe(reg.pool, out));
  return out;
}
// from Trnovski gozd on, some battles have one strong enemy (index into stop.enemies, or -1)
function rollStrong(ri, n) {
  const st = BAL.strong; if (!st || ri < regionIndex(st.from) || Math.random() >= st.chance) return -1;
  return rnd(n);
}
// a hero joined or left: the battles still ahead in this region get as many enemies as the party now asks for
function fitGroups() {
  const R = S.run; if (!R || !R.stops) return;
  const reg = WORLD.regions[R.ri];
  R.stops.forEach(stop => {
    if (stop.done || !stop.enemies) return;
    if (stop.kind === 'boss') { stop.enemies = bossGroup(reg); return; }
    if (reg.sizes && reg.sizes[stop.nth] != null) return;
    if (R.firstBattle && R.ri === 0 && stop === R.stops[0]) return;
    const n = groupSize(reg, R.ri, stop.kind, stop.nth);
    while (stop.enemies.length > n) stop.enemies.pop();
    while (stop.enemies.length < n) stop.enemies.push(rollFoe(reg.pool, stop.enemies));
    if (stop.strong >= n) stop.strong = rnd(n);
  });
}
// Finishing a region heals the party: every hero still standing gets full health (16 Nov 2026). The fallen
// stay down, as at a well: raising them takes a healer, Mrtva voda or a beaten god. Returns the health restored.
function restAfterRegion() {
  let got = 0;
  S.heroes.forEach(st => { if (st.down) return; got += st.maxHp - st.hp; st.hp = st.maxHp; });
  // Učenjak (balance D): the fallen get up with half their health when the region is behind them
  const rise = DIFF().regionRise;
  if (rise) S.heroes.forEach(st => { if (!st.down) return; st.down = false; st.hp = Math.max(1, Math.round(st.maxHp * rise)); got += st.hp; });
  return got;
}
function enterRegion(i) {
  const R = S.run, reg = WORLD.regions[i], gap = WORLD.stopGap;
  if (i > 0 && i !== R.ri) {
    achRegion(R.ri, i);   // src/achievements.js
    const down = S.heroes.filter(x => x.down).length, got = restAfterRegion(), up = down - S.heroes.filter(x => x.down).length;
    const gone = expireGifts(R.ri).map(giftGoneLine).join(' ');   // a gift lent until this region's end goes out (src/shrines.js)
    if (got || gone) toast((got ? `${WORLD.regions[R.ri].name} je za vami: junaki so spet polno zdravi (+${got} zdravja).` + (up ? ' Padli so vstali s polovico zdravja.' : '') : '') + (got && gone ? ' ' : '') + gone);
  }
  R.ri = i; R.x = 0; R.stops = []; R.prompt = null; R.walking = false;
  // a hero stop, a shrine and a well only stay in the regions picked for this journey; the event slot is this
  // journey's chest or trap
  const kinds = reg.stops.map(kind => kind === 'event' ? (R.eventAt ? R.eventAt[i] : 'chest') : kind)
    .filter(kind => kind && (kind !== 'hero' || !R.heroAt || R.heroAt.includes(i)) && (kind !== 'god' || (R.shrines && R.shrines[i]))
      && (kind !== 'well' || !R.wellAt || R.wellAt.includes(i)));
  let nth = 0;   // battles of this region so far (for its fixed sizes)
  kinds.forEach((kind, n) => {
    const stop = { kind, x: (n + 1) * gap, done: false, passed: false };
    if (kind === 'battle' || kind === 'elite' || kind === 'boss') {
      if (kind !== 'boss') stop.nth = nth++;
      stop.enemies = enemyGroup(reg, i, kind, stop.nth);
      stop.strong = kind === 'boss' ? -1 : rollStrong(i, stop.enemies.length);
    }
    else if (kind === 'hero') {
      stop.hero = pickHero(reg.id);
      if (stop.hero) R.met.push(stop.hero); else stop.kind = 'well';
    } else if (kind === 'god') stop.god = R.shrines[i];
    else if (kind === 'shop') {   // at most SHOP_MAX things, each sold once: two remedies, a potion or poison, and a relic
      // (Game Director, 6 Dec 2026: more remedies, fewer things that work by themselves; was one remedy and two potions)
      const heal = shuffle(WORLD.items.filter(it => it.kind === 'heal')).slice(0, SHOP_HEALS);
      const free = kind => shuffle(WORLD.items.filter(it => it.kind === kind && !R.relics.includes(it.id) && itemOffered(it, true)));
      const relics = free('relic').sort((a, b) => !!b.know - !!a.know).slice(0, 1);   // Zlata nit, when it comes up, takes the place
      // Praprotno seme, when it comes up, takes the potion's place: the golden frame has no other source (2 Jan 2027)
      const uses = free('use').sort((a, b) => !!b.know - !!a.know).slice(0, SHOP_MAX - heal.length - relics.length);
      stop.stock = heal.concat(uses, relics).map(it => ({ id: it.id, sold: false }));
    }
    R.stops.push(stop);
  });
  R.endX = (kinds.length + 1) * gap;
}
const nextStop = () => S.run.stops.find(s => !s.passed);

// ------------------------------------------------------------ the travel screen
function renderTravel() {
  const R = S.run; if (!R) return go('title');
  autoItems('road');
  const reg = WORLD.regions[R.ri], T = UI.tv = { objs: [] };
  SCR.innerHTML = '';
  const scene = h('div', { class: 'scene hasbg travel', ref: el => T.scene = el,
    style: { 'background-image': `linear-gradient(var(--road-veil-top), var(--road-veil-bottom)), url(${BG[reg.bg]})` } },
    h('div', { class: 'road', ref: el => T.road = el, style: { 'background-image': `url(${ART.road})` } }),
    h('div', { class: 'tv-objs', ref: el => T.layer = el }),
    h('div', { class: 'party', ref: el => T.party = el }));
  T.pbg = bgLayers(scene, reg.bg, 'travel');   // a background being A/B tested (src/backgrounds.js); null = variant A as built above
  R.stops.forEach(stop => {
    let body, cap;
    if (stop.enemies) {
      if (stop.done) return;
      body = h('div', { class: 'tv-foes' }, stop.enemies.map((k, n) => { const e = ENEMIES[k], art = e.art || k;
        return h('div', { class: 'actor foe spr' + (foeGiant(k) ? ' giant' : '') + (e.boss ? ' boss' : '') + (n === stop.strong ? ' strong' : ''), style: { '--art': Math.round(SPR_SIZE[art] * (e.scale || 1)) } }, h('i', { class: 'sp', style: { 'background-image': `url(${foeImage(k, art)})`, filter: e.tint ? e.tint + ' var(--encounter-light, )' : '', 'animation-delay': (-n * 400) + 'ms' } }),
          e.boss ? bossCrown() : null); }));
      // a boss: a crown hovers over it instead of a caption (Game Director, 27 Nov 2026: "the word Šef is not fitting")
      cap = stop.kind === 'boss' ? null : stop.kind === 'elite' ? 'Zaseda' : 'Nasprotniki';
    } else if (stop.kind === 'chest') { body = objEl('skrinja', stop.done ? 1 : 0); cap = stop.done ? '' : 'Skrinja'; }
    else if (stop.kind === 'trap') { if (stop.done) return; body = objEl('plaz'); cap = 'Plaz'; }
    else if (stop.kind === 'darts') { body = objEl('puscice', stop.done ? 1 : 0); cap = stop.done ? '' : 'Konice'; }
    else if (stop.kind === 'well') { body = objEl('vodnjak', stop.done ? 1 : 0); cap = 'Vodnjak'; }
    else if (stop.kind === 'shop') { body = objEl('krosnjar', 0, 'mirror npc'); cap = 'Krošnjar'; }
    else if (stop.kind === 'god') { body = objEl('svetisce-' + stop.god, 0, 'monument'); cap = [godSign(stop.god, 'mini'), 'Svetišče']; }
    else if (stop.kind === 'hero') { if (stop.done) return; body = h('div', { class: 'mirror' }, spriteEl(stop.hero, ROSTER[stop.hero].c)); cap = ROSTER[stop.hero].name; }
    const el = h('div', { class: 'tv-obj' }, cap ? h('span', { class: 'cap' }, cap) : null, body);
    T.layer.append(el); T.objs.push({ x: stop.x, el, monument: stop.kind === 'god' ? body : null, giant: stop.enemies ? body.querySelector('.giant') : null });
  });
  const sign = h('div', { class: 'tv-obj' }, R.ri < WORLD.regions.length - 1 ? h('span', { class: 'cap' }, WORLD.regions[R.ri + 1].name) : null, objEl('kazipot'));
  if (R.ri < WORLD.regions.length - 1) { T.layer.append(sign); T.objs.push({ x: R.endX, el: sign }); }
  HEROES.forEach((hr, k) => { const st = S.heroes[k], el = spriteEl(hr.id, hr.c, st.down ? 'down' : ''); el.addEventListener('click', () => healTap(k)); T.party.append(el); });

  // The battle's skeleton (Game Director, 8 Dec 2026): header, scene, and under it the deck, the interaction part. The
  // deck is as tall as a letter-mesh battle's (fitScreen sets it, src/playtest.js, deckRef), so walking into a fight moves
  // nothing; on the road it says where the party is going and holds the stop's choices, and a puzzle intro opens in it.
  const of = `pokrajina ${R.ri + 1} od ${WORLD.regions.length}`;
  const wrap = h('div', { class: 'travelwrap split' },
    h('div', { class: 'bhead' },
      h('div', { class: 't' }, reg.name, h('small', {}, of)),
      // the header's second line on a phone, as in a battle: the region's number and the dots
      h('div', { class: 'meta' }, h('span', { class: 'regof' }, of),
        // a cut demo shows the whole road: the regions after its last one are greyed out, "v polni igri"
        h('div', { class: 'regdots', title: 'Pot do Ljubljanskega gradu' }, WORLD.regions.map((r, i) => h('i', { class: i < R.ri ? 'done' : i === R.ri ? 'on' : inDemo(i) ? '' : 'locked',
          title: inDemo(i) ? r.name : `${r.name} (v polni igri)` })))),
      exitBtn('small')),
    scene,
    h('div', { class: 'deck road', ref: el => T.deck = el },
      h('div', { class: 'tv-road' },
        h('div', { class: 'tv-way', ref: el => T.way = el }, h('span', {}, 'Na poti'), ' ', h('b', {}, reg.via || reg.name), h('i', { class: 'steps', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))),
        h('p', { class: 'tv-intro' }, reg.intro)),
      h('div', { class: 'tv-prompt', ref: el => T.prompt = el }),
      h('div', { class: 'tv-status', ref: el => T.status = el })));
  SCR.append(wrap);
  // a phone sizes the road like its battle: as tall as the screen below its top, the scene taking what the deck leaves
  wrap.style.setProperty('--battle-top', Math.round(wrap.getBoundingClientRect().top + scrollY) + 'px');
  if (!R.prompt) { const n = nextStop(); if (n && Math.abs(n.x - R.x) < 1) R.prompt = promptFor(n); else if (!n && R.x >= R.endX - 1) R.prompt = promptFor(null); }
  renderTravelPanel(); layoutTravel();
}

// Prompt (what you can do at this stop) and the party strip under the scene
// Balance E: a hero with a point to spend glows only where it can be spent, at a well or the signpost (trainHere)
const trainHere = () => !!(S.run && S.run.prompt && S.run.prompt.trainStop);
function renderTravelPanel() {
  const R = S.run, T = UI.tv; if (!R || !T || !T.prompt) return;
  syncEncounter(T.scene, R, T.objs);
  if (T.party) [...T.party.children].forEach((el, k) => { const st = S.heroes[k]; el.classList.toggle('glow', !!st && !st.down && canGrow(st) && trainHere()); });
  T.prompt.innerHTML = ''; T.status.innerHTML = '';
  const P = S.healAim ? healPrompt() : R.prompt;   // a remedy in hand: its button takes the stop's place (healing by tapping)
  if (P) T.prompt.append(h('div', { class: 'ptext' }, P.icon || null, h('span', {}, P.text), P.tag ? h('span', { class: 'ptag', title: 'Uganka, ki te čaka' }, 'Uganka: ', P.tag) : null),
    h('div', { class: 'pbtns' }, P.actions.map(a => h('button', { class: 'btn' + (a.primary ? ' primary' : ''), disabled: !!a.disabled, onclick: a.fn }, a.label, a.primary ? keycap('Enter') : null))));
  else T.prompt.append(h('div', { class: 'ptext' }, h('span', {}, R.walking ? 'Družina hodi …' : 'Pot je prosta.')),
    h('div', { class: 'pbtns' },
      h('button', { class: 'btn primary', onclick: () => travelAct('go') }, R.walking ? 'Postoj ' : 'Naprej ▶ ', keycap('→')),
      S.testMode ? h('button', { class: 'btn', onclick: () => travelAct('skip') }, 'Preskoči postajo') : null,
      S.testMode && R.ri < roadEnd() ? h('button', { class: 'btn', onclick: () => { enterRegion(R.ri + 1); go('travel'); } }, 'Naslednja pokrajina') : null));
  T.status.append(
    h('div', { class: 'tv-heroes' }, HEROES.map((hr, k) => { const st = S.heroes[k], pct = st.down ? 0 : 100 * st.hp / st.maxHp;
      return h('button', { type: 'button', class: 'tv-hero' + (st.down ? ' isdown' : ''), style: { '--c': hr.c }, title: S.healAim ? null : `${hr.name}: odpri karto junaka`, onclick: () => S.healAim ? healTap(k) : lookAtHero(k),
        onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); } },   // picks the hero; it must not also press Naprej
        h('i', { style: { 'background-image': `url(${SPRITES[hr.id]})` } }),
        h('div', {}, h('b', {}, hr.name, hr.god ? h('span', { class: 'godtag' }, 'bog') : null),
          h('div', { class: 'hpbar' + (pct <= 25 ? ' crit' : pct <= 50 ? ' low' : '') }, h('i', { style: { width: pct + '%' } })),
          h('span', { class: 'hpnum' }, st.down ? 'obležal' : `${st.hp}/${st.maxHp} · raven ${st.lvl}`))); }),
      Array.from({ length: Math.max(0, PARTY_MAX - HEROES.length) }, () => h('div', { class: 'tv-hero empty' }, 'prosto mesto'))),
    h('div', { class: 'tv-gear' },
      h('span', { class: 'goldtag', title: 'Zlatniki' }, h('i', { class: 'coin' }), R.gold),
      h('span', { class: 'relics' }, R.relics.map(id => h('span', { title: `${ITEMS[id].name}: ${ITEMS[id].text}` }, itemIcon(id)))),
      h('button', { class: 'btn small', onclick: openBag }, `Torba (${Object.values(R.bag).reduce((a, n) => a + n, 0)}) `, keycap('T'))));
  if (S.healAim) paintHealAim();
}

// positions: the party stands still, the world slides past it
function layoutTravel() {
  const R = S.run, T = UI.tv; if (!R || !T || !T.scene) return;
  const W = T.scene.clientWidth, Ht = T.scene.clientHeight, k = S.mobile ? 0.62 : 1;
  const anchor = Math.round(W * (S.mobile ? 0.7 : 0.62));
  T.objs.forEach(o => {
    // Keep the plinth on the object baseline and reserve room for the name and god sign.
    if (o.monument) {
      // twice a hero, as far as the scene's height allows; on a phone it starts a little nearer to the party, to fit the width
      const hero = T.scene.querySelector('.party .spr'), near = S.mobile ? 36 : 0;
      const size = Math.max(1, Math.min(2 * (hero ? hero.offsetHeight : S.mobile ? 48 : 96), W - anchor + near - 4, Ht - (S.mobile ? 66 : 74)));
      o.el.style.marginLeft = -near + 'px';
      o.monument.style.setProperty('--px', size / 48 + 'px');
    }
    // the oversized Lintvern: at his stop his cut side lies on the scene's right edge
    if (o.giant) o.giant.style.setProperty('--gx', W - anchor + 'px');
    const sx = anchor + (o.x - R.x) * k; o.el.style.transform = `translateX(${Math.round(sx)}px)`; o.el.style.visibility = sx < (o.monument ? -200 : -160) || sx > W + 40 ? 'hidden' : ''; o.el.style.opacity = clamp((sx - (anchor - 150)) / 90, 0, 1); });
  T.road.style.backgroundPositionX = Math.round(-R.x * k) + 'px';
  const pan = Math.max(0, Ht * 384 / 120 - W);
  T.scene.style.backgroundPositionX = Math.round(-pan * clamp(R.x / R.endX, 0, 1)) + 'px';
  if (T.pbg) bgPlace(T.pbg, R.x * k, R.endX ? R.x / R.endX : 0, performance.now());   // the layers scroll with the road, each at its own speed
  T.scene.classList.toggle('walking', !!R.walking);
  if (T.way) T.way.classList.toggle('walking', !!R.walking);
}
function travelTick(dt) {
  const R = S.run, T = UI.tv; if (!R || !T || !T.scene || !document.body.contains(T.scene) || S.bagEl) return;
  if (R.walking && !R.prompt) {
    const n = nextStop(), target = n ? n.x : R.endX;
    R.x = Math.min(target, R.x + TV_SPEED * dt);
    if (R.x >= target && !n && godWaits()) { godArrives(); return; }   // after a prayer: the god, before the signpost (src/shrines.js)
    if (R.x >= target && !n && rivalWaits()) { rivalArrives(); return; }   // a pact's journey: the rival god, Spopad bogov
    if (R.x >= target) { R.walking = false; R.prompt = promptFor(n); sfx('sel', { rate: .7 }); renderTravelPanel(); }
  }
  layoutTravel();
}

// what the prompt offers at each kind of stop
function promptFor(stop) {
  const R = S.run, reg = WORLD.regions[R.ri];
  const pass = (done = false) => { stop.passed = true; if (done) stop.done = true; R.prompt = null; R.walking = true; go('travel'); };
  const skip = S.testMode && stop ? [{ label: 'Preskoči', fn: () => pass(false) }] : [];
  if (!stop && godWaits()) {   // back at the region's end with the god still waiting (a reload, an older save): no way past
    const G = GOD[waitingPrayer().god];
    return { text: `Pred kažipotom te čaka ${G.name}.`, keep: true, actions: [{ label: 'Sprejmi izziv', primary: true, fn: godArrives }] };
  }
  if (!stop && rivalWaits()) {   // the same for the rival god of a pact (a reload)
    const P = R.pact;
    return { text: `Pred kažipotom te čaka ${GOD[P.rival].name}: prišel je po ${GOD[P.god].acc}.`.replace('prišel je', GOD[P.rival].f ? 'prišla je' : 'prišel je'), keep: true,
      actions: [{ label: 'V spopad', primary: true, fn: rivalArrives }] };
  }
  if (!stop && R.ri === DEMO_END) {   // the demo's last signpost: the road goes on in the full game (renderEnding, demo copy)
    const next = WORLD.regions[R.ri + 1];
    return { text: `Kažipot kaže naprej: ${next ? next.name : 'Ljubljanski grad'}. Tu se demo različica igre konča.`, keep: true,
      actions: [{ label: 'Konec demo različice', primary: true, fn: () => { R.prompt = null; sfx('ok'); go('ending'); } }] };
  }
  if (!stop) {
    const next = WORLD.regions[R.ri + 1], sign = trainAction(() => go('travel'), true);
    // balance E: the signpost is, with the well, the place to spend skill points (and, since 29 Nov, to look at the skills)
    return { text: `Kažipot kaže naprej: ${next.name}. Ob koncu pokrajine si junaki opomorejo do polnega zdravja.`, trainStop: true, keep: true,
      actions: [{ label: `Naprej: ${next.name}`, primary: true, fn: () => { enterRegion(R.ri + 1); S.run.walking = true; sfx('ok'); go('travel'); } }, ...(sign ? [sign] : [])] };
  }
  if (stop.enemies) {
    const names = stop.enemies.map(k => ENEMIES[k].name).join(' in ');
    const lead = stop.kind === 'boss' ? 'Tu ni poti mimo' : stop.kind === 'elite' ? 'Zaseda! Na poti stojita' : 'Pot zapira';
    const boss = stop.enemies.some(k => ENEMIES[k].cwlock);
    return { text: `${lead}: ${names}.`, tag: stop.kind === 'elite' ? 'križanka, nato mreža črk' : boss ? 'mreža črk in križanka' : 'mreža črk',
      actions: [{ label: 'V boj', primary: true, fn: () => stopBattle(stop) }, ...skip] };
  }
  if (stop.kind === 'chest') return { text: 'Ob poti leži zaklenjena skrinja. Odpre jo prava beseda.', tag: 'skrinja: beseda iz premešanih črk', actions: [{ label: 'Odpri skrinjo', primary: true, fn: () => go('chest', { id: 'skrinja', stop }) }, { label: 'Pusti jo', fn: () => pass() }] };
  if (stop.kind === 'darts') return { text: 'Iz starega zidu molijo konice. Mimo ne gre brez prask, a prava beseda zapre večino rež.', tag: 'konice: črka iz vsake reže', actions: [{ label: 'Stopi pred zid', primary: true, fn: () => go('darts', { id: 'puscice', stop }) }, ...skip] };
  if (stop.kind === 'trap') return { text: 'S pobočja se usuje plaz kamenja!', tag: 'plaz: ena beseda za vse skale', actions: [{ label: 'Brani se z besedami', primary: true, fn: () => go('trap', { id: 'plaz', stop }) }, ...skip] };
  if (stop.kind === 'well') {
    const train = trainAction(() => go('travel'), true);
    // the well heals the living; it does not raise the fallen any more
    const hurt = S.heroes.some(st => !st.down && st.hp < st.maxHp), fallen = S.heroes.filter(st => st.down).length;
    const lie = fallen ? ` Kdor je obležal, ga voda ne obudi.` : '';
    return { text: (hurt ? 'Vodnjak s hladno, čisto vodo. Tu se junaki pozdravijo.' : 'Vodnjak s hladno, čisto vodo. Nihče ni ranjen, a požirek ne škodi.') + lie, trainStop: true,
      actions: [{ label: 'Pij iz vodnjaka', primary: true, fn: () => {
        let got = 0;
        const healed = [];
        S.heroes.forEach((st, k) => { if (st.down) return; if (st.hp < st.maxHp) healed.push(k); got += st.maxHp - st.hp; st.hp = st.maxHp; });
        stop.done = stop.passed = true; sfx('heal');
        const t2 = trainAction(() => go('travel'), true);
        R.prompt = { text: got ? `Voda zaceli rane: +${got} zdravja.` : 'Voda je dobra. Naprej!', trainStop: true,
          actions: [{ label: 'Naprej ▶', primary: true, fn: () => { R.prompt = null; R.walking = true; renderTravelPanel(); } }, ...(t2 ? [t2] : [])], keep: true };
        go('travel');
        healed.forEach(k => healArrows(UI.tv.party.children[k]));
      } }, { label: 'Pojdi mimo', fn: () => pass() }, ...(train ? [train] : [])] };
  }
  if (stop.kind === 'shop') return { text: 'Krošnjar iz Ribnice razgrne robo: zdravila, napoji, strupi in kak redek predmet.', actions: [{ label: 'Poglej robo', primary: true, fn: () => openShop(stop) }, { label: 'Pojdi mimo', fn: () => pass() }] };
  if (stop.kind === 'hero') return { text: `${ROSTER[stop.hero].name} stoji ob poti.`, actions: [{ label: 'Pozdravi', primary: true, fn: () => meetHero(stop, [stop.hero]) }, { label: 'Pojdi mimo', fn: () => pass() }] };
  if (stop.kind === 'god') return shrinePrompt(stop, pass, null);   // balance E: skill points only at wells and signposts
  return { text: '…', actions: [{ label: 'Naprej', primary: true, fn: () => pass() }] };
}
// one entry point for keys, buttons and tests: 'go' = walk / confirm, 'alt' = the second choice, 'skip' = test mode
function travelAct(what) {
  const R = S.run; if (!R || S.screen !== 'travel') return;
  if (what === 'skip') { const n = nextStop(); if (n) { n.passed = true; R.x = n.x; R.prompt = null; go('travel'); } else if (R.ri < roadEnd()) { enterRegion(R.ri + 1); go('travel'); } return; }
  if (S.healAim) { if (what === 'alt') healAimStop(); else healConfirm(); renderTravelPanel(); return; }
  if (R.prompt) { const a = what === 'alt' ? R.prompt.actions[1] : R.prompt.actions.find(x => x.primary); if (a) a.fn(); return; }
  if (what === 'go') { R.walking = !R.walking; audioUnlock(); renderTravelPanel(); }
}
function travelKey(e) {
  if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === ' ' || e.key === 'd') { e.preventDefault(); if (e.repeat) return; travelAct('go'); }
  else if (e.key === 'Escape') { e.preventDefault(); travelAct('alt'); }
  else if (e.key === 't' || e.key === 'T') { e.preventDefault(); openBag(); }
}

// ------------------------------------------------------------ stops: battle, hero, pedlar
function stopBattle(stop) {
  const R = S.run, reg = WORLD.regions[R.ri], names = stop.enemies.map(k => ENEMIES[k].name).join(', ');
  const boss = stop.kind === 'boss';
  go('battle', { id: reg.id, bg: reg.bg, title: reg.name, sub: 'Bitka · ' + names,   // a boss is shown by its crown, not the word Šef (27 Nov 2026)
    stop,
    battle: { enemies: stop.enemies, strong: stop.strong != null ? stop.strong : -1, scale: regionScale(R.ri), finishers: shuffle(Object.keys(FINISHER_FX)).slice(0, 2), meterStart: 0,
      ambush: stop.kind === 'elite' ? 'zaseda' : null, escort: boss ? reg.escort || null : null, tips: R.firstBattle ? NODES[0].battle.tips : [] } });
}
// a hero's place under the road opens their card, the whole party in the tabs (Game Director, 22 Dec 2026). The walk stops
// meanwhile and the stop's prompt waits. With a remedy in hand the same tap heals instead (healTap).
function lookAtHero(k) {
  const R = S.run; if (!R || S.screen !== 'travel') return;
  R.walking = false;
  go('hero', { kind: 'look', ids: HEROES.map(x => x.id), sel: k, crumb: 'Nazaj na pot', next: () => go('travel') });
}
function meetHero(stop, ids) {
  const R = S.run, back = () => go('travel');
  const leave = () => { stop.passed = true; R.prompt = null; back(); };
  // only a hero who joins is unlocked for later journeys; one you leave behind stays unknown
  go('hero', { kind: 'meet', ids, sel: 0,
    info: A => { const id = A.ids[A.sel], full = HEROES.length >= PARTY_MAX, nm = ROSTER[id].name, f = heroF(id);
      return (UNLOCKED.has(id) ? '' : `Če ${nm} gre s teboj, ${f ? 'jo' : 'ga'} odkleneš: na naslednji poti lahko začneš tudi z ${f ? 'njo' : 'njim'}. `) + (isGod(id) ? 'Bog je močnejši od ljudskih junakov, a s teboj gre le eden. ' : '') +
        (full ? `Družina je polna (${PARTY_MAX === 3 ? 'trije' : PARTY_MAX}). Če ${f ? 'jo' : 'ga'} vzameš s seboj, se mora eden od tvojih posloviti.` : `V družini je še prostor (${HEROES.length} od ${PARTY_MAX}).`); },
    actions: A => { const id = A.ids[A.sel], hr = ROSTER[id], join = at => () => { joinHero(id, at); const fresh = unlock(id); achRecruit(id); stop.done = stop.passed = true; R.prompt = null; sfx('win', { vol: .6 }); back(); if (fresh) toast(heroF(id) ? `${hr.name} je odklenjena: na naslednji poti lahko začneš tudi z njo.` : `${hr.name} je odklenjen: na naslednji poti lahko začneš tudi z njim.`); };
      const acts = HEROES.length < PARTY_MAX ? [{ label: `${hr.name} gre s teboj`, primary: true, fn: join() }]
        : HEROES.map((x, k) => ({ label: `${S.heroes[k].down ? 'Zapusti' : 'Namesto'}: ${x.name}${S.heroes[k].down ? ' (obležal)' : ''}`, fn: join(k) }));
      return acts.concat([{ label: 'Pojdi naprej brez novega junaka', fn: leave }]); } });
}
// ------------------------------------------------------------ healing by tapping (Game Director, 6 Dec 2026)
// A remedy picked in Torba hovers as its icon over the scene, on the road or in battle, and the heroes in the scene (and
// on the road their cards under it) can be tapped. One tap picks a hero: the remedy hovers over them and the main button
// (Pošlji in battle, the stop's button on the road) says Pozdravi. A second tap on the same hero heals at once, as a second
// tap on the last letter sends a word. In battle the fight goes on meanwhile; a letter tapped puts the remedy back.
// S.healAim = { id, k }: the remedy and the hero picked (k null until one is).
const healCtx = () => S.screen === 'battle' && B && !B.over ? 'battle' : S.screen === 'travel' && UI.tv ? 'travel' : null;
const healable = k => { const st = S.heroes[k]; return !!st && !st.down && st.hp < st.maxHp; };
function healAimStart(id) {
  if (!healCtx() || !(S.run && S.run.bag[id] > 0)) return;
  S.healAim = { id, k: null }; sfx('sel', { rate: 1.2 });
  if (healCtx() === 'travel') renderTravelPanel(); else paintHealAim();
}
function healAimStop() { if (!S.healAim) return; S.healAim = null; paintHealAim(); if (healCtx() === 'travel') renderTravelPanel(); }
// a tap on a hero: the first picks, the second on the same hero heals; one who cannot be healed shakes
function healTap(k) {
  const A = S.healAim; if (!A) return;
  if (!healable(k)) { const el = healHeroEls()[k]; if (el) shakeEl(el); sfx('bad', { soft: true, vol: .5 }); return; }
  if (A.k === k) return healConfirm();
  A.k = k; sfx('sel', { rate: 1 + k * 0.08 }); if (healCtx() === 'travel') renderTravelPanel(); else paintHealAim();
}
function healConfirm() {
  const A = S.healAim, R = S.run; if (!A || A.k == null || !R) return;
  const k = A.k, st = S.heroes[k], it = ITEMS[A.id];
  if (!healable(k) || !(R.bag[A.id] > 0)) return healAimStop();
  const got = Math.min(st.maxHp - st.hp, Math.round(st.maxHp * (it.heal || 0.4)));
  st.hp += got; R.bag[A.id]--; S.healAim = null; sfx('heal', { vol: .7 });
  if (healCtx() === 'battle') { log(`${HEROES[k].name}: ${it.name}, +${got} zdravja.`); renderPartyHp(); renderSide(); floatOn(UI.heroEls[k], `+${got}`, 'heal'); paintHealAim(); }
  else { renderTravelPanel(); paintHealAim(); const el = healHeroEls()[k]; if (el) { healArrows(el); healFloat(el, `+${got}`); } }
}
// the heroes that can be tapped: in battle their figures; on the road their figures and their cards under the scene
function healHeroEls() { return healCtx() === 'battle' ? UI.heroEls || [] : UI.tv && UI.tv.party ? [...UI.tv.party.children] : []; }
function paintHealAim() {
  const ctx = healCtx(), A = S.healAim;
  document.querySelectorAll('.healaim').forEach(e => e.remove());
  document.querySelectorAll('.healable, .healpick, .nohealable').forEach(e => e.classList.remove('healable', 'healpick', 'nohealable'));
  const scene = ctx === 'battle' ? UI.scene : ctx === 'travel' ? UI.tv.scene : null;
  if (scene) scene.classList.toggle('aiming', !!A);
  if (UI.send && ctx === 'battle') {   // Pošlji says Pozdravi while a remedy is in hand
    UI.send.classList.toggle('heal', !!A); UI.send.firstChild.textContent = A ? 'Pozdravi' : 'Pošlji';
    if (A) { UI.send.style.visibility = ''; UI.send.disabled = A.k == null; } else renderWord();
  }
  if (ctx === 'travel' && A !== undefined) {
    const cards = document.querySelectorAll('.tv-heroes .tv-hero:not(.empty)');
    cards.forEach((c, k) => { if (A) c.classList.add(healable(k) ? 'healable' : 'nohealable'); if (A && A.k === k) c.classList.add('healpick'); });
  }
  if (!A || !scene) return;
  const els = healHeroEls();
  els.forEach((el, k) => { el.classList.add(healable(k) ? 'healable' : 'nohealable'); if (A.k === k) el.classList.add('healpick'); });
  const icon = h('div', { class: 'healaim' + (A.k == null ? '' : ' over'), role: 'status', 'aria-label': `${ITEMS[A.id].name}: tapni junaka` },
    h('span', { class: 'ha-icon' }, itemIcon(A.id)),
    h('button', { class: 'ha-x', type: 'button', 'aria-label': 'Pospravi zdravilo', onclick: e => { e.stopPropagation(); healAimStop(); } }, '✕'));
  scene.append(icon);
  if (A.k != null && els[A.k]) {   // over the picked hero's head
    const r = els[A.k].getBoundingClientRect(), sr = scene.getBoundingClientRect(), z = scene.getBoundingClientRect().width / (scene.offsetWidth || 1);
    icon.style.left = Math.round((r.left + r.width / 2 - sr.left) / z) + 'px';
    icon.style.top = Math.max(2, Math.round((r.top - sr.top) / z) - icon.offsetHeight - 2) + 'px';
  }
}
// what the road's prompt says while a remedy is in hand
const healPrompt = () => ({ text: S.healAim.k == null ? `${ITEMS[S.healAim.id].name}: tapni junaka, ki ga pozdraviš.` : `${ITEMS[S.healAim.id].name} za: ${HEROES[S.healAim.k].name}. Tapni ga še enkrat ali pritisni Pozdravi.`,
  actions: [{ label: 'Pozdravi', primary: true, disabled: S.healAim.k == null, fn: healConfirm }, { label: 'Pospravi', fn: healAimStop }] });
// green arrows rise from a hero (or an enemy) who is healed, wherever they stand (Game Director, 6 Dec 2026)
const HEAL_SEEN = new WeakMap();
function healArrows(el) {
  if (!el || !el.isConnected) return;
  const now = performance.now(); if (now - (HEAL_SEEN.get(el) || -1e9) < 350) return; HEAL_SEEN.set(el, now);
  const r = el.getBoundingClientRect(); if (!r.width) return;
  const box = h('div', { class: 'healfx', 'aria-hidden': 'true', style: { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' } },
    [18, 46, 72, 32, 60].map((x, i) => h('i', { style: { left: x + '%', 'animation-delay': (i * 110) + 'ms' } })));
  document.body.append(box); setTimeout(() => box.remove(), 1500);
}
// "+12" over a hero on the road (in battle floatOn does it)
function healFloat(el, text) {
  const r = el.getBoundingClientRect();
  const f = h('div', { class: 'healnum', style: { left: (r.left + r.width / 2) + 'px', top: (r.top + 4) + 'px' } }, text);
  document.body.append(f); setTimeout(() => f.remove(), 1100);
}

function openShop(stop) {
  const R = S.run; if (S.bagEl) return;
  const close = () => { ov.remove(); S.bagEl = null; S.overlayKey = null; stop.passed = true; stop.done = true; R.prompt = null; go('travel'); };
  const list = h('div', { class: 'itemlist' }), goldEl = h('span', { class: 'goldtag' });
  const paint = () => {
    goldEl.innerHTML = ''; goldEl.append(h('i', { class: 'coin' }), R.gold); list.innerHTML = '';
    stop.stock.forEach(s => { const it = ITEMS[s.id], can = !s.sold && R.gold >= it.price;
      list.append(h('div', { class: 'itemrow' + (s.sold ? ' sold' : '') }, itemIcon(s.id),
        h('div', {}, h('b', {}, it.name, h('em', {}, itemTag(it))), h('span', {}, it.text)),
        h('button', { class: 'btn small', disabled: !can, onclick: () => { R.gold -= it.price; giveItem(s.id); s.sold = true; sfx('ok'); paint(); } },
          s.sold ? 'prodano' : h('span', { class: 'price' }, h('i', { class: 'coin' }), it.price)))); });
  };
  const ov = h('div', { class: 'overlay' }, h('div', { class: 'dialog bag' },
    h('h2', {}, 'Krošnjar', goldEl),
    h('div', { class: 'shophead' }, objEl('krosnjar', 1, 'npc'), h('p', { class: 'muted' }, '»Suha roba, mokra roba! Napoj za žejo, strup za nasprotnika, pa kaj starega iz časov bogov.«')),
    list,
    h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: close }, 'Hvala, grem naprej ', keycap('Esc')))));
  paint(); document.body.append(ov); S.bagEl = ov;
  S.overlayKey = e => { if (e.key === 'Escape') { e.preventDefault(); close(); } };
}

// ------------------------------------------------------------ the end of the road
// What the ending shows (Game Director, 27 Nov 2026): each hero's three hardest hits of the journey (from the battle
// card of the attack: its move, word and damage) and the journey's six longest words (letter mesh and crosswords).
function noteHit(id, card) {
  const R = S.run, m = R && /−(\d+)/.exec(String(card.value || ''));
  if (!m) return;
  const L = ((R.hits = R.hits || {})[id] = R.hits[id] || []);
  L.push({ d: +m[1], move: card.move, word: card.word || '' }); L.sort((a, b) => b.d - a.d); L.length = Math.min(L.length, 3);
}
function noteLongWord(w) {
  const R = S.run; if (!R || !w) return;
  const L = (R.long = R.long || []);
  if (L.includes(w)) return;
  L.push(w); L.sort((a, b) => [...b].length - [...a].length || a.localeCompare(b, 'sl')); L.length = Math.min(L.length, 6);
}
function renderEnding() {
  const R = S.run || { battles: 0, words: 0, gold: 0, relics: [] }, demo = DEMO_END >= 0;
  // the demo ends at its last signpost with its own copy; the journey is not won, so achJourneyWon stays out
  if (demo) { statJourney(false, 'demo-konec'); if (S.run && !R.over && achOn()) achCheck('regionLeft', { region: WORLD.regions[R.ri].id }); }
  else { statJourney(true); achJourneyWon(); }   // src/stats.js, once; src/achievements.js: the journey, Znanje, story cards (who was alive when Lintvern fell)
  R.over = true;   // a finished journey cannot be continued from the menu
  clearSave();
  // a victory: the whole party cheers close up (the fallen get up for it), confetti in the colours of the folk border;
  // tapping a hero shows the skills they learned and their hardest hits
  const info = h('div', { class: 'endinfo', 'aria-live': 'polite' });
  const heroBtns = HEROES.map((hr, k) => h('button', { class: 'endhero', style: { '--c': hr.c, '--d': (k * .22) + 's' }, 'aria-label': `${hr.name}: veščine in najmočnejši udarci`,
    onclick: () => showEndHero(k) }, h('span', { class: 'endglow', 'aria-hidden': 'true' }), spriteEl(hr.id, hr.c), h('b', {}, hr.name)));
  function showEndHero(k) {
    const hr = HEROES[k], st = S.heroes[k], hits = (R.hits || {})[hr.id] || [];
    heroBtns.forEach((b, i) => b.classList.toggle('on', i === k));
    info.innerHTML = '';
    info.style.setProperty('--c', hr.c);
    info.append(h('h3', {}, hr.name, h('span', { class: 'muted' }, ` · raven ${st.lvl}`)),
      h('div', { class: 'psec' }, h('h3', {}, 'Veščine'), h('div', { class: 'pchips' }, hr.moves.map((m, t) => { const r = st.sk ? st.sk[t] : (t === 0 ? 1 : 0);
        return h('span', { class: 'pchip' + (r ? '' : ' w') }, m, r > 1 ? h('i', { class: 'stars' }, ' ' + '★'.repeat(r - 1)) : null, r ? null : h('small', {}, ' · še ne zna')); }))),
      h('div', { class: 'psec' }, h('h3', {}, 'Najmočnejši udarci'), hits.length
        ? h('ol', { class: 'endhits' }, hits.map(x => h('li', {}, h('b', {}, `−${x.d}`), h('span', {}, x.move), x.word ? h('em', {}, x.word) : null)))
        : h('p', { class: 'muted' }, 'Na tej poti ni zapisanih udarcev.')));
    sfx('sel', { rate: 1.1 });
  }
  const long = R.long || [];
  const confetti = h('div', { class: 'confetti', 'aria-hidden': 'true' }, Array.from({ length: 28 }, (_, i) => h('i', { style: { left: (i * 37 % 100) + '%', '--d': (-(i * 0.43) % 6) + 's', '--x': ((i % 5) - 2) * 14 + 'px', '--k': `var(--confetti-${i % 5 + 1})` } })));
  SCR.append(h('div', { class: 'title ending victory' + (demo ? ' demoend' : '') },
    confetti,
    // the demo's heading (Game Director, 6 Dec 2026): data/world.json → demo.end
    h('div', { class: 'logo' }, demo ? DEMO.end || 'Konec demo različice' : 'Ljubljana je rešena!'),
    h('div', { class: 'tagline' }, demo ? DEMO.done || '' : 'Lintvern je premagan. Z grajskega stolpa se vidi vsa pot, ki si jo prehodil — od Ptuja do sem.'),
    demo && DEMO.more ? h('p', { class: 'demomore' }, DEMO.more) : null,
    // where the full game can be had (Steam or another store): only once data/world.json → demo.link is set
    demo && DEMO.link && DEMO.link.url ? h('a', { class: 'btn primary demolink', href: DEMO.link.url, target: '_blank', rel: 'noopener' }, DEMO.link.label || 'Za govor!') : null,
    h('div', { class: 'folk-rule' }),
    h('div', { class: 'endparty cheer' }, heroBtns),
    h('p', { class: 'endtap muted' }, 'Pritisni junaka: njegove veščine in najmočnejši udarci.'),
    info,
    h('div', { class: 'stats' },
      h('div', {}, 'Bitke'), h('div', {}, R.battles), h('div', {}, 'Izrečene besede'), h('div', {}, R.words),
      h('div', {}, 'Zlatniki'), h('div', {}, R.gold)),
    long.length ? h('div', { class: 'endwords' }, h('h3', {}, 'Najdaljše besede'),
      h('div', { class: 'pchips' }, long.map(w => h('span', { class: 'pchip w' }, UP(w), h('small', {}, ` ${[...w].length}`))))) : null,
    achJourneyGot(R.got),   // every achievement and new card of the journey (src/achievements.js)
    h('p', { class: 'thanks' }, demo ? 'Hvala, ker si preizkusil demo različico.' : 'Hvala, ker si prehodil pot do konca.'),
    inspiredLine(),
    // below everything, centred, one under the other, like a game's last screen (Game Director, 27 Nov 2026)
    h('div', { class: 'endbtns' },
      h('button', { class: 'btn primary', onclick: () => leaveEnding('newrun') }, 'Nova pot', S.mobile ? null : [' ', keycap('Enter')]),
      h('button', { class: 'btn', onclick: () => leaveEnding('title') }, 'Nazaj na meni', S.mobile ? null : [' ', keycap('Esc')]))));
  sfx('win');
}

// ------------------------------------------------------------ a journey lost: what it unlocked stays
// Game Director, 28 Nov 2026: the last battle lost still shows every achievement and new card of the journey; with
// nothing new the menu comes at once, as before (afterResult in src/game.js)
function renderJourneyEnd({ got, region } = {}) {
  SCR.append(h('div', { class: 'title ending lost' },
    h('div', { class: 'logo' }, 'Pot se je končala'),
    h('div', { class: 'tagline' }, `Vsi junaki so obležali${region ? ` (${region})` : ''}. Kar si na poti odklenil, ostane.`),
    h('div', { class: 'folk-rule' }),
    achJourneyGot(got),
    h('div', { class: 'endbtns' },
      h('button', { class: 'btn primary', onclick: () => go('newrun') }, 'Nova pot', S.mobile ? null : [' ', keycap('Enter')]),
      h('button', { class: 'btn', onclick: () => go('title') }, 'Nazaj na meni', S.mobile ? null : [' ', keycap('Esc')]))));
}

// ------------------------------------------------------------ gallery: road objects and items
function renderGalleryExtras(wrap) {
  const fig = (id, cap, frame) => h('figure', {}, objEl(id, frame), cap);
  wrap.append(h('h2', {}, 'Na poti'),
    h('p', { class: 'lead' }, 'Postaje ob poti imajo svoje sličice: skrinja (zaprta in odprta), vodnjak, plaz kamenja, konice, svetišča (vsak bog ima svoje, z njegovim znamenjem), krošnjar in kažipot do naslednje pokrajine.'),
    h('div', { class: 'gobjs' }, fig('skrinja', 'skrinja'), fig('skrinja', 'odprta skrinja', 1), fig('vodnjak', 'vodnjak'), fig('plaz', 'plaz kamenja'), fig('puscice', 'konice'), ...GODS.map(g => fig('svetisce-' + g, `svetišče: ${GOD[g].sign}`)), fig('krosnjar', 'krošnjar'), fig('kazipot', 'kažipot')),
    h('h2', {}, 'Predmeti'),
    h('p', { class: 'lead' }, 'Predmeti delujejo ves čas, napoji in strupi se porabijo. Dobiš jih v skrinjah, pri krošnjarju in od šefov.'),
    h('div', { class: 'itemlist gitems' }, WORLD.items.map(it => h('div', { class: 'itemrow' }, itemIcon(it.id),
      h('div', {}, h('b', {}, it.name, h('em', {}, it.kind === 'relic' ? 'predmet' : it.poison ? 'strup' : 'napoj')), h('span', {}, it.text)), h('span', { class: 'price' }, h('i', { class: 'coin' }), it.price)))));
}

// ============================================================ spikes trap (darts): one letter from every slot
// The third timed event (ids stay `darts` / `puscice`). A wall with slots, each holding letters: build a
// word from left to right by taking one letter from each slot. The spikes only ever hurt the party: every
// letter of a real word closes one slot, and the spikes of the open slots spring. Even a word from every
// slot lets one spike graze, so the wall almost always hurts; a good word only makes it hurt very little.
// A word that does not exist closes nothing. Spikes never knock a hero out, and every hit lands on a
// hero you can see.
const DART_COLS = 6, DART_ROWS = 3;
const dartDmg = () => 3 + Math.floor((S.run ? S.run.ri : 0) / 2);   // per spike, a little more in later regions
let DART_WORDS = null;
function startDarts(node) {
  if (!DART_WORDS) DART_WORDS = LEX.suggestedWords(DART_COLS, DART_COLS).filter(w => LEX.lemma(w) === w);   // base forms only
  const word = pick(DART_WORDS), t = (S.mode === 'real' ? 35 : 70) * (has('pisanica') ? 1.5 : 1);
  const cols = [...word].map(ch => { const col = [ch]; while (col.length < DART_ROWS) { const x = BAG[rnd(BAG.length)]; if (!col.includes(x)) col.push(x); } return shuffle(col); });
  S.ev = { node, kind: 'darts', word, cols, sel: [], time: t, timeMax: t, done: false, msg: '', msgKind: '', hits: [] };
  renderDarts();
  showTut('darts');
}
const dartsGuess = () => S.ev.sel.map((r, c) => S.ev.cols[c][r]).join('');
function renderDarts() {
  const E = S.ev; SCR.innerHTML = '';
  const n = E.sel.length;
  UI.dartHeroes = [];
  SCR.append(h('div', { class: 'event darts' },
    h('div', { class: 'bhead' }, h('div', { class: 't' }, 'Past s konicami', h('small', {}, 'dogodek na čas')), h('div', { class: 'meta', ref: el => UI.dartMeta = el }, `Družina ${S.partyHp}/${S.maxHp}`), pauseBtn()),
    h('div', { class: 'panel' },
      h('div', { class: 'chestbox' }, h('div', { ref: el => UI.dartWall = el }, objEl('puscice', E.done ? 1 : 0, 'big')),
        h('div', { class: 'dart-warn' + (E.done ? ' done' : '') }, E.done ? 'Konice so se sprožile.' : 'Konice se sprožijo – pripravi se na umik!')),
      h('div', { class: 'timer', style: { margin: '14px 0 4px' } }, h('i', { ref: el => UI.evTimer = el, style: { width: clamp(100 * E.time / E.timeMax, 0, 100) + '%' } })),
      h('div', { class: 'sendrow' },
        h('div', { class: 'guess' }, E.cols.map((_, c) => h('span', { class: 'lt' }, c < n ? E.cols[c][E.sel[c]] : ''))),
        E.done ? null : h('button', { class: 'btn primary send' + (n >= MINW() ? ' ready' : ''), disabled: n < MINW(), onclick: dartsSubmit }, 'Pošlji ', keycap('Enter'))),
      h('div', { class: 'dartcols' }, E.cols.map((col, c) => h('div', { class: 'dartcol' + (c === n && !E.done ? ' next' : c > n ? ' later' : '') },
        col.map((ch, r) => h('div', { class: 'tile' + (E.sel[c] === r ? ' sel' : ''), onclick: () => dartsPick(c, r) }, ch))))),
      E.msg ? h('p', { class: 'fb ' + E.msgKind }, E.msg) : null,
      E.done && E.word2 && (E.isNew || meaningOf(E.word2)) ? h('div', { class: 'newwords' }, meaningChip(E.word2, 'puscice')) : null,
      E.done ? h('div', {}, h('button', { class: 'btn primary', onclick: () => finishEvent() }, 'Na pot ', keycap('Enter')))
      : h('div', { class: 'row', style: { 'justify-content': 'flex-start', 'flex-wrap': 'wrap' } },
        h('button', { class: 'btn small', onclick: () => { E.sel.pop(); renderDarts(); } }, '⌫ Briši'),
        h('button', { class: 'btn small', onclick: () => { E.sel = []; renderDarts(); } }, 'Počisti ', keycap('Del')),
        h('span', { class: 'muted', style: { 'align-self': 'center' } }, `najmanj ${MINW()} črke`))),
    // the party stands in front of the wall: every dart that flies hits one of them
    h('div', { class: 'dartparty' }, HEROES.map((hr, k) => { const st = S.heroes[k], shown = E.shown ? E.shown[k] : st.hp;
      const ref = { st };
      const el = h('div', { class: 'dp-hero' + (st.down ? ' isdown' : ''), style: { '--c': hr.c } },
        h('div', { ref: x => ref.spr = x }, spriteEl(hr.id, hr.c, st.down ? 'down' : '')),
        h('div', { class: 'hpbar', ref: x => ref.bar = x }, h('i', { style: { width: (st.down ? 0 : 100 * shown / st.maxHp) + '%' } })),
        h('span', { class: 'hpnum', ref: x => ref.num = x }, st.down ? 'obležal' : `${shown}/${st.maxHp}`));
      ref.el = el; UI.dartHeroes[k] = ref; return el; }))));
}
// a letter can be taken in the next free column, or changed in a column already used (later letters are dropped)
function dartsPick(c, r) {
  const E = S.ev; if (E.done || c > E.sel.length) return;
  E.sel = E.sel.slice(0, c).concat(r); sfx('sel', { rate: 1 + c * 0.06 }); renderDarts();
}
function dartsKey(e) {
  const E = S.ev; if (!E) return;
  if (E.done) { if (e.key === 'Enter') finishEvent(); return; }
  if (e.key === 'Enter') { e.preventDefault(); dartsSubmit(); return; }
  if (e.key === 'Backspace') { e.preventDefault(); E.sel.pop(); renderDarts(); return; }
  if (e.key === 'Delete') { E.sel = []; renderDarts(); return; }
  const ch = letterKey(e); if (!ch) return;
  e.preventDefault();
  const c = E.sel.length, r = c < E.cols.length ? E.cols[c].indexOf(ch) : -1;
  if (r >= 0) dartsPick(c, r);
}
// `stopped` slots are closed by the word; the other spikes spring, one at a time, each at a hero (in turn, so
// the damage is spread over the whole party). A word from every slot still lets one spike graze (half damage).
function dartsEnd(stopped, text, kind, after = '') {   // after: said after the damage (the hidden word)
  const E = S.ev, cols = E.cols.length, d = dartDmg();
  const fly = stopped >= cols ? [Math.ceil(d / 2)] : Array.from({ length: cols - stopped }, () => d);
  const who = shuffle(living());
  E.done = true; E.stopped = stopped; E.shown = S.heroes.map(st => st.hp);
  E.hits = who.length ? fly.map((dm, i) => {
    const k = who[i % who.length], st = S.heroes[k], got = Math.min(dm, st.hp - 1);   // spikes never knock a hero out
    st.hp -= got; return { k, d: got };
  }).filter(x => x.d > 0) : [];
  E.dmg = E.hits.reduce((a, x) => a + x.d, 0);
  E.msg = text + (E.dmg ? ` Družina −${E.dmg}.` : '') + after; E.msgKind = kind;
  sfx(stopped >= cols ? 'ok' : stopped ? 'hit1' : 'bad', { soft: true });
  renderDarts();
  dartsVolley();
}
// the volley: each dart flies from the wall to its hero, who flinches, loses health and shows the number
function dartsVolley() {
  const E = S.ev, ev = E, reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  E.hits.forEach((x, i) => setTimeout(() => {
    if (S.ev !== ev || S.screen !== 'darts') return;
    const R = UI.dartHeroes[x.k]; if (!R || !R.el.isConnected) return;
    if (!reduce && UI.dartWall) {
      const box = R.el.closest('.event').getBoundingClientRect(), from = UI.dartWall.getBoundingClientRect(), to = R.spr.getBoundingClientRect();
      const dart = h('i', { class: 'dart-fly' }); R.el.closest('.event').append(dart);
      const x0 = from.left + from.width / 2 - box.left, y0 = from.top + from.height / 2 - box.top, x1 = to.left + to.width / 2 - box.left, y1 = to.top + to.height * .4 - box.top;
      const ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
      dart.animate([{ transform: `translate(${x0}px, ${y0}px) rotate(${ang}deg)` }, { transform: `translate(${x1}px, ${y1}px) rotate(${ang}deg)` }], { duration: 260, easing: 'ease-in' }).onfinish = () => dart.remove();
    }
    setTimeout(() => {
      if (S.ev !== ev || !R.el.isConnected) return;
      E.shown[x.k] = Math.max(1, E.shown[x.k] - x.d);
      R.bar.firstChild.style.width = (100 * E.shown[x.k] / R.st.maxHp) + '%'; R.num.textContent = `${E.shown[x.k]}/${R.st.maxHp}`;
      replay(R.el, 'hurt'); sfx('hit1', { soft: true, vol: ATK_VOL, rate: 1.2 });
      const f = h('span', { class: 'dp-dmg' }, `−${x.d}`); R.el.append(f); setTimeout(() => f.remove(), 1100);
      if (UI.dartMeta) UI.dartMeta.textContent = `Družina ${E.shown.reduce((a, v, k) => a + (S.heroes[k].down ? 0 : v), 0)}/${S.maxHp}`;
    }, reduce ? 0 : 250);
  }, 300 + i * 320));
}
function dartsSubmit() {
  const E = S.ev; if (E.done) return;
  const w = dartsGuess(), n = E.cols.length; if (w.length < MINW()) return;
  if (!WORDS.has(w)) { noteRejected(w, 'puscice'); return dartsEnd(0, `»${UP(w)}« ni beseda: vseh ${n} konic se sproži v družino (prava je bila ${UP(E.word)}).` + rejectHint().replace(' v premoru', ' na začetnem zaslonu'), 'err'); }
  E.word2 = w; E.isNew = noteFound(w, 'puscice');
  // a real word that is not the hidden one names the hidden one too, even when it closed every slot (Game Director,
  // 6 Dec 2026: a playtester took the one graze for a wrong word and asked what the right one was); the hidden word
  // itself says so, because one spike grazes the party either way
  const hidden = w === E.word ? '' : ` Skrita beseda je bila ${UP(E.word)}.`;
  if (w.length === n) return dartsEnd(n, w === E.word ? `${UP(w)}! To je skrita beseda: zapre vse reže, le ena konica te oplazi.` : `${UP(w)}! Beseda zapre vse reže, le ena konica te oplazi.`, 'ok', hidden);
  dartsEnd(w.length, `${UP(w)} zapre ${w.length} od ${n} rež; ${n - w.length} ${n - w.length === 1 ? 'konica zadene' : n - w.length === 2 ? 'konici zadeneta' : n - w.length < 5 ? 'konice zadenejo' : 'konic zadene'} družino.`, 'warn', hidden);
}
function dartsTick(dt) {
  const E = S.ev; if (!E || E.done) return;
  E.time -= dt;
  if (UI.evTimer) UI.evTimer.style.width = clamp(100 * E.time / E.timeMax, 0, 100) + '%';
  if (E.time <= 0) dartsEnd(0, `Prepozno: vseh ${E.cols.length} konic se sproži v družino. Skrita beseda je bila ${UP(E.word)}.`, 'err');
}
