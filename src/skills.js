
// ============================================================ skills: what each one does, stopnje, the Veščine screen
// Levels and points are in src/game.js (MAX_LV, lvXp, heroState, firedTier, RANK_POW, RANK_DUR). Here:
// - SKILL_TEXT: what each of a hero's three skills always does (skill 1, 2, 3 = a word with 1, 2, 3 of their letters)
// - SKILL_UPS: the extra effect a skill gains at stopnja 2 and at stopnja 3 (a point each)
// - skillPanel(): the list of skills with their stopnje, used by the hero screens (read only) and by Veščine
// - renderTrain(): Veščine, where points are spent. Since balance E (20 Nov 2026) it opens only at a well and at the
//   signpost at a region's end, and only there are they explained in full (since 22 Dec 2026 the hero's card shows each skill's stopnja).
// Every hero has their own points (st.pts, PTS_PER_LV a level of their own) and spends them on their own skills.
// The six reviewed heroes (src/progression.js) have no SKILL_UPS: each of their ranks is described by RANK_TEXT.
const SKILL_TEXT = {
  perun: ['Hiter udar strele v nasprotnika.', 'Močnejši udar strele v nasprotnika.', 'Silen udar; strela preskoči na vse nasprotnike.'],
  svarog: ['Udarec s kladivom; družini {def+} malo ščita.', 'Močnejši udarec, {def+} več ščita.', 'Silen udarec, {def+} velik ščit družini.'],
  mokos: ['Pozdravi družino in šibko udari.', 'Pozdravi več; očisti zaklenjene črke in zbudi speče junake.', 'Pozdravi veliko; enkrat v bitki obudi junaka, ki je obležal.'],
  veles: ['Močan udarec in strup.', 'Še močnejši udarec in strup.', 'Silen udarec; kača ovije in zastrupi vse nasprotnike.'],
  dazbog: ['Udarec s sončnim žarkom.', 'Udarec; naslednja beseda {atk+} ×1,5.', 'Silen udarec; naslednja beseda {atk+} ×2.'],
  stribog: ['Sapica zadene vse nasprotnike.', 'Burja močneje zadene vse.', 'Vihar silno zadene vse in očisti mrežo črk.'],
  jurij: ['Malo pozdravi in šibko udari.', 'Pozdravi več in odklene zaklenjene črke.', 'Pozdravi veliko; enkrat na poti obudi junaka, ki je obležal.'],
  klepec: ['Udarec s pastirsko palico.', 'Močnejši udarec z izruvanim drevesom.', 'Silen udarec; {atk+} +12 % do konca bitke (vsakič znova).'],
  vida: ['Udarec s hrepenenjem.', 'Udarec; nasprotnik udari šibkeje {atk-} −1.', 'Silen udarec; vsi nasprotniki udarijo šibkeje {atk-} −2.'],
};
// the extra effect of every skill at stopnja 2 and at stopnja 3
const SKILL_UPS = {
  perun: ['krit vsi', 'krit omama', 'krit omama'],
  svarog: ['scit krit', 'scit ogenj', 'scit vsi'],
  mokos: ['zdravi scit', 'zdravi slabi', 'zdravi scit'],
  veles: ['krit slabi', 'krit omama', 'krit zdravi'],
  dazbog: ['krit zdravi', 'vsi krit', 'zdravi krit'],
  stribog: ['slabi krit', 'omama krit', 'slabi krit'],
  jurij: ['zdravi scit', 'zdravi slabi', 'zdravi scit'],
  klepec: ['krit omama', 'vsi krit', 'krit zdravi'],
  vida: ['slabi zdravi', 'slabi vsi', 'zdravi krit'],
};
const UP_TAG = {
  moc: ['Moč', '+25 % moči'],
  krit: ['Kritični udarec', '30 % možnosti za dvojni udarec'],
  vsi: ['Na vse', 'zadene tudi druge nasprotnike'],
  zdravi: ['Zdravljenje', 'malo pozdravi družino'],
  scit: ['Ščit', '{def+} družini'],
  omama: ['Omama', 'nasprotnika za hip omami'],
  ogenj: ['Ogenj', 'nasprotnik zagori'],
  slabi: ['Oslabitev', 'nasprotnik udari šibkeje {atk-} −1'],
};
// how many of the hero's letters fire each skill (»beseda z dvema črkama te barve«)
const LEN_INS = t => ['z eno črko', 'z dvema črkama', 's tremi črkami'][t - 1];
const rankPips = r => h('span', { class: 'rankpips', 'aria-label': `stopnja ${r} od ${MAX_RANK}` }, Array.from({ length: MAX_RANK }, (_, i) => h('i', { class: i < r ? 'on' : '' })));
// extra effects in force for hero k's skill t
const upTags = (k, t) => { const n = upsOf(S.heroes[k], t), ups = SKILL_UPS[HEROES[k].id]; return n && ups ? ups[t - 1].split(' ').slice(0, n) : []; };

