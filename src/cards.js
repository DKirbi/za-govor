// Portrait faces and carousel from main (d3ad1f4). The pack supplies only earned cards.
// This branch also has heroes that predate a painted cover. Use their existing art and lore.
const signArt = (id, t) => BGX.signCards[skillCardKey(id, t)] || null;
// ---------------------------------------------------------------- Codex's ornaments, once on the page as symbols
document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="dk-book" viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></symbol>
  <symbol id="dk-arrow" viewBox="0 0 24 24"><path d="m15 4-8 8 8 8"/></symbol>
  <symbol id="dk-flip" viewBox="0 0 24 24"><path d="M3 9a9.5 9.5 0 0 1 17-2l1 2m0-5v5h-5M21 15a9.5 9.5 0 0 1-17 2l-1-2m0 5v-5h5"/></symbol>
  <symbol id="dk-swords" viewBox="0 0 24 24"><path d="m15 13 6-7 1-4-4 1-6 6M9 13l-6 7m3-8 6 6M2 19l3 3m16-2L6 3l-4-1 1 4 11 10m4-4-6 6m10 1-3 3"/></symbol>
  <symbol id="dk-heart" viewBox="0 0 24 24"><path fill="#b63428" stroke="#81291d" d="M12 21C-10 7 6-3 12 6 18-3 34 7 12 21Z"/></symbol>
  <symbol id="dk-star" viewBox="0 0 24 24"><path fill="#e69f2f" stroke="#8a491a" d="M12 1 15 8 23 9 17 14 19 22 12 18 5 22 7 14 1 9 9 8Z"/></symbol>
  <symbol id="dk-crown" viewBox="0 0 24 24"><path fill="#e69f2f" stroke="#8a491a" d="M4 17 1 6 7 10 12 3 17 10 23 6 20 17ZM4 20H20"/></symbol>
  <symbol id="dk-flower" viewBox="-25 -25 50 50"><circle r="23" fill="#632221" stroke="#edb956" stroke-width="2"/><g fill="#e55433" stroke="#ffdc82" stroke-width="1.3"><path d="M0 0Q-16-18 0-19Q16-18 0 0Q18-16 19 0Q18 16 0 0Q16 18 0 19Q-16 18 0 0Q-18 16-19 0Q-18-16 0 0"/></g><circle r="5" fill="#ffe793" stroke="#682b13" stroke-width="2"/></symbol>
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
const DK = BGX.deck;
const heroCover = id => BGX.covers[id] || BGX.characterCards[id];
// Heroes introduced on this branch have a two-frame sprite but no cover on main yet.
function deckPortrait(id) {
  return h('span', { class: 'dk-portrait', 'aria-hidden': 'true' },
    h('i', { style: { 'background-image': `url(${SPRITES[id]})` } }));
}
function heroDk(id) {
  if (DK.heroes[id]) return DK.heroes[id];
  const ch = CHARS.find(c => c.id === id), lore = LORE[id] || {};
  const [bio, detail] = lore.trivia || lore.story || [];
  return { subtitle: ch.sub.split(' · ')[0], x: 50, bio: bio || ch.sub, lore: detail, skills: [] };
}
function skillIcon(id, t) {
  const src = heroDk(id).skills[t - 1]?.icon;
  return src ? h('img', { class: 'dk-prop', src, alt: '', draggable: 'false' }) : dkUse('flower', 'dk-prop');
}
const gem = k => h('img', { class: 'dk-gem g-' + k, src: DK.level[k], alt: '', draggable: 'false' });
const gems = n => Array.from({ length: n }, () => gem('next'));   // the green diamond is a point; the golden ones are stopnje
const stopnja = l => l ? `stopnja ${l}` : 'še ni znana';
const levelGems = l => h('span', { class: 'dk-level' }, h('span', { class: 'sr-only' }, stopnja(l)), [1, 2, 3].map(n => gem(n <= l ? 'rank-' + n : 'empty')));
const DK_INK = ['#143e33', '#713022', '#14274c'];   // the three signature plates

