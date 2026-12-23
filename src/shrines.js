
// ============================================================ svetišča izziva: the shrines of challenge
// Every shrine belongs to one god and has its own look (tools/art_extra.py). A journey passes two of
// them (Game Director, 24 Nov 2026; three before), in regions picked at random and never in the last one;
// SHRINE_GODS says who is worshipped where. The gods are not shown at the shrines, only their signs
// (strela, nakovalo, vreteno, sonce, veter, rogovi).
// - Pray at a shrine: the god answers and lends a gift: every word that fires a third skill (three letters of
//   one colour) also brings the god's gift. Gifts of both shrines stack.
// - The god comes for the challenge at the end of the region where the player prayed, before the signpost
//   (21 Nov: "na koncu poti" meant the region's road, not the journey; the shrines stand near the start of
//   their regions). 24 Nov: no rest first. The god wants a fair fight: every hero is healed to full, the
//   fallen too, and skill points can be spent before it (fairFight). Then a hard battle in which the god only
//   uses their special.
// - Winning: the god speaks, heals the party again, gives everyone a big chunk of XP, is unlocked for later
//   journeys, and the gift stays to the end of this journey (no longer into the next one).
// - Losing is not losing the journey, on any Znanje: the god leaves, every hero is as healthy as they came
//   (R.godSnap), and the gift goes out once the next region is behind the party (R.giftUntil).
// - A party that travels with a god meets that god's godly version at the god's own shrine, right away:
//   no prayer and no gift; the party god does not strike their other self. Winning gives the party god a
//   skill point at once and everyone a big chunk of XP. Other gods' shrines stay closed to such a party.
const GODS = ['perun', 'svarog', 'mokos', 'dazbog', 'stribog', 'veles'];
const SHRINE_GODS = { peca: ['svarog', 'perun'], triglav: ['perun', 'stribog'], bled: ['dazbog', 'mokos'], gozd: ['veles', 'mokos'], piran: ['stribog', 'dazbog'], barje: ['veles', 'mokos'] };
const SHRINES_PER_RUN = 2, GOD_XP = 250;
// names in the cases the lines need, the shrine, the answer to a prayer, the arrival and the last word
const GOD = {
  perun: { name: 'Perun', to: 'Perunu', acc: 'Peruna', title: 'Gromovnik Perun', sign: 'strela',
    look: 'Pod starim hrastom stoji izrezljan steber, na njem gromovno znamenje.',
    gift: 'strela preskoči na vse nasprotnike',
    answer: 'Zagrmelo je. Tvoj poklon je sprejet. Preden zapustiš to pokrajino, bom videl, ali si vreden te preizkušnje.',
    come: 'Pred kažipotom nebo potemni in zagrmi. Perun je prišel po svoje.',
    won: 'Hm … tebe si bom zapomnil. Ko bo naslednjič zagrmelo, se ozri v nebo.' },
  svarog: { name: 'Svarog', to: 'Svarogu', acc: 'Svaroga', title: 'Nebeški kovač Svarog', sign: 'nakovalo',
    look: 'Kamnit oltar z nakovalom. V njem gori ogenj, ki ga nihče ne neti.',
    gift: 'družina dobi velik ščit',
    answer: 'Ogenj je videl tvoj poklon. Preden zapustiš to pokrajino, bom videl, ali si iz pravega železa.',
    come: 'Kamni ob poti zažarijo kot v kovačnici. Svarog je prišel po svoje.',
    won: 'Železo se pokaže šele v ognju. Tvoje se ni zlomilo. Tebe si bom zapomnil.' },
  mokos: { name: 'Mokoš', to: 'Mokoši', acc: 'Mokoš', title: 'Mati Mokoš', sign: 'vreteno', f: true,
    look: 'Studenec v kamnitem krogu, nad njim stoji vreteno.',
    gift: 'družina se pozdravi',
    answer: 'Tvoj poklon je sprejet, otrok. Preden zapustiš to pokrajino, bom videla, ali si vreden te preizkušnje.',
    come: 'Iz tal privre studenec in se dvigne v podobo. Mokoš je prišla po svoje.',
    won: 'Nit tvoje usode je trša, kot sem mislila. Spredla jo bom naprej … in videla, kam vodi.' },
  dazbog: { name: 'Dažbog', to: 'Dažbogu', acc: 'Dažboga', title: 'Sončni Dažbog', sign: 'sonce',
    look: 'Na visokem drogu se sveti sončni kolut.',
    gift: 'naslednja beseda šteje dvojno',
    answer: 'Sonce je videlo tvoj poklon. Preden zapustiš to pokrajino, bom videl, ali si vreden moje luči.',
    come: 'Sonce obstane nad potjo in ne zaide. Dažbog je prišel po svoje.',
    won: 'Hm. Sonce ne pozabi nikogar, ki je zdržal njegov pogled. Tebe si bom zapomnil.' },
  stribog: { name: 'Stribog', to: 'Stribogu', acc: 'Striboga', title: 'Ded vetrov Stribog', sign: 'veter',
    look: 'Kup kamenja na vetrovnem vrhu. Trakovi na drogu nikoli ne mirujejo.',
    gift: 'veter zadene vse nasprotnike in očisti mrežo',
    answer: 'Veter mi je prinesel tvoj poklon. Preden zapustiš to pokrajino, bom videl, ali te odnese ali obstaneš.',
    come: 'Ob kažipotu zatuli veter. Stribog je prišel po svoje.',
    won: 'Veter si zapomni vsak glas. Tvojega bom nosil daleč … dlje, kot misliš.' },
  veles: { name: 'Veles', to: 'Velesu', acc: 'Velesa', title: 'Gospodar podzemlja Veles', sign: 'rogovi',
    look: 'Temen kamen med koreninami, okronan z volovskimi rogovi. Ob njem se zvija kača.',
    gift: 'vsi nasprotniki so zastrupljeni',
    answer: 'Tvoj poklon je sprejet … a vsak dar ima svojo ceno. Preden zapustiš to pokrajino, bom videl, ali jo zmoreš plačati.',
    come: 'Pod potjo zašumijo korenine in zemlja se odpre. Veles je prišel po svoje.',
    won: 'Hm … tebe si bom zapomnil. In nekoč pridem po svoj dolg.' },
};
const godSign = (id, cls = '') => h('img', { class: 'godsign ' + cls, src: ART['znak-' + id], alt: GOD[id].sign, draggable: 'false' });

