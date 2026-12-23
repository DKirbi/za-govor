
// ============================================================ the hero's deck: the hero's card and three signature cards
// Game Director, 22 Dec 2026. A hero has four cards, one painting each:
//  - the hero's card: painting, level, health and the three skills with their stopnje in front; the trivia on the back;
//  - a signature card (mojstrska karta) for each skill: the painting and the skill's name in front, what the skill does
//    at stopnja 3 and the hero's trivia on the back.
// A signature card is open while the skill stands at stopnja 3 (MAX_RANK) on this journey; until then it is a blank gray
// card. The first time ever it is won it flashes in over the screen and is an achievement, for good (ACHP.cards.sign);
// on later journeys it opens in the deck without a flash. Dosežki in junaki → Junaki shows every card ever won.
// Stopnja 3 is bought only in Veščine (a well, a signpost), so no card interrupts a battle.
// The paintings: art/exports/characters/signature-cards.json (docs/art-workflow/SIGNATURE_CARDS_SPEC.md); until a card
// has its own, the skill's battle painting stands in.
const signArt = (id, t) => BGX.signCards[skillCardKey(id, t)] || BGX.cards[skillCardKey(id, t)] || null;
const hasSign = (id, t) => !!ACHP.cards.sign[skillCardKey(id, t)];
// all: the collection (Junaki), where a card once won stays open whatever the skill's stopnja is now
const signOpen = (id, t, st, all = false) => !!(S.run && st && st.sk && st.sk[t - 1] >= MAX_RANK) || ((all || !(S.run && st)) && hasSign(id, t));
// a skill has just reached stopnja 3 (spendPoint, src/skills.js)
function achSign(id, t) {
  if (!achOn() || hasSign(id, t)) return;
  const a = signAch(id, t);
  ACHP.cards.sign[skillCardKey(id, t)] = ACHP.unlocked[a.id] = Date.now(); achSave(); achGot({ a: a.id });
  if (S.revealOff) signToast(id, t); else encPush({ kind: 'sign', id, tier: t });
}
const signAch = (id, t) => ACH.achievements.find(a => a.id === signAchId(id, t));
function signToast(id, t) { const a = signAch(id, t); achToast({ kind: 'Dosežek · mojstrska karta', title: a.title, sub: CHARS.find(c => c.id === id).name, tier: a.tier, card: true, icon: a.icon }); }