const moveOf = (id, t) => CHARS.find(c => c.id === id).moves[t - 1];
// ---------------------------------------------------------------- the faces, shared by the deck and the full-screen card
const stat = (label, icon, ...v) => h('div', {}, h('small', {}, label), h('b', {}, icon ? dkUse(icon) : null, v));
function heroStats(id, st) {
  const inRun = !!(S.run && st && st.sk);
  if (!inRun) return [stat('Zdravje', 'heart', HERO_HP[id] || 28), stat('Vloga', null, roleName(id, heroF(id)))];
  return [stat('Raven', 'crown', st.lvl), stat('Zdravje', 'heart', st.down ? 'obležal' : `${st.hp}/${st.maxHp}`), stat('Napad', 'swords', `+${Math.round((lvAtk(st.lvl) - 1) * 100)} %`),
    stat('Izkušnje', 'star', st.lvl < MAX_LV ? `${st.xp}/${LV_XP[st.lvl]}` : st.xp)];
}
const storyFace = (icon, kind, name, body, id) => h('div', { class: 'dk-f dk-story' }, h('div', { class: 'dk-text' }, icon, kind ? dkOrn(kind) : null, dkTitle(name), body,
  !id ? null : id === 'krpan' ? dkUse('sign', 'dk-auto') : h('div', { class: 'dk-auto signed', style: { '--fs': Math.min(9, 115 / CHARS.find(c => c.id === id).name.length).toFixed(2) + 'cqw' } }, CHARS.find(c => c.id === id).name)), dkCorners());
function skillNote(id, t, st) {
  const rank = st?.sk?.[t - 1] || 1;
  const text = isReviewed(id) ? fxText(rankText(id, t, rank)) : skillCardText(id, t);
  return [h('span', { class: 'dk-nh' }, moveOf(id, t), lettersLine(t, dotOf(id))), h('span', { class: 'dk-now' }, text)];
}
function heroFaces(id, st, deck) {
  const ch = CHARS.find(c => c.id === id), D = heroDk(id), P = heroCover(id), inRun = !!(S.run && st && st.sk);
  let shown = 0; const rows = [], note = h('button', { class: 'dk-note', 'aria-live': 'polite', hidden: true, onclick: () => tell(0) });
  const tell = t => { shown = t === shown ? 0 : t; note.hidden = !shown; note.replaceChildren(...(shown ? skillNote(id, shown, st).filter(Boolean) : []));
    rows.forEach((r, i) => { if (r.hasAttribute('aria-expanded')) r.setAttribute('aria-expanded', String(i + 1 === shown)); }); };
  const front = h('div', { class: 'dk-f dk-hero' },
    h('div', { class: 'dk-over' }, h('div', { class: 'dk-pic' }, P ? h('img', { src: P.src, alt: ch.name, draggable: 'false' }) : deckPortrait(id)),
      h('div', { class: 'dk-name' }, dkOrn(D.subtitle, isGod(id) ? h('span', { class: 'dk-god' }, heroF(id) ? 'boginja' : 'bog') : null), dkTitle(ch.name)), note),
    h('div', { class: 'dk-stats' }, heroStats(id, st)), dkOrn('Veščine'),
    h('div', { class: 'dk-skills' }, ch.moves.map((m, i) => { const t = i + 1, l = inRun ? st.sk[i] : 0, won = deck.has(t);
      // outside a journey there are no stopnje to show
      const row = [skillIcon(id, t), h('b', { style: { '--fs': Math.min(4.5, 72 / m.length).toFixed(2) + 'cqw' } }, m), inRun ? levelGems(l) : null];
      const el = won ? h('button', { class: 'dk-row', 'aria-label': `${m}, karta veščine`, onclick: () => deck.to(t) }, row)
        : h('button', { class: 'dk-row', 'aria-expanded': 'false', onclick: () => tell(t) }, row); rows.push(el);
      return h('div', { class: 'dk-skill' + (inRun && !l ? ' off' : '') }, el, won ? h('button', { class: 'dk-buy go', tabindex: '-1', 'aria-hidden': 'true', onclick: () => deck.to(t) }, dkUse('arrow'))
        : null); })),
    dkCorners());
  return [front, storyFace(dkUse('flower', 'dk-prop'), D.subtitle, ch.name, [h('p', {}, D.bio), D.lore && dkOrn('Iz pripovedk'), D.lore && h('p', {}, D.lore)], id)];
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
    e.currentTarget.closest('.pack-cards').append(dialog);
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
  const text = LORE[id]?.skills?.[t - 1]?.text || skillCardText(id, t), skill = heroDk(id).skills[t - 1];
  const back = storyFace(skillIcon(id, t), 'Karta veščine', name, [h('p', { class: 'dk-effect', style: { '--fs': (text.length > 100 ? 4.8 : text.length > 60 ? 5.3 : 6) + 'cqw' } }, text), lettersLine(t, dotOf(id)), dkOrn(), h('p', { class: 'dk-lore' }, skill.story), skillSource(skill)], id);
  back.append(levelGems(MAX_RANK));
  back.classList.add('sign'); back.style.setProperty('--ink', DK_INK[t - 1]);
  return [h('div', { class: 'dk-f sign', style: ink },
    h('div', { class: 'dk-art' }, P ? [h('img', { src: P.src, alt: `${name} — ${ch.name}`, draggable: 'false' }), foilEl(id, t)] : null),
    h('div', { class: 'dk-plate' }, h('span', { class: 'dk-seal', 'aria-hidden': 'true' }, skillIcon(id, t)), dkTitle(name), h('p', {}, signLine(id, t))), dkVine(), dkCorners()), back];
}