// ------------------------------------------------------------ gift or pact, and the rival gods (Game Director, 30 Nov 2026)
// A god beaten after a prayer offers a choice: keep the gift to the end of the journey (as before), or invite the god into
// the party for the rest of the journey, without the gift. A god who joins makes a pact (zaveza): the next journey starts
// with the chosen starter and that god, and at the end of a random region the god's rival comes for an epic battle,
// Spopad bogov. Won: 250 XP, everyone healed, the god stays, the duel's folk card (src/achievements.js); the rival is never
// unlocked. Lost: the god leaves the party and the journey goes on.
// The rivals: Perun and Veles are the thunder god and his foe from the underworld in the reconstructed Slavic myth
// (Ivanov & Toporov); Svarog–Mokoš (the sky's smith against mother earth) and Dažbog–Stribog (the sun against the storm
// winds) are the game's own pairs (CONFIRMED, Game Director, 30 Nov 2026).
const RIVAL = { perun: 'veles', veles: 'perun', svarog: 'mokos', mokos: 'svarog', dazbog: 'stribog', stribog: 'dazbog' };
// what the rival says when they come, and what the god in the party answers (game fiction, not folklore)
const RIVAL_SAY = {
  'perun-veles': ['Gromovnik, si se le spustil s hrasta? Tu spodaj vladajo moje korenine.', 'Spet si prilezel na svetlo, kača. Danes te strela vrne pod zemljo.'],
  'veles-perun': ['Veles, iz korenin si prišel med ljudi? Strela te bo vrnila tja, kamor spadaš.', 'Vsakič me zadeneš in vsakič se vrnem. Tudi danes bo tako, Gromovnik.'],
  'svarog-mokos': ['Svarog, tvoj ogenj žge mojo zemljo. Kar si skoval na nebu, bo prst spet požrla.', 'Zemlja brez ognja je le blato, Mokoš. Pokazal ti bom, kaj zmore kovačnica.'],
  'mokos-svarog': ['Mokoš, svojo nit si spredla med smrtnike? Moj ogenj jo bo pretrgal.', 'Nit se ne pretrga, Svarog. Ovije se okoli kladiva in ga ne izpusti.'],
  'dazbog-stribog': ['Dažbog, tvoje sonce bom zagrnil v oblake. Brez mojega vetra še oblak ne pride na nebo.', 'Vsak vihar se poleže, Stribog. Sonce pa vzide vsako jutro.'],
  'stribog-dazbog': ['Stribog, si prinesel svoj piš? Ko se dvigne moj voz, utihne vsak veter.', 'Veter je pihal, preden si prvič vzšel, Dažbog. In pihal bo, ko boš zašel.'],
};
// the rival's last word when beaten
const RIVAL_GONE = { perun: 'Nebo bo še grmelo.', veles: 'Korenine so potrpežljive.', svarog: 'Ogenj ugasne le za nekaj časa.',
  mokos: 'Nit je dolga. Še se srečava.', dazbog: 'Jutri spet vzidem.', stribog: 'Veter se vedno vrne.' };
// the epic battle: the rival is a god with three health bars (and three events) like the Lintvern, ×1.1 health over their
// shrine numbers, then each rival's own factor (gods): a three-bar fight is long, so Dažbog's climbing sun and Stribog's
// gusts weigh more than at a shrine. The regions where a rival can come: Triglav to Ljubljansko barje (never Ptuj, never
// Ljubljanica after Povodni mož, never the Lintvern's castle). Set by simulation (tools/sim, 30 Nov 2026): Malček wins
// 54 % of the duels (each 32–64 %), and a pact's journey is won as often as any other (docs/progression-design.md §2b).
const RIVAL_BAL = { hp: 1.1, atk: 1, bars: 3, regions: [2, 3, 4, 5, 6, 7], gods: {
  veles: { hp: 0.8, atk: 0.85 }, stribog: { hp: 0.65, atk: 0.75 }, dazbog: { hp: 0.55, atk: 0.8 }, perun: { hp: 0.9 }, svarog: { hp: 1.1 }, mokos: { hp: 1.05 } } };
