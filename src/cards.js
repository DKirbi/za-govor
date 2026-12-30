// ============================================================ the hero's deck: the hero's card, the signature cards, the items
// Codex's cards as he designed them (art/previews/characters/martin-krpan/signature; the look is src/cards.css), driven by
// the game: every number and every text about a skill comes from the kits (src/progression.js, src/skills.js), never from
// the prototype. The words of folklore are in data/deck.json.
//  - the hero's card: cover, level, health, attack, experience, and the three skills with their stopnje as diamonds;
//  - a page for each skill (Game Director, 30 Dec 2026; it supersedes the note over the hero's painting and, of 23 Dec, that
//    nothing shows a skill's card before stopnja 3). Until stopnja 3 it is a plain parchment page with one side: what the
//    skill does now, what the next stopnja changes and the button that buys it. A tap on a skill's name opens it.
//    At stopnja 3 the page turns into the signature card (karta veščine): the painting comes to the front, with the name and
//    what the skill does, and the description stays on the back. That turn is played every time (RISE_MS); the first time
//    ever it is also an achievement, for good (ACHP.cards.sign). Junaki shows every card ever won;
//  - the items the party carries for the whole journey (relics), a card each (src/collection.js).
// Veščine (Game Director, 23 Dec 2026): the diamonds in the corner are the hero's points; the button at a skill, on the
// hero's card and on the skill's page, shows what its next stopnja costs, one diamond or, for stopnja 3, two. Points are
// spent only in Veščine (a well, a signpost). A price that cannot be paid opens the skill's page, which says why.
// Over a signature card's front goes the shine (src/foil.js).
const signArt = (id, t) => BGX.signCards[skillCardKey(id, t)] || null;
const hasSign = (id, t) => !!ACHP.cards.sign[skillCardKey(id, t)];
// all: the collection (Junaki), where a card once won stays open whatever the skill's stopnja is now
const signOpen = (id, t, st, all = false) => !!(S.run && st && st.sk && st.sk[t - 1] >= MAX_RANK) || ((all || !(S.run && st)) && hasSign(id, t));
const RISE_MS = 2300;   // how long a page takes to turn into its card (dkRise, src/cards.css)
// a skill has just reached stopnja 3 (spendPoint, src/skills.js)
function achSign(id, t) {
  if (!achOn() || hasSign(id, t)) return;
  const a = signAch(id, t);
  ACHP.cards.sign[skillCardKey(id, t)] = ACHP.unlocked[a.id] = Date.now(); achSave(); achGot({ a: a.id });
  setTimeout(() => signToast(id, t), S.revealOff ? 0 : RISE_MS);   // the turn is played in the deck (heroDeck, rise); the toast follows it
}
const signAch = (id, t) => ACH.achievements.find(a => a.id === signAchId(id, t));
function signToast(id, t) { const a = signAch(id, t); achToast({ kind: 'Dosežek · karta veščine', title: a.title, sub: CHARS.find(c => c.id === id).name, tier: a.tier, card: true, icon: a.icon }); }

