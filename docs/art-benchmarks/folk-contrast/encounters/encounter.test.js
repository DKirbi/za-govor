// Copy to tests/ alongside harness.js. Tests a temporary build with the encounter lighting changes.
const { openGame, runner } = require('./harness');
const { check, run } = runner('Encounter lighting');

run(async () => {
  for (const phone of [false, true]) {
    const { browser, page, errors } = await openGame({phone});
    const layout = phone ? 'phone' : 'desktop';
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'reduce'}]);
    const setup = async (ri, variant, kind, atStop) => page.evaluate(({ri, variant, kind, atStop}) => {
      const Z = window.__ZG;
      Z.S.testMode = true;
      Z.S.mode = 'calm';
      Z.setBgForce(variant);
      Z.newRun('krpan');
      Z.joinHero('kurent');
      Z.enterRegion(ri);
      const R = Z.S.run;
      const item = {x:620,kind,done:false,passed:false,hero:'klepec',god:'perun',stock:[]};
      if (['battle','boss','elite'].includes(kind)) Object.assign(item, {enemies:['mladic'], strong:-1});
      R.stops = kind === 'sign' ? [] : [item,{kind:'chest', x:1240, passed:false, done:false}];
      R.endX = kind === 'sign' ? 620 : 1860;
      R.x = atStop ? 620 : 0;
      R.walking = false;
      R.prompt = null;
      Z.go('travel');
    }, {ri,variant,kind,atStop});
    const state = () => page.evaluate(() => {
      const sc = document.querySelector('.scene');
      const overlays = sc.querySelectorAll(':scope > .encounter-shade');
      const shade = overlays[0], lane = sc.querySelector('.encounter-lane');
      const lit = e => !!e && getComputedStyle(e).filter.includes('brightness(1.08)');
      const hero = sc.querySelector('.party .hero .sp');
      const foe = sc.querySelector('.enemies .foe .sp');
      return {
        single: overlays.length === 1 && getComputedStyle(shade).pointerEvents === 'none',
        opacity: shade && +getComputedStyle(shade).opacity,
        transition: shade && getComputedStyle(shade).transitionDuration,
        lane: !!lane && lane.previousElementSibling === shade,
        floor: lane && getComputedStyle(lane).filter,
        active: sc.classList.contains('encounter'),
        hero: lit(hero),
        foe: lit(foe), tint: !!foe && getComputedStyle(foe).filter.includes('sepia'),
        count: sc.querySelectorAll('.tv-obj.at-stop').length,
        object: lit(sc.querySelector('.at-stop .sp')),
        other: [...sc.querySelectorAll('.tv-obj:not(.at-stop) .sp')].some(lit),
        walking: window.__ZG.S.run.walking
      };
    });
    const regions = await page.evaluate(() => window.__ZG.WORLD.regions.map(r=>r.bg));
    for (const [ri,key] of regions.entries()) {
      for (const variant of (ri ? ['B','A'] : ['B','A','C','D','E'])) {
        await setup(ri,variant,'chest',false);
        const idle = await state();
        await page.evaluate(()=>window.__ZG.travelAct('go'));
        const moving = await state();
        await page.evaluate(()=>window.__ZG.travelAct('go'));
        const paused = await state();
        check([idle,moving,paused].every(s=>s.single && !s.active && !s.opacity && !s.hero && !s.object && !s.other && (!s.floor || s.floor==='none'))
          && moving.walking && !paused.walking, layout+' '+key+' '+variant+' clear road, walking and manual pause');
        // Arrive through travelTick, without forcing a new screen.
        await page.evaluate(()=>{window.__ZG.S.run.x=619;window.__ZG.travelAct('go');});
        await page.waitForFunction(()=>window.__ZG.S.run.prompt && !window.__ZG.S.run.walking);
        const stop = await state();
        check(stop.single && stop.active && stop.opacity===(key==='gozd' ? .35 : 1)
          && stop.transition==='0s' && stop.hero && stop.object && stop.count===1 && !stop.other &&
          (variant==='A' ? !stop.lane : stop.lane && stop.floor==='none'),
          layout+' '+key+' '+variant+' chest, no light on next object',stop.active?'':JSON.stringify(stop));
        await page.evaluate(()=>window.__ZG.travelAct('alt'));
        const exit = await state();
        check(exit.walking && !exit.active && !exit.opacity && !exit.object && !exit.hero,layout+' '+key+' '+variant+' leave');
        await setup(ri,variant,'battle',true);
        const enemy = await state();
        await page.evaluate(()=>{const Z=window.__ZG;Z.stopBattle(Z.S.run.stops[0]);Z.B.enemies.forEach(e=>e.charge=-99);});
        const battle = await state();
        check(enemy.object && battle.single && battle.hero && battle.foe && battle.tint && battle.active && !battle.count &&
          (variant==='A' ? !battle.lane : battle.lane && battle.floor==='none'),
          layout+' '+key+' '+variant+' restored enemy and tinted battle',battle.tint?'':JSON.stringify(battle));
      }
    }
    for (const kind of ['trap','darts','well','god','hero','shop','elite','boss','sign']) {
      await setup(0,'B',kind,true);
      const a=await state();
      check(a.object && a.hero && !a.other && a.count===1,layout+' '+kind+' prompt');
      if (kind==='well') {
        await page.evaluate(()=>window.__ZG.travelAct('go'));
        const healed=await state();
        await page.evaluate(()=>window.__ZG.travelAct('go'));
        const departed=await state();
        check(healed.active && healed.object && !departed.active && !departed.hero,layout+' well follow-up and resume');
      }
    }
    check(!errors.length,layout+' no browser errors',errors.join(' | '));
    await browser.close();
  }
});
