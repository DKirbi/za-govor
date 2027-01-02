// The purse and pack tier belong to the local player. The contents travel with one party.
const PACK_ART = /*__TORBA__*/ {};
// Share the painted coin and pixel comparison setting with the road.
if (FOLK) document.documentElement.style.setProperty('--coin-art', `url(${ART.zlatnik})`);
const PACKS = [
  { potions: 2, cols: 2, rows: 1, price: 0, name: 'Lahka torbica' },
  { potions: 6, cols: 2, rows: 2, price: 300, name: 'Popotna torba' },
  { potions: 8, cols: 4, rows: 2, price: 600, name: 'Planinski nahrbtnik' },
  { potions: 10, cols: 6, rows: 2, price: 1000, name: 'Odpravni nahrbtnik' }
].map((pack, i) => ({ ...pack, art: PACK_ART.packs[i] }));
// All closed views share a plain painted base and a separately replaceable flap emblem.
document.documentElement.style.setProperty('--pack-emblem', `url(${PACK_ART.emblem})`);
function packExterior(pack = PACKS[S.run.pack]) {
  return h('span', { class: 'pack-exterior tier-' + PACKS.indexOf(pack), 'aria-hidden': 'true' },
    h('img', { src: pack.art.closed, alt: '', draggable: 'false' }), h('i', { class: 'pack-emblem' }));
}
const bagCount = () => S.run ? potionCount() + S.run.relics.length : 0;
const potionCount = () => Object.values(S.run.bag).reduce((total, count) => total + count, 0);
const salePrice = it => Math.floor(it.price * (it.kind === 'relic' ? 0.8 : 0.5));
const gearSize = it => it.shape.join('×');
const fitsPack = (it, pack) => it.shape[0] <= pack.cols && it.shape[1] <= pack.rows;

const PURSE_KEY = 'zg-torba';
let purse = null;
try {
  const saved = JSON.parse(localStorage.getItem(PURSE_KEY));
  if (saved && Number.isSafeInteger(saved.gold) && saved.gold >= 0 && Number.isInteger(saved.pack) && PACKS[saved.pack]) purse = saved;
} catch (e) { /* private browsing or an invalid profile */ }

function newInventory() {
  const account = S.testMode ? { gold: 200, pack: 0 } : purse || { gold: 20, pack: 0 };
  return { gold: account.gold, pack: account.pack, relics: [], bag: {}, wearers: {} };
}
function restoreInventory(R) {
  // A checkpoint can predate a permanent upgrade or a defeat.
  if (!S.testMode && purse) { R.gold = purse.gold; R.pack = purse.pack; }
  if (!PACKS[R.pack]) R.pack = 0;
  arrangeGear(R, PACKS[R.pack]);
}
// Restarting a battle also restores the cells spent by automatic remedies and fern seeds.
function restoreBattleBag(R) {
  R.bag = JSON.parse(B.snapBag);
  R.pockets = B.snapPockets?.slice();
  R.seme = B.snapSeme.slice();
}
function bankGold() {
  if (S.testMode) return;
  const R = S.run;
  purse = { gold: R.gold, pack: R.pack };
  try { localStorage.setItem(PURSE_KEY, JSON.stringify(purse)); } catch (e) { /* keep it for this session */ }
}
function settleBattleGold(win) {
  const R = S.run;
  if (!R) return 0;
  const lost = win ? 0 : Math.ceil(R.gold / 2);
  R.gold -= lost;
  bankGold();
  return lost;
}