// ---------------------------------------------------------------- the faces, shared by the deck and the full-screen card
const kindLabel = id => ST_LABEL[CHAR_ST[id]][0].split(' · ')[0];
const triviaOf = id => (LORE[id].trivia || LORE[id].story || []).map(p => h('p', {}, p));
// under what a skill does now: only what the next stopnja changes (Game Director, 22 Dec 2026)
function nextLine(id, t, st, buy) {
  const l = st.sk[t - 1], cost = rankCost(l + 1), price = `${cost} ${nForm(cost, TOCKE)}`, name = i => CHARS.find(c => c.id === id).moves[i];
  if (l >= MAX_RANK) return null;
  if (!l) return !buy ? null : canLearn(st, t) ? h('button', { class: 'dk-next', onclick: () => buy(t) }, h('b', {}, 'Nauči se'), h('span', { class: 'dk-cost' }, price))
    : h('div', { class: 'dk-next' }, h('span', {}, t > 1 && !st.sk[t - 2] ? `Najprej ${name(t - 2)}` : 'Nauči se'), h('span', { class: 'dk-cost' }, price));
  const can = buy && canUpgrade(st, t);
  return h(can ? 'button' : 'div', { class: 'dk-next', ...(can ? { onclick: () => buy(t) } : {}) }, h('span', {}, h('b', {}, `Stopnja ${l + 1}`), ' ', fxText(skillNext(id, t, l + 1))), buy ? h('span', { class: 'dk-cost' }, price) : null);
}
// buy (Veščine only): buys a skill's next stopnja; dot: the colour of the hero's letters
function heroFaces(id, st, { buy = null, dot = null } = {}) {
  const ch = CHARS.find(c => c.id === id), L = LORE[id], P = BGX.characterCards[id], inRun = !!(S.run && st && st.sk);
  const pic = h('div', { class: 'dk-pic' }); if (P) pic.append(h('img', { src: P.src, alt: P.alt, draggable: 'false' })); else pic.innerHTML = CardArt.svg(id, 1);
  const top = () => h('div', { class: 'dk-name' }, h('b', {}, ch.name), h('small', {}, kindLabel(id)));
  const level = l => h('span', { class: 'dk-level' }, l ? [`stopnja ${l}`, rankPips(l)] : 'še ni znana');
  return [
    h('div', { class: 'dk-f', style: { '--c': ch.c } }, top(), pic,
      inRun ? h('div', { class: 'dk-stats' }, h('span', {}, `Raven ${st.lvl}`), h('span', { class: 'dk-hp', 'aria-hidden': 'true' }, h('i', { style: { width: (st.down ? 0 : 100 * st.hp / st.maxHp) + '%' } })), h('span', {}, st.down ? 'obležal' : `zdravje ${st.hp}/${st.maxHp}`))
        : h('div', { class: 'dk-stats sub' }, ch.sub),
      h('div', { class: 'dk-skills' }, ch.moves.map((m, i) => { const l = inRun ? st.sk[i] : 0;
        return h('div', { class: 'dk-skill' + (inRun && !l ? ' off' : '') }, h('div', { class: 'dk-row' },
          h('b', {}, buy ? h('span', { class: 'dk-dots', 'aria-hidden': 'true', style: { '--dot': dot } }, Array.from({ length: i + 1 }, () => h('i'))) : null, m), inRun ? level(l) : null),
          h('p', {}, inRun ? fxText(skillNow(id, i + 1, l || 1)) : L.skills[i].text), inRun ? nextLine(id, i + 1, st, buy) : null); }))),
    h('div', { class: 'dk-f', style: { '--c': ch.c } }, top(), h('div', { class: 'dk-stats sub' }, ch.sub), h('div', { class: 'dk-text' }, h('h5', {}, L.trivia ? 'Zanimivosti' : 'Zgodba'), triviaOf(id)))];
}
function signFaces(id, t) {
  const ch = CHARS.find(c => c.id === id), name = ch.moves[t - 1], P = signArt(id, t), own = !!BGX.signCards[skillCardKey(id, t)], won = ACHP.cards.sign[skillCardKey(id, t)];
  return [
    h('div', { class: 'dk-f sign' + (own ? '' : ' stand-in'), style: { '--c': ch.c } }, h('div', { class: 'dk-body' },
      h('div', { class: 'dk-art' }, P ? [own ? null : h('img', { class: 'dk-blur', src: P.src, alt: '', 'aria-hidden': 'true', draggable: 'false' }), h('img', { src: P.src, alt: P.alt || `${name} — ${ch.name}`, draggable: 'false' })] : null),
      h('div', { class: 'dk-plate' }, h('b', {}, name), h('span', {}, `${ch.name} · mojstrska karta`)))),
    h('div', { class: 'dk-f', style: { '--c': ch.c } }, h('div', { class: 'dk-name' }, h('b', {}, name), h('small', {}, 'mojstrska karta')), h('div', { class: 'dk-stats sub' }, ch.name),
      h('div', { class: 'dk-text' }, h('p', {}, LORE[id].skills[t - 1].text), h('p', { class: 'dk-top' }, h('small', {}, `Stopnja ${MAX_RANK}`), fxText(skillNow(id, t, MAX_RANK))),
        h('h5', {}, 'Zanimivosti'), triviaOf(id), won ? h('small', { class: 'dk-when' }, 'Prvič osvojena ' + new Date(won).toLocaleDateString('sl-SI')) : null))];
}
const signBlank = (id, t) => h('div', { class: 'dk-f blank' }, h('b', {}, CHARS.find(c => c.id === id).moves[t - 1]), h('span', {}, `Karto odkleneš s ${MAX_RANK}. stopnjo.`));