// The pact waits for the next journey in this browser (zg-zaveza) until newRun takes it.
const PACT_KEY = 'zg-zaveza';
function pactNext() { try { const p = JSON.parse(localStorage.getItem(PACT_KEY) || 'null'); return p && GOD[p.god] ? { god: p.god, rival: RIVAL[p.god] } : null; } catch (e) { return null; } }
function setPactNext(god) { try { localStorage.setItem(PACT_KEY, JSON.stringify({ god, t: Date.now() })); } catch (e) { /* no storage: the pact is lost */ } }
function takePactNext() { const p = pactNext(); try { localStorage.removeItem(PACT_KEY); } catch (e) { /* no storage */ } return p; }
// newRun: the god of a pact starts the journey with the starter; their rival waits at the end of a random region, where
// that region's shrine is taken away
function startPact(R) {
  const p = takePactNext(); if (!p || isGod(R.starter) || HEROES.length >= PARTY_MAX) return;
  joinHero(p.god); unlock(p.god); R.achGod = true;
  const ri = pick(RIVAL_BAL.regions.filter(i => i < WORLD.regions.length - 1 && inDemo(i)));   // a demo cut at Bled: Triglav or Bled
  R.pact = { god: p.god, rival: p.rival, ri, result: null };
  if (R.shrines) delete R.shrines[ri];
}
const pactGod = () => { const P = S.run && S.run.pact; return P && P.result == null && HEROES.some(x => x.id === P.god) ? P : null; };
// the rival comes at the end of the pact's region (src/journey.js, travelTick), if the god is still in the party
const rivalWaits = () => { const P = pactGod(); return !!(P && P.ri === S.run.ri); };
function rivalArrives() {
  const R = S.run, P = R.pact; R.walking = false; R.prompt = null;
  fairFight();   // as at a shrine's challenge: everyone healed for a fair fight, the health they came with kept
  go('godcome', { god: P.rival, rival: true, ally: P.god });
  encHero(P.rival);
}

// ------------------------------------------------------------ prayers and gifts on this journey (24 Nov 2026)
// R.prayers: { god, ri, result }, result null while the god waits at the end of region ri, then 'won' or 'lost'.
// Two shrines a journey, so two prayers and two challenges at most. R.gifts lists the gifts that work now;
// R.giftUntil[god] = the region after which a gift goes out (a lost challenge: the next region).
const waitingPrayer = () => (S.run && S.run.prayers || []).find(p => !p.result) || null;
// The gift a beaten god used to lend to the whole next journey (zg-gift, 16–23 Nov) is gone: forget a stored one.
function forgetNextGift() { try { localStorage.removeItem('zg-gift'); } catch (e) { /* no storage */ } }
// a save from before 24 Nov: one prayer (R.prayer, R.challenged) and three shrines planned; keep the first two
function migratePrayers(R) {
  if (!R || R.prayers) return;
  R.prayers = R.prayer ? [{ god: R.prayer, ri: R.ri, result: R.challenged ? 'won' : null }] : [];
  R.giftUntil = R.giftUntil || {};
  delete R.prayer; delete R.challenged;
  if (R.shrines) {
    const keep = Object.keys(R.shrines).map(Number).sort((a, b) => a - b).slice(0, SHRINES_PER_RUN);
    Object.keys(R.shrines).forEach(k => { if (!keep.includes(+k)) delete R.shrines[k]; });
  }
}
// leaving region `ri`: the gifts whose time ends with it go out; returns their gods
function expireGifts(ri) {
  const R = S.run; if (!R || !R.giftUntil) return [];
  const gone = Object.keys(R.giftUntil).filter(g => R.giftUntil[g] <= ri);
  gone.forEach(g => { delete R.giftUntil[g]; R.gifts = R.gifts.filter(x => x !== g); });
  return gone;
}
const giftGoneLine = g => `Dar, ki ${GOD[g].f ? 'ti ga je posodila' : 'ti ga je posodil'} ${GOD[g].name}, je ugasnil.`;

// ------------------------------------------------------------ where the shrines stand on this journey
function planShrines(starterId) {
  // never in the last region: the god would come in the Lintvern's place (24 Nov)
  // a cut PC demo plans them within its regions (inDemo, src/journey.js): its last region (Bled) keeps its shrine
  const slots = WORLD.regions.map((r, i) => r.stops.includes('god') && SHRINE_GODS[r.id] && i < WORLD.regions.length - 1 && inDemo(i) ? i : -1).filter(i => i >= 0);
  const at = shuffle(slots).slice(0, SHRINES_PER_RUN).sort((a, b) => a - b), used = new Set(), out = {};
  at.forEach(i => {
    const own = SHRINE_GODS[WORLD.regions[i].id].filter(g => !used.has(g));
    const g = own.length ? pick(own) : pick(GODS.filter(x => !used.has(x)));
    used.add(g); out[i] = g;
  });
  // a god who starts the journey always finds their own shrine on it (at a place of theirs if there is one)
  if (isGod(starterId) && !used.has(starterId)) {
    const home = at.find(i => SHRINE_GODS[WORLD.regions[i].id].includes(starterId));
    out[home != null ? home : at[at.length - 1]] = starterId;
  }
  return out;
}

// ------------------------------------------------------------ the shrine on the road
function shrinePrompt(stop, pass, train) {
  const R = S.run, id = stop.god, G = GOD[id], pg = partyGod(), extra = train ? [train] : [];
  const where = `Svetišče, posvečeno ${G.f ? 'boginji' : 'bogu'} ${G.to}. ${G.look}`;
  if (pg >= 0 && HEROES[pg].id === id) {
    return { text: `${where} ${G.name} v tvoji družini obstane: iz svetišča ${G.f ? 'jo' : 'ga'} kliče ${G.f ? 'njena' : 'njegova'} božanska podoba.`,
      actions: [{ label: 'Sprejmi izziv', primary: true, fn: () => challengeOwn(stop) }, { label: 'Pojdi mimo', fn: () => pass() }, ...extra] };
  }
  if (pg >= 0) return { text: `${where} ${HEROES[pg].name} ne dovoli, da bi se klanjal ${G.f ? 'drugi boginji' : 'drugemu bogu'}.`, actions: [{ label: 'Naprej ▶', primary: true, fn: () => pass(true) }, ...extra] };
  // a god already met on this journey, or one still waiting (only an older save can get here)
  const met = (R.prayers || []).find(p => p.god === id), w = waitingPrayer();
  if (met || w) {
    const p = GOD[(met || w).god];
    return { text: met && met.result ? `${where} ${p.name} te je na tej poti že ${p.f ? 'preizkusila' : 'preizkusil'}.` : `${where} ${p.name} te čaka na koncu pokrajine; dveh izzivov hkrati ni.`,
      actions: [{ label: 'Naprej ▶', primary: true, fn: () => pass(true) }, ...extra] };
  }
  return { text: `${where} Kdor se tu pokloni, izzove ${G.f ? 'boginjo' : 'boga'}.`,
    actions: [{ label: 'Stopi v svetišče', primary: true, fn: () => go('shrine', { stop }) }, { label: 'Pojdi mimo', fn: () => pass() }, ...extra] };
}