// ---------------------------------------------------------------- Codex's ornaments, once on the page as symbols
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="dk-book" viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></symbol>
  <symbol id="dk-arrow" viewBox="0 0 24 24"><path d="m15 4-8 8 8 8"/></symbol>
  <symbol id="dk-flip" viewBox="0 0 24 24"><path d="M3 9a9.5 9.5 0 0 1 17-2l1 2m0-5v5h-5M21 15a9.5 9.5 0 0 1-17 2l-1-2m0 5v-5h5"/></symbol>
  <symbol id="dk-swords" viewBox="0 0 24 24"><path d="m15 13 6-7 1-4-4 1-6 6M9 13l-6 7m3-8 6 6M2 19l3 3m16-2L6 3l-4-1 1 4 11 10m4-4-6 6m10 1-3 3"/></symbol>
  <symbol id="dk-heart" viewBox="0 0 24 24"><path fill="var(--card-heart)" stroke="var(--card-heart-line)" d="M12 21C-10 7 6-3 12 6 18-3 34 7 12 21Z"/></symbol>
  <symbol id="dk-star" viewBox="0 0 24 24"><path fill="var(--card-star)" stroke="var(--card-star-line)" d="M12 1 15 8 23 9 17 14 19 22 12 18 5 22 7 14 1 9 9 8Z"/></symbol>
  <symbol id="dk-crown" viewBox="0 0 24 24"><path fill="var(--card-star)" stroke="var(--card-star-line)" d="M4 17 1 6 7 10 12 3 17 10 23 6 20 17ZM4 20H20"/></symbol>
  <symbol id="dk-flower" viewBox="-25 -25 50 50"><circle r="23" fill="var(--card-flower-ground)" stroke="var(--card-flower-ring)" stroke-width="2"/><g fill="var(--card-flower)" stroke="var(--card-flower-line)" stroke-width="1.3"><path d="M0 0Q-16-18 0-19Q16-18 0 0Q18-16 19 0Q18 16 0 0Q16 18 0 19Q-16 18 0 0Q-18 16-19 0Q-18-16 0 0"/></g><circle r="5" fill="var(--card-symbol-1)" stroke="var(--card-symbol-2)" stroke-width="2"/></symbol>
  <symbol id="dk-sprig" viewBox="0 0 80 20"><path fill="currentColor" d="M0 11 69 9 69 12ZM68 10Q54-6 46 3Q51 10 68 10M57 11Q43 24 37 16Q40 11 57 11M39 10Q29 0 24 6Q26 10 39 10M70 10l5-5 5 5-5 5Z"/></symbol>
  <symbol id="dk-sign" viewBox="0 0 212 54"><g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 41Q14 39 32 7Q25 23 21 36L49 4Q31 42 39 37L53 24Q49 21 43 31T52 27Q45 44 59 23L55 33Q66 19 65 26T79 13Q57 54 84 23Q75 39 90 23L86 32Q102 15 96 26T110 23M65 19L85 17M86 17l1-2"/><path d="M107 43 132 6M115 14Q163-9 122 22L112 26Q124 20 134 34T162 39M136 30 143 20 140 27Q155 13 151 25L138 44Q157 15 161 20T150 30L172 18Q163 16 160 27T172 20Q164 36 181 17L175 27Q194 8 187 20T208 12M26 50Q89 35 196 31"/></g></symbol>