// ---------------------------------------------------------------- the deck on the hero screens
// The hero's card on top, the others peeking out beside it. A swipe, ← →, the side buttons or the small cards on top go
// through it; a tap on the card, Space or Obrni karto turns it. Every card is the same size, so nothing on the screen moves.
function heroDeck(id, st, { all = false, buy = null, dot = null, info = null } = {}) {
  const ch = CHARS.find(c => c.id === id), open = [true, ...[1, 2, 3].map(t => signOpen(id, t, st, all))], turned = [false, false, false, false];
  let cur = 0, from = null, moved = 0;
  const slots = open.map((o, c) => { const F = !o ? null : c ? signFaces(id, c) : heroFaces(id, st, { buy, dot });
    return h('div', { class: 'dk-slot' + (o ? '' : ' locked') }, h('div', { class: 'dk-in' }, h('div', { class: 'dk-face' }, F ? F[0] : signBlank(id, c)), F ? h('div', { class: 'dk-face dk-back' }, F[1]) : null)); });
  const tabs = open.map((o, c) => { const P = c ? signArt(id, c) : BGX.characterCards[id];
    return h('button', { class: 'dk-tab' + (o ? c ? ' sign' : '' : ' locked'), role: 'tab', 'aria-label': c ? ch.moves[c - 1] + (o ? ', mojstrska karta' : ', še zaklenjena karta') : `${ch.name}, karta junaka`, onclick: () => to(c) }, o && P ? h('img', { src: P.src, alt: '', draggable: 'false' }) : null); });
  const deck = h('div', { class: 'dk-deck' }, slots);
  const prev = h('button', { class: 'btn dk-go', 'aria-label': 'Prejšnja karta', onclick: () => to(cur - 1) }, '‹'), next = h('button', { class: 'btn dk-go', 'aria-label': 'Naslednja karta', onclick: () => to(cur + 1) }, '›');
  const flip = h('button', { class: 'btn dk-flip', 'aria-pressed': 'false', onclick: () => turn() }, '↻ Obrni karto');
  const place = (dx = 0) => {
    const room = (deck.clientWidth - slots[0].offsetWidth) / 2, near = Math.max(12, Math.min(150, room - 22)), far = room > 170 ? 62 : 11;
    slots.forEach((e, c) => { const d = c - cur + dx / (slots[0].offsetWidth || 1), a = Math.abs(d), n = Math.min(1, a), s = Math.sign(d), more = Math.max(0, a - 1);
      const x = c === cur && dx ? dx : s * (n * near + more * far);
      e.style.transform = `translateX(${x}px) scale(${1 - n * .08 - more * .04}) rotate(${s * (n * (room > 170 ? 3.5 : 1.5) + more * 1.8)}deg)`;
      e.style.zIndex = 10 - Math.round(a * 2); e.style.filter = c === cur ? '' : `brightness(${Math.max(.45, .74 - .12 * a)})`;
      e.inert = c !== cur; e.classList.toggle('turned', turned[c]); [...e.querySelectorAll('.dk-face')].forEach((f, i) => { f.inert = !!i !== turned[c]; }); });
    tabs.forEach((b, c) => { b.setAttribute('aria-selected', String(c === cur)); b.tabIndex = c === cur ? 0 : -1; });
    prev.disabled = cur === 0; next.disabled = cur === 3; flip.disabled = !open[cur]; flip.setAttribute('aria-pressed', String(turned[cur]));
  };
  const to = c => { c = clamp(c, 0, 3); if (c !== cur) { cur = c; sfx('sel', { rate: .9 + c * .08, vol: .5 }); } place(); };
  const turn = () => { if (!open[cur]) return; turned[cur] = !turned[cur]; sfx('sel', { rate: turned[cur] ? 1.2 : .8 }); place(); };
  deck.addEventListener('pointerdown', e => { if (e.button) return; from = [e.clientX, e.clientY]; moved = 0; });
  deck.addEventListener('pointermove', e => { if (!from) return; moved = e.clientX - from[0]; if (Math.abs(moved) > 8) {
    // captured only once it is a swipe, so a tap still reaches a button on the card
    if (!deck.classList.contains('drag')) { deck.classList.add('drag'); try { deck.setPointerCapture(e.pointerId); } catch (err) { /* a synthetic pointer */ } }
    place((cur === 0 && moved > 0) || (cur === 3 && moved < 0) ? moved * .25 : moved); } });
  const end = (e, ok) => { if (!from) return; const y = Math.abs(e.clientY - from[1]); from = null; deck.classList.remove('drag');
    if (ok && Math.abs(moved) > 45) return to(cur + (moved < 0 ? 1 : -1));
    if (e.target.closest && e.target.closest('button')) return place();
    if (ok && Math.abs(moved) < 9 && y < 9) { const r = slots[cur].getBoundingClientRect(); return e.clientX < r.left ? to(cur - 1) : e.clientX > r.right ? to(cur + 1) : turn(); }
    place(); };
  deck.addEventListener('pointerup', e => end(e, true)); deck.addEventListener('pointercancel', e => end(e, false)); deck.addEventListener('pointerleave', e => end(e, true));
  new ResizeObserver(() => place()).observe(deck);
  return { el: h('div', { class: 'hm-card' }, h('div', { class: 'dk-tabs', role: 'tablist', 'aria-label': `Karte: ${ch.name}` }, tabs), deck, h('div', { class: 'hm-actions' }, prev, flip, next, info)),
    key: e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) to(cur + d); else if (e.key === ' ') turn(); else return false; e.preventDefault(); return true; } };
}

// ---------------------------------------------------------------- one card over the whole screen (cardViewer, src/achievements.js)
function openHeroCard(id, opt = {}) {
  const ch = CHARS.find(c => c.id === id), k = S.run ? HEROES.findIndex(x => x.id === id) : -1, F = heroFaces(id, k >= 0 ? S.heroes[k] : null);
  const what = isGod(id) ? (heroF(id) ? 'boginja' : 'bog') : heroF(id) ? 'junakinja' : 'junak';
  return cardViewer({ label: ch.name, reveal: !!opt.reveal, onClose: opt.onClose, blocks: true, tone: 'port-cv hero-cv', kicker: opt.reveal ? `Prvo srečanje · ${what}` : `Karta junaka · ${ch.name}`, front: F[0], back: F[1] });
}
function openSignCard(id, t, opt = {}) {
  const ch = CHARS.find(c => c.id === id), F = signFaces(id, t);
  return cardViewer({ label: `${ch.moves[t - 1]} (${ch.name})`, reveal: !!opt.reveal, onClose: opt.onClose, blocks: true, tone: 'port-cv sign-cv', kicker: opt.reveal ? 'Nova mojstrska karta' : `Mojstrska karta · ${ch.name}`, front: F[0], back: F[1] });
}
