// The painted cast (src/folk.js, tools/art_folk_sprites.py): every sprite, icon and sign the game draws has its painting
// at the logical size of the pixel art, ?liki=piksel brings the pixel art back, a god who fights the party faces it, and
// the oversized Lintvern keeps the right edge with his bars, his target and his wyverns clear of each other and the party.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Painted sprites (src/folk.js)');

run(async () => {
  for (const phone of [false, true]) {
    const at = phone ? 'phone' : 'desktop';
    const { browser, page, errors, shot } = await openGame({ phone, width: 1280, height: 800 });
    if (!phone) {
      const art = await page.evaluate(async () => {
        const Z = window.__ZG, webp = u => /^data:image\/webp/.test(u || ''), A = Z.folkArt();
        const load = src => new Promise(r => { const i = new Image(); i.onload = () => r([i.naturalWidth, i.naturalHeight]); i.onerror = () => r(null); i.src = src; });
        const bad = [];
        for (const [k, u] of Object.entries(A.SPRITES)) { if (!webp(u)) { bad.push(k); continue; } const s = await load(u); if (!s || (k !== 'lintvern-boss' && s[0] !== 2 * s[1])) bad.push(k + ':' + s); }
        return { n: Object.keys(A.SPRITES).length, bad, icons: Z.WORLD.items.filter(i => !webp(A.ICONS[i.id])).map(i => i.id),
          signs: ['atk+', 'atk-', 'def+', 'def-'].filter(t => !webp(A.fxUrl(t))).concat(['crown', 'heart', 'shield', 'burn'].filter(t => !webp(A.pxUrl(t)))) };
      });
      check(art.n >= 39 && !art.bad.length, 'every hero, god, enemy and road object is a painting of two square frames', JSON.stringify(art.bad));
      // Zlata nit waits for its painting (0.56.0)
      check(art.icons.every(k => k === 'zlata-nit') && !art.signs.length, 'so are the items (but Zlata nit, not painted yet) and the signs of battle', JSON.stringify([art.icons, art.signs]));
    }
    const fight = (hero, ally, ri, foes) => page.evaluate(({ hero, ally, ri, foes }) => {
      const Z = window.__ZG; Z.S.testMode = true; Z.S.mode = 'calm'; Z.newRun(hero); ally.forEach(Z.joinHero); Z.enterRegion(ri);
      const R = Z.S.run; R.stops = [{ kind: 'boss', x: 620, enemies: foes.map(k => k[0] === '@' ? Z.godFoe(k.slice(1)) : k), strong: -1, done: false, passed: false }];
      R.x = 620; R.prompt = null; R.walking = false; Z.go('travel');
    }, { hero, ally, ri, foes });
    const begin = async () => { await page.evaluate(() => { const Z = window.__ZG; Z.stopBattle(Z.S.run.stops[0]); Z.B.enemies.forEach(e => { e.charge = -99; }); }); await sleep(400); };

    await fight('krpan', ['perun'], 8, ['@veles']); await begin();
    const god = await page.evaluate(() => { const f = document.querySelector('.enemies .foe'), q = getComputedStyle(f.querySelector('.sp')); return { turned: f.classList.contains('turned'), scale: q.scale, smooth: q.imageRendering }; });
    check(god.turned && god.scale.startsWith('-1') && god.smooth === 'auto', `${at}: a god who fights the party faces it, scaled smoothly`, JSON.stringify(god));

    for (const party of [[], ['kurent'], ['kurent', 'vida']]) {
      const foes = [['lintvern'], ['zmajcek', 'lintvern'], ['zmajcek', 'lintvern', 'zmajcek']][party.length];
      await fight('krpan', party, 9, foes); await sleep(300);
      const road = await page.evaluate(() => { const sc = document.querySelector('.scene').getBoundingClientRect(), g = document.querySelector('.tv-obj .giant').getBoundingClientRect(); return { past: g.right - sc.right, top: g.top - sc.top }; });
      check(road.past >= 0 && road.past < 30 && road.top >= 0, `${at}: at his stop the Lintvern's cut side lies on the scene's edge (${foes.length} on the road)`, JSON.stringify(road));
      await begin();
      const b = await page.evaluate(() => {
        const R = el => { const r = el.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }, sc = R(document.querySelector('.scene'));
        const wraps = [...document.querySelectorAll('.enemies .foewrap')], bars = wraps.map(w => R(w.querySelector('.hpbar'))), g = document.querySelector('.foe.giant');
        const hit = (a, c) => a.l < c.r - 1 && c.l < a.r - 1 && a.t < c.b - 1 && c.t < a.b - 1;
        const small = wraps.filter(w => !w.classList.contains('giantwrap')).map(w => R(w.querySelector('.foe'))), heroes = [...document.querySelectorAll('.party .hero')].map(R);
        const body = { ...R(g), l: R(g).r - (R(g).r - R(g).l) / 1.5 };
        return { past: R(g).r - sc.r, ratio: (R(g).b - R(g).t) / (heroes[0].b - heroes[0].t), barsClear: bars.every((a, i) => bars.every((c, j) => i === j || !hit(a, c))),
          barsIn: bars.every(a => a.l >= sc.l && a.r <= sc.r && a.b <= sc.b), party: heroes.every(h => !hit(h, body) && small.every(s => !hit(h, s))),
          crown: R(g.querySelector('.crown')).t - sc.t, info: R(document.querySelector('.giantwrap .hpnum')).b <= sc.b };
      });
      check(b.past >= 5 && b.ratio > 1.7, `${at}: in battle he towers over the heroes at the right edge (${foes.length} foes)`, `${b.ratio.toFixed(2)}×, ${b.past} px past the edge`);
      check(b.barsClear && b.barsIn && b.info && b.crown >= -2, `${at}: every health bar and his crown are in the scene and clear of each other (${foes.length} foes)`, JSON.stringify(b));
      check(b.party, `${at}: neither he nor a wyvern stands on a hero (${foes.length} foes)`);
      if (foes.length > 1) {
        // a real tap on each: he and every wyvern can be chosen
        const aims = [];
        for (let i = 0; i < foes.length; i++) {
          const p = await page.evaluate(i => { const f = document.querySelectorAll('.enemies .foe')[i], r = f.getBoundingClientRect(), g = f.classList.contains('giant'); return { x: r.left + r.width * (g ? .62 : .5), y: r.top + r.height * (g ? .3 : .5) }; }, i);
          await page.mouse.click(p.x, p.y); await sleep(60); aims.push(await page.evaluate(() => window.__ZG.B.target));
        }
        check(aims.join() === foes.map((_, i) => i).join(), `${at}: a tap chooses the Lintvern and each wyvern (${foes.length} foes)`, aims.join());
      }
      await shot(`folk-${at}-lintvern-${foes.length}`);
    }
    check(!errors.length, `${at}: no page errors`, errors.join(' | '));
    await browser.close();
  }
  const px = await openGame({ query: '?liki=piksel' });
  const old = await px.page.evaluate(() => { const Z = window.__ZG, A = Z.folkArt(); Z.newRun('krpan'); return { png: Object.values(A.SPRITES).every(u => /^data:image\/png/.test(u)), sign: A.fxUrl('atk+').slice(0, 18), smooth: document.documentElement.classList.contains('folk') }; });
  check(old.png && old.sign.startsWith('data:image/svg') && !old.smooth && !px.errors.length, '?liki=piksel shows the pixel art', JSON.stringify(old));
  await px.browser.close();
});