</defs></svg>`);
const dkEl = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const dkUse = (id, cls = 'dk-ic') => dkEl(`<svg class="${cls}" aria-hidden="true"><use href="#dk-${id}"/></svg>`);
const dkOrn = (text, tag = null) => h('div', { class: 'dk-orn' }, dkUse('sprig', 'dk-leaf'), text, tag, dkUse('sprig', 'dk-leaf'));
// a name on one line whatever its length: the type gets smaller with it
const dkTitle = name => h('b', { class: 'dk-title', style: { '--fs': Math.min(9.6, 143 / name.length).toFixed(2) + 'cqw' } }, name);
const dkCorners = () => [0, 1, 2, 3].map(n => dkUse('flower', 'dk-flower f' + n)).concat(h('div', { class: 'dk-sheen', 'aria-hidden': 'true' }));
const dkVine = () => dkEl(`<svg class="dk-vine" viewBox="0 0 320 480" aria-hidden="true">${['', 'translate(320 0) scale(-1 1)', 'translate(0 480) scale(1 -1)', 'translate(320 480) scale(-1 -1)'].map(t => `<g transform="${t}" fill="currentColor">
  <path d="M22 14Q46 23 72 13Q44 16 22 14M13 21Q26 43 13 78Q17 52 13 21M26 16Q38 28 45 21Q36 18 26 16M17 25Q29 36 21 45Q18 37 17 25"/><path d="M72 14l5-3 5 3-5 3ZM14 78l3 5-3 5-3-5Z"/><path stroke="currentColor" fill="none" stroke-width="1" d="M7 96v132m0 23v133M96 7h51"/><path d="m7 231 3 9-3 9-3-9ZM151 7l9-3v6Z"/></g>`).join('')}</svg>`);
const DK = BGX.deck, heroDk = id => DK.heroes[id], heroCover = id => BGX.covers[id] || null;
const skillIcon = (id, t) => h('img', { class: 'dk-prop', src: heroDk(id).skills[t - 1].icon, alt: '', draggable: 'false' });
const gem = k => h('img', { class: 'dk-gem g-' + k, src: DK.level[k], alt: '', draggable: 'false' });
const gems = n => Array.from({ length: n }, () => gem('next'));   // the green diamond is a point; the golden ones are stopnje
const stopnja = l => l ? `stopnja ${l}` : 'še ni znana';
const levelGems = l => h('span', { class: 'dk-level' }, h('span', { class: 'sr-only' }, stopnja(l)), [1, 2, 3].map(n => gem(n <= l ? 'rank-' + n : 'empty')));
const DK_INK = ['var(--skillcard-ground-1)', 'var(--skillcard-ground-2)', 'var(--skillcard-ground-3)'];   // the three signature plates

// ---------------------------------------------------------------- a skill's next stopnja
const triviaOf = id => (LORE[id].trivia || LORE[id].story || []).map(p => h('p', {}, p));
const moveOf = (id, t) => CHARS.find(c => c.id === id).moves[t - 1];
// what it costs and what stands in its way (null: it can be bought); buy is given only in Veščine
function nextStep(id, t, st, buy) {
  const l = st.sk[t - 1]; if (l >= MAX_RANK) return null;
  const cost = rankCost(l + 1), short = cost - heroPts(st);
  const why = !l && t > 1 && !st.sk[t - 2] ? `Najprej se nauči: ${moveOf(id, t - 1)}.` : short > 0 ? `Manjka${short === 2 ? 'ta' : ''} še ${short} ${nForm(short, TOCKE)} veščin.` : !buy ? 'Točke porabiš pri vodnjaku ali na kažipotu.' : null;
  return { l, cost, why };
}
// the button at a skill: the price in diamonds. When the step cannot be bought here and now it opens the skill's page, which says why
function stepBtn(id, t, st, buy, page) {
  const N = nextStep(id, t, st, buy); if (!N) return null;
  const price = `${N.cost} ${nForm(N.cost, TOCKE)}`, can = !N.why;
  return h('button', { class: 'dk-buy' + (can ? ' on' : ''), 'data-t': t, 'aria-label': can ? `${moveOf(id, t)}: ${N.l ? `nadgradi na stopnjo ${N.l + 1}` : 'nauči se'}, ${price}` : `${moveOf(id, t)}: naslednja stopnja, ${price}. ${N.why}`,
    onclick: () => can ? buy(t) : page(t) }, h('span', { class: 'dk-cost', 'aria-hidden': 'true' }, gems(N.cost)));
}

// ---------------------------------------------------------------- the faces, shared by the deck and the full-screen card
const stat = (label, icon, ...v) => h('div', {}, h('small', {}, label), h('b', {}, icon ? dkUse(icon) : null, v));
function heroStats(id, st) {
  const inRun = !!(S.run && st && st.sk);
  if (!inRun) return [stat('Zdravje', 'heart', HERO_HP[id] || 28), stat('Vloga', null, roleName(id, heroF(id)))];
  return [stat('Raven', 'crown', st.lvl), stat('Zdravje', 'heart', st.down ? 'obležal' : `${st.hp}/${st.maxHp}`), stat('Napad', 'swords', `+${Math.round((lvAtk(st.lvl) - 1) * 100)} %`),
    stat('Izkušnje', 'star', st.lvl < MAX_LV ? `${st.xp}/${lvXp()[st.lvl]}` : st.xp)];
}
const storyFace = (icon, kind, name, body, id) => h('div', { class: 'dk-f dk-story' }, h('div', { class: 'dk-text' }, icon, kind ? dkOrn(kind) : null, dkTitle(name), body,
  !id ? null : id === 'krpan' ? dkUse('sign', 'dk-auto') : h('div', { class: 'dk-auto signed', style: { '--fs': Math.min(9, 115 / CHARS.find(c => c.id === id).name.length).toFixed(2) + 'cqw' } }, CHARS.find(c => c.id === id).name)), dkCorners());
// deck: { to(t): opens the page of a skill, buy, own }; without it (a card over the whole screen) there is nothing to press on the card
function heroFaces(id, st, deck = null) {
  const ch = CHARS.find(c => c.id === id), D = heroDk(id), P = heroCover(id), inRun = !!(S.run && st && st.sk);
  const front = h('div', { class: 'dk-f dk-hero' },
    h('div', { class: 'dk-over' }, h('div', { class: 'dk-pic' }, P ? h('img', { src: P.src, alt: ch.name, draggable: 'false' }) : null),
      h('div', { class: 'dk-name' }, dkOrn(D.subtitle, isGod(id) ? h('span', { class: 'dk-god' }, heroF(id) ? 'boginja' : 'bog') : null), dkTitle(ch.name))),
    h('div', { class: 'dk-stats' }, heroStats(id, st)), dkOrn('Veščine'),
    h('div', { class: 'dk-skills' }, ch.moves.map((m, i) => { const t = i + 1, l = inRun ? st.sk[i] : 0;
      // outside a journey there are no stopnje to show
      const row = [skillIcon(id, t), h('b', { style: { '--fs': Math.min(4.5, 72 / m.length).toFixed(2) + 'cqw' } }, m), inRun ? levelGems(l) : null];
      const price = deck && deck.own ? stepBtn(id, t, st, deck.buy, deck.to) : null;
      return h('div', { class: 'dk-skill' + (inRun && !l ? ' off' : '') }, deck ? h('button', { class: 'dk-row', 'aria-label': `${m}: odpri veščino`, onclick: () => deck.to(t) }, row) : h('div', { class: 'dk-row' }, row),
        !deck ? null : price || h('button', { class: 'dk-buy go', tabindex: '-1', 'aria-hidden': 'true', onclick: () => deck.to(t) }, dkUse('arrow'))); })),
    dkCorners());
  return [front, storyFace(dkUse('flower', 'dk-prop'), D.subtitle, ch.name, [h('p', {}, D.bio), dkOrn('Iz pripovedk'), h('p', {}, D.lore)], id)];
}
// a skill's page until its card is won: the same places as the back of the card (signFaces), so the description stays where it
// was when the painting comes: icon, name, what it does now; under it the next stopnja and its button; the diamonds at the foot.
function skillPage(id, t, st, { own, buy }) {
  const inRun = !!(S.run && st && st.sk), l = inRun ? st.sk[t - 1] : 0, N = own ? nextStep(id, t, st, buy) : null;
  const text = inRun ? skillNow(id, t, l || 1) : LORE[id].skills[t - 1].text, long = text.length > 100 ? 4.5 : text.length > 60 ? 5 : 5.6;
  const price = N ? `${N.cost} ${nForm(N.cost, TOCKE)}` : '', act = N ? (N.l ? `Nadgradi na stopnjo ${N.l + 1}` : 'Nauči se') : '';
  return h('div', { class: 'dk-f dk-story dk-page', style: { '--ink': DK_INK[t - 1] } }, h('div', { class: 'dk-text' },
    skillIcon(id, t), dkOrn('Veščina'), dkTitle(moveOf(id, t)),
    h('p', { class: 'dk-effect', style: { '--fs': long + 'cqw' } }, fxText(text)), lettersLine(t, dotOf(id)),
    N ? h('div', { class: 'dk-next' },
      N.l ? h('p', { class: 'dk-then' }, h('b', {}, `Stopnja ${N.l + 1}`), ' ', fxText(skillNext(id, t, N.l + 1))) : null,
      N.why ? h('p', { class: 'dk-why' }, N.why)
        : h('button', { class: 'dk-buy on dk-up', 'data-t': t, 'aria-label': `${moveOf(id, t)}: ${act.toLowerCase()}, ${price}`, onclick: () => buy(t) }, h('span', {}, act), h('span', { class: 'dk-cost', 'aria-hidden': 'true' }, gems(N.cost)))) : null),
    inRun ? levelGems(l) : null, dkCorners());
}
// one line for the plate of a signature card: the skill at stopnja 3. *bold*, | a new line. The reviewed heroes' numbers come from their kits.
const val3 = (id, t, k) => v3(RK[id][t - 1][k], MAX_RANK);
const SIGN_LINE = {
  krpan: [() => `Nasprotniku zada|*${tock(val3('krpan', 1, 'dmg'))} škode*.`, () => `Enemu zada *${tock(val3('krpan', 2, 'dmg'))} škode*,|dvema pa po *${val3('krpan', 2, 'dmg') / 2}*.`, () => `Zada *${tock(val3('krpan', 3, 'dmg'))} škode*.|Rana krvavi *${secs(val3('krpan', 3, 'bleed'))}*.`],
  kurent: [() => `Zada *${tock(val3('kurent', 1, 'dmg'))} škode* in napad|zadrži za *${secs(val3('kurent', 1, 'delay'))}*.`, () => `Zadene *${foesAcc(val3('kurent', 2, 'foes'))}*|in jim *oslabi udarec*.`, () => `Zadene *vse* in njihov napad|zadrži za *${secs(val3('kurent', 3, 'delay'))}*.`],
  matjaz: [() => `Zada *${tock(val3('matjaz', 1, 'dmg'))} škode*|in *varuje družino*.`, () => `Naslednji udarec vsakega|junaka je močnejši za *${val3('matjaz', 2, 'bonus')}*.`, () => `*Obudi padle* in zadene|vse nasprotnike za *${val3('matjaz', 3, 'dmg')}*.`],
  kresnik: [() => `Zada *${tock(val3('kresnik', 1, 'dmg'))} škode*.|Nasprotnik gori *${secs(val3('kresnik', 1, 'burn'))}*.`, () => `Strela preskoči na soseda.|Zada *${val3('kresnik', 2, 'dmg')}* in *${val3('kresnik', 2, 'chain')}* točk škode.`, () => `Ob rani povrne *${Math.round(val3('kresnik', 3, 'back') * 100)} %* škode|in prinese *zlatnike*.`],
  erazem: [() => `Z mečem zada|*${tock(val3('erazem', 1, 'dmg'))} škode*.`, () => `Zada *${tock(val3('erazem', 2, 'dmg'))} škode* in|zdravi *sosednja junaka*.`, () => `S sosedom se *izmakne*,|nato *udari nazaj*.`],
  ajda: [() => `Z lučajem skal zadene|*vse nasprotnike* za *${val3('ajda', 1, 'dmg')}*.`, () => `Prestreže *${num(val3('ajda', 2, 'charges'))} napade*|in utrpi *pol škode*.`, () => `Okamni *${foesAcc(val3('ajda', 3, 'foes'))}*|za *${val3('ajda', 3, 'rounds')} napada*.`],
  jurij: ['Zadene, *zdravi družino*|in ji da *ščit*.', 'Zdravi družino in|*odklene črke*.', 'Enkrat na poti|*obudi junaka*.'],
  klepec: ['Udari nasprotnika in ga|za hip *omami*.', 'Zamah z drevesom zadene|*vse nasprotnike*.', 'Po vsakem udarcu pridobi|*12 % moči*, do *60 %*.'],
  vida: ['Oslabi naslednji napad|in *zdravi družino*.', 'Zadene *vse nasprotnike*|in *oslabi* njihov udarec.', 'Silen udarec *oslabi vse*|in *zdravi družino*.'],
  perun: ['Blisk zadene|*vse nasprotnike*.', 'Močan udar strele|za hip *omami*.', 'Strela preskoči na|*vse nasprotnike*.'],
  svarog: ['Udari s kladivom in|okrepi *ščit družine*.', 'Okrepi *ščit družine*|in *zažge* nasprotnika.', 'Zadene *vse nasprotnike*|in skuje *velik ščit*.'],
  mokos: ['Zdravi ranjene in|okrepi *ščit družine*.', 'Zdravi, *odklene črke*|in prebudi speče.', 'Enkrat v bitki|*obudi junaka*.'],
  veles: ['Kačji pik *zastrupi*|in *oslabi* nasprotnika.', 'Šapa *omami*,|kača *zastrupi*.', 'Korenine zadenejo in|*zastrupijo vse*.'],
  dazbog: ['Žarek zadene nasprotnika|in *zdravi družino*.', 'Naslednja beseda ima|*50 % več moči*.', 'Naslednja beseda udari|z *dvojno močjo*.'],
  stribog: ['Sapica zadene *vse*|in *oslabi* udarec.', 'Burja zadene *vse*|in za hip *omami*.', 'Zadene *vse nasprotnike*|in *očisti mrežo*.'],
};
const signLine = (id, t) => { const x = SIGN_LINE[id][t - 1], s = typeof x === 'function' ? x() : x;
  return s.split('|').map((line, i) => [i ? h('br') : null, line.split('*').map((p, k) => k % 2 ? h('b', {}, p) : p)]); };
// how many of the hero's letters a word needs for the skill
const lettersLine = (t, dot) => h('span', { class: 'dk-letters' }, h('span', { class: 'dk-dots', 'aria-hidden': 'true', style: { '--dot': dot } }, Array.from({ length: t }, () => h('i'))), `beseda ${LEN_INS(t)} te barve`);
const dotOf = id => { const k = S.run ? HEROES.findIndex(x => x.id === id) : -1; return k >= 0 ? ownC(k) : CHARS.find(c => c.id === id).c; };
// Keep the short credit on the parchment. A native dialog holds the longer note and links
// outside the rotating card, with its own focus and Escape handling.
function skillSource(skill) {
  const show = e => {
    e.stopPropagation();   // the full-screen viewer flips on click
    const dialog = h('dialog', { class: 'dk-sources', 'aria-label': 'Viri · ' + skill.name,
      onkeydown: ev => ev.stopPropagation(), onclose: () => dialog.remove() },
      h('h2', {}, skill.name), h('p', {}, skill.sourceNote), h('h3', {}, 'Viri'),
      h('ul', {}, skill.sources.map(s => h('li', {}, extLink(s.url, s.title)))),
      h('button', { class: 'dk-btn', autofocus: true, onclick: () => dialog.close() }, 'Zapri'));
    document.body.append(dialog);
    dialog.showModal();
  };
  return h('button', { class: 'dk-source', 'aria-haspopup': 'dialog', 'aria-label': 'Viri · ' + skill.sourceLine,
    onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }, onclick: show },
    dkUse('book'), h('span', {}, skill.sourceLine));
}
function signFaces(id, t) {
  const ch = CHARS.find(c => c.id === id), name = ch.moves[t - 1], P = signArt(id, t), ink = { '--ink': DK_INK[t - 1] };
  // the back (Game Director, 23 Dec 2026): the effect large, the skill's story in italics, the three diamonds of stopnja 3 at the
  // bottom; its numbers stand on the plate in front
  const text = LORE[id].skills[t - 1].text, skill = heroDk(id).skills[t - 1];
  const back = storyFace(skillIcon(id, t), 'Karta veščine', name, [h('p', { class: 'dk-effect', style: { '--fs': (text.length > 100 ? 4.8 : text.length > 60 ? 5.3 : 6) + 'cqw' } }, text), lettersLine(t, dotOf(id)), dkOrn(), h('p', { class: 'dk-lore' }, skill.story), skillSource(skill)], id);
  back.append(levelGems(MAX_RANK));
  back.classList.add('sign'); back.style.setProperty('--ink', DK_INK[t - 1]);
  return [h('div', { class: 'dk-f sign', style: ink },
    h('div', { class: 'dk-art' }, P ? [h('img', { src: P.src, alt: `${name} — ${ch.name}`, draggable: 'false' }), foilEl(id, t)] : null),
    h('div', { class: 'dk-plate' }, h('span', { class: 'dk-seal', 'aria-hidden': 'true' }, skillIcon(id, t)), dkTitle(name), h('p', {}, signLine(id, t))), dkVine(), dkCorners()), back];
}
// ---------------------------------------------------------------- the deck on the hero screens
// The small cards on top: the hero, a line, then the signature cards won and the items the party carries; a hero with no
// other card has no row. In the corner the hero's points. A swipe, ← →, the side buttons or the small cards go through the deck; a tap on the card, Space or Obrni
// karto turns it. Every card is the same size, so nothing on the screen moves.
const partyRelics = id => S.run && HEROES.some(x => x.id === id) ? S.run.relics.filter(r => ITEMS[r] && COLL.art[r]) : [];
// rise: the skill that has just reached stopnja 3, up: the one that has just gone up a stopnja (Veščine, src/skills.js)
function heroDeck(id, st, { all = false, buy = null, info = null, at = 'hero', onAt = null, rise = 0, up = 0 } = {}) {
  const ch = CHARS.find(c => c.id === id), own = !!(S.run && st && st.sk && HEROES.some(x => x.id === id));
  // the cards: { key, name, label, pic, faces }; a skill's page has one face
  const cards = [{ key: 'hero', name: ch.name, label: `${ch.name}, karta junaka`, pic: heroCover(id), faces: () => heroFaces(id, st, { buy, own, to: t => to(cards.findIndex(c => c.key === 's' + t)) }) },
    ...[1, 2, 3].map(t => { const name = ch.moves[t - 1];
      return signOpen(id, t, st, all) ? { key: 's' + t, cls: ' sign', name, label: `${name}, karta veščine`, pic: signArt(id, t), faces: () => signFaces(id, t) }
        : { key: 's' + t, cls: ' leaf', name, label: `${name}, veščina`, icon: () => skillIcon(id, t), faces: () => [skillPage(id, t, st, { own, buy })] }; }),
    ...partyRelics(id).map(r => ({ key: r, cls: ' item', name: ITEMS[r].name, label: `${ITEMS[r].name}, predmet družine`, pic: COLL.art[r], faces: () => itemFaces(r) }))];
  const n = cards.length, turned = cards.map(() => false);
  let cur = Math.max(0, cards.findIndex(c => c.key === at)), from = null, moved = 0;
  const slots = cards.map(c => { const F = c.faces(); return h('div', { class: 'dk-slot', 'data-card': c.key }, h('div', { class: 'dk-in' }, h('div', { class: 'dk-face' }, F[0]), F[1] ? h('div', { class: 'dk-face dk-back' }, F[1]) : null)); });
  const twoSided = i => !!slots[i].querySelector('.dk-back');
  const tabs = cards.map((c, i) => h('button', { class: 'dk-tab' + (c.cls || ' hero'), role: 'tab', style: i ? null : { '--x': heroDk(id).x + '%' }, title: c.name, 'aria-label': c.label, onclick: () => to(i) }, c.icon ? c.icon() : c.pic ? h('img', { src: c.pic.src, alt: '', draggable: 'false' }) : null));
  const deck = h('div', { class: 'dk-deck' }, slots);
  const pts = own ? heroPts(st) : 0;
  const purse = own ? h('div', { class: 'dk-pts' + (pts ? ' on' : ''), role: 'img', 'aria-label': `Točke veščin: ${pts}`, title: 'Točke veščin' }, h('b', {}, pts), gem('next')) : null;
  const go = (d, label) => h('button', { class: 'dk-btn dk-go' + (d > 0 ? ' fwd' : ''), 'aria-label': label, onclick: () => to(cur + d) }, dkUse('arrow'));
  const prev = go(-1, 'Prejšnja karta'), next = go(1, 'Naslednja karta');
  const flip = h('button', { class: 'dk-btn dk-flip', 'aria-pressed': 'false', onclick: () => turn() }, dkUse('flip'), h('span', {}, 'Obrni karto'));
  const place = (dx = 0) => {
    const w = slots[0].offsetWidth || 1, room = (deck.clientWidth - w) / 2, near = Math.max(12, Math.min(.34 * w, room - 14)), wide = room > 90;
    slots.forEach((e, c) => { const d = c - cur + dx / w, a = Math.abs(d), k = Math.min(1, a), s = Math.sign(d), more = Math.max(0, a - 1);
      const x = c === cur && dx ? dx : s * (k * near + more * (wide ? 26 : 9));
      e.style.transform = `translateX(${x}px) scale(${1 - k * .09 - more * .07}) rotate(${s * (k * (wide ? 4 : 1.6) + more * 2.4)}deg)`;
      e.style.visibility = a > 2.4 ? 'hidden' : '';
      e.style.zIndex = 10 - Math.round(a * 2); e.style.filter = c === cur ? '' : `brightness(${Math.max(.4, .64 - .16 * more)}) saturate(.85)`;
      e.inert = c !== cur; e.classList.toggle('cur', c === cur); e.classList.toggle('turned', turned[c]); [...e.querySelectorAll('.dk-face')].forEach((f, i) => { f.inert = !!i !== turned[c]; }); });
    tabs.forEach((b, c) => { b.setAttribute('aria-selected', String(c === cur)); b.tabIndex = c === cur ? 0 : -1; });
    foilStart();
    prev.disabled = cur === 0; next.disabled = cur === n - 1; flip.disabled = !twoSided(cur); flip.setAttribute('aria-pressed', String(turned[cur]));
  };
  const to = c => { c = clamp(c, 0, n - 1); if (c !== cur) { cur = c; sfx('sel', { rate: .9 + Math.min(c, 4) * .08, vol: .5 }); if (onAt) onAt(cards[c].key); const b = tabs[c], row = b.parentNode; if (row) row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); } dark(); place(); };
  const turn = () => { if (!twoSided(cur)) return; turned[cur] = !turned[cur]; sfx('sel', { rate: turned[cur] ? 1.2 : .8 }); dark(); place(); };
  // a mouse over the card tilts it and moves the light on it (Codex); a finger does not
  const rising = () => deck.classList.contains('rising');
  const dark = () => { deck.classList.remove('lit'); ['--tx', '--ty'].forEach(v => deck.style.removeProperty(v)); };
  const light = e => { if (e.pointerType !== 'mouse' || from || !bgMotion()) return; const r = slots[cur].getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return dark();
    Object.entries({ '--tx': (.5 - y) * 9 + 'deg', '--ty': (x - .5) * 12 + 'deg', '--lx': x * 100 + '%', '--ly': y * 100 + '%', '--sweep': (x * .59 + y * .41) * 100 + '%' }).forEach(([k, v]) => deck.style.setProperty(k, v)); deck.classList.add('lit'); };
  deck.addEventListener('pointerdown', e => { if (e.button || rising()) return; from = [e.clientX, e.clientY]; moved = 0; });
  deck.addEventListener('pointermove', e => { light(e); if (!from) return; moved = e.clientX - from[0]; if (Math.abs(moved) > 8) {
    // captured only once it is a swipe, so a tap still reaches a button on the card
    if (!deck.classList.contains('drag')) { dark(); deck.classList.add('drag'); try { deck.setPointerCapture(e.pointerId); } catch (err) { /* a synthetic pointer */ } }
    place((cur === 0 && moved > 0) || (cur === n - 1 && moved < 0) ? moved * .25 : moved); } });
  const end = (e, ok) => { if (!from) return; const y = Math.abs(e.clientY - from[1]); from = null; deck.classList.remove('drag');
    if (ok && Math.abs(moved) > 45) return to(cur + (moved < 0 ? 1 : -1));
    if (e.target.closest && e.target.closest('button')) return place();
    if (ok && Math.abs(moved) < 9 && y < 9) { const r = slots[cur].getBoundingClientRect(); return e.clientX < r.left ? to(cur - 1) : e.clientX > r.right ? to(cur + 1) : turn(); }
    place(); };
  deck.addEventListener('pointerup', e => end(e, true)); deck.addEventListener('pointercancel', e => end(e, false)); deck.addEventListener('pointerleave', e => { dark(); end(e, true); });
  // the first placing, once the deck has its size, is not a movement
  place(); deck.classList.add('still');
  new ResizeObserver(() => { place(); requestAnimationFrame(() => deck.classList.remove('still')); }).observe(deck);
  // a stopnja more: its diamond pops, on the hero's card and on the skill's page
  if (up) deck.querySelectorAll(`.dk-slot[data-card="s${up}"] .dk-level, .dk-hero .dk-skill:nth-child(${up}) .dk-level`).forEach(g => { const x = [...g.querySelectorAll('.dk-gem:not(.g-empty)')].pop(); if (x) x.classList.add('gained'); });
  if (rise) riseCard(deck, slots[cards.findIndex(c => c.key === 's' + rise)]);
  const row = h('div', { class: 'dk-tabs', role: 'tablist', 'aria-label': `Karte: ${ch.name}` }, n > 1 ? [tabs[0], h('i', { class: 'dk-sep', role: 'presentation' }), tabs.slice(1)] : null);
  return { el: h('div', { class: 'hm-card' }, h('div', { class: 'dk-head' }, row, purse), deck, h('div', { class: 'hm-actions' + (info ? ' more' : '') }, n > 1 ? [prev, flip, next] : flip, info)),
    key: e => { if (rising()) return false; const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) to(cur + d); else if (e.key === ' ' && !(e.target && e.target.closest && e.target.closest('.dk-buy, .dk-row'))) turn(); else return false; e.preventDefault(); return true; } };
}

// The page becomes the card (Game Director, 30 Dec 2026: "a bigger transition"): the description trembles as light gathers behind
// it, the card turns over in a burst of light and sparks, and the painting is in front. The description is now its back.
function riseCard(deck, slot) {
  const sparks = Array.from({ length: 16 }, (_, i) => { const a = (i * 137.5) % 360, far = 62 + (i * 29) % 46; return h('i', { style: { '--a': a + 'deg', '--far': far + 'cqh', '--late': (i % 5) * .05 + 's', '--big': 1 + (i % 3) * .5 } }); });
  slot.classList.add('rise'); deck.classList.add('rising');
  slot.prepend(h('div', { class: 'dk-rays', 'aria-hidden': 'true' }));
  slot.append(h('div', { class: 'dk-burst', 'aria-hidden': 'true' }, sparks));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => { if (slot.isConnected) { chorus(); buzz([20, 40, 60]); } }, calm ? 0 : RISE_MS * .4);
  setTimeout(() => { slot.classList.remove('rise'); deck.classList.remove('rising'); slot.querySelectorAll('.dk-rays, .dk-burst').forEach(e => e.remove()); }, calm ? 300 : RISE_MS);
}

// ---------------------------------------------------------------- one card over the whole screen (cardViewer, src/achievements.js)
function openHeroCard(id, opt = {}) {
  const ch = CHARS.find(c => c.id === id), k = S.run ? HEROES.findIndex(x => x.id === id) : -1, F = heroFaces(id, k >= 0 ? S.heroes[k] : null);
  const what = isGod(id) ? (heroF(id) ? 'boginja' : 'bog') : heroF(id) ? 'junakinja' : 'junak';
  return cardViewer({ label: ch.name, reveal: !!opt.reveal, onClose: opt.onClose, blocks: true, tone: 'port-cv hero-cv', kicker: opt.reveal ? `Prvo srečanje · ${what}` : `Karta junaka · ${ch.name}`, front: F[0], back: F[1] });
}
function openSignCard(id, t, opt = {}) {
  const ch = CHARS.find(c => c.id === id), F = signFaces(id, t);
  setTimeout(foilStart, 0);
  return cardViewer({ label: `${ch.moves[t - 1]} (${ch.name})`, reveal: !!opt.reveal, onClose: opt.onClose, blocks: true, tone: 'port-cv sign-cv', kicker: opt.reveal ? 'Nova karta veščine' : `Karta veščine · ${ch.name}`, front: F[0], back: F[1] });
}
