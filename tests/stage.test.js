// The painted battle animations (src/stage.js, docs/combat-stage.md): scenes only show what the rules decided, over
// whoever was really reached; numbers land with the blow; nothing is left behind; reduced motion and pause.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('The folk theatre (battle animations)');

run(async () => {
  const ctx = await openGame({ width: 1280, height: 860 });
  const { page, errors } = ctx, ev = (f, ...a) => page.evaluate(f, ...a);
  await ev(() => {
    window.fight = (party, foes) => { const Z = __ZG; Z.Stage.clear(); if (Z.B) Z.B.over = true; Z.S.testMode = true; Z.resetRun(); Z.newRun('krpan'); Z.setParty(party); Z.S.heroes.forEach(h => { h.sk = [3, 3, 3]; });
      foes.filter(f => f.startsWith('bog-')).forEach(f => godFoe(f.slice(4))); const r = Z.WORLD.regions[0];
      Z.go('battle', { id: r.id, bg: r.bg, title: 'x', sub: '', battle: { enemies: foes, scale: null, tips: [] } });
      Z.B.enemies.forEach(e => { e.maxHp = e.hp = 900; e.charge = -50; e.speed = 1e6; }); return Z.B; };
    window.act = (k, tier, rank = 3) => heroAct({ k, tier, rank, power: 1, n: 0 }, 'sol');
    window.nums = () => [...document.querySelectorAll('.floats .float')].map(f => f.textContent);
  });

  const all = await ev(() => { const bad = [], Z = __ZG, seen = new Set();
    for (const c of Z.CHARS) for (const t of [1, 2, 3]) { const B = fight([c.id, c.id === 'krpan' ? 'kurent' : 'krpan'], ['skrat', 'mora', 'volkodlak']); B.paused = true; act(0, t); const p = Z.Stage.list[0];
      if (!p || p.key !== c.id || p.tier !== t) { bad.push(c.id + t); continue; } for (let s = 0; s < p.len; s += .1) Z.Stage.seek(s); seen.add(c.id + t);
      const hurt = B.enemies.filter(e => e.hp < 900); if (hurt.some(e => !p.foes.includes(e))) bad.push(c.id + t + ' misses a struck enemy'); }
    return { bad, n: seen.size }; });
  check(!all.bad.length && all.n === 45, 'all 45 skills of the fifteen heroes play their own scene, over every enemy they struck', JSON.stringify(all));

  const foes = await ev(() => { const bad = [], Z = __ZG, keys = [...Object.keys(Z.ENEMIES).filter(k => !k.startsWith('bog-')), ...['perun', 'svarog', 'mokos', 'dazbog', 'stribog', 'veles'].map(g => 'bog-' + g)], used = [];
    for (const k of keys) { const first = fight(['krpan', 'kurent'], [k]).enemies[0]; for (const a of [...new Set([...first.pattern, ...((first.phase2 || {}).pattern || [])])]) { const B = fight(['krpan', 'kurent'], [k]); B.paused = true; const e = B.enemies[0]; e.pattern = [a]; e.step = 0; enemyAct(e); const p = Z.Stage.list[0];
      if (!p) { bad.push(k + ' ' + a); continue; } used.push(p.key); for (let s = p.t; s < p.len; s += .1) Z.Stage.seek(s); } }
    return { bad, used: [...new Set(used)] }; });
  check(!foes.bad.length && ['teeth', 'veil', 'song', 'hunt', 'claws', 'stomp', 'embrace', 'chain', 'forge', 'drain', 'chariot', 'breeze', 'tempest', 'root'].every(k => foes.used.includes(k)), 'every enemy, boss and god as a challenger has a scene for each of its actions', JSON.stringify(foes));

  // the same dice give the same battle with the scenes and without them (reduced motion)
  const dice = () => ev(() => { const Z = __ZG, keep = Math.random, say = window.floatOn; window.floatOn = () => {};   // the numbers' places are drawn from the same dice
    let s = 7, n = 0; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647;
    try { const B = fight(['krpan', 'erazem', 'mokos'], ['volkodlak', 'mora']); B.paused = true; s = 99;
      for (let i = 0; i < 12; i++) { act(i % 3, 1 + i % 3); n += Z.Stage.list.length; B.enemies.forEach(e => { e.step = i; enemyAct(e); }); Z.Stage.clear(); }
      return { n, end: JSON.stringify([B.enemies.map(e => [e.hp, e.burnTurns, e.stone]), Z.S.heroes.map(h => [h.hp, h.down]), B.shield, B.ward]) }; } finally { Math.random = keep; window.floatOn = say; } });
  const same = [await dice()]; await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); same.push(await dice()); await page.emulateMediaFeatures([]);
  check(same[0].n > 0 && !same[1].n && same[0].end === same[1].end, 'the rules give the same battle with the scenes and without them', JSON.stringify(same));

  const late = await ev(() => { const Z = __ZG, B = fight(['krpan', 'kurent'], ['skrat', 'mora']); B.paused = true; B.enemies[0].hp = 3; document.querySelector('.floats').innerHTML = ''; act(0, 1); const p = Z.Stage.list[0], e = p.foes[0], out = { dead: e.hp <= 0, fell0: e.el.classList.contains('dead'), n0: nums() };
    renderEnemies(); out.fell1 = B.enemies[0].el.classList.contains('dead'); Z.Stage.seek(p.contact - .05); out.n1 = nums(); Z.Stage.seek(p.contact + .02); out.n2 = nums(); out.fell2 = e.el.classList.contains('dead'); return out; });
  check(late.dead && !late.fell0 && !late.fell1 && !late.n0.length && !late.n1.length && late.n2.some(t => /^−\d/.test(t)) && late.fell2, 'the number shows and the beaten enemy falls when the blow lands on the picture, not before', JSON.stringify(late));

  const who = await ev(() => { const Z = __ZG, out = {};
    let B = fight(['krpan', 'kurent', 'jurij'], ['volkodlak']); B.paused = true; const hp = Z.S.heroes.map(h => h.hp); enemyAct(B.enemies[0]); let p = Z.Stage.list[0]; out.hit = p.heroes.length === 1 && Z.S.heroes[p.heroes[0]].hp < hp[p.heroes[0]];
    B = fight(['krpan', 'kurent'], ['volkodlak']); B.paused = true; B.shield = 30; enemyAct(B.enemies[0]); p = Z.Stage.list[0]; out.block = p.r.blocked && !p.r.wounded.length;
    B = fight(['erazem', 'krpan'], ['volkodlak']); B.paused = true; act(0, 3); Z.Stage.clear(); B.rov = { ...B.rov, rank: 3, ally: 1 }; const f = B.enemies[0].hp; enemyAct(B.enemies[0]); out.miss = Z.Stage.list.some(q => q.miss); out.counter = Z.Stage.list.some(q => q.counter) && B.enemies[0].hp < f;
    B = fight(['ajda', 'krpan'], ['lintvern']); B.paused = true; act(0, 3); p = Z.Stage.list[0]; out.free = !p || !p.r.stoned.length;
    B = fight(['krpan', 'kurent'], ['skrat', 'mora']); B.paused = true; act(0, 1); p = Z.Stage.list[0]; const old = p.foes[0].el; renderEnemies(); renderParty(); Z.Stage.seek(p.contact + .08); out.fresh = !old.isConnected && B.enemies[0].el.classList.contains('staged') && UI.heroEls[0].classList.contains('staged');
    // a reinforcement standing in the old place is not touched
    const gone = p.foes[0]; B.enemies[0] = { ...makeEnemy('volkodlak', 0, null) }; renderEnemies(); Z.Stage.seek(p.contact + .1); out.newcomer = gone.el.isConnected === false && !B.enemies[0].el.classList.contains('staged');
    return out; });
  check(who.hit && who.block, 'an enemy\'s blow plays over the hero it hit; a blow the shield takes stops at a shield', JSON.stringify(who));
  check(who.miss && who.counter, 'Skrivni rov: the blow passes, then Erazem\'s own scene strikes back', JSON.stringify(who));
  check(who.free, 'Okamnitev leaves no stone on the Lintvern');
  check(who.fresh && who.newcomer, 'scenes follow the same actors when the battle redraws them, and leave a newcomer in an old place alone', JSON.stringify(who));

  const warn = await ev(async () => { const Z = __ZG, wait = ms => new Promise(r => setTimeout(r, ms)), ink = () => [...document.querySelectorAll('.stagefx')].reduce((n, c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 40) if (d[i]) n++; return n; }, 0), out = {};
    let B = fight(['krpan', 'kurent'], ['povodni']); const e = B.enemies[0]; await wait(900); startGather(e, 0); e.gather.left = e.gather.max * .4; await wait(250); out.gather = ink(); breakGather(e); Z.Stage.clear(); await wait(250); out.broken = ink();
    B = fight(['krpan', 'kurent'], ['lintvern']); const d = B.enemies[0]; d.spd0 = 1; await wait(200); startCharge(d); d.charge = -1e-9; await wait(250); out.breath = ink(); B.over = true; Z.go('title'); await wait(250); out.left = document.querySelectorAll('.stagefx').length + Z.Stage.list.length; return out; });
  check(warn.gather > 30 && warn.broken === 0 && warn.breath > 10 && !warn.left, 'a boss\'s warning is drawn from the real charge and is gone when it breaks; leaving the battle clears the stage', JSON.stringify(warn));

  const pause = await ev(async () => { const Z = __ZG, wait = ms => new Promise(r => setTimeout(r, ms)); const B = fight(['krpan', 'kurent'], ['skrat']); act(0, 2); await wait(120); Z.setPause(true); await wait(80); const a = Z.Stage.list[0].t; await wait(300); const b = Z.Stage.list[0].t; Z.setPause(false); await wait(2600); return { still: a === b, done: !Z.Stage.list.length, clean: !document.querySelector('.staged') }; });
  check(pause.still && pause.done && pause.clean, 'the pause holds the scene; afterwards it ends by itself and the actors get their own movement back', JSON.stringify(pause));

  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const calm = await ev(() => { const Z = __ZG; fight(['krpan', 'kurent'], ['skrat']); Z.B.paused = true; act(0, 1); return { scenes: Z.Stage.list.length, pose: UI.heroEls[0].classList.contains('atk'), nums: nums() }; });
  check(!calm.scenes && calm.pose && calm.nums.some(t => /^−\d/.test(t)), 'with reduced motion no scene plays: the hero holds the attack picture and the number shows at once', JSON.stringify(calm));

  check(errors.length === 0, 'no page or console errors', errors.join(' | '));
  return ctx;
});
