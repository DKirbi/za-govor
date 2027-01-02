// ============================================================ the collection: opponent and item cards (23 Dec 2026)
// Shared faces for Dosežki in junaki and the card pocket in Torba (art/exports/collection-cards.json).
//  - an opponent's card opens once the opponent is beaten on a journey, as its entry did before (foeBeaten, src/menu.js);
//  - an item's card opens once the party has had the item on a journey (ACHP.sets.items, giveItem in src/inventory.js);
//  - an opponent marked `soon` is painted but not in the game yet: its card is open and says so.
// The texts are in data/collection.json; an item's name, price and effect come from data/world.json, so they stay true.
const COLL = BGX.collection;
const collPic = (id, cls = '') => COLL.art[id] ? h('img', { class: cls, src: COLL.art[id].src, alt: '', draggable: 'false' }) : ICONS[id] ? h('img', { class: 'px ' + cls, src: ICONS[id], alt: '', draggable: 'false' }) : null;   // not painted yet: its small icon
const itemFound = id => (ACHP.sets.items || []).includes(id);
function noteItem(id) { if (!achOn() || itemFound(id)) return; achSetAdd('items', id); achSave(); }

// Codex's faces (src/cards.css): the painting, the plate in the kind's colour, the text under it; the reverse is a story card
const collFront = (cls, id, name, sub, body) => h('div', { class: 'dk-f coll ' + cls }, h('div', { class: 'dk-pic' }, collPic(id)), h('div', { class: 'dk-name' }, dkOrn(sub), dkTitle(name)), h('div', { class: 'dk-text' }, body), dkCorners());
const collBack = (cls, name, body) => { const f = storyFace(dkUse('flower', 'dk-prop'), null, name, body); f.className += ' coll ' + cls; return f; };
function illustratedFace(name, sub, pic, text) {
  const front = collFront('keepsake', null, name, sub, h('p', { class: 'dk-top' }, text));
  if (pic) front.querySelector('.dk-pic').append(h('img', { src: pic.src, alt: '', draggable: 'false' }));
  return front;
}
function foeFaces(id) {
  const C = COLL.foes[id];
  const moves = Object.entries(C.moves);
  return [collFront('foe', id, C.name, C.sub, [dkOrn('Napadi'), h('div', { class: 'dk-moves n' + moves.length }, moves.map(([m, t]) => h('p', {}, h('b', {}, m), h('span', {}, t))))]),
    collBack('foe', C.name, [dkOrn('Iz pripovedk'), h('p', {}, C.lore), dkOrn('V boju'), h('p', {}, C.tactics),
      C.soon ? h('p', { class: 'dk-when' }, `Na poti ${id === 'jaga-baba' ? 'je' : 'ga'} še ne srečaš.`) : null])];
}
function openFoeCard(id) {
  const C = COLL.foes[id]; if (!C) return false;
  const [front, back] = foeFaces(id);
  return cardViewer({ label: C.name, blocks: true, tone: 'port-cv coll-cv', kicker: `Karta nasprotnika · ${C.name}`, front, back });
}
// when an item works (Codex's wording), from its data in world.json
const ITEM_WHEN = { passive: 'Vso pot', manual: 'Po izbiri', start: 'Ob začetku bitke', hurt: 'Ob poškodbi', fallen: 'Ob padcu junaka', locked: 'Ob zapori ali spanju' };
const itemPrice = it => h('span', { class: 'dk-coin' }, h('i', { 'aria-hidden': 'true' }), it.price, h('span', { class: 'sr-only' }, ' zlatnikov'));
function itemFaces(id) {
  const it = ITEMS[id], cls = 'item ' + (it.kind === 'relic' ? 'relic' : it.kind === 'heal' ? 'heal' : it.poison ? 'poison' : 'use');
  return [collFront(cls, id, it.name, itemTag(it), [dkOrn(ITEM_WHEN[it.kind === 'heal' ? 'manual' : it.when || 'passive'] || 'Na poti'), h('p', { class: 'dk-top' }, it.text), itemPrice(it)]),
    collBack(cls, it.name, [dkOrn('Na poti'), h('p', {}, COLL.items[id]), dkOrn('Kje ga dobiš'), h('p', {}, it.only === 'shop' ? `Samo pri krošnjarju za ${zlat(it.price)}.` : `V skrinji ali pri krošnjarju za ${zlat(it.price)}.`)])];
}
function openItemCard(id) {
  const it = ITEMS[id], F = itemFaces(id);
  return cardViewer({ label: it.name, blocks: true, tone: 'port-cv coll-cv', kicker: `Karta predmeta · ${it.name}`, front: F[0], back: F[1] });
}
// a small card in a grid: the painting and the name, or gray with ???
const collTile = (id, name, open, fn, why, tag) => h('li', {}, open
  ? h('button', { class: 'colltile', 'data-card': id, onclick: fn, 'aria-label': `${name}: odpri karto` }, collPic(id), h('b', {}, name), tag ? h('span', {}, tag) : null)
  : h('div', { class: 'colltile locked', title: why }, h('i', { 'aria-hidden': 'true' }, '?'), h('b', {}, '???')));

// the Predmeti tab
function itemsSection() {
  const kinds = [['Predmeti', it => it.kind === 'relic'], ['Napoji', it => it.kind === 'use' && !it.poison], ['Strupi', it => it.kind === 'use' && it.poison], ['Zdravila', it => it.kind === 'heal']];
  const all = WORLD.items, known = all.filter(it => itemFound(it.id)).length;
  return h('section', {},
    h('h2', {}, 'Predmeti', h('span', { class: 'tag' }, `najdenih ${known} od ${all.length}`)),
    h('p', { class: 'muted sec-lead' }, 'Karto predmeta dobiš, ko ga prvič najdeš v skrinji, kupiš pri krošnjarju ali dobiš od šefa.'),
    kinds.map(([title, is]) => h('div', { class: 'collgroup' }, h('h3', {}, title),
      h('ul', { class: 'collgrid' }, all.filter(is).map(it => collTile(it.id, it.name, itemFound(it.id), () => openItemCard(it.id), 'Še nenajden predmet', itemPrice(it)))))));
}
// under the opponents of the road (foesSection, src/menu.js): the painted ones still to come
function soonFoes() {
  const ids = Object.keys(COLL.foes).filter(k => COLL.foes[k].soon);
  return ids.length ? h('div', { class: 'collgroup' }, h('h3', {}, 'Še prihajajo'), h('ul', { class: 'collgrid' }, ids.map(k => collTile(k, COLL.foes[k].name, true, () => openFoeCard(k), '', 'kmalu na poti')))) : null;
}