// ------------------------------------------------------------ Svetišče: bow to the god's sign
// The button is "Pokloni se" (Game Director, 27 Nov 2026; it was "Pomoli se"): pokloniti se is the usual Slovene
// for bowing to someone in reverence; nakloniti se reads first as "to lean", and nakloniti komu as "to grant". The gods
// answer a poklon, not a molitev (Game Director, 28 Nov 2026: "pokloni pred bogovi" has the better meaning).
function renderShrine(arg) {
  arg = arg || S.shrineArg; S.shrineArg = arg;
  const R = S.run, stop = arg.stop, id = stop.god, G = GOD[id], ch = CHARS.find(c => c.id === id);
  const back = () => { S.shrineArg = null; go('travel'); };
  const leave = () => { stop.passed = true; R.prompt = null; back(); };
  const pray = () => {
    R.prayers.push({ god: id, ri: R.ri, result: null }); if (!R.gifts.includes(id)) R.gifts.push(id);
    stop.done = stop.passed = true; R.prompt = null; arg.prayed = true; chorus();
    mountShell(); renderShrine(arg);
  };
  arg.actions = arg.prayed ? [{ label: 'Naprej ', primary: true, fn: back }] : [{ label: 'Pokloni se ', primary: true, fn: pray }, { label: 'Pojdi naprej ', fn: leave }];
  // belts (src/menu.js): the heading stays on top, the buttons at the bottom; the god's answer hovers over the shrine
  SCR.append(belts({ cls: 'shrine', style: { '--c': ch.c },
    top: godHead('Svetišče izziva', 'Svetišče', `posvečeno ${G.f ? 'boginji' : 'bogu'} ${G.to}`),
    mid: h('div', { class: 'shrine-body' + (arg.prayed ? ' solo' : '') },
      godStage(
        h('div', { class: 'shrine-art' + (arg.prayed ? ' heard' : '') },
          godSign(id, 'big'),
          h('div', { class: 'shrine-obj' }, objEl('svetisce-' + id, arg.prayed ? 1 : 0)),
          [16, 30, 48, 64, 80].map((x, i) => h('span', { class: 'mote', style: { left: x + '%', 'animation-delay': (-i * .7) + 's' } }))),
        arg.prayed ? godSay(G.name, G.answer) : null),
      arg.prayed ? null : h('div', { class: 'shrine-text' },
        h('p', { class: 'lead' }, G.look),
        h('p', {}, `Tu se ne prosi za pomoč, tu se izziva. Če se pokloniš, ti ${G.name} posodi svoj dar: ko beseda nosi tri črke iste barve, ${G.gift}.`),
        h('p', {}, `Na koncu te pokrajine, pred kažipotom, pride ${G.name} ${G.f ? 'sama' : 'sam'} in te preizkusi. Boj mora biti pošten, zato pred njim vsem junakom vrne polno zdravje. Če ${G.f ? 'jo' : 'ga'} premagaš, ${G.f ? 'jo' : 'ga'} odkleneš za naslednje poti in izbereš: ${G.f ? 'njen' : 'njegov'} dar ostane s tabo do konca poti ali pa ${G.f ? 'jo' : 'ga'} povabiš v družino. Če izgubiš, se pot ne konča: junaki so spet tako zdravi kot pred izzivom, dar pa ugasne, ko je za tabo še naslednja pokrajina.`),
        h('p', { class: 'muted' }, 'Na eni poti srečaš le dve svetišči.'))),
    foot: arg.actions.map(a => h('button', { class: 'btn' + (a.primary ? ' primary' : ''), onclick: a.fn }, a.label, h('kbd', {}, a.primary ? 'Enter' : 'Esc'))) }));
  focusPage();
}
function shrineKey(e) {
  const A = S.shrineArg; if (!A || !A.actions) return;
  if (e.key === 'Enter') { e.preventDefault(); const a = A.actions.find(x => x.primary); if (a) a.fn(); }
  else if (e.key === 'Escape') { e.preventDefault(); const a = A.actions.find(x => !x.primary) || A.actions[0]; a.fn(); }
}