// The first occupied cell is the anchor. All cells of a piece carry the same ID.
function footprint(id, anchor, pack) {
  const [w, h] = ITEMS[id].shape;
  if (anchor < 0 || anchor % pack.cols + w > pack.cols || Math.floor(anchor / pack.cols) + h > pack.rows) return null;
  return Array.from({ length: w * h }, (_, k) => anchor + Math.floor(k / w) * pack.cols + k % w);
}
function placeGear(slots, id, anchor, pack) {
  const cells = footprint(id, anchor, pack);
  if (!cells || cells.some(i => slots[i])) return false;
  for (const i of cells) slots[i] = id;
  return true;
}
function fitGear(slots, id, pack) {
  return slots.some((cell, i) => !cell && placeGear(slots, id, i, pack));
}
function arrangeGear(R, pack) {
  const slots = Array(pack.cols * pack.rows).fill(null), pending = [];
  for (const id of R.relics) {
    const old = R.gearSlots?.indexOf(id) ?? -1;
    const anchor = old >= 0 && R.gearWidth ? Math.floor(old / R.gearWidth) * pack.cols + old % R.gearWidth : -1;
    if (!placeGear(slots, id, anchor, pack)) pending.push(id);
  }
  // Keep items from older, larger inventories available to inspect or sell.
  for (const id of pending) if (!fitGear(slots, id, pack)) slots.push(id);
  R.gearSlots = slots;
  R.gearWidth = pack.cols;
}
function itemFits(it) {
  const R = S.run, pack = PACKS[R.pack];
  if (it.kind === 'relic') {
    if (has(it.id) || !fitsPack(it, pack)) return false;
    arrangeGear(R, pack);
    return R.gearSlots.length === pack.cols * pack.rows && fitGear(R.gearSlots.slice(), it.id, pack);
  }
  return potionCount() < pack.potions;
}
// wear: a find goes straight to the first hero with room for it; bought goods wait for the player's choice
function giveItem(id, wear = true) {
  const R = S.run, it = ITEMS[id];
  if (!R || !it || !itemFits(it)) return false;
  if (it.kind === 'relic') {
    R.relics.push(id);
    fitGear(R.gearSlots, id, PACKS[R.pack]);
    if (wear) wearGear(id, freeHero(it.slot));
  } else R.bag[id] = (R.bag[id] || 0) + 1;
  noteItem(id);
  return true;
}
// ------------------------------------------------------------ who wears what (Game Director, 2 Jan 2027)
// An item with a `slot` (data/world.json) works only for the hero who wears it, and a hero wears one of each: attack, health,
// hint. It stays in the bag with the wearer's mark. Items without a slot work for the whole party. R.wearers: item → hero id;
// an item that is missing there lies in the bag unused. A fallen hero keeps the item, but it does nothing until they stand.
const SLOT_NAME = { attack: 'Napad', health: 'Zdravje', hint: 'Namig' };
function wearerOf(id) { return S.run && S.run.relics.includes(id) ? S.run.wearers?.[id] : undefined; }   // a function: the first party is made before this file runs
const wornAt = id => { const who = wearerOf(id); return who ? HEROES.findIndex((hero, k) => hero.id === who && !S.heroes[k].down) : -1; };
const wears = (k, id) => wornAt(id) === k;
const wornIn = (k, slot) => S.run.relics.find(id => ITEMS[id].slot === slot && S.run.wearers[id] === HEROES[k].id);
const freeHero = slot => slot ? HEROES.findIndex((hero, k) => !wornIn(k, slot)) : -1;
// the hero's other item of that kind goes back to lying in the bag; k < 0 takes the item off
function wearGear(id, k) {
  const R = S.run, slot = ITEMS[id].slot; if (!slot) return;
  delete R.wearers[id];
  const old = k >= 0 && wornIn(k, slot); if (old) delete R.wearers[old];
  if (k >= 0) R.wearers[id] = HEROES[k].id;
  if (id === 'alatir' || old === 'alatir') updateAlatir();
}
// a hero left, or a save from before the slots: what nobody in the party can wear goes to the first hero with room
function settleGear() {
  const R = S.run; if (!R) return;
  const old = R.wearers, seen = new Set(), loose = []; R.wearers = {};
  for (const id of R.relics) {
    const slot = ITEMS[id].slot, who = old?.[id]; if (!slot || (old && !who)) continue;
    if (HEROES.some(hero => hero.id === who) && !seen.has(who + slot)) { R.wearers[id] = who; seen.add(who + slot); } else loose.push(id);
  }
  for (const id of loose) { const k = freeHero(ITEMS[id].slot); if (k >= 0) R.wearers[id] = HEROES[k].id; }
  if (has('alatir')) updateAlatir();
}
// something to wear lies unused although a hero has room for it: the bag button shows a dot
const gearWaits = () => S.run.relics.some(id => ITEMS[id].slot && !S.run.wearers[id] && freeHero(ITEMS[id].slot) >= 0);
function updateAlatir() {
  S.heroes.forEach(st => {
    const max = heroMaxHp(st.id, st.lvl);
    st.hp = Math.min(st.hp, max);   // only room for more health, so passing it around never heals
    st.maxHp = max;
  });
}
function randomItem(kind) {
  if (!S.run) return null;
  const gear = kind ? kind === 'relic' : Math.random() < 0.4;
  const available = WORLD.items.filter(it => itemOffered(it, false) && itemFits(it));
  const preferred = available.filter(it => (it.kind === 'relic') === gear);
  if (!available.length) return null;
  return pick(preferred.length ? preferred : available);
}

// Counts remain authoritative for combat, old checkpoints and retries. Reconcile positions
// without compressing gaps. Oversize pre-upgrade saves keep their items until spent or sold.
function orderedSlots(previous, counts, capacity) {
  const left = { ...counts };
  const size = Math.max(capacity, Object.values(left).reduce((sum, n) => sum + n, 0));
  const slots = Array(size).fill(null);
  for (let i = 0; i < size; i++) {
    const id = previous?.[i];
    if (id && left[id] > 0) { slots[i] = id; left[id]--; }
  }
  for (const [id, n] of Object.entries(left)) {
    for (let i = 0; i < n; i++) slots[slots.indexOf(null)] = id;
  }
  return slots;
}
function arrangeInventory() {
  const R = S.run, pack = PACKS[R.pack];
  R.pockets = orderedSlots(R.pockets, R.bag, pack.potions);
  arrangeGear(R, pack);
  settleGear();
}
function removePotion(id, slot) {
  const R = S.run;
  if (!(R.bag[id] > 0)) return;
  R.bag[id]--;
  if (R.pockets) {
    const i = R.pockets[slot] === id ? slot : R.pockets.indexOf(id);
    if (i >= 0) R.pockets[i] = null;
  }
  // The card viewer lives outside the panel, so battle remedies can update the grid underneath.
  inventory?.paint();
}
function refreshBagHealth() {
  const use = inventory?.overlay.querySelector('.pack-actions .heal button');
  if (use) use.disabled = !S.heroes.some((st, k) => healable(k));
}
function battleBagButton() {
  return h('button', { class: 'btn small battle-bag', disabled: !!B.cw, onclick: () => openBag(),
    'aria-label': `Torba (${bagCount()})`, 'aria-keyshortcuts': '2' },
    packExterior(), bagCount(), S.mobile ? null : keycap('2'));
}

