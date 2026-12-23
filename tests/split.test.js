// One skeleton for the road and the battle (Game Director, 8 Dec 2026): "so we always have the two parts of the screen
// separated, the animation part and the interaction part". Both screens are a header, the scene and the deck under it;
// the road's deck is as tall as the battle's, so walking into a fight (and back) moves nothing, in a window, in a short
// window that has to be scaled, in fullscreen and on a phone. The road's deck says where the party is going (Na poti …);
// a puzzle intro opens in the deck, under the scene, and the pause window steps aside for it.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('One layout for the road and the battle: header, scene, deck');

const box = page => page.evaluate(() => {
  const Z = window.__ZG, s = document.querySelector('.split > .scene'), d = document.querySelector('.split > .deck');
  const r = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(Math.round); };
  return { screen: Z.S.screen, scene: s && r(s), deck: d && r(d), zoom: Z.ZOOM };
});
const same = (a, b) => !!(a.scene && b.scene) && a.zoom === b.zoom && a.scene.every((v, i) => Math.abs(v - b.scene[i]) <= 1);
const fullscreen = async page => {
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'fs-test'; b.style.cssText = 'position:fixed;left:0;top:0;width:4px;height:4px;z-index:999';
    b.onclick = () => document.documentElement.requestFullscreen().then(() => b.remove()); document.body.append(b); });
  await page.click('#fs-test'); await sleep(400);
  return page.evaluate(() => !!document.fullscreenElement);
};
// the road, then a battle and back, twice: the first battle notes its deck, and from then on the scene stays put
async function roadAndBattle(page, party) {
  await page.evaluate(p => { const Z = window.__ZG; Z.newRun(p[0]); p.slice(1).forEach(id => Z.joinHero(id)); Z.go('travel'); }, party); await sleep(300);
  const seq = [await box(page)];
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => { const Z = window.__ZG; Z.stopBattle(Z.S.run.stops.find(s => s.enemies && !s.done)); }); await sleep(500);
    seq.push(await box(page));
    await page.evaluate(() => window.__ZG.go('travel')); await sleep(300);
    seq.push(await box(page));
  }
  return seq;
}

