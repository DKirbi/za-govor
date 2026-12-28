// Item and opponent faces from main, used directly in the collection deck.
const COLL = BGX.collection;
const collPic = (id, cls = '') => COLL.art[id] ? h('img', { class: cls, src: COLL.art[id].src, alt: '', draggable: 'false' }) : null;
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
// when an item works (Codex's wording), from its data in world.json
const ITEM_WHEN = { passive: 'Vso pot', manual: 'Po izbiri', start: 'Ob začetku bitke', hurt: 'Ob poškodbi', fallen: 'Ob padcu junaka', locked: 'Ob zapori ali spanju' };
const itemPrice = it => h('span', { class: 'dk-coin' }, h('i', { 'aria-hidden': 'true' }), it.price, h('span', { class: 'sr-only' }, ' zlatnikov'));
function itemFaces(id) {
  const it = ITEMS[id], cls = 'item ' + (it.kind === 'relic' ? 'relic' : it.kind === 'heal' ? 'heal' : it.poison ? 'poison' : 'use');
  return [collFront(cls, id, it.name, itemTag(it), [dkOrn(ITEM_WHEN[it.kind === 'heal' ? 'manual' : it.when || 'passive'] || 'Na poti'), h('p', { class: 'dk-top' }, it.text), itemPrice(it)]),
    collBack(cls, it.name, [dkOrn('Na poti'), h('p', {}, COLL.items[id]), dkOrn('Kje ga dobiš'), h('p', {}, `V skrinji ali pri krošnjarju za ${zlat(it.price)}.`)])];
}