// ------------------------------------------------------------ the gods' gifts in battle
// called after a word: `p` is the power of the strongest third skill the word fired
const giftsNow = () => !S.run || !B ? [] : (S.run.gifts || []).filter(g => !(B.node.challenge && B.node.challenge.god === g));
function giftStrike(id, p) { staged({ k: refOf(leadEl()).k ?? 0, key: id, tier: 3, gift: true, target: B.enemies[B.target] }, () => giftBlow(id, p)); }
function giftBlow(id, p) {
  achGift();   // a shrine's gift used on this journey (src/achievements.js: Brez božjega daru)
  const G = GOD[id], ch = CHARS.find(c => c.id === id), alive = B.enemies.filter(e => e.hp > 0);
  if (!alive.length) return;
  const card = { tier: 3, c: ch.c, name: `dar: ${G.name}`, move: ch.moves[2], portrait: godSign(id) };
  if (id === 'perun') { let d = 0; alive.forEach(e => { d = Math.max(d, damageEnemy(e, 1.5 * p)); }); card.value = `−${d} vsem`; card.extra = 'strela preskoči na vse'; }
  else if (id === 'svarog') { const sh = Math.min(30 - B.shield, Math.round(2.5 * p)); B.shield += Math.max(0, sh); card.value = `ščit +${Math.max(0, sh)}`; }
  else if (id === 'mokos') { const got = healParty(Math.round(3 * p), HEAL_CAP); if (got) floatOn(UI.party, `+${got}`, 'heal'); card.value = `+${got} zdravja`; }
  else if (id === 'dazbog') { B.double = Math.max(B.double, 2); card.value = 'naslednja beseda ×2'; }
  else if (id === 'stribog') {
    let d = 0; alive.forEach(e => { d = Math.max(d, damageEnemy(e, 1.2 * p)); });
    B.grid.forEach(t => { t.lockUntil = 0; t.lockWords = 0; t.flood = false; t.scorch = false; }); B.sleep = {}; renderPuzzle(); renderParty();
    card.value = `−${d} vsem`; card.extra = 'mreža je čista'; }
  else if (id === 'veles') { alive.forEach(e => applyBurn(e, p, 'zastrupljen')); card.value = 'strup vsem'; }
  actionNote(leadEl(), card); log(`Dar: ${G.name} — ${G.gift}.`);
  renderPartyHp(); renderEnemies();
}

// ------------------------------------------------------------ the god as the challenger
const HOLY_TINT = 'drop-shadow(0 0 3px rgba(255, 236, 160, .95)) drop-shadow(0 0 9px rgba(255, 214, 110, .6)) brightness(1.08)';
// gods are far tougher than any boss on the road; the difficulty scales them like other enemies (makeEnemy).
// GOD_BAL: health hp + perRegion × region, attack atk + atkPerRegion × region, rounded (the simulator can override it,
// tools/sim). 29 Nov 2026 (v0.27.0): was 260 + 26 and 5 + region / 3, so the gods at Peca and Triglav were beaten
// 4–26 % of the time on Malček and Veles at Barje 89 %; now they follow the road (docs/progression-design.md §4e)
// gods: each god's own factor on that health and attack (Game Director, 30 Nov 2026: the gods should be about equally
// strong, Veles was too weak). Their specials differ (godSpecial): with one curve Malček beat Dažbog 11 % of the time,
// Svarog 34 %, Perun 35 %, Mokoš 51 %, Stribog 85 % and Veles 96 %. The factors are set by simulation (tools/sim) so
// that each god is beaten about half the time on Malček (docs/progression-design.md §4e).
const GOD_BAL = { hp: 170, perRegion: 60, atk: 3, atkPerRegion: 0.5, gods: {
  veles: { hp: 1.3, atk: 1.5 }, stribog: { hp: 1.25, atk: 1.35 }, mokos: { hp: 1.2, atk: 1.1 },
  perun: { hp: 0.86, atk: 0.88 }, svarog: { hp: 0.78, atk: 0.82 }, dazbog: { hp: 0.58, atk: 0.7 } } };
// epic: the rival in Spopad bogov (RIVAL_BAL): stronger, three health bars
function godFoe(id, epic) {
  const key = 'bog-' + id + (epic ? '-spopad' : ''), ch = CHARS.find(c => c.id === id), ri = S.run ? S.run.ri : 3, G = GOD[id], own = (GOD_BAL.gods || {})[id] || {};
  const ER = epic ? (RIVAL_BAL.gods || {})[id] || {} : {};
  const E = epic ? { hp: RIVAL_BAL.hp * (ER.hp || 1), atk: RIVAL_BAL.atk * (ER.atk || 1), bars: RIVAL_BAL.bars } : { hp: 1, atk: 1, bars: 2 };
  const hp = Math.round((GOD_BAL.hp + GOD_BAL.perRegion * ri) * (own.hp || 1) * E.hp), atk = Math.max(1, Math.round((GOD_BAL.atk + Math.round(ri * GOD_BAL.atkPerRegion)) * (own.atk || 1) * E.atk));
  ENEMIES[key] = { name: G.title, f: !!G.f, art: id, tint: HOLY_TINT, hp, atk, speed: 9.5, calmStep: 0.34, size: epic ? 80 : 72,
    xp: 40, boss: true, bars: E.bars, god: id, moves: { attack: ch.moves[0], gust: ch.moves[0], special: ch.moves[2] },
    // Stribog mixed the letters with every blow (Game Director, 28 Nov 2026): two gusts on everyone (Sapica, no mixing)
    // between his storms; the other gods still strike only with their special
    pattern: id === 'stribog' ? ['gust', 'gust', 'special'] : ['special'] };
  return key;
}
function challengeBattle(id, ch) {
  const R = S.run, reg = WORLD.regions[R.ri], key = godFoe(id, !!ch.rival);
  go('battle', { id: reg.id, bg: reg.bg, title: ch.rival ? 'Spopad bogov' : 'Izziv', sub: ch.rival ? `${GOD[ch.ally].name} proti ${GOD[id].to}` : `${GOD[id].f ? 'Boginja' : 'Bog'} · ${ENEMIES[key].name}`, challenge: { god: id, ...ch }, stop: ch.stop || null,
    battle: { enemies: [key], scale: null, finishers: shuffle(Object.keys(FINISHER_FX)).slice(0, 2), meterStart: 0.3, tips: [] } });
}
// at the god's own shrine, with the god in the party: the godly version, right away
function challengeOwn(stop) { S.run.prompt = null; fairFight(); challengeBattle(stop.god, { own: true, stop }); }

