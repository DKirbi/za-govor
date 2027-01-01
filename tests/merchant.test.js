// Drive one repeatable Krošnjar visit. Only the starting pack, stock and purse are seeded.
const { openGame, runner } = require('./harness');
const { check, run } = runner('Krošnjar · inspect, buy, wear, move and sell');

run(async () => {
  const ctx = await openGame({ width: 1120, height: 820 });
  const { page, errors, shot } = ctx;
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const state = () => page.evaluate(() => {
    const r = window.__ZG.S.run;
    return { gold: r.gold, pockets: r.pockets, gear: r.gearSlots, owners: r.wearers,
      sold: r.stops.find(s => s.kind === 'shop').stock.filter(o => o.sold).map(o => o.id) };
  });
  const cell = i => '.gearSlots [data-cell="' + i + '"]';
  const potion = i => '.pockets [data-slot="' + i + '"]';
  const buy = id => page.click('[data-offer="' + id + '"] .pack-buy');
  const center = selector => page.$eval(selector, el => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  });
  async function drag(from, to, during) {
    await page.mouse.move(...await center(from));
    await page.mouse.down();
    await page.mouse.move(...await center(to), { steps: 8 });
    if (during) await during();
    await page.mouse.up();
  }
  await page.evaluate(() => {
    const Z = window.__ZG;
    Z.newRun('kurent');
    Z.setParty(['kurent', 'jurij', 'krpan']);
    const r = Z.S.run;
    r.pack = 2;
    r.gold = 200;
    Z.enterRegion(2);
    for (const id of ['velesov-rog', 'ziva-voda', 'zeliscni-caj']) Z.giveItem(id);
    const shop = r.stops.find(s => s.kind === 'shop');
    shop.stock = ['zeliscni-caj', 'arnikino-mazilo', 'perunova-medica', 'perunova-sekira'].map(id => ({ id, sold: false }));
    r.stops.forEach(s => { if (s.x < shop.x) s.passed = true; });
    r.x = shop.x - 1;
    Z.go('travel');
    Z.travelAct('go');
  });
  await page.waitForSelector('.pack-shop');
  check(await page.evaluate(() => {
    const exterior = document.querySelector('.tv-bag .pack-exterior');
    const mark = exterior.querySelector('.pack-emblem');
    const base = exterior.querySelector('img');
    return getComputedStyle(mark, '::after').maskImage.includes('data:image/svg+xml') &&
      mark.offsetWidth > 0 && base.naturalWidth > 0 && !!document.querySelector('.pack-upgrade .pack-emblem');
  }), 'the HUD and upgrade each have their own removable emblem');
  check(await page.evaluate(() => {
    const bag = document.querySelector('.pack-lining'), fabric = bag.querySelector('.pack-fabric');
    const grid = bag.querySelector('.gear-cell'), slot = bag.querySelector('.pockets .pack-slot');
    const before = slot.getBoundingClientRect().width;
    bag.style.setProperty('--pack-divider', 'rgb(0, 255, 0)');
    bag.style.setProperty('--fabric', 'rgb(20, 40, 60)');
    const changed = getComputedStyle(grid).outlineColor === 'rgb(0, 255, 0)' &&
      getComputedStyle(fabric).backgroundColor === 'rgb(20, 40, 60)' && slot.getBoundingClientRect().width === before;
    bag.style.removeProperty('--pack-divider');
    bag.style.removeProperty('--fabric');
    return changed;
  }), 'grid and lining can be reskinned independently of capacity or cell bounds');
  const initial = await state();
  await page.click('[data-offer="perunova-sekira"] .pack-inspect');
  check(JSON.stringify(initial) === JSON.stringify(await state()) && await page.$('.pack-preview .pack-buy') &&
    !await page.$('.pack-sell'), 'inspecting the axe shows Buy without charging or offering to sell it');
  await shot('torba-merchant-offer');
  await page.click('.pack-preview .pack-buy');
  await page.click('.pack-owner:nth-of-type(2)');
  const axe = 'perunova-sekira';
  const equipped = await state();
  check(equipped.gold === 140 && equipped.owners[axe] === 'jurij' && equipped.gear.filter(x => x === axe).length === 4 &&
    await page.$eval('.gearSlots [data-item="perunova-sekira"] b', b => b.textContent === 'Ju'),
    'buying the square axe spends 60 once and assigning it to Jurij updates its badge');
  await shot('torba-merchant-equipped');
  await drag(cell(1), cell(5));
  const moved = await state();
  check(moved.gear[4] === 'velesov-rog' && !moved.gear[0], 'dragging the second half of a horn moves the whole item');
  await drag(cell(2), cell(0), async () => {
    check(await page.$('.gear-cell.blocked') && !await page.$('.pack-landing'), 'blocked placement shows a red footprint without a landing image');
  });
  check(JSON.stringify(moved) === JSON.stringify(await state()), 'a collision leaves the inventory and purse intact');
  await page.click('.gearSlots [data-item="velesov-rog"]');
  await page.click('.pack-sell');
  check((await state()).gold === 172, 'selling the horn pays 32 and frees both cells');
  await drag(cell(7), cell(5), async () => {
    check(await page.$$eval('.gear-cell.drop', cells => cells.length === 4) &&
      await page.$eval('.pack-landing', el => getComputedStyle(el).filter.includes('blur')),
      'a valid drop previews the entire 2×2 footprint and blurred axe');
    await shot('torba-merchant-drag');
  });
  const relocated = await state();
  check(relocated.gear.join() === [axe, axe, null, null, axe, axe, null, null].join() &&
    relocated.owners[axe] === 'jurij', 'the moved axe keeps its wearer');
  await buy('zeliscni-caj');
  check(await page.$('.pockets [data-slot="2"][aria-pressed=true]') && (await state()).gold === 157,
    'buying a second tea selects its new slot');
  await drag(potion(2), potion(0));
  check((await state()).pockets.slice(0, 3).join() === 'zeliscni-caj,zeliscni-caj,ziva-voda', 'dragging onto another consumable swaps the two');
  await page.click('.pack-sell');
  check((await state()).gold === 164 && !(await state()).pockets[0], 'one tea sells for 7 and leaves a hole');
  await buy('arnikino-mazilo');
  await buy('perunova-medica');
  await drag(potion(1), potion(7));
  const packed = await state();
  check(packed.pockets.join() === 'arnikino-mazilo,,ziva-voda,perunova-medica,,,,zeliscni-caj' &&
    packed.gold === 109 && packed.sold.length === 4, 'new purchases refill gaps and can be reordered');
  check(await page.$$eval('.tv-gear .goldtag, .pack-lining .goldtag', tags =>
    tags.length === 2 && tags.every(tag => tag.textContent.trim() === '109')),
    'the purse inside the bag and the travel HUD agree during trading');
  await buy(axe);
  check(JSON.stringify(packed) === JSON.stringify(await state()), 'sold stock cannot be charged twice');
  await shot('torba-merchant-packed');
  await page.reload();
  await page.waitForFunction(() => !!window.__ZG);
  await page.evaluate(() => {
    const Z = window.__ZG;
    Z.S.revealOff = true;
    Z.S.tutOn = false;
  });
  await page.waitForSelector('.mm-item', { visible: true });
  await page.click('.mm-item'); // Nadaljuj pot
  await page.waitForSelector('.tv-bag');
  await page.keyboard.press('ArrowRight');
  await page.waitForSelector('.pack-shop', { timeout: 5000 });
  check(JSON.stringify(packed) === JSON.stringify(await state()), 'the checkpoint preserves gold, stock, owner and exact inventory coordinates');
  await page.click('.gearSlots [data-item="perunova-sekira"]');
  await page.click('.pack-sell');
  const final = await state();
  check(final.gold === 157 && final.gear.every(x => !x) && !final.owners[axe] &&
    !await page.$('.pack-ghost, .pack-landing'), 'the equipped axe sells for 48 and clears every occupied cell and wearer');

  // A real purchase of both hint items with the new pack geometry.
  const thread = 'zlata-nit', seed = 'praprotno-seme';
  const fit = await page.evaluate(([thread, seed]) => {
    const Z = window.__ZG;
    Z.S.know = 'ucenjak';
    Z.newRun('kurent');
    const r = Z.S.run;
    r.pack = 0; // the earlier visit banked a mountain pack
    const blocked = !Z.giveItem(thread);
    r.pack = 1;
    r.gold = 155;
    Z.enterRegion(2);
    const shop = r.stops.find(s => s.kind === 'shop');
    shop.stock = [seed, thread].map(id => ({ id, sold: false }));
    Z.go('travel');
    Z.openShop(shop);
    return blocked;
  }, [thread, seed]);
  check(fit, 'the starter cannot take Zlata nit');
  await page.click('[data-offer="praprotno-seme"] .pack-inspect');
  const painted = id => page.evaluate(id => {
    const el = document.querySelector('.pack-preview img');
    const sprite = document.querySelector('[data-offer="' + id + '"] .icon');
    return el?.src === COLL.art[id].src && el.naturalWidth === 600 &&
      getComputedStyle(sprite).backgroundImage.includes(ICONS[id]) && ICONS[id].startsWith('data:image/webp');
  }, id);
  await page.waitForFunction(() => document.querySelector('.pack-preview img')?.complete);
  check(await painted(seed), 'Praprotno seme has its painted potion icon and full collection painting');
  await shot('torba-fern');
  await buy(seed);
  await buy(thread);
  await page.waitForFunction(() => document.querySelector('.pack-preview img')?.complete);
  const items = await state();
  check(await painted(thread) && items.gold === 0 && items.gear.length === 4 &&
    items.gear.every(x => x === thread) && items.pockets[0] === seed && !items.owners[seed],
    'the 120-coin painted spool fills a 2×2 square and the 35-coin potion sits in Napoji');
  await shot('torba-thread');
  await page.click('.pack-close');
  const frames = await page.evaluate(() => {
    const Z = window.__ZG, r = Z.S.run;
    Z.stopBattle(r.stops.find(s => s.enemies));
    return { n: Z.framesAlive().map(f => f.n), seed: r.seme.slice(), free: r.pockets.every(x => !x) };
  });
  check(frames.free && frames.seed.join() === '2' && frames.n.join() === '2,2',
    'using a potion with the spool frees the slot, marks two starts and leaves two battles of potion effect');

  await page.setViewport({ width: 390, height: 780, isMobile: true, hasTouch: true });
  await page.waitForFunction(() => !!window.__ZG);
  await page.evaluate(() => {
    const Z = window.__ZG;
    Z.S.revealOff = true;
    Z.newRun('kurent');
    Z.S.run.pack = 2;
    Z.enterRegion(2);
    Z.go('travel');
    Z.giveItem('ziva-voda');
    Z.giveItem('velesov-rog');
    Z.openBag();
  });
  async function swipe(from, to) {
    const [x, y] = await center(from), [u, v] = await center(to);
    const finger = await page.touchscreen.touchStart(x, y);
    for (let i = 1; i <= 6; i++) await finger.move(x + (u - x) * i / 6, y + (v - y) * i / 6);
    await finger.end();
  }
  await swipe(potion(0), potion(7));
  await swipe(cell(0), cell(6));
  const phone = await state();
  check(phone.pockets[7] === 'ziva-voda' && phone.gear.join() === ',,,,,,velesov-rog,velesov-rog',
    'touch dragging moves a potion and both cells of the horn on a phone');
  await swipe(potion(7), cell(1));
  check(JSON.stringify(phone) === JSON.stringify(await state()) && !await page.$('.pack-ghost, .pack-landing'),
    'a touch drop in the wrong compartment cancels cleanly');
  check(!errors.length, 'no browser errors', errors.join(' | '));
  return ctx;
});
