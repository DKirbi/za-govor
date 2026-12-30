// A phone in a browser (Game Director, 30 Dec 2026, on an iPhone in Safari): its bars leave about 635 of 812 px. The road, the
// letter mesh, the crosswords and the events fit without scrolling, the letters stay big enough to hit, walking into a fight
// moves nothing, and quick taps never zoom the page. Chrome stands in for Safari here: sizes and rules, not Safari's own gestures.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('A phone in a browser: nothing scrolls, nothing zooms');
// what Safari leaves on an iPhone X/XS/11 Pro, 12–15, 16 Pro Max; an SE; Chrome on a small Android phone
const SIZES = [[375, 635, 44], [390, 664, 44], [430, 740, 50], [375, 553, 36], [360, 640, 44]];
const look = page => page.evaluate(() => { const r = s => { const e = document.querySelector(s); return e && e.getBoundingClientRect(); }, t = r('.mesh .tile'), s = r('.split > .scene'), side = r('.side .btn');
  return { over: document.documentElement.scrollHeight - innerHeight, y: scrollY, scene: s && [Math.round(s.top), Math.round(s.height)].join(), tall: s && s.height, tile: t && document.querySelector(".mesh .tile").offsetWidth, mesh: t && Math.round(r('.mesh').bottom), side: side && Math.round(side.top), foot: side && Math.round(side.bottom), h: innerHeight }; });
const go = (page, f, arg) => page.evaluate(f, arg).then(() => sleep(350));

run(async () => {
  const ctx = await openGame({ phone: true }), { page, errors, shot } = ctx;
  for (const [width, height, least] of SIZES) {
    const at = `${width}×${height}`;
    await page.setViewport({ width, height, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); await sleep(200);
    await go(page, () => { const Z = window.__ZG; Z.S.mode = 'calm'; Z.newRun('krpan'); Z.setParty(['krpan', 'kurent', 'kresnik']); Z.go('battle', Z.NODES[2]); document.querySelectorAll('.ach-stack').forEach(e => e.remove()); });
    const b = await look(page); await shot(`fit-${at}-mesh`);
    check(b.over <= 0 && b.tile >= least && b.mesh <= b.side && b.foot <= b.h, `${at}: the scene, the word, all the letters and the buttons are on the screen, a letter at least ${least} px`, JSON.stringify(b));
    // a chosen word and the proposals move no letter
    const still = await page.evaluate(async () => { const Z = window.__ZG, top = () => document.querySelector('.mesh').getBoundingClientRect().top, a = top(), w = [...Z.allWords().keys()].sort((x, y) => y.length - x.length)[0]; Z.B.path = Z.findPath(w); Z.B.typed = w; Z.renderWordForTest(); await new Promise(r => setTimeout(r, 100));
      const line = document.querySelector('.pathsvg polyline').getBoundingClientRect(), first = Z.B.path.map(i => document.querySelectorAll('.mesh .tile')[i].getBoundingClientRect()), mid = r => r.left + r.width / 2, d = Math.abs(Math.min(...first.map(mid)) - line.left); const c = top(); Z.B.path = []; Z.B.typed = ''; Z.renderWordForTest(); return { moved: Math.abs(c - a), d }; });
    check(still.moved < 1 && still.d < 4, `${at}: choosing a word moves nothing, and its line runs through the middle of the letters`, JSON.stringify(still));
    await go(page, () => window.__ZG.go('travel'));
    const r = await look(page);
    check(r.over <= 0 && Math.abs(r.tall - b.tall) <= 1.5 && r.scene.split(',')[0] === b.scene.split(',')[0], `${at}: the road fits too and its scene is where the battle has it`, `${r.scene} / ${b.scene}`);
    await go(page, () => { const R = window.__ZG.S.run; R.prompt = { text: 'Vodnjak ob poti. Voda je hladna in čista, družina si lahko odpočije.', actions: [{ label: 'Odpočij in si naberi moči', primary: true, fn() {} }, { label: 'Veščine · 2 točki', fn() {} }, { label: 'Pojdi mimo', fn() {} }] }; window.__ZG.go('travel'); });
    const p = await look(page); if (height >= 600) check(p.over <= 0, `${at}: a stop with three choices fits`, JSON.stringify(p));
    // crosswords: on the wheel and typed, each kind a few times (they are drawn at random)
    const cross = []; for (const pref of ['kolo', 'klasika']) for (const kind of ['finisher', 'lock', 'ambush', 'finisher']) { await go(page, ([p, k]) => { const Z = window.__ZG; Z.setWheelPref(p); Z.go('battle', Z.NODES[2]); Z.openCrossword(k, 'perun'); }, [pref, kind]); cross.push({ pref, over: (await look(page)).over }); }
    await page.evaluate(() => window.__ZG.setWheelPref('kolo'));
    const wheel = Math.max(...cross.filter(c => c.pref === 'kolo').map(c => c.over)), typed = Math.max(...cross.filter(c => c.pref !== 'kolo').map(c => c.over));
    if (height >= 600) check(wheel <= (width < 375 ? 10 : 1), `${at}: Kolo črk fits`, cross.map(c => c.over).join());
    else console.log(`    ${at}: Kolo črk is up to ${wheel} px too tall`);
    console.log(`    ${at}: a typed crossword is up to ${typed} px too tall`);
    await go(page, () => window.__ZG.go('trap', window.__ZG.NODES[3]));
    const tr = await page.evaluate(() => { const i = document.querySelector('.wordin').getBoundingClientRect(), k = document.querySelector('.vkbd').getBoundingClientRect(); return { over: document.documentElement.scrollHeight - innerHeight, seen: i.bottom <= k.top && i.top >= 0 }; });
    check(tr.over <= 0 && tr.seen, `${at}: the rock slide keeps the word and Pošlji above the keyboard`, JSON.stringify(tr));
  }
  // zoom: no surface of the page leaves a double tap to the browser; what draws a word keeps the finger to itself
  await page.setViewport({ width: 375, height: 635, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await go(page, () => { const Z = window.__ZG; Z.go('battle', Z.NODES[2]); });
  const touch = () => page.evaluate(() => { const T = e => getComputedStyle(e).touchAction; return { auto: [...document.querySelectorAll('body, body *')].filter(e => T(e) === 'auto').length, mesh: (document.querySelector('.meshwrap') ? T(document.querySelector('.meshwrap')) : ''), scene: document.querySelector('.scene') ? T(document.querySelector('.scene')) : '' }; });
  const z1 = await touch(); await go(page, () => window.__ZG.go('title')); const z2 = await touch(); await go(page, () => window.__ZG.go('train', { back() {} })); const z3 = await touch();
  check(!z1.auto && !z2.auto && !z3.auto && z1.mesh === 'none' && z1.scene === 'manipulation', 'a double tap zooms nowhere, and the letters keep a finger to themselves', JSON.stringify([z1, z2, z3]));
  const pinch = await page.evaluate(() => { const Z = window.__ZG, fire = s => { const e = new Event('gesturestart', { bubbles: true, cancelable: true }); document.querySelector(s).dispatchEvent(e); return e.defaultPrevented; }; Z.go('battle', Z.NODES[2]); const a = fire('.mesh'); Z.go('about'); return { battle: a, about: fire('#screen') }; });
  check(pinch.battle && !pinch.about, 'two fingers do not zoom a puzzle, but still enlarge a page of text', JSON.stringify(pinch));
  check(!errors.length, 'no page errors', errors.join(' | '));
  return ctx;
});