// spending points: learn skill 2 after 1 and 3 after 2; raise any known skill up to stopnja 3; the last
// stopnja costs two points (Game Director, 22 Dec 2026; rankCost in src/game.js)
const canLearn = (st, t) => !!st && heroPts(st) > 0 && st.sk[t - 1] === 0 && (t === 1 || st.sk[t - 2] > 0);
const canUpgrade = (st, t) => !!st && st.sk[t - 1] > 0 && st.sk[t - 1] < MAX_RANK && heroPts(st) >= rankCost(st.sk[t - 1] + 1);
function spendPoint(k, t) {
  const st = S.heroes[k]; if (!(canLearn(st, t) || canUpgrade(st, t))) return false;
  st.sk[t - 1]++; st.pts -= rankCost(st.sk[t - 1]);
  if (st.sk[t - 1] >= MAX_RANK) achSign(HEROES[k].id, t);   // the skill's signature card (src/cards.js)
  return true;
}
const zaTocke = n => n === 1 ? '1 točko' : `${n} točki`;
const partyPoints = () => poolPts();
const TOCKE = ['točka', 'točki', 'točke', 'točk'];   // nForm (src/progression.js): 1 točka, 2 točki, 3 točke, 0 or 5 točk
// XP still needed for the next level (and its skill point); null at the top level
const xpToNext = st => st && st.lvl < MAX_LV ? lvXp()[st.lvl] - st.xp : null;

// what stopnja r adds to a skill of a hero without a reviewed kit: only the change (Game Director, 20 Nov 2026)
const upsUntil = (id, t, r) => SKILL_UPS[id][t - 1].split(' ').slice(0, r - 1);
const rankLine = (r, tag) => `moč +${r === 2 ? 20 : 40} %, učinki ${r === 2 ? '1,5' : '2'} × dlje; ${UP_TAG[tag][0].toLowerCase()}: ${UP_TAG[tag][1]}`;
// on the hero's card (src/cards.js): what the skill does at stopnja r, and what the next one changes
const skillNow = (id, t, r) => isReviewed(id) ? NOW_TEXT[id][t - 1](RK[id][t - 1], r)
  : SKILL_TEXT[id][t - 1] + (r > 1 ? ` Moč +${r === 2 ? 20 : 40} %, učinki ${r === 2 ? '1,5' : '2'} × dlje; ${upsUntil(id, t, r).map(u => UP_TAG[u][0].toLowerCase()).join(', ')}.` : '');
const skillNext = (id, t, r) => isReviewed(id) ? rankText(id, t, r) : `Moč +${r === 2 ? 20 : 40} %, učinki ${r === 2 ? '1,5' : '2'} × dlje; ${UP_TAG[upsUntil(id, t, r)[r - 2]][0].toLowerCase()}.`;

// The skills of one hero with every stopnja, read only: the window behind Veščine in the menu's Junaki. `st` is the hero's state on this journey (null: every skill shown as known,
// as in the codex outside a journey).
function skillPanel(id, st) {
  const ch = CHARS.find(c => c.id === id), ups = SKILL_UPS[id], rev = isReviewed(id), inRun = !!(S.run && st);
  const lv = t => inRun ? st.sk[t - 1] : 1;
  const head = inRun ? h('div', { class: 'sk-sum' },
    h('span', {}, h('b', {}, `Raven ${st.lvl}`), st.lvl < MAX_LV ? ` · do naslednje še ${xpToNext(st)} XP` : ' · najvišja raven'),
    h('span', { class: 'sk-pts' + (heroPts(st) ? ' on' : '') }, `Točke: ${heroPts(st)}`)) : null;
  // once for all three: what the dots mean (it used to open every skill's text)
  // the dots are the colour of the hero's letters: their place in the party on a journey (ownC), else their own colour
  const pk = inRun ? HEROES.findIndex(x => x.id === id) : -1, dotC = pk >= 0 ? ownC(pk) : ch.c;
  const legend = h('p', { class: 'sk-legend' }, h('span', { class: 'sk-dots', 'aria-hidden': 'true', style: { '--c': dotC } }, h('i'), h('i')), ' = koliko črk junakove barve ima beseda');
  return h('div', { class: 'skills' }, head, legend,
    [1, 2, 3].map(t => {
      const l = lv(t), known = l > 0, tags = rev ? [] : ups[t - 1].split(' ');
      return h('section', { class: 'sk' + (known ? ' on' : ' off'), style: { '--c': ch.c } },
        h('div', { class: 'sk-head' },
          h('span', { class: 'sk-dots', title: `beseda ${LEN_INS(t)} te barve`, 'aria-label': `veščina ${t}`, style: { '--c': dotC } }, Array.from({ length: t }, () => h('i'))),
          h('b', {}, ch.moves[t - 1]),
          h('span', { class: 'sk-state' }, known ? [`stopnja ${l}`, rankPips(l)] : 'še ni znana')),
        h('p', { class: 'sk-text' }, fxText(rev ? rankText(id, t, 1) : SKILL_TEXT[id][t - 1])),
        h('ol', { class: 'sk-ups' }, (rev ? [2, 3] : tags).map((tg, i) => h('li', { class: l >= i + 2 ? 'on' : '' },
          h('i', { 'aria-hidden': 'true' }), h('b', {}, `Stopnja ${i + 2}`), ' ', fxText(rev ? rankText(id, t, i + 2) : rankLine(i + 2, tg))))));
    }));
}