// The road shows a recruit's card. Remember it without a second reveal.
function notePortraits() {
  if (!achOn()) return;
  const fresh = HEROES.filter(hero => !ACHP.sets.portraits?.includes(hero.id));
  if (!fresh.length) return;
  fresh.forEach(hero => achSetAdd('portraits', hero.id));
  achSave();
}

const inventoryPainting = id => h('img', { src: BGX.collection.art[id].src, alt: '', draggable: 'false' });
// The saved collection is independent of the current party. Build faces only for the open pack.
function collectedPacks() {
  const groups = [];
  const earned = ACH.achievements.filter(a => {
    const kind = achCardKind(a);
    return kind && ACHP.cards[kind]?.[a.card];
  });
  for (const hero of CHARS) {
    const { id, name } = hero, cards = [], cover = heroCover(id);
    if (ACHP.seen.hero[id] || ACHP.sets.portraits?.includes(id)) cards.push({ key: 'hero', cls: 'hero', name, label: name + ', karta junaka', pic: cover,
      faces: links => heroFaces(id, S.heroes[HEROES.findIndex(h => h.id === id)], links) });
    hero.moves.forEach((move, i) => {
      const t = i + 1, key = skillCardKey(id, t), art = BGX.legacySkills[key], sign = signArt(id, t);
      if (ACHP.cards.sign?.[key] && sign) cards.push({ key: 's' + t, cls: 'sign', name: move,
        label: move + ', mojstrska karta', pic: sign, faces: () => signFaces(id, t) });
      // Earlier journeys also awarded a distinct painting the first time a skill was used.
      if (art && ACHP.cards.skill?.[key]) cards.push({ key: 'k' + t, cls: 'item', name: move,
        label: move + ', veščina', pic: art, faces: () => [
          illustratedFace(move, name, art, LORE[id].skills[i].text),
          storyFace(skillIcon(id, t), 'Veščina', move, [lettersLine(t, dotOf(id)), h('p', {}, heroDk(id).skills[i]?.story || hero.sub)], id)
        ] });
    });
    for (const a of earned) {
      const kind = achCardKind(a);
      if ((kind === 'story' ? a.card : a.rule.ally) !== id) continue;
      const pic = a.icon ? { src: a.icon } : cover;
      cards.push({ key: a.id, cls: 'item', name: a.title, pic, faces: () => [
        illustratedFace(a.title, a.group, pic, kind === 'story' ? name : achDuelLine(a)),
        storyFace(dkUse('flower', 'dk-prop'), a.group, a.title, h('p', {}, a.text), id)
      ] });
    }
    if (cards.length) groups.push({ id, name, cards, pic: cover || cards[0].pic, x: heroDk(id).x, hero: true });
  }
  function shared(id, name, entries, faces) {
    const cards = entries.map(([key, title]) => ({ key, name: title, cls: 'item', pic: COLL.art[key], faces: () => faces(key) }));
    if (cards.length) groups.push({ id, name, cards, pic: cards[0].pic, x: 50 });
  }
  shared('items', 'Predmeti', WORLD.items.filter(it => ACHP.sets.items?.includes(it.id)).map(it => [it.id, it.name]), itemFaces);
  shared('foes', 'Nasprotniki', Object.entries(COLL.foes).filter(([id]) => foeBeaten(id)).map(([id, foe]) => [id, foe.name]), foeFaces);
  return groups;
}
const collectedCount = groups => groups.reduce((sum, group) => sum + group.cards.length, 0);

let inventory = null;
function closeInventory() {
  if (!inventory) return;
  inventory.deck?.destroy();
  inventory.overlay.remove();
  inventory.ghost?.remove();
  inventory = null;
  S.bagEl = null;
  S.overlayKey = null;
}
function openShop(stop) {
  if (!stop || stop.passed || stop.done || S.screen !== 'travel') return;
  openBag(stop);
}