// Keep the same face, swipe, tilt and turn interactions for heroes, items and encounters.
// Only the selected pack builds DOM nodes or runs foil effects.
function cardDeck(group, at, onAt) {
  const { cards } = group;
  const skill = t => cards.findIndex(c => c.key === 's' + t || c.key === 'k' + t);
  const links = { has: t => skill(t) !== -1, to: t => to(skill(t)) };
  const n = cards.length, turned = cards.map(() => false);
  let cur = Math.max(0, cards.findIndex(c => c.key === at)), from = null, moved = 0;
  const slots = cards.map(c => { const F = c.faces(links); return h('div', { class: 'dk-slot', 'data-card': c.key }, h('div', { class: 'dk-in' }, h('div', { class: 'dk-face' }, F[0]), h('div', { class: 'dk-face dk-back' }, F[1]))); });
  const tabs = cards.map((c, i) => h('button', { class: 'dk-tab ' + c.cls, role: 'tab',
    style: { '--x': group.x + '%' }, title: c.name, 'aria-label': c.label || c.name, onclick: () => to(i) },
    c.pic ? h('img', { src: c.pic.src, alt: '', draggable: 'false' }) : deckPortrait(group.id)));
  const deck = h('div', { class: 'dk-deck' }, slots);
  const go = (d, label) => h('button', { class: 'dk-btn dk-go' + (d > 0 ? ' fwd' : ''), 'aria-label': label, onclick: () => to(cur + d) }, dkUse('arrow'));
  const prev = go(-1, 'Prejšnja karta'), next = go(1, 'Naslednja karta');
  const flip = h('button', { class: 'dk-btn dk-flip', 'aria-label': 'Obrni karto', 'aria-pressed': 'false', onclick: () => turn() }, dkUse('flip'), h('span', {}, 'Obrni karto'));
  const place = (dx = 0) => {
    const w = slots[0].offsetWidth || 1, room = (deck.clientWidth - w) / 2, near = Math.max(12, Math.min(.34 * w, room - 14)), wide = room > 90;
    slots.forEach((e, c) => { const d = c - cur + dx / w, a = Math.abs(d), k = Math.min(1, a), s = Math.sign(d), more = Math.min(3, Math.max(0, a - 1));
      const x = c === cur && dx ? dx : s * (k * near + more * (wide ? 26 : 9));
      e.style.transform = `translateX(${x}px) scale(${1 - k * .09 - more * .07}) rotate(${s * (k * (wide ? 4 : 1.6) + more * 2.4)}deg)`;
      e.style.visibility = a > 2.4 ? 'hidden' : '';
      e.style.zIndex = 10 - Math.round(a * 2); e.style.filter = c === cur ? '' : `brightness(${Math.max(.4, .64 - .16 * more)}) saturate(.85)`;
      e.inert = c !== cur; e.classList.toggle('cur', c === cur); e.classList.toggle('turned', turned[c]); [...e.querySelectorAll('.dk-face')].forEach((f, i) => { f.inert = !!i !== turned[c]; }); });
    tabs.forEach((b, c) => { b.setAttribute('aria-selected', String(c === cur)); b.tabIndex = c === cur ? 0 : -1; });
    foilStart();
    prev.disabled = cur === 0; next.disabled = cur === n - 1; flip.setAttribute('aria-pressed', String(turned[cur]));
  };
  const to = i => {
    i = clamp(i, 0, n - 1);
    if (i === cur) { place(); return; }
    const focusTab = tabs.includes(document.activeElement);
    cur = i;
    sfx('sel', { rate: .9 + Math.min(i, 4) * .08, vol: .5 });
    onAt(cards[i].key);
    dark();
    place();
    if (focusTab) tabs[i].focus({ preventScroll: true });
    centerTab();
  };
  const turn = () => { turned[cur] = !turned[cur]; sfx('sel', { rate: turned[cur] ? 1.2 : .8 }); dark(); place(); };
  // a mouse over the card tilts it and moves the light on it (Codex); a finger does not
  const dark = () => { deck.classList.remove('lit'); ['--tx', '--ty'].forEach(v => deck.style.removeProperty(v)); };
  const light = e => { if (e.pointerType !== 'mouse' || from || !bgMotion()) return; const r = slots[cur].getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return dark();
    Object.entries({ '--tx': (.5 - y) * 9 + 'deg', '--ty': (x - .5) * 12 + 'deg', '--lx': x * 100 + '%', '--ly': y * 100 + '%', '--sweep': (x * .59 + y * .41) * 100 + '%' }).forEach(([k, v]) => deck.style.setProperty(k, v)); deck.classList.add('lit'); };
  // A horizontal fling must not consume the next thumbnail tap.
  deck.addEventListener('touchmove', e => {
    if (!from || !e.cancelable) return;
    const finger = e.touches[0];
    if (Math.abs(finger.clientX - from[0]) > Math.abs(finger.clientY - from[1])) e.preventDefault();
  }, { passive: false });
  deck.addEventListener('pointerdown', e => { if (e.button) return; from = [e.clientX, e.clientY]; moved = 0; });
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
  const row = h('div', { class: 'dk-tabs', role: 'tablist', 'aria-label': 'Karte · ' + group.name },
    tabs[0], cards[0].cls === 'hero' && n > 1 ? h('i', { class: 'dk-sep', role: 'presentation' }) : null, tabs.slice(1));
  function centerTab() {
    const b = tabs[cur];
    row.scrollLeft = b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2;
  }
  deck.classList.add('still');
  const observer = new ResizeObserver(() => {
    place();
    centerTab();
    requestAnimationFrame(() => deck.classList.remove('still'));
  });
  observer.observe(deck);
  place();
  return {
    el: h('div', { class: 'hm-card' }, row, deck, h('div', { class: 'hm-actions' }, n > 1 ? [prev, flip, next] : flip)),
    destroy: () => observer.disconnect(),
    key(e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') to(cur + (e.key === 'ArrowRight' ? 1 : -1));
      else if (e.key === ' ' && !e.target.closest('button:not(.dk-tab), a')) turn();
      else return;
      e.preventDefault();
    }
  };
}