// the god's only attack: their special (Perun: a chain through the whole party, the first hero hit hardest)
function godSpecial(e) {
  const id = e.god, mv = e.moves.special, L = living(); let d = 0, extra = '';
  if (id === 'perun') { d = hurtEach(L.map((k, i) => e.atk * Math.max(0.4, 1.4 - 0.3 * i)), e); extra = 'veriga strel skozi vso družino'; }
  else if (id === 'svarog') { d = hurtEach(L.map((k, i) => e.atk * (i ? 0.6 : 2)), e); const n = lockTiles(3).length; extra = `prvi junak pod kladivom · ${n} črke razbeljene`; }
  else if (id === 'mokos') { d = hurtEach(L.map(() => e.atk * 0.8), e); const g = Math.min(e.maxHp - e.hp, d); e.hp += g; if (g) floatOn(e.el, `+${g}`, 'heal'); extra = `vzame si življenje: +${g}`; }
  else if (id === 'dazbog') { d = hurtEach(L.map(() => e.atk * 0.75), e); e.atk += 1; extra = 'sonce se dviga: vsak udarec je močnejši'; }
  else if (id === 'stribog') { d = hurtEach(L.map(() => e.atk * 0.75), e); if (!B.cw) { B.grid.forEach((t, i) => { if (!isLocked(t)) B.grid[i] = newTile(); }); ensureSolvable(); clearWord(); renderPuzzle(); } extra = 'vihar premeša mrežo'; }
  else if (id === 'veles') { d = hurtEach(L.map(() => e.atk * 0.6), e); const n = lockTiles(4).length; extra = `korenine prerastejo ${n} ${n === 1 ? 'črko' : n === 2 ? 'črki' : n <= 4 ? 'črke' : 'črk'}`; }
  actionNote(e.el, { tier: 3, foe: true, name: e.name, move: mv, value: d ? `−${d}` : 'ščit ujame', extra });
  log(`${e.name}: ${mv}! (−${d}) — ${extra}.`);
}

// ------------------------------------------------------------ the end of the region: the god comes
// After a prayer the god waits at the end of that region's road, before the signpost (src/journey.js,
// travelTick). An older save whose prayer region is behind it meets the god at the next region's end.
const godWaits = () => !!(S.run && waitingPrayer() && partyGod() < 0);
function godArrives() {
  const R = S.run, w = waitingPrayer(); R.walking = false; R.prompt = null;
  fairFight();   // 24 Nov: no rest first; the god heals everyone for a fair fight
  go('godcome', { god: w.god });
  encHero(w.god);   // the real god stands before you: its card flashes in, the first time ever (Game Director, 13 Dec 2026)
}
// The god wants a fair fight (24 Nov): every hero gets full health, the fallen too. R.godSnap keeps the health
// they came with, which a lost challenge gives back (restoreSnap).
function fairFight() {
  const R = S.run; if (!R) return;
  R.godSnap = S.heroes.map(st => ({ hp: st.hp, down: !!st.down }));
  S.heroes.forEach(st => { st.down = false; st.hp = st.maxHp; });
}
function restoreSnap() {
  const R = S.run, snap = R && R.godSnap; if (!snap) return;
  S.heroes.forEach((st, k) => { const o = snap[k]; if (!o) return; st.down = o.down; st.hp = o.down ? 0 : clamp(o.hp, 1, st.maxHp); });
  delete R.godSnap;
}
// The ending screen's way out (button, Enter, Back) goes through here.
// the ending's two ways out (Game Director, 27 Nov 2026): Nova pot (the setup of a new journey) or Nazaj na meni
function leaveEnding(to = 'title') { resetRun(); go(to); }
function renderGodCome(arg) {
  arg = arg || S.godArg; S.godArg = arg;
  if (arg.rival) return renderRivalCome(arg);
  const id = arg.god, G = GOD[id], ch = CHARS.find(c => c.id === id);
  arg.go = () => { S.godArg = null; challengeBattle(id, { prayer: true }); };
  const train = trainAction(() => go('godcome', arg));   // skill points can be spent before the fight (24 Nov)
  SCR.append(belts({ cls: 'godcome', style: { '--c': ch.c },
    top: godHead('Izziv', G.name, G.f ? 'boginja' : 'bog'),
    mid: [godStage(godSpirit(id, true), godSay(G.name, G.f ? 'Rekla sem, da bom videla. Zdaj pokaži.' : 'Rekel sem, da bom videl. Zdaj pokaži.')),
      h('p', { class: 'lead' }, G.come)],
    toasts: [`Boj mora biti pošten: ${G.name} vsem junakom vrne polno zdravje.`, train ? 'Točke veščin lahko porabiš še pred bojem.' : null].filter(Boolean),
    foot: [footBtn('V boj ', arg.go, true), train ? footBtn(train.label, train.fn) : null] }));
  chorus(); focusPage();
}

