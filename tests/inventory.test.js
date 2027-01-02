// The same inventory is used for travel, trade and real-time battle.
const { openGame, runner } = require('./harness');
const { check, run } = runner('Torba and Krošnjar');

run(async () => {
  const ctx = await openGame();
  const { page, errors } = ctx;
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const ev = fn => page.evaluate(fn), rest = () => new Promise(r => setTimeout(r, 480));   // the one trade button rests after each deal
  const started = await ev(() => {
    const Z = window.__ZG;
    Z.newRun('kurent');
    Z.setParty(['kurent', 'jurij']);
    Z.enterRegion(2);
    const R = Z.S.run, stop = R.stops.find(s => s.kind === 'shop');
    R.stops.forEach(s => { if (s.x < stop.x) s.passed = true; });
    R.x = stop.x - 1;
    R.gold = 1900;
    stop.stock = [{ id: 'perunova-sekira', sold: false }, { id: 'zeliscni-caj', sold: false }];
    const hp = Z.S.heroes[0].maxHp;
    Z.giveItem('alatir');
    for (const id of ['ziva-voda', 'zeliscni-caj']) Z.giveItem(id);
    Z.go('travel');
    Z.travelAct('go');
    return { hp, blocked: !Z.giveItem('velesov-rog') && !Z.giveItem('ziva-voda') };
  });
  await page.waitForSelector('.pack-shop');
  const packGeometry = () => ev(() => {
    const box = selector => document.querySelector(selector).getBoundingClientRect();
    return [box('.pack-lining').width, box('.pockets .pack-slot').width, box('.gear-cell').width];
  });
  let [width, potionCell, gearCell] = await packGeometry();
  check(await ev(() => window.__ZG.WORLD.items.every(it => ICONS[it.id].startsWith('data:image/webp')) &&
    SPRITES.krosnjar.startsWith('data:image/webp') && getComputedStyle(document.querySelector('.pack-slot .icon')).imageRendering === 'auto'),
    'the inventory and merchant use the painted artwork with smooth scaling');
  check(started.blocked && await ev(() => [...document.querySelectorAll('.pack-ware:not([data-offer=pack])')].every(w => { document.querySelector(`[data-offer="${w.dataset.offer}"]`).click(); const b = document.querySelector('.pack-trade .btn'); return b.disabled && b.textContent === 'Ni prostora'; })),
    'a full starter bag blocks overflow and disables purchases in both compartments');
  await page.click('.pack-close');
  check(!await page.$('.pack-shop'), 'closing the bag closes the shop');
  await page.click('.tv-prompt .primary');
  await page.click('.gearSlots .pack-slot');
  await page.click('.pack-hero:nth-of-type(2)');
  await page.click('.pack-hero:nth-of-type(2)');
  check(await ev(() => document.querySelector('.gearSlots b').textContent === 'Ju'), 'the selected bearer’s actual initials appear on equipment');
  await rest();
  await page.click('.pack-sell');
  check(await ev(() => window.__ZG.S.run.gold === 1948 && !window.__ZG.S.run.relics.length) &&
    await ev(() => window.__ZG.S.heroes[0].maxHp) === started.hp, 'selling Alatir pays 48 and reverses the health bonus');
  await page.click('[data-offer="perunova-sekira"]');
  check(await ev(() => document.querySelector('.pack-trade .pack-buy').disabled &&
    document.querySelectorAll('.gear-cell').length === 2), 'the starter cannot take a square axe even when empty');
  await page.click('.pockets [data-slot="0"]');
  await rest();
  await page.click('.pack-sell');
  await page.click('.pockets [data-slot="1"]');
  await page.click('.pockets [data-slot="0"]');
  check(await ev(() => window.__ZG.S.run.pockets[0] === 'zeliscni-caj' && !window.__ZG.S.run.bag['ziva-voda'] &&
    window.__ZG.S.run.gold === 1968), 'selling and moving a potion to the freed slot preserve counts');
  for (const [potions, gear, gold] of [[6, 4, 1668], [8, 8, 1008], [10, 12, 8]]) {
    await rest();
    await page.click('[data-offer=pack]');
    await page.click('.pack-trade .pack-buy');
    const result = await ev(() => [document.querySelectorAll('.pockets .pack-slot').length,
      document.querySelectorAll('.gear-cell').length, window.__ZG.S.run.gold]);
    check(result.join() === [potions, gear, gold].join(), 'the next purchase expands the grid and deducts its exact price', result.join());
    const [nextWidth, potionSize, gearSize] = await packGeometry();
    check(nextWidth > width && potionSize === potionCell && gearSize === gearCell,
      'larger packs increase interior space and keep the same cell sizes');
    width = nextWidth;
    if (gear === 4) {
      check(await ev(() => !window.__ZG.giveItem('stribogova-piscal')), 'a 4×1 flute cannot wrap across two short rows');
      await rest();
      await page.click('[data-offer="perunova-sekira"]');
      await page.click('.pack-trade .pack-buy');
      check(await ev(() => window.__ZG.S.run.gold === 1608 && window.__ZG.S.run.gearSlots.every(x => x === 'perunova-sekira')),
        'the axe fills the 2×2 square and the price is deducted once');
    }
    if (gear === 8) {
      check(await ev(() => !window.__ZG.giveItem('stribogova-piscal')), 'four free cells in two rows do not fit the flute');
      await page.click('.gearSlots [data-slot="2"]');
      check(await ev(() => window.__ZG.S.run.gearSlots.join() === ',,perunova-sekira,perunova-sekira,,,perunova-sekira,perunova-sekira'),
        'tapping a free cell moves the entire axe');
    }
  }
  check(!await page.$('[data-offer=pack]'), 'the last expansion cannot be bought again');
  check(await ev(() => !document.querySelector('.pack-collection') && document.querySelector('.pack-lining .goldtag').textContent === '8' &&
    document.querySelector('.pack-pouch').getAttribute('aria-expanded') === 'false'), 'the card pocket starts shut with gold underneath');
  await page.click('.pack-pouch');
  check(await ev(() => {
    const groups = collectedPacks();
    const names = groups.flatMap(g => g.cards.map(c => c.name));
    return names.includes('Kurent') && names.includes('Kamen Alatir') && names.includes('Perunova sekira') &&
      names.filter(name => name === 'Živa voda').length === 1 && names.length === Number(document.querySelector('.pack-card-count b').textContent);
  }), 'the pocket counts all collected cards and includes sold equipment and consumables only once');
  check(await ev(() => {
    const modal = document.querySelector('dialog.pack-cards:modal');
    const card = modal.querySelector('.dk-slot.cur');
    return !modal.closest('.pack-panel') && !document.querySelector('.pack-lining .pack-collection') &&
      modal.contains(document.activeElement) && getComputedStyle(modal, '::backdrop').backdropFilter.includes('blur') &&
      card.clientHeight > 500 && Math.abs(card.clientHeight / card.clientWidth - 1.5) < .02 &&
      card.querySelector('.dk-pic img').src === BGX.covers.kurent.src;
  }), 'the modal above the blurred bag shows the active hero’s portrait deck from main');
  await page.click('[data-pack="items"]');
  await page.keyboard.press('ArrowRight');
  check(await ev(() => document.querySelector('.dk-tab:nth-of-type(2)').getAttribute('aria-selected') === 'true' &&
    document.querySelector('.dk-slot.cur .coll.item') && document.querySelector('.pack-preview h3').textContent === 'Perunova sekira'),
    'browsing collected items leaves the selected shop item alone');
  await page.keyboard.press('Escape');
  check(!await page.$('.pack-collection') && await page.$('.pack-shop') && await ev(() => document.activeElement.matches('.pack-pouch')),
    'Escape closes the pocket first and returns focus to the bag');
  await page.reload();
  await page.waitForFunction(() => !!window.__ZG);
  const restored = await ev(() => {
    const Z = window.__ZG;
    Z.S.revealOff = true;
    Z.S.tutOn = false;
    Z.loadSave();
    const R = Z.S.run;
    return R.pack === 3 && R.gold === 8 && R.pockets[0] === 'zeliscni-caj' &&
      R.relics.join() === 'perunova-sekira' && R.gearSlots[2] === 'perunova-sekira' && R.gearSlots[8] === 'perunova-sekira' &&
      R.stops.find(s => s.kind === 'shop').stock[0].sold;
  });
  check(restored, 'reload preserves the purchase, stock, gold and slot order');
  const arranged = await ev(() => {
    const Z = window.__ZG, R = Z.S.run;
    R.pack = 2;
    R.relics = [];
    R.gearSlots = [];
    const ok = Z.giveItem('stribogova-piscal') && Z.giveItem('velesov-rog') && Z.giveItem('pisanica');
    Z.openBag(null, 'stribogova-piscal');
    return ok && !Z.giveItem('krpanova-sol') && R.gearSlots.slice(0, 4).every(x => x === 'stribogova-piscal');
  });
  check(arranged, 'the mountain grid can hold a flute and two smaller items at once');
  const drag = async (from, to) => {
    const cell = async i => page.$eval('[data-cell="' + i + '"]', e => {
      const rect = e.getBoundingClientRect();
      return [rect.left + rect.width / 2, rect.top + rect.height / 2];
    });
    await page.mouse.move(...await cell(from));
    await page.mouse.down();
    await page.mouse.move(...await cell(to), { steps: 6 });
    await page.mouse.up();
  };
  await drag(5, 7);
  check(await ev(() => window.__ZG.S.run.gearSlots[4] === 'pisanica' && window.__ZG.S.run.gearSlots[6] === 'velesov-rog'),
    'dragging by the trailing cell swaps compatible items with their full footprint');
  await drag(0, 4);
  check(await ev(() => window.__ZG.S.run.gearSlots[0] === 'stribogova-piscal' && window.__ZG.S.run.gearSlots[4] === 'pisanica'),
    'a move colliding with two items is rejected without losing gear');
  const legacy = await ev(() => {
    const R = window.__ZG.S.run;
    R.pack = 0;
    delete R.gearWidth;
    inventory.paint();
    return document.querySelectorAll('.pack-extra [data-item]').length === 2 &&
      R.relics.every(id => R.gearSlots.includes(id)) && !window.__ZG.giveItem('kurentov-zvonec');
  });
  check(legacy, 'older saves keep oversized gear accessible without allowing overflow purchases');
  await ev(() => {
    achReset();
    SOUND_ON = false;
    inventory.paint();
    document.querySelector('.pack-pouch').click();
  });
  check(await ev(() => document.querySelector('.pack-card-count b').textContent === '0' &&
    document.querySelector('.pack-lining').style.getPropertyValue('--fill') === '0%' && !document.querySelector('.pack-collection button') &&
    document.querySelector('.pack-card-slots').textContent === '' && !document.querySelector('.pack-cards p')),
    'an empty collection opens with just empty slots and no paper stack or message');
  await page.click('.pack-back');
  await ev(() => {
    CHARS.forEach(c => { ACHP.seen.hero[c.id] = 1; });
    const hero = window.__ZG.S.heroes[0];
    hero.pts = rankCost(MAX_RANK);
    hero.sk[0] = MAX_RANK - 1;
    spendPoint(0, 1);
    ACHP.counters['foe:skrat'] = 1;
    inventory.paint();
  });
  await page.click('.pack-pouch');
  check(await ev(() => {
    const list = document.querySelector('.pack-collection');
    const tabs = [...list.querySelectorAll('.pack-tab:not(.shared)')];
    return tabs.length === CHARS.length && tabs.length > HEROES.length && list.scrollHeight > list.clientHeight &&
      tabs.every((tab, i) => tab.dataset.pack === CHARS[i].id) &&
      tabs[1].offsetTop > tabs[0].offsetTop && list.getBoundingClientRect().right < document.querySelector('.dk-slot.cur').getBoundingClientRect().left;
  }), 'the vertical selector lists all collected heroes beyond the party and scrolls independently');
  check(await ev(() => {
    const cards = [...document.querySelectorAll('.dk-slot')];
    return cards.length === 2 && cards[1].querySelector('.dk-art img').src === BGX.signCards['kurent:1'].src &&
      cards[1].offsetLeft === cards[0].offsetLeft && document.querySelector('.dk-tab.sign').offsetLeft > document.querySelector('.dk-tab.hero').offsetLeft;
  }), 'only the selected hero’s earned portrait and signature appear in the horizontal deck');
  await page.click('.dk-slot.cur button.dk-row');
  await page.click('.dk-flip');
  check(await ev(() => document.querySelector('.dk-slot.cur.turned')?.dataset.card === 's1' &&
    !document.querySelector('.dk-slot.cur .dk-back').inert), 'the hero skill opens the correct card, which can be turned over');
  await page.click('.dk-slot.cur .dk-source');
  await page.keyboard.press('Escape');
  check(!await page.$('.dk-sources[open]') && await page.$('.pack-cards:modal'), 'closing a source keeps the collection open');
  await page.keyboard.press('ArrowDown');
  check(await ev(() => document.querySelector('[data-pack="matjaz"]').getAttribute('aria-pressed') === 'true' &&
    document.querySelectorAll('.dk-slot').length === 1 && !document.querySelector('.dk-go')), 'up and down change characters without leaking skill cards');
  await page.keyboard.press('ArrowUp');
  check(await ev(() => document.querySelector('.dk-slot.cur').dataset.card === 's1'), 'switching back restores the selected card in each pack');
  check(await ev(() => {
    const list = document.querySelector('.pack-collection');
    list.lastElementChild.click();
    return list.scrollTop > 0 && document.querySelector('.dk-slot.cur .dk-pic img').src === BGX.collection.art.skrat.src &&
      parseFloat(document.querySelector('.pack-lining').style.getPropertyValue('--fill')) > 0;
  }), 'the last pack shows earned opponent paintings and the paper stack reflects collection size');
  await page.click('.pack-back');
  await ev(() => {
    achReset();
    ACHP.cards.sign = { 'perun:2': 1 };
    ACHP.cards.story.krpan = 1;
    inventory.paint();
  });
  await page.click('.pack-pouch');
  check(await ev(() => {
    const ids = [...document.querySelectorAll('.pack-tab')].map(e => e.dataset.pack);
    document.querySelector('[data-pack="perun"]').click();
    return ids.join() === 'krpan,perun' && document.querySelectorAll('.dk-slot').length === 1 &&
      document.querySelector('.dk-slot.cur').dataset.card === 's2';
  }), 'a story or skill alone earns a character pack, without adding uncollected heroes or cards');
  await page.click('.pack-back');
  await page.click('.pack-close');
  await ev(() => {
    const Z = window.__ZG;
    Z.newRun('kurent');
    Z.go('battle', Z.NODES[0]);
    Z.openBag();
  });
  check(await ev(() => !document.querySelector('.pack-preview') && !document.querySelector('.pack-page p') &&
    document.querySelectorAll('.pack-compartments .pack-slot').length === 22),
    'an empty bag has its grid and no empty-state panel or message');
  await page.click('.pack-pouch');
  const start = await ev(() => window.__ZG.B.time);
  await page.waitForFunction(time => window.__ZG.B.time > time + 0.15, {}, start);
  check(await page.$('.pack-panel') && await page.$('.pack-cards:modal') &&
    await ev(() => window.__ZG.S.run.pack === 3 && !window.__ZG.S.run.relics.length),
    'a new journey has the permanent pack, fresh contents and a running clock while viewing cards');
  await ev(() => {
    const Z = window.__ZG;
    Z.B.enemies.forEach(e => Z.damageEnemy(e, e.hp + 1));
  });
  await page.waitForFunction(() => window.__ZG.S.screen === 'result', { timeout: 5000 });
  const won = await ev(() => window.__ZG.S.run.gold);
  check(!await page.$('.pack-panel') && !await page.$('.pack-cards') && won > 8, 'a victory closes the viewer and bag and banks the reward');
  const next = await ev(() => {
    const Z = window.__ZG;
    Z.S.resultEl.remove();
    Z.newRun('kurent');
    Z.go('battle', Z.NODES[0]);
    Z.hurtParty(999, Z.B.enemies[0], true);
    return Z.S.run.gold;
  });
  check(next === won, 'the next journey starts with the banked balance');
  await page.waitForFunction(() => window.__ZG.S.screen === 'result', { timeout: 5000 });
  await page.reload();
  await page.waitForFunction(() => !!window.__ZG);
  const lost = await ev(() => {
    const Z = window.__ZG;
    Z.newRun('kurent');
    return [Z.S.run.gold, Z.S.run.pack];
  });
  check(lost[0] === Math.floor(won / 2) && lost[1] === 3, 'defeat halves the balance once and keeps the pack across reloads');
  await page.setViewport({ width: 390, height: 720, isMobile: true, hasTouch: true });
  await page.waitForFunction(() => !!window.__ZG);
  await ev(() => {
    const Z = window.__ZG;
    Z.S.revealOff = true;
    Z.newRun('kurent');
    Z.go('travel');
    CHARS.forEach(c => { ACHP.seen.hero[c.id] = 1; });
    ACHP.cards.sign = { 'kurent:1': 1, 'kurent:2': 1, 'kurent:3': 1 };
    Z.openBag();
  });
  await page.tap('.pack-pouch');
  const y = await page.$eval('.dk-slot.cur', el => el.getBoundingClientRect().top + el.clientHeight / 2);
  const finger = await page.touchscreen.touchStart(320, y);
  for (let x = 280; x >= 100; x -= 40) await finger.move(x, y);
  await finger.end();
  check(await ev(() => document.querySelector('.dk-slot.cur').dataset.card === 's1'),
    'swiping across the painting moves forward by one card');
  await page.tap('.dk-tab:nth-of-type(4)');
  check(await ev(() => document.querySelector('.dk-slot.cur').dataset.card === 's3'),
    'the first thumbnail tap after a swipe selects that card');
  await page.tap('[data-pack="krpan"]');
  check(await ev(() => document.querySelector('.dk-slot.cur .dk-title').textContent === 'Martin Krpan' &&
    document.querySelector('.pack-cards').scrollHeight <= innerHeight + 1), 'a portrait tap on a phone switches the hero in place');
  await page.tap('.pack-back');
  check(!await page.$('.pack-cards') && await page.$('.pack-panel'), 'the phone back button returns to the open bag');
  // Change battles before a practice word's delayed strikes can fire.
  check(await ev(() => {
    const Z = window.__ZG;
    Z.resetRun();
    achReset();
    Z.setParty(['kurent']);
    Z.go('battle', Z.NODES[0]);
    const word = Z.allWords().keys().next().value;
    const path = Z.findPath(word);
    path.forEach(i => { Z.B.grid[i].owner = 0; });
    resolveWord(word, path);
    Z.newRun('kurent');
    Z.go('battle', Z.NODES[0]);
    const hp = Z.B.enemies[0].hp;
    runLater(1);
    return Z.B.enemies[0].hp === hp && !Object.keys(ACHP.cards.sign).length;
  }), 'a delayed practice strike cannot damage a new opponent or add cards to the journey');
  check(!errors.length, 'no browser errors', errors.join(' | '));
  return ctx;
});