function openBag(shop = null, equipment = null) {
  const R = S.run;
  if (!R || S.bagEl || (S.screen === 'battle' && (!B || B.over || B.cw))) return;
  if (S.screen === 'travel' && !shop) {
    const next = nextStop();
    if (next?.kind === 'shop' && R.prompt && Math.abs(next.x - R.x) < 1) shop = next;
  }
  const trigger = document.querySelector('.tv-bag, .battle-bag');
  const origin = trigger?.getBoundingClientRect();
  const restoreFocus = trigger && trigger.matches(':focus-visible');
  const close = () => {
    closeInventory();
    if (S.screen === 'travel') renderTravelPanel();
    if (restoreFocus) document.querySelector('.tv-bag, .battle-bag')?.focus({ preventScroll: true });
  };
  const panel = h('div', { class: 'dialog bag pack-panel', role: 'dialog', 'aria-label': shop ? 'Krošnjar in torba' : 'Torba', tabindex: '-1' });
  const overlay = h('div', { class: 'overlay pack-overlay', onclick: e => { if (e.target === overlay) close(); } }, panel);
  document.body.append(overlay);
  S.bagEl = overlay;
  const view = inventory = { overlay, shop, close, paint, selection: null, offer: null, aim: null, dealt: 0, cards: null, ghost: null };
  // at the pedlar's his first thing is picked, so the one button starts as Kupi
  if (shop && !equipment) view.offer = shop.stock.find(o => !o.sold) || null;
  if (equipment) {
    arrangeInventory();
    view.selection = { group: 'gearSlots', id: equipment, i: R.gearSlots.indexOf(equipment) };
  }
  function paint() {
    if (inventory !== view) return;
    view.ghost?.remove();
    view.ghost = null;
    arrangeInventory();
    const previous = view.selection;
    if (previous?.group === 'gearSlots') previous.i = R.gearSlots.indexOf(previous.id);
    if (previous && R[previous.group][previous.i] !== previous.id) view.selection = null;
    // at the pedlar's nothing is picked after a sale, so a second tap never sells the next thing
    if (!view.selection && !shop) {
      const heal = R.pockets.findIndex(id => ITEMS[id]?.kind === 'heal');
      const group = R.pockets.some(Boolean) ? 'pockets' : 'gearSlots';
      const i = heal >= 0 ? heal : R[group].findIndex(Boolean);
      view.selection = i < 0 ? null : { group, i, id: R[group][i] };
    }
    const pack = PACKS[R.pack];
    const page = h('section', { class: 'pack-page' }, (view.offer || view.selection || shop) && packPreview(view), packInterior(view, pack));
    panel.replaceChildren(page);
    if (shop) panel.append(shopPanel(view));
  }
  paint();
  panel.focus({ preventScroll: true });
  S.overlayKey = e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      const source = view.cards?.querySelector('.dk-sources[open]');
      if (source) source.close();
      else if (view.cards) closePackCards(view);
      else close();
    }
    else if (e.key === 'Enter' && e.target === panel && !shop) { e.preventDefault(); close(); }
  };
  if (origin && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const rect = overlay.getBoundingClientRect();
    const start = `translate(${origin.left + origin.width / 2 - rect.left - rect.width / 2}px, ${origin.top + origin.height / 2 - rect.top - rect.height / 2}px)`;
    const bag = packExterior();
    bag.classList.add('pack-opening');
    overlay.append(bag);
    const opening = bag.animate([{ transform: start + ' scale(.45)' }, { transform: 'scale(1.25)', offset: .65 },
      { transform: 'perspective(450px) rotateX(-50deg) scale(1.4)', opacity: 0 }], { duration: 300, easing: 'ease-out' });
    opening.onfinish = () => bag.remove();
    panel.animate([{ transform: 'scale(.32)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
      { delay: 150, duration: 210, easing: 'ease-out', fill: 'backwards' });
  }
}

function packHeading(view, pack) {
  return h('header', { class: 'pack-heading' },
    h('h2', {}, pack.name),
    h('button', { class: 'pack-close', 'aria-label': 'Zapri torbo', onclick: view.close }, '×'));
}
function packPreview(view) {
  const sel = view.selection, offer = view.offer, next = PACKS[S.run.pack + 1];
  const preview = h('section', { class: 'pack-preview', 'aria-live': 'polite' });
  if (offer === UPGRADE && next) {
    preview.append(packExterior(next), h('div', {}, h('small', {}, 'Trajna razširitev'), h('h3', {}, next.name),
      h('p', {}, `Napoji ${next.potions} · Oprema ${next.cols}×${next.rows}`)));
    return preview;
  }
  const it = ITEMS[(offer || sel)?.id];
  if (!it) { preview.append(h('p', {}, 'Izberi predmet, ki ga kupiš ali prodaš.')); return preview; }
  const actions = h('div', { class: 'pack-actions' });
  if (!offer && it.slot) actions.append(wearRow(view, it));
  else if (!offer && it.kind === 'heal') {
    const use = h('button', { class: 'btn small primary', disabled: !S.heroes.some((st, k) => healable(k)),
      onclick: () => { view.close(); healAimStart(it.id, sel.i); } }, 'Uporabi');
    actions.append(h('div', { class: 'itemrow heal' }, use));
  }
  const tag = it.kind === 'relic' ? `${it.slot ? SLOT_NAME[it.slot] : 'Za vso družino'} · ${gearSize(it)}` : itemTag(it);
  preview.append(inventoryPainting(it.id), h('div', {}, h('small', {}, tag), h('h3', {}, it.name), h('p', {}, it.text), actions));
  return preview;
}
// Who wears it, picked the way a remedy is: heroes with room glow, the first of them is picked at once, a tap picks another,
// a second tap or the button puts it on. The item stays in the bag and carries the wearer's mark. In battle it only tells.
function wearRow(view, it) {
  const on = HEROES.findIndex(hero => hero.id === S.run.wearers[it.id]);
  if (S.screen === 'battle') return h('span', {}, on < 0 ? 'Ni opremljeno' : 'Nosi: ' + HEROES[on].name);
  if (view.aim?.id !== it.id) view.aim = { id: it.id, k: on >= 0 ? on : freeHero(it.slot) };
  const at = view.aim.k, other = at >= 0 && at !== on && wornIn(at, it.slot);
  const wear = () => {
    wearGear(it.id, at === on ? -1 : at);
    sfx(at === on ? 'sel' : 'ok');
    if (view.shop && !S.testMode) writeSave('shop');
    renderTravelPanel();
    view.paint();
  };
  return h('div', { class: 'pack-wear', role: 'group', 'aria-label': 'Kdo nosi' }, HEROES.map((hero, k) => {
    const has = wornIn(k, it.slot), free = !has;
    return h('button', { class: 'pack-hero' + (free ? ' free' : '') + (k === on ? ' on' : ''), 'aria-pressed': String(k === at), style: { '--owner': ownC(k) },
      'aria-label': `${hero.name} · ${k === on ? 'nosi' : free ? 'prosto' : 'nosi: ' + ITEMS[has].name}`, title: hero.name,
      onclick: () => {
        if (k === at && k !== on) return wear();
        view.aim.k = k;
        sfx('sel', { rate: 1 + k * .08 });
        view.paint();
        view.overlay.querySelector('.pack-hero[aria-pressed="true"]')?.focus({ preventScroll: true });
      } },
      h('i', { style: { 'background-image': `url(${SPRITES[hero.id]})` } }), h('b', {}, hero.ini), has && k !== on ? itemIcon(has) : null);
  }), h('button', { class: 'btn small primary pack-put', disabled: at < 0, onclick: wear }, at === on && on >= 0 ? 'Snemi' : other ? 'Zamenjaj' : 'Opremi'));
}

function positionGear(el, id, index, pack) {
  const [width, height] = id ? ITEMS[id].shape : [1, 1];
  el.style.gridArea = `${1 + Math.floor(index / pack.cols)} / ${1 + index % pack.cols} / span ${height} / span ${width}`;
  el.style.setProperty('--height', height);
}
function packInterior(view, pack) {
  const R = S.run, capacity = pack.rows * pack.cols;
  const gear = R.gearSlots.slice(0, capacity), potions = R.pockets.slice(0, pack.potions);
  const items = h('div', { class: 'pack-compartments' },
    h('section', { class: 'pack-compartment pockets' },
      h('h4', {}, 'Napoji', h('span', {}, `${potionCount()} / ${pack.potions}`)),
      h('div', { class: 'pack-grid', style: { '--columns': Math.max(2, pack.potions / 2) } },
        potions.map((id, i) => packSlot(view, 'pockets', id, i)))),
    h('section', { class: 'pack-compartment gearSlots' },
      h('h4', {}, 'Oprema', h('span', {}, `${gear.filter(Boolean).length} / ${capacity}`)),
      h('div', { class: 'pack-grid', style: { '--columns': pack.cols, '--rows': pack.rows } },
        gear.map((id, i) => h('i', { class: 'gear-cell', 'data-cell': i,
          style: { 'grid-row': 1 + Math.floor(i / pack.cols), 'grid-column': 1 + i % pack.cols } })),
        gear.map((id, i) => {
          if (id && gear.indexOf(id) !== i) return null;
          const slot = packSlot(view, 'gearSlots', id, i);
          positionGear(slot, id, i, pack);
          return slot;
        }))));
  // Old saves can contain more items than the new satchel. Keep them accessible outside the grid.
  const extras = [];
  for (const [group, limit] of [['pockets', pack.potions], ['gearSlots', capacity]]) {
    R[group].slice(limit).forEach((id, i) => { if (id) extras.push(packSlot(view, group, id, i + limit)); });
  }
  const count = collectedCount(collectedPacks());
  // The sleeve widens with the collection. Only the illustration saturates.
  const fullness = count / (count + 18);
  const side = h('button', { class: 'pack-pouch', title: 'Karte · ' + count, 'aria-label': 'Karte · ' + count,
    'aria-haspopup': 'dialog', 'aria-expanded': String(!!view.cards), onclick: () => openPackCards(view) },
    h('span', { class: 'pack-card-count' }, 'Karte ', h('b', {}, count)));
  return h('div', { class: 'pack-interior' },
    h('div', { class: 'pack-lining tier-' + R.pack, style: {
      '--lining': `url(${pack.art.inside})`, '--opened': `url(${pack.art.cards})`,
      '--bulk': .99 + fullness * .09, '--fill': (count ? .04 + fullness * .96 : 0) * 100 + '%'
    } },
      h('div', { class: 'pack-body' }), h('div', { class: 'pack-fabric', 'aria-hidden': 'true' }),
      packHeading(view, pack), items,
      h('div', { class: 'pack-sleeve', 'aria-hidden': 'true' },
        h('div', { class: 'sleeve-open' }, h('i', { class: 'paper-stack' })), h('div', { class: 'sleeve-closed' })),
      side, purseTag(view)),
    extras.length ? h('div', { class: 'pack-extra' }, 'Zunaj torbe', extras) : null);
}

function packSlot(view, group, id, i) {
  const gear = group === 'gearSlots', sel = view.offer ? null : view.selection;
  const active = sel?.group === group && sel.i === i;
  const waits = gear && id && ITEMS[id].slot && !S.run.wearers[id];
  const name = id ? ITEMS[id].name + (gear ? ' · ' + gearSize(ITEMS[id]) : '') : 'Prosto mesto';
  const owner = gear && id && HEROES.findIndex(hero => hero.id === S.run.wearers[id]);
  const slot = h('button', { class: 'pack-slot' + (waits ? ' waits' : ''),
    title: name, 'aria-label': `${name} · ${i + 1}`, 'aria-pressed': String(active),
    'data-group': group, 'data-slot': i, 'data-item': id,
    onclick: () => {
      if (!id && sel?.group === group) return moveSlot(view, group, sel.i, i);
      if (!id) return;
      view.offer = null;
      view.selection = { group, id, i };
      view.paint();
      view.overlay.querySelector('.pack-slot[aria-pressed="true"]')?.focus({ preventScroll: true });
    } },
    id ? itemIcon(id) : null,
    gear && id && owner >= 0 ? h('b', { style: { '--owner': ownC(owner) } }, HEROES[owner].ini) : null);
  if (id) slot.addEventListener('pointerdown', e => { if (slot.closest('.pack-grid')) startPackDrag(e, view, group, i); });
  return slot;
}
function moveGear(from, to) {
  const R = S.run, pack = PACKS[R.pack], slots = R.gearSlots.slice(), id = slots[from];
  if (!id || from >= pack.cols * pack.rows) return null;
  const other = slots[to];
  for (let i = 0; i < slots.length; i++) if (slots[i] === id || slots[i] === other) slots[i] = null;
  if (!placeGear(slots, id, to, pack)) return null;
  if (other && other !== id && !placeGear(slots, other, from, pack)) return null;
  return slots;
}
function moveSlot(view, group, from, to) {
  const slots = S.run[group];
  if (from === to || !slots[from] || to < 0 || to >= slots.length) return;
  const id = slots[from];
  if (group === 'gearSlots') {
    const next = moveGear(from, to);
    if (!next) return;
    S.run.gearSlots = next;
  } else [slots[from], slots[to]] = [slots[to], slots[from]];
  view.offer = null;
  view.selection = { group, id, i: to };
  view.paint();
  if (view.shop && !S.testMode) writeSave('shop');
  const target = view.overlay.querySelector('.pack-slot[aria-pressed="true"] .icon');
  if (target && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    target.animate([{ filter: 'blur(5px)', opacity: .4 }, { filter: 'blur(0)', opacity: 1 }], 200);
  }
}
function startPackDrag(event, view, group, from) {
  if (event.button !== 0 || !event.isPrimary) return;
  const slot = event.currentTarget;
  slot.setPointerCapture(event.pointerId);
  const grid = slot.closest('.pack-grid'), pack = PACKS[S.run.pack], gear = group === 'gearSlots';
  function cellAt(e) {
    const rect = grid.getBoundingClientRect();
    const x = Math.floor((e.clientX - rect.left) / rect.width * pack.cols);
    const y = Math.floor((e.clientY - rect.top) / rect.height * pack.rows);
    return x >= 0 && x < pack.cols && y >= 0 && y < pack.rows ? y * pack.cols + x : -1;
  }
  const grab = gear ? cellAt(event) - from : 0, id = slot.dataset.item;
  const landing = h('span', { class: 'pack-landing', 'aria-hidden': 'true', 'data-item': id }, itemIcon(id));
  let to = -1;
  function clearDrop() {
    landing.remove();
    grid.querySelectorAll('.drop, .blocked').forEach(el => el.classList.remove('drop', 'blocked'));
  }
  function drag(e) {
    if (!view.ghost) {
      if (Math.hypot(e.clientX - event.clientX, e.clientY - event.clientY) < 6) return;
      view.ghost = itemIcon(id);
      view.ghost.classList.add('pack-ghost');
      view.overlay.append(view.ghost);
      slot.classList.add('dragging');
    }
    view.ghost.style.left = e.clientX + 'px';
    view.ghost.style.top = e.clientY + 'px';
    clearDrop();
    if (gear) {
      const cell = cellAt(e);
      to = cell < 0 || cell % pack.cols < grab % pack.cols ? -1 : cell - grab;
      const cells = footprint(id, to, pack);
      const valid = cells && moveGear(from, to);
      for (const i of cells || [cell]) grid.querySelector(`[data-cell="${i}"]`)?.classList.add(valid ? 'drop' : 'blocked');
      if (valid) {
        positionGear(landing, id, to, pack);
        grid.append(landing);
      }
    } else {
      const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.pockets .pack-slot');
      to = target ? Number(target.dataset.slot) : -1;
      target?.classList.add('drop');
      target?.append(landing);
    }
  }
  function finish(e) {
    slot.onpointermove = slot.onpointerup = slot.onpointercancel = slot.onlostpointercapture = null;
    if (view.ghost && e.type === 'pointerup') drag(e);
    clearDrop();
    slot.classList.remove('dragging');
    if (!view.ghost) return;
    view.ghost.remove();
    view.ghost = null;
    if (e.type === 'pointerup' && to >= 0 && slot.isConnected && inventory === view) moveSlot(view, group, from, to);
  }
  slot.onpointermove = drag;
  slot.onpointerup = slot.onpointercancel = slot.onlostpointercapture = finish;
}
// Only the sleeve and its paper edges belong to the bag. The native modal keeps the
// merchant, bag and game inert without suspending a battle or replacing the selection.
let pocketSound;
function closePackCards(view) {
  if (!view.cards) return;
  view.deck?.destroy();
  view.deck = null;
  view.cards.close();
  view.cards.remove();
  view.cards = null;
  view.overlay.classList.remove('browsing');
  const pouch = view.overlay.querySelector('.pack-pouch');
  pouch.setAttribute('aria-expanded', 'false');
  pouch.focus({ preventScroll: true });
}
function openPackCards(view) {
  if (inventory !== view || view.cards) return;
  const groups = collectedPacks(), close = () => closePackCards(view);
  const position = h('span', { class: 'pack-position', 'aria-live': 'polite' });
  const title = h('h2', {}, 'Zbrane karte');
  const stage = h('section', { class: 'pack-stage', 'aria-label': 'Karte', tabindex: '-1' });
  const buttons = groups.map((group, i) => h('button', { class: 'pack-tab' + (group.hero ? '' : ' shared'),
    'data-pack': group.id, title: group.name, 'aria-label': group.name + ' · ' + group.cards.length,
    'aria-pressed': 'false', onclick: () => select(i) },
    h('span', { class: 'pack-portrait', style: { '--x': group.x + '%' } },
      h('img', { src: group.pic.src, alt: '', draggable: 'false' })),
    h('span', { class: 'pack-name' }, group.name), h('b', {}, group.cards.length)));
  const menu = h('nav', { class: 'pack-collection', 'aria-label': 'Zbirke kart' }, buttons);
  let current = -1;
  function select(index, focus = false) {
    const group = groups[index];
    if (!group || current === index) return;
    if (current >= 0) buttons[current].setAttribute('aria-pressed', 'false');
    current = index;
    buttons[index].setAttribute('aria-pressed', 'true');
    if (focus) buttons[index].focus({ preventScroll: true });
    const button = buttons[index];
    if (button.offsetTop < menu.scrollTop || button.offsetTop + button.offsetHeight > menu.scrollTop + menu.clientHeight) {
      menu.scrollTop = button.offsetTop - (menu.clientHeight - button.offsetHeight) / 2;
    }
    const show = key => {
      group.at = key;
      const i = group.cards.findIndex(c => c.key === key);
      position.textContent = `${i + 1} / ${group.cards.length}`;
      position.setAttribute('aria-label', group.cards[i].name + ' · ' + position.textContent);
    };
    title.textContent = group.name;
    view.deck?.destroy();
    view.deck = cardDeck(group, group.at, show);
    stage.replaceChildren(view.deck.el);
    show(group.at || group.cards[0].key);
  }
  const dialog = view.cards = h('dialog', { class: 'pack-cards', 'aria-label': 'Zbrane karte',
    oncancel: e => { e.preventDefault(); close(); },
    onclick: e => { if (e.target === dialog) close(); },
    onkeydown: e => {
      if (e.target.closest('.dk-sources')) return;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        select(current + (e.key === 'ArrowUp' ? -1 : 1), true);
      } else view.deck?.key(e);
    }
  }, h('div', { class: 'pack-gallery' },
    h('header', {}, h('button', { class: 'dk-btn pack-back', onclick: close }, dkUse('arrow'), 'Nazaj v torbo'), title, position),
    groups.length ? [menu, stage] : h('div', { class: 'pack-card-slots', 'aria-hidden': 'true' },
      Array.from({ length: 6 }, () => h('i', {})))));
  view.overlay.append(dialog);
  view.overlay.classList.add('browsing');
  view.overlay.querySelector('.pack-pouch').setAttribute('aria-expanded', 'true');
  dialog.showModal();
  select(Math.max(0, groups.findIndex(g => g.id === HEROES[0]?.id)));
  if (groups.length) stage.focus({ preventScroll: true });
  if (SOUND_ON && VOLUME > 0) {
    pocketSound ||= new Audio(PACK_ART.clasp);
    pocketSound.volume = VOLUME;
    pocketSound.currentTime = 0;
    pocketSound.play().catch(() => {});
  }
}