// Spopad bogov: the rival comes; the two gods face each other, the rival speaks and the god in the party answers
function renderRivalCome(arg) {
  const id = arg.god, ally = arg.ally, G = GOD[id], A = GOD[ally], say = RIVAL_SAY[ally + '-' + id] || ['', ''];
  arg.go = () => { S.godArg = null; challengeBattle(id, { rival: true, ally }); };
  const train = trainAction(() => go('godcome', arg));
  // the rival's taunt hovers over the two gods; the answer of the god in the party comes right under them
  SCR.append(belts({ cls: 'godcome rivalcome', style: { '--c': CHARS.find(c => c.id === id).c },
    top: godHead('Spopad bogov', `${A.name} proti ${G.to}`),
    mid: [godStage(h('div', { class: 'rival-duo' }, godSpirit(ally, true), h('span', { class: 'rival-vs', 'aria-hidden': 'true' }, 'proti'), godSpirit(id, true)),
        godSay(G.name, say[0])),
      h('div', { class: 'say god ally' }, godSign(ally), h('div', {}, h('b', {}, A.name), '»' + say[1] + '«')),
      h('p', { class: 'lead' }, G.come.replace('je prišel po svoje', `je prišel po ${A.acc}`).replace('je prišla po svoje', `je prišla po ${A.acc}`))],
    toasts: ['Boj mora biti pošten: vsi junaki dobijo polno zdravje.', train ? 'Točke veščin lahko porabiš še pred bojem.' : null,
      `Če zmagaš, ${A.name} ostane s tabo. Če izgubiš, ${A.name} zapusti družino, pot pa se nadaljuje.`].filter(Boolean),
    foot: [footBtn('V spopad ', arg.go, true), train ? footBtn(train.label, train.fn) : null] }));
  chorus(); focusPage();
}

// the god in person, at the end of a region: their sign above them, in a holy light (dimmer when they leave)
const godSpirit = (id, lit) => h('div', { class: 'spirit grand godspirit' + (lit ? ' lit' : ''), style: { '--c': CHARS.find(c => c.id === id).c } },
  godSign(id, 'big'), [18, 34, 52, 68, 82].map((x, i) => h('span', { class: 'mote', style: { left: x + '%', 'animation-delay': (-i * .8) + 's' } })), spriteEl(id, CHARS.find(c => c.id === id).c, 'holy'));

// the heading of a shrine or god screen (the top belt), and a god's line hovering over the lower part of the picture
const godHead = (kind, title, small) => h('div', {}, h('div', { class: 'kind' }, kind), h('h2', {}, title, small ? h('small', {}, small) : null));
const godStage = (pic, say) => h('div', { class: 'stage' + (say ? ' says' : '') }, pic, say);
const godSay = (name, line) => h('div', { class: 'say god over' }, h('b', {}, name), '»' + line + '«');

// after the challenge: the god's last word (won), or the god leaves (lost)
function renderGodWord(arg) {
  arg = arg || S.godArg; S.godArg = arg;
  if (arg.rival) return renderRivalWord(arg);
  const id = arg.god, G = GOD[id], ch = CHARS.find(c => c.id === id);
  // after a prayer's challenge, with no god in the party yet: the gift, or the god joins (30 Nov 2026)
  const choice = !!(arg.won && arg.prayer && arg.recruit && partyGod() < 0);
  const notes = arg.won ? [
    arg.own ? `Družina dobi točko veščine (${HEROES[partyGod()] ? HEROES[partyGod()].name : G.name} ti jo podari).` : null,
    `Vsak junak: +${GOD_XP} XP.`,
    `Pred odhodom ${G.name} vsem junakom spet vrne polno zdravje.` + (arg.raised && arg.raised.length ? ` Padli so vstali: ${arg.raised.join(', ')}.` : ''),
    arg.fresh ? `${G.name} je ${G.f ? 'odklenjena' : 'odklenjen'}: na naslednji poti ${G.f ? 'jo' : 'ga'} lahko izbereš.` : null,
    arg.prayer && !choice ? `${G.f ? 'Njen' : 'Njegov'} dar ostane s tabo do konca poti: ko beseda nosi tri črke iste barve, ${G.gift}.` : null].filter(Boolean)
    : [`${G.name} odide brez besede.`, 'Pot se nadaljuje: junaki so spet tako zdravi kot pred izzivom.',
      arg.prayer ? `${G.f ? 'Njen' : 'Njegov'} dar ostane s tabo, dokler ni za tabo še naslednja pokrajina; potem ugasne.` : null].filter(Boolean);
  // belts (Game Director, 6 Dec 2026): the god's word hovers over their legs, the choice comes right under the picture,
  // the notes are toasts over the buttons, and the buttons stay at the bottom, so nothing has to be scrolled to
  SCR.append(belts({ cls: 'godword', style: { '--c': ch.c },
    top: godHead(arg.won ? 'Izziv je dobljen' : 'Izziv je izgubljen', G.name, G.f ? 'boginja' : 'bog'),
    mid: [godStage(godSpirit(id, arg.won), arg.won ? godSay(G.name, G.won) : null),
      choice ? h('div', { class: 'godchoice' },
        h('h3', {}, 'Dar ali zaveza?'),
        h('p', {}, `${G.f ? 'Njen' : 'Njegov'} dar lahko obdržiš do konca poti: ko beseda nosi tri črke iste barve, ${G.gift}.`),
        h('p', {}, `Lahko pa ${G.f ? 'jo' : 'ga'} povabiš v družino, brez darú. ${G.name} gre s teboj do konca te poti in tudi na naslednjo. `
          + `Tam ${G.f ? 'bo izzvala' : 'bo izzval'} ${GOD[RIVAL[id]].f ? 'svojo tekmico' : 'svojega tekmeca'} ${GOD[RIVAL[id]].acc} na spopad bogov. Če spopad izgubiš, te zapusti.`)) : null],
    toasts: notes,
    foot: [footBtn(choice ? 'Obdrži dar ' : arg.nextLabel, () => arg.next(), true), choice ? footBtn(`Povabi ${G.f ? 'jo' : 'ga'} v družino`, () => arg.recruit()) : null] }));
  if (arg.won) chorus();
  focusPage();
}
// after Spopad bogov: the rival's last word (won), or the god in the party leaves (lost)
function renderRivalWord(arg) {
  const id = arg.god, G = GOD[id], A = GOD[arg.ally];
  const notes = arg.won ? [`${A.name} ostane s tabo do konca poti.`, `Vsak junak: +${GOD_XP} XP.`, 'Vsi junaki so spet polno zdravi.' + (arg.raised && arg.raised.length ? ` Padli so vstali: ${arg.raised.join(', ')}.` : ''),
    `${G.name} se ne pridruži: tekmeci se ne odklenejo.`]
    : [arg.left ? `${A.name} zapusti družino: svoj spor ${A.f ? 'bo končala' : 'bo končal'} ${A.f ? 'sama' : 'sam'}.` : `${A.name} ostane, ker je v družini ${A.f ? 'ostala sama' : 'ostal sam'}.`,
      'Pot se nadaljuje: junaki so spet tako zdravi kot pred spopadom.'];
  SCR.append(belts({ cls: 'godword rivalword', style: { '--c': CHARS.find(c => c.id === id).c },
    top: godHead(arg.won ? 'Spopad bogov je dobljen' : 'Spopad bogov je izgubljen', `${A.name} proti ${G.to}`),
    mid: godStage(h('div', { class: 'rival-duo' }, godSpirit(arg.ally, arg.won || !arg.left), h('span', { class: 'rival-vs', 'aria-hidden': 'true' }, 'proti'), godSpirit(id, !arg.won)),
      arg.won ? godSay(G.name, RIVAL_GONE[id]) : null),
    toasts: notes,
    foot: footBtn(arg.nextLabel, () => arg.next(), true) }));
  if (arg.won) chorus();
  focusPage();
}
// "Povabi ga v družino": the gift goes out, the god joins (a full party chooses whom to leave, or keeps the gift after
// all) and the pact waits for the next journey. at: the place to take (tools/sim), else the meeting screen asks.
function recruitGod(id, done, at) {
  const R = S.run; if (!R) return done();
  const take = k => {
    R.gifts = (R.gifts || []).filter(g => g !== id); if (R.giftUntil) delete R.giftUntil[id];
    joinHero(id, k); achRecruit(id); setPactNext(id); sfx('win', { vol: .6 });
    toast(`${GOD[id].name} gre s teboj. Na naslednji poti ${GOD[id].f ? 'bo izzvala' : 'bo izzval'} ${GOD[RIVAL[id]].acc}.`);
    done();
  };
  if (at != null || HEROES.length < PARTY_MAX) return take(at != null && at >= 0 ? at : undefined);
  go('hero', { kind: 'meet', ids: [id], sel: 0,
    info: () => `Družina je polna (trije). Če ${GOD[id].f ? 'jo' : 'ga'} vzameš s seboj, se mora eden od tvojih posloviti.`,
    actions: () => HEROES.map((x, k) => ({ label: `${S.heroes[k].down ? 'Zapusti' : 'Namesto'}: ${x.name}${S.heroes[k].down ? ' (obležal)' : ''}`, fn: () => take(k) }))
      .concat([{ label: 'Raje obdrži dar', fn: done }]) });
}

