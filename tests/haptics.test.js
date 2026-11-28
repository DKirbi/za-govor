// Vibriranje (haptics) on a phone, 28 Nov 2026: a correct word that fires a skill buzzes short and medium, a defeated
// enemy stronger and still short (with its death sound), Družina's strike alone stays still, a buzz never cuts a
// stronger one short, and Nastavitve → Vibriranje telefona turns every buzz off (the in-game keyboard's taps too) and
// is remembered. The Android app's Capacitor Haptics plugin is used when it is there (MEDIUM / HEAVY), otherwise
// navigator.vibrate (30 ms / 60 ms). Both are stubbed here: headless Chrome has no vibrator.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Haptics (Vibriranje, phone)');

run(async () => {
  const ctx = await openGame({ phone: true });
  const { page, errors, shot } = ctx;
  const ev = (fn, ...a) => page.evaluate(fn, ...a);
  const stub = () => ev(() => {
    window.__vib = [];
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: p => { window.__vib.push({ p, t: performance.now() }); return true; } });
  });
  const vib = () => ev(() => window.__vib.splice(0).map(x => x.p));
  const center = (sel, i) => ev((s, i) => { const r = document.querySelectorAll(s)[i].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel, i);
  // a battle the tests cannot lose or end by accident: enemies with 9999 health and no attack
  const battle = async () => {
    await ev(() => { const Z = window.__ZG; Z.go('battle', Z.NODES[2]); }); await sleep(600);
    await ev(() => window.__ZG.B.enemies.forEach(e => { e.maxHp = e.hp = 9999; e.atk = 0; }));
  };
  // a correct word tapped on the mesh (and its last letter again), its letters all of hero `owner` (−1: none)
  const cast = async owner => {
    const tiles = await ev(owner => { const Z = window.__ZG, B = Z.B;
      const [, p] = [...Z.allWords().entries()].find(([w, p]) => w.length >= 4 && p.every(i => !B.grid[i].lockUntil && !B.grid[i].lockWords));
      p.forEach(i => { B.grid[i].owner = owner; }); return p; }, owner);
    const before = await ev(() => window.__ZG.B.words);
    for (const i of [...tiles, tiles[tiles.length - 1]]) { const [x, y] = await center('.mesh .tile', i); await page.touchscreen.tap(x, y); await sleep(50); }
    return before;
  };
  await ev(() => { try { localStorage.removeItem('zg-vibra'); } catch (e) { /* none */ } });
  await page.reload(); await page.waitForFunction(() => !!window.__ZG);
  await ev(() => { window.__ZG.S.tutOn = false; window.__ZG.S.revealOff = true; }); await sleep(300);
  await stub();

  check(await ev(() => window.__ZG.VIBRA_ON === true), 'vibration is on by default');
  // Chrome refuses navigator.vibrate before the first touch and logs an intervention; the game does not ask then.
  // (Puppeteer's evaluate counts as a touch, so the page's "not touched yet" is stubbed for this one check.)
  check(await ev(() => { Object.defineProperty(navigator, 'userActivation', { configurable: true, value: { hasBeenActive: false } });
    const r = window.__ZG.haptic('cast') === false && window.__vib.length === 0; delete navigator.userActivation; return r && navigator.userActivation.hasBeenActive; }),
    'before the player first touches the page the browser is not asked to vibrate');

  // 1. a word that fires a skill: one short buzz
  await battle();
  await page.touchscreen.tap(5, 5); await sleep(150); await vib();   // the first touch (it hits nothing)
  const w0 = await cast(0); await sleep(200);
  const v1 = await vib(), n1 = await ev(() => window.__ZG.B.words);
  check(n1 === w0 + 1 && JSON.stringify(v1) === '[30]', 'a correct word that fires a hero\'s skill buzzes once, short (30 ms in a browser)', JSON.stringify({ v1, words: n1 }));
  // 2. Družina's strike alone (no hero's letters) is no skill: still
  await sleep(300);
  const w1 = await cast(-1); await sleep(200);
  const v2 = await vib(), n2 = await ev(() => window.__ZG.B.words);
  check(n2 === w1 + 1 && v2.length === 0, 'a correct word with none of the heroes\' letters (Družina\'s strike) does not buzz', JSON.stringify({ v2, words: n2 }));
  // 3. a defeated enemy: a stronger buzz, after the skill's, with the death sound
  await sleep(300);
  await ev(() => { const B = window.__ZG.B, t = B.enemies[B.target]; t.hp = 1; });
  await cast(0); await sleep(600);
  const v3 = await ev(() => window.__vib.splice(0));
  const gap = v3.length === 2 ? Math.round(v3[1].t - v3[0].t) : null;
  check(v3.length === 2 && v3[0].p === 30 && v3[1].p === 60 && gap >= 200, 'the word that defeats an enemy buzzes short, then stronger (60 ms) with the death sound', JSON.stringify({ v3: v3.map(x => x.p), gap }));
  // 4. two enemies defeated by one blow: one strong buzz
  await sleep(300);
  const two = await ev(async () => { const Z = window.__ZG, node = Z.NODES.find(n => n.battle && n.battle.enemies.length >= 2 && !n.battle.enemies.some(k => (Z.ENEMIES[k] || {}).boss));
    Z.go('battle', node); await new Promise(r => setTimeout(r, 600));
    const alive = Z.B.enemies.filter(e => e.hp > 0); if (alive.length < 2) return 'only ' + alive.length;
    alive.slice(0, 2).forEach(e => { e.atk = 0; e.hp = 1; }); window.__vib.length = 0;
    alive.slice(0, 2).forEach(e => Z.damageEnemy(e, 5));
    await new Promise(r => setTimeout(r, 450)); return window.__vib.map(x => x.p); });
  check(JSON.stringify(two) === '[60]', 'two enemies defeated at once buzz once', JSON.stringify(two));
  // 5. a buzz never cuts a stronger one short; a stronger one may cut a weaker one
  await sleep(200);
  const order = await ev(async () => { const Z = window.__ZG, a = [Z.haptic('kill'), Z.haptic('cast'), Z.haptic('tap')];
    await new Promise(r => setTimeout(r, 150)); a.push(Z.haptic('cast'), Z.haptic('kill')); return a; });
  check(JSON.stringify(order) === '[true,false,false,true,true]', 'a weaker buzz waits out a stronger one; a stronger one goes at once', JSON.stringify(order));
  await vib();

  // 6. the zagovor: each word of Kolo črk fires the hero's move and buzzes
  await sleep(200);
  await battle();
  const zg = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms));
    Z.setWheelPref('kolo'); Z.B.meter = 30; Z.openCrossword('finisher', 'perun'); Z.closeTut(); window.__vib.length = 0;
    const C = Z.B.cw, submit = e => { C.sel = []; const used = [];
      [...e.answer.toLowerCase()].forEach(ch => { const i = C.D.letters.findIndex((x, j) => x === ch && !used.includes(j)); used.push(i); C.sel.push(i); }); Z.wheelSubmit(); };
    const first = C.D.entries.find(e => !e.main && !e.geslo); submit(first); await wait(150);
    const one = window.__vib.map(x => x.p); window.__vib.length = 0;
    C.D.entries.forEach((e, k) => { if (Z.B.cw === C && !C.solved.has(k)) submit(e); }); await wait(150);
    return { one, open: !!Z.B.cw, meter: Z.B.meter, rest: window.__vib.map(x => x.p) }; });
  check(JSON.stringify(zg.one) === '[30]' && !zg.open && zg.meter === 0 && zg.rest.length >= 1 && zg.rest.every(p => p === 30), 'a word of the zagovor (Kolo črk) and the zagovor itself buzz short', JSON.stringify(zg));
  // 7. the in-game keyboard's keys still tap lightly
  await sleep(200);
  await ev(() => { const Z = window.__ZG; Z.setWheelPref('klasika'); Z.B.meter = 30; Z.openCrossword('finisher', 'perun'); Z.closeTut(); }); await sleep(300);
  await vib();
  { const [x, y] = await center('.vkbd .vkey', 0); await page.touchscreen.tap(x, y); } await sleep(100);
  check(JSON.stringify(await vib()) === '[8]', 'a key of the in-game keyboard taps lightly (8 ms), as before');
  await ev(() => window.__ZG.closeCrossword());

  // 8. Nastavitve → Vibriranje: off is remembered, stills every buzz; on gives a sample buzz
  await ev(() => window.__ZG.go('settings')); await sleep(250);
  const st0 = await ev(() => { const b = document.querySelector('.settings .set-vibra'); return { box: !!b, on: b && b.checked, h2: [...document.querySelectorAll('.settings h2')].map(x => x.textContent) }; });
  check(st0.box && st0.on && st0.h2.includes('Vibriranje'), 'on a phone Nastavitve has Vibriranje, switched on', JSON.stringify(st0));
  await shot('haptics-01-settings');
  await page.tap('.settings .set-vibra'); await sleep(150);
  const st1 = await ev(() => ({ on: window.__ZG.VIBRA_ON, saved: localStorage.getItem('zg-vibra'), vib: window.__vib.length }));
  check(st1.on === false && st1.saved === '0' && st1.vib === 0, 'switching it off is saved and does not buzz', JSON.stringify(st1));
  await page.reload(); await page.waitForFunction(() => !!window.__ZG);
  await ev(() => { window.__ZG.S.tutOn = false; window.__ZG.S.revealOff = true; }); await sleep(300); await stub();
  await ev(() => window.__ZG.go('settings')); await sleep(250);
  check(await ev(() => window.__ZG.VIBRA_ON === false && !document.querySelector('.settings .set-vibra').checked), 'the choice survives a new visit');
  await battle();
  await page.touchscreen.tap(5, 5); await sleep(150);
  await ev(() => { const B = window.__ZG.B, t = B.enemies[B.target]; t.hp = 1; });
  await cast(0); await sleep(600);
  const off1 = await vib();
  await ev(() => { const Z = window.__ZG; Z.setWheelPref('klasika'); Z.B.meter = 30; Z.openCrossword('finisher', 'perun'); Z.closeTut(); }); await sleep(300);
  { const [x, y] = await center('.vkbd .vkey', 0); await page.touchscreen.tap(x, y); } await sleep(100);
  const off2 = await vib();
  check(off1.length === 0 && off2.length === 0, 'switched off, neither a skill, a defeated enemy nor a key buzzes', JSON.stringify({ off1, off2 }));
  await ev(() => window.__ZG.closeCrossword());
  await ev(() => window.__ZG.go('settings')); await sleep(250);
  await page.tap('.settings .set-vibra'); await sleep(150);
  const st2 = await ev(() => ({ on: window.__ZG.VIBRA_ON, saved: localStorage.getItem('zg-vibra'), vib: window.__vib.map(x => x.p) }));
  check(st2.on && st2.saved === '1' && JSON.stringify(st2.vib) === '[30]', 'switching it on again gives one sample buzz, the one a skill gives', JSON.stringify(st2));

  // 9. the Android app: Capacitor's Haptics plugin sets the strength (MEDIUM, HEAVY); navigator.vibrate stays unused
  await ev(() => { window.__nat = []; window.Capacitor = { Plugins: { Haptics: {
    impact: o => { window.__nat.push('impact ' + o.style); return Promise.resolve(); },
    vibrate: o => { window.__nat.push('vibrate ' + o.duration); return Promise.resolve(); } } } }; });
  await sleep(200);
  await battle(); await vib();
  await ev(() => { const B = window.__ZG.B, t = B.enemies[B.target]; t.hp = 1; });
  await cast(0); await sleep(600);
  const nat1 = await ev(() => window.__nat.splice(0));
  await ev(() => { const Z = window.__ZG; Z.setWheelPref('klasika'); Z.B.meter = 30; Z.openCrossword('finisher', 'perun'); Z.closeTut(); }); await sleep(300);
  { const [x, y] = await center('.vkbd .vkey', 0); await page.touchscreen.tap(x, y); } await sleep(100);
  const nat2 = await ev(() => window.__nat.splice(0)), web = await vib();
  check(JSON.stringify(nat1) === '["impact MEDIUM","impact HEAVY"]', 'in the app a skill is a medium impact and the defeated enemy a heavy one', JSON.stringify(nat1));
  check(JSON.stringify(nat2) === '["vibrate 8"]' && web.length === 0, 'in the app a key is 8 ms through the plugin, and navigator.vibrate is not used', JSON.stringify({ nat2, web }));
  await ev(() => window.__ZG.closeCrossword());
  // a plugin call that fails is swallowed (an app whose native side lacks the method)
  await ev(() => { window.Capacitor.Plugins.Haptics.impact = () => Promise.reject(new Error('not implemented')); });
  await sleep(150);
  check(await ev(() => window.__ZG.haptic('kill') === true), 'a failing plugin call does not break the game');
  await sleep(200);

  // 10. a computer: no Vibriranje in Nastavitve, and nothing buzzes
  await ev(() => { delete window.Capacitor; window.__ZG.setLayout(false); window.__ZG.go('settings'); }); await sleep(250);
  check(await ev(() => !document.querySelector('.settings .set-vibra') && window.__ZG.haptic('cast') === false), 'on a computer there is no Vibriranje and nothing buzzes');

  check(errors.length === 0, 'no page or console errors', errors.join(' | '));
  return ctx;
});