run(async () => {
  // ---- a computer: three windows, then fullscreen (where the road used to be scaled up to 1.66× and the battle not)
  for (const [w, hgt] of [[1069, 1132], [1440, 800], [1280, 720]]) {
    const { page, errors } = await openGame({ width: w, height: hgt });
    const seq = await roadAndBattle(page, ['krpan']);
    const ok = seq.slice(1).every((b, i, a) => !i || same(a[i - 1], b)) && seq[1].screen === 'battle' && seq[2].screen === 'travel';
    check(ok, `${w}×${hgt}: road → battle → road → battle, the scene keeps its place, size and scale`, seq.map(s => `${s.screen} ${s.scene.join(',')} ×${s.zoom}`).join(' | '));
    if (w === 1069) {
      const head = await page.evaluate(() => { const W = document.querySelector('.travelwrap'), d = W.querySelector('.deck.road');
        return { order: [...W.children].map(e => e.className.split(' ')[0]), way: d.querySelector('.tv-way').textContent.replace(/\s+/g, ' ').trim(),
          intro: !!d.querySelector('.tv-intro'), prompt: !!d.querySelector('.tv-prompt'), status: !!d.querySelector('.tv-status') }; });
      check(head.order.join() === 'bhead,scene,deck' && head.way === 'Na poti skozi Ptuj' && head.intro && head.prompt && head.status,
        'the road is a header, the scene and the deck: Na poti skozi Ptuj and the region\'s line in the deck, then the stop and the party', JSON.stringify(head));
      // a recruit makes the battle's side panel taller: the next battle notes it, and then the road follows again
      const three = await roadAndBattle(page, ['krpan', 'jurij', 'kurent']);
      check(three.slice(2).every((b, i, a) => !i || same(a[i - 1], b)), 'with three heroes too, once a battle has been seen', three.map(s => `${s.screen} ${s.scene.join(',')}`).join(' | '));
    }
    check(!errors.length, `${w}×${hgt}: no page or console errors`, errors.join(' | '));
  }
  {
    const { page, errors } = await openGame({ width: 1920, height: 1080 });
    const fs = await fullscreen(page);
    const seq = await roadAndBattle(page, ['krpan']);
    check(fs && seq.slice(1).every((b, i, a) => !i || same(a[i - 1], b)) && seq.every(s => s.scene[2] < 1100),
      'fullscreen 1920×1080: the road is no longer blown up to the whole screen, it keeps the battle\'s scene', seq.map(s => `${s.screen} ${s.scene.join(',')} ×${s.zoom}`).join(' | '));
    check(!errors.length, 'fullscreen: no page or console errors', errors.join(' | '));
  }

  // ---- the whole painting shows, from the top of the sky to the road, however short the window (Game Director, 23 Dec 2026)
  for (const [w, hgt] of [[1069, 1132], [1440, 800], [1280, 720]]) {
    const { page, errors } = await openGame({ width: w, height: hgt });
    const bad = await page.evaluate(async () => {
      const Z = window.__ZG, out = [], wait = ms => new Promise(r => setTimeout(r, ms));
      Z.newRun('krpan');
      for (let i = 0; i < Z.WORLD.regions.length; i++) {
        Z.enterRegion(i);
        for (const where of ['travel', 'battle']) {
          if (where === 'travel') Z.go('travel'); else Z.stopBattle(Z.S.run.stops.find(s => s.enemies && !s.done));
          // the layers follow a new scene size on the next drawn frame, which can be late on a busy machine
          await wait(200); for (let n = 0, H = -1; n < 20 && H !== (H = document.querySelector('.split > .scene').clientHeight); n++) { await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await wait(30); }
          const key = Z.WORLD.regions[i].bg, sc = document.querySelector('.split > .scene'), P = Z.BGX.packs[Z.BGX.tests[key].variants.B], s = sc.clientHeight / P.canvas.h;
          for (const L of P.layers) {
            const st = sc.querySelector(`[data-layer="${L.id}"]`).style, y = parseFloat(st.backgroundPositionY), tw = parseFloat(st.backgroundSize);
            const placed = L.stand != null || L.below != null || L.root != null || (key === 'ljubljanica' && where === 'battle');   // these follow the feet or the bottom edge
            if (!placed && Math.abs(y - L.y * s) > 1) out.push(`${key} ${where} ${L.id}: top at ${y}, not ${Math.round(L.y * s)}`);
            if (/^sky/.test(L.id) && (y > 0 || (!L.tileX && tw < sc.clientWidth))) out.push(`${key} ${where} ${L.id}: does not cover the scene`);
          }
        }
      }
      return out;
    });
    check(!bad.length, `${w}×${hgt}: every region shows its whole painting, on the road and in battle`, bad.slice(0, 6).join(' | '));
    check(!errors.length, `${w}×${hgt}: no page or console errors in any region`, errors.join(' | '));
  }

  // ---- a phone: the road is as tall as the screen, like the battle, and its header has the battle's two rows
  {
    const { page, errors, shot } = await openGame({ phone: true });
    const seq = await roadAndBattle(page, ['krpan']);
    check(seq.slice(1).every((b, i, a) => !i || same(a[i - 1], b)), 'phone: road → battle → road → battle, the scene keeps its place and size', seq.map(s => `${s.screen} ${s.scene.join(',')}`).join(' | '));
    const hd = await page.evaluate(() => { const r = s => Math.round(document.querySelector(s).getBoundingClientRect().height); return { head: r('.travelwrap > .bhead'), of: document.querySelector('.travelwrap .regof').offsetParent !== null }; });
    check(hd.of, 'phone: the road\'s header says pokrajina n od 10 on its second row, as a battle\'s says its level', JSON.stringify(hd));
    await shot('split-phone-road');
    check(!errors.length, 'phone: no page or console errors', errors.join(' | '));
  }

  // ---- every region says where the road goes
  {
    const { page } = await openGame();
    const via = await page.evaluate(() => window.__ZG.WORLD.regions.map(r => [r.id, r.via]));
    check(via.every(([, v]) => typeof v === 'string' && /^(skozi|pod|čez|ob|na|do|mimo) \S/.test(v)), 'every region has its Na poti line (a preposition and the place)', via.map(x => x.join(': ')).join(', '));
  }

  // ---- the puzzle intro opens in the deck, under the scene
  for (const phone of [false, true]) {
    const { page, errors, shot } = await openGame(phone ? { phone: true, intros: true } : { width: 1069, height: 1132, intros: true });
    const name = phone ? 'phone' : 'computer';
    await page.evaluate(() => { const Z = window.__ZG; Z.resetTuts(); Z.newRun('krpan'); Z.go('travel'); Z.stopBattle(Z.S.run.stops.find(s => s.enemies)); }); await sleep(700);
    const tut = () => page.evaluate(() => {
      const t = document.querySelector('.overlay.tut'), s = document.querySelector('.split > .scene').getBoundingClientRect(), Z = window.__ZG;
      if (!t) return { open: false, held: document.body.classList.contains('held'), paused: Z.G.paused, pause: !!Z.G.pauseEl && !Z.G.pauseEl.hidden };
      const r = t.getBoundingClientRect(), b = t.querySelector('.tut-foot .btn.primary').getBoundingClientRect(), mid = document.elementFromPoint(s.left + s.width / 2, s.top + s.height / 2);
      return { open: true, inDeck: t.parentElement.matches('.split > .deck'), under: r.top >= s.bottom - 1, sceneSeen: !!(mid && mid.closest('.scene')), btn: b.bottom <= innerHeight && b.top >= 0,
        focus: document.activeElement === t.querySelector('.tut-foot .btn.primary'), held: document.body.classList.contains('held'), paused: Z.G.paused, pause: !!Z.G.pauseEl && !Z.G.pauseEl.hidden, title: t.querySelector('h2').textContent };
    });
    const a = await tut();
    check(a.open && a.inDeck && a.under && a.sceneSeen && a.btn && a.focus && a.held && a.title === 'Mreža črk',
      `${name}: the letter mesh's intro opens in the deck, the scene stays in view above it, Začni in reach and the clock stopped`, JSON.stringify(a));
    await shot(`split-${name}-intro`);
    await page.keyboard.press('Enter'); await sleep(250);
    const b = await tut();
    check(!b.open && !b.held, `${name}: Začni closes it and the battle goes on`, JSON.stringify(b));
    await page.evaluate(() => window.__ZG.setPause(true)); await sleep(200);
    await page.evaluate(() => [...document.querySelectorAll('.overlay.pause .btn')].find(x => /Kako se igra/.test(x.textContent)).click()); await sleep(250);
    const c = await tut();
    check(c.open && c.inDeck && !c.pause && c.paused && c.held, `${name}: Kako se igra from Premor opens in the deck, and the pause window steps aside`, JSON.stringify(c));
    await page.keyboard.press('Enter'); await sleep(250);
    const d = await tut();
    check(!d.open && d.pause && d.paused, `${name}: Nazaj brings the pause window back`, JSON.stringify(d));
    await page.keyboard.press('Escape'); await sleep(250);
    const e = await tut();
    check(!e.open && !e.paused && !e.held, `${name}: Esc goes back to the battle`, JSON.stringify(e));
    check(!errors.length, `${name}: no page or console errors`, errors.join(' | '));
  }
  // the chest has no scene yet: its intro is still a window over the whole screen
  {
    const { page, errors } = await openGame({ width: 1069, height: 1132, intros: true });
    await page.evaluate(() => { const Z = window.__ZG; Z.resetTuts(); Z.newRun('krpan'); Z.go('travel'); Z.go('chest', { id: 'skrinja', stop: Z.S.run.stops[0] }); }); await sleep(500);
    const ch = await page.evaluate(() => { const t = document.querySelector('.overlay.tut'); return { open: !!t, inBody: !!t && t.parentElement === document.body, indeck: !!t && t.classList.contains('indeck') }; });
    check(ch.open && ch.inBody && !ch.indeck, 'the chest (no scene yet) still shows its intro as a window over the screen', JSON.stringify(ch));
    check(!errors.length, 'chest: no page or console errors', errors.join(' | '));
  }
});