// after a challenge battle (src/game.js, showResult): rewards on a win, then what comes next
function challengeWon(node) {
  const C = node.challenge, R = S.run, raised = [];
  // the beaten god heals the party again, the fallen too (24 Nov; before, the fallen rose with half), then
  // everyone gets a big chunk of experience
  S.heroes.forEach((st, k) => { if (st.down) raised.push(HEROES[k].name); st.down = false; st.hp = st.maxHp; });
  if (R) delete R.godSnap;
  gainXp(GOD_XP, null, true);
  if (C.own) { const pg = partyGod(); if (pg >= 0 && S.run) { S.heroes[pg].pts = heroPts(S.heroes[pg]) + 1; chorus(); } }   // a point for the party god (balance E: their own)
  // Spopad bogov: the rival is never unlocked; the duel's card (src/achievements.js)
  if (C.rival) { if (R && R.pact) R.pact.result = 'won'; achRival(C.ally, C.god, true); return { raised, fresh: false }; }
  const fresh = unlock(C.god);
  achGodBeaten(C.god);   // src/achievements.js
  if (C.prayer && R) { const p = (R.prayers || []).find(x => x.god === C.god && !x.result); if (p) p.result = 'won'; }
  return { raised, fresh };
}
// a lost challenge (24 Nov): the god leaves, every hero is as healthy as they came, and the journey goes on on
// every Znanje (no withdrawing, no end). After a prayer the gift stays until the next region is behind the party.
function challengeLost(node) {
  const C = node.challenge, R = S.run; if (!R) return;
  restoreSnap();
  // Spopad bogov lost: the god of the pact leaves the party (Game Director, 30 Nov 2026), unless they are the last one
  if (C.rival) {
    if (R.pact) R.pact.result = 'lost';
    achRival(C.ally, C.god, false);
    const k = HEROES.findIndex(x => x.id === C.ally);
    if (k < 0 || HEROES.length < 2) return { left: false };
    HEROES.splice(k, 1); S.heroes.splice(k, 1); S.lastHero = 0; if (typeof fitGroups === 'function') fitGroups();
    return { left: true };
  }
  if (C.prayer) {
    const p = (R.prayers || []).find(x => x.god === C.god && !x.result); if (p) p.result = 'lost';
    if (R.gifts.includes(C.god)) { R.giftUntil = R.giftUntil || {}; R.giftUntil[C.god] = R.ri + 1; }
  }
}