// the hero screens' "Veščine" button: the same list in a window, without spending
// more: Junaki also shows the hero's story painting and the facts about them (Zanimivosti)
function openSkillInfo(id, st, more = false) {
  if (S.bagEl) return;
  const P = BGX.characterCards[id];
  const ch = CHARS.find(c => c.id === id);
  const close = () => { ov.remove(); S.bagEl = null; S.overlayKey = null; };
  const where = st && S.run ? `Vsaka nova raven junaku prinese točko veščine. Porabi jo pri vodnjaku ali na kažipotu na koncu pokrajine.` : 'Prva veščina je znana od začetka. Točke novih ravni odklenejo drugo in tretjo ter jih dvignejo do stopnje 3; zadnja stopnja stane 2 točki.';
  const ov = h('div', { class: 'overlay', onclick: e => { if (e.target === ov) close(); } }, h('div', { class: 'dialog skilldlg', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Veščine: ${ch.name}` },
    h('h2', {}, `Veščine: ${ch.name}`),
    skillPanel(id, st),
    h('p', { class: 'muted sk-where' }, where),
    more ? h('section', { class: 'sk-more' }, h('h3', {}, 'Zanimivosti'), P ? h('img', { src: P.src, alt: P.alt }) : null, triviaOf(id)) : null,
    h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: close }, 'Zapri ', keycap('Esc')))));
  document.body.append(ov); S.bagEl = ov;
  S.overlayKey = e => { if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); close(); } };
  const b = ov.querySelector('.btn.primary'); if (b) b.focus();
}

// ------------------------------------------------------------ Veščine: spending points (wells and signposts, balance E)
// always: the well and the signpost offer Veščine even with no point to spend, so the skills, their stopnje and the
// skill cards can be looked at again there (Game Director, 29 Nov 2026); elsewhere (a god's arrival) only with points.
function trainAction(back, always = false) {
  const n = partyPoints();
  if (!n && !always) return null;
  return { train: true, always, label: n ? `Veščine · ${n} ${nForm(n, TOCKE)}` : 'Veščine',
    fn: () => go('train', { back: () => { refreshTrain(back); back(); } }) };
}
// back on the road the stop's prompt shows the points that are left (a prompt that stays after the stop is used keeps its text)
function refreshTrain(back) {
  const R = S.run; if (!R || !R.prompt) return;
  if (!R.prompt.keep) { R.prompt = null; return; }
  const old = R.prompt.actions.find(a => a.train), t = trainAction(back, !!(old && old.always));
  R.prompt.actions = R.prompt.actions.filter(a => !a.train).concat(t ? [t] : []);
}
// Veščine is the hero's own deck (Game Director, 22 and 23 Dec 2026): the points are the diamonds in its corner, and the
// button at each skill, with one or two diamonds, buys the next stopnja; so does the button on the skill's own page.
function renderTrain(arg) {
  arg = arg || S.trainArg; S.trainArg = arg;
  if (arg.sel == null) arg.sel = Math.max(0, S.heroes.findIndex(st => canGrow(st)));
  const k = clamp(arg.sel, 0, HEROES.length - 1), hr = HEROES[k], st = S.heroes[k], again = () => { mountShell(); renderTrain(arg); };
  // the deck stays where it was; a skill raised to stopnja 3 goes to its page, which turns into its card (riseCard, src/cards.js)
  const buy = t => { if (!spendPoint(k, t)) return; sfx('heal', { rate: 1.1, vol: .7 }); arg.up = t; arg.rise = st.sk[t - 1] >= MAX_RANK ? t : 0; if (arg.rise) arg.card = 's' + t; again();
    const b = SCR.querySelector(`.dk-slot.cur .dk-buy[data-t="${t}"]`); if (b) b.focus({ preventScroll: true }); };
  const deck = heroDeck(hr.id, st, { buy, at: arg.card, onAt: c => { arg.card = c; }, rise: S.revealOff ? 0 : arg.rise, up: arg.up }); arg.key = deck.key; arg.rise = arg.up = 0;
  SCR.append(belts({ cls: 'train', style: { '--c': hr.c },
    top: [h('div', { class: 'train-head' }, crumb('Nazaj na pot', () => arg.back()), h('h1', { class: 'page-h1', tabindex: '-1' }, 'Veščine')),
      HEROES.length > 1 ? h('div', { class: 'hm-tabs' }, HEROES.map((x, i) => h('button', { class: 'btn small' + (i === k ? ' on' : ''), style: { '--c': x.c }, 'aria-pressed': i === k ? 'true' : 'false', onclick: () => { arg.sel = i; arg.card = 'hero'; again(); } },
        h('i', { style: { 'background-image': `url(${SPRITES[x.id]})` } }), h('span', {}, x.name), canGrow(S.heroes[i]) ? h('span', { class: 'ptsbadge', 'aria-label': 'lahko napreduje' }, '+') : null))) : null],
    mid: h('div', { class: 'hm-body alone' }, deck.el) }));
  focusPage();
}
