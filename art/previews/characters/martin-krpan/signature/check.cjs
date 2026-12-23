// Run from a checkout with Node 18 or later. No browser or generated bundle required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../../../../..');
const read = file => fs.readFileSync(path.resolve(root,file), 'utf8');
const data = file => JSON.parse(read(file));
const {roster, foilPlates, opponents, items} = vm.runInNewContext(
  ['decks.js','foil.js','catalog.js'].map(file => read(path.join(__dirname,file))).join('\n') +
  '\n({roster, foilPlates, opponents, items})'
);
const assets = new Set();
for (const pack of ['signature-cards','opponents-and-items']) {
  for (const asset of data('art/manifests/'+pack+'.json').assets) {
    assert(!assets.has(asset.key),asset.key);
    assets.add(asset.key);
    for (const file of [asset.file,asset.export]) assert(fs.statSync(path.join(root,file)).size>0,file);
  }
}
function sprite(key) {
  const svg = read('art/exports/ui/cards/'+key+'.svg');
  assert.match(svg,/viewBox="0 0 40 40"/);
  assert.match(svg,/<(path|circle|ellipse) /);
}
for (const level of ['empty','next','rank-1','rank-2','rank-3']) sprite('levels/'+level);
assert.equal(Object.keys(roster).length,15);
assert.equal(Object.keys(foilPlates).length,45);
for (const hero of Object.values(roster)) {
  assert(assets.delete(hero.key+'0'));
  assert.equal(hero.skills.length,3);
  hero.skills.forEach((s,i)=>{
    const key = hero.key+(i+1);
    assert(assets.delete(key),key);
    assert(foilPlates[key].face && foilPlates[key].inlay,key);
    sprite('skills/'+hero.slug+'/'+s.id);
  });
}
assert.equal(opponents.length,13);
for (const foe of opponents) {
  assert(assets.delete(foe.id),foe.name);
  assert(foe.moves.length && foe.lore && foe.tactics);
  assert(!('hp' in foe || 'atk' in foe || 'ranks' in foe));
}
const world = data('data/world.json');
assert.equal(items.length,world.items.length);
for (const item of world.items) {
  const card = items.find(e=>e.id===item.id);
  assert(assets.delete(item.id),item.name);
  assert.equal(card.name,item.name);
  assert.equal(card.price,item.price);
  assert.equal(card.kind,item.poison?'poison':item.kind);
  assert.equal(card.when,item.kind==='heal'?'manual':item.when||'passive');
  assert(card.effect && card.tip);
}
assert.equal(assets.size,0);
console.log('Verified hero decks, foil, skill and rank sprites, opponents and all shop/chest items.');