function sellItem(view, selected) {
  if (inventory !== view || !view.shop || view.selection !== selected) return;
  const R = S.run, { id, group, i } = selected;
  if (R[group][i] !== id) return;
  if (group === 'gearSlots') {
    R.relics.splice(R.relics.indexOf(id), 1);
    R.gearSlots[i] = null;
    delete R.wearers[id];
    if (id === 'alatir') updateAlatir();
  } else {
    if (S.healAim?.id === id) healAimStop();
    removePotion(id, i);
  }
  R.gold += salePrice(ITEMS[id]);
  finishTrade(view);
}
function finishTrade(view) {
  arrangeInventory();
  bankGold();
  // Save the matching stock and inventory so loading a checkpoint cannot replay a sale.
  if (!S.testMode) writeSave('shop');
  renderTravelPanel();
  sfx('ok');
  view.paint();
}
// The pedlar's goods lie in a grid like the bag's. One button serves both sides: Kupi while his thing is picked, Prodaj while
// yours is, with the purse beside it. What the purse cannot pay turns both counters red.
const UPGRADE = { upgrade: true };
const offerPrice = offer => offer === UPGRADE ? PACKS[S.run.pack + 1].price : ITEMS[offer.id].price;
const offerBlock = offer => offer === UPGRADE ? '' : offer.sold ? 'Prodano' : has(offer.id) ? 'Že imaš' : !itemFits(ITEMS[offer.id]) ? 'Ni prostora' : '';
const tooDear = view => !!view.offer && !offerBlock(view.offer) && offerPrice(view.offer) > S.run.gold;
const purseTag = view => h('span', { class: 'goldtag' + (tooDear(view) ? ' short' : ''), title: 'Zlatniki', 'aria-label': zlat(S.run.gold) + (tooDear(view) ? ', premalo' : '') }, h('i', { class: 'coin' }), S.run.gold);
function buyOffer(view, offer) {
  const R = S.run, price = offerPrice(offer);
  if (offerBlock(offer) || R.gold < price) return;
  if (offer === UPGRADE) { R.pack++; view.offer = null; }
  else {
    // Remember the empty slot before incrementing the count of an already owned potion.
    const it = ITEMS[offer.id], free = R.pockets.indexOf(null);
    if (!giveItem(it.id, false)) return;
    offer.sold = true;
    view.offer = null;
    view.selection = it.kind === 'relic'
      ? { group: 'gearSlots', id: it.id, i: R.gearSlots.indexOf(it.id) }
      : { group: 'pockets', id: it.id, i: free };
  }
  R.gold -= price;
  finishTrade(view);
}
function tradeBar(view) {
  const offer = view.offer, sel = view.selection, it = !offer && sel && ITEMS[sel.id], block = offer ? offerBlock(offer) : '';
  const deal = () => {
    // the same button turns from Kupi to Prodaj: a double tap must not sell what it has just bought
    if (inventory !== view || performance.now() - view.dealt < DEAL_REST) return;
    view.dealt = performance.now();
    if (offer) buyOffer(view, offer); else sellItem(view, sel);
  };
  return h('div', { class: 'pack-trade' },
    h('button', { class: 'btn primary ' + (it ? 'pack-sell' : 'pack-buy'), disabled: !it && (!offer || !!block || tooDear(view)), onclick: deal },
      block || [it ? 'Prodaj' : 'Kupi', offer || it ? [h('i', { class: 'coin' }), it ? salePrice(it) : offerPrice(offer)] : null]),
    purseTag(view));
}
const DEAL_REST = 450;
function shopPanel(view) {
  const next = PACKS[S.run.pack + 1];
  const ware = (offer, id, name, art) => { const block = offerBlock(offer);
    return h('button', { class: 'pack-ware' + (offer.sold ? ' sold' : ''), 'data-offer': id, title: name, 'aria-label': `${name} · ${block || zlat(offerPrice(offer))}`,
      'aria-pressed': String(view.offer === offer), onclick: () => { view.offer = offer; sfx('sel'); view.paint(); view.overlay.querySelector('.pack-ware[aria-pressed="true"]')?.focus({ preventScroll: true }); } },
      h('span', { class: 'ware-art' }, art), h('span', { class: 'ware-price' }, offer.sold ? 'prodano' : [h('i', { class: 'coin' }), offerPrice(offer)])); };
  return h('aside', { class: 'pack-shop' },
    h('div', { class: 'shophead' }, objEl('krosnjar', 1, 'npc'), h('h2', {}, 'Krošnjar')),
    h('div', { class: 'pack-wares' }, view.shop.stock.map(offer => ware(offer, offer.id, ITEMS[offer.id].name, itemIcon(offer.id))),
      next ? ware(UPGRADE, 'pack', next.name, packExterior(next)) : null),
    tradeBar(view));
}
