// Screens reviewed on a phone by the Game Director, 27 Nov 2026:
// - the party's letters take the colour of the hero's place in the party (red, green, blue), never two alike, with a
//   diamond of the same colour under each hero in battle and the same colour on the skill screen's dots;
// - Premor is a game menu: a tall panel, everything centred, the buttons in one column of equal width;
// - the locked chest says one line (the rules are in its Kako se igra), and the chest keeps its square shape;
// - a skill's card has a full border in the hero's colour, dashed while the skill is not learned.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Screens: party colours, Premor, the chest, skill cards (phone)');

run(async () => {
  const ctx = await openGame({ phone: true });
  const { page, errors, shot } = ctx;
  const ev = (fn, ...a) => page.evaluate(fn, ...a);

  // party colours: Erazem and Kralj Matjaž used to be two reds, Kresnik a pale gold
  await ev(() => { const Z = window.__ZG; Z.S.tutOn = false; Z.newRun('erazem'); Z.setParty(['erazem', 'kresnik', 'matjaz']); Z.go('battle', Z.NODES[2]); });
  await sleep(600);
  const col = await ev(() => {
    const rgb = c => { const e = document.createElement('i'); e.style.color = c; document.body.append(e); const v = getComputedStyle(e).color; e.remove(); return v; };
    const tiles = {}; document.querySelectorAll('.mesh .tile.own').forEach(t => { tiles[t.querySelector('.ini').textContent] = rgb(t.style.getPropertyValue('--c')); });
    const dias = [...document.querySelectorAll('.party .owndia')].map(d => getComputedStyle(d).backgroundColor);
    return { tiles, dias, ini: window.__ZG.HEROES.map(x => x.ini), want: window.__ZG.HEROES.map((x, k) => rgb(window.__ZG.ownC(k))) };
  });
  const tileCols = col.ini.map(i => col.tiles[i]);
  check(new Set(tileCols).size === 3 && tileCols.every((c, k) => c === col.want[k]), 'three heroes, three letter colours: red, green and blue by their place in the party', JSON.stringify(col.tiles));
  check(col.dias.length === 3 && col.dias.every((c, k) => c === col.want[k]), 'a diamond of the same colour stands under each hero', col.dias.join(' | '));
  // the hues stay apart: no two party colours, nor a party colour and the valid path, closer than 60° on the colour wheel
  const hue = c => { const [r, g, b] = c.match(/\d+/g).map(Number).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    return d === 0 ? 0 : mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4); };
  const apart = (a, b) => { const d = Math.abs(((hue(a) - hue(b)) % 360 + 360) % 360); return Math.min(d, 360 - d); };
  const pairs = [[0, 1], [0, 2], [1, 2]].map(([a, b]) => Math.round(apart(col.want[a], col.want[b])));
  check(pairs.every(d => d >= 60), 'the three colours are far apart on the colour wheel', pairs.join('°, ') + '°');
  await shot('screens-colours');

  // Premor: a tall panel, centred, one column of equal buttons
  await ev(() => window.__ZG.setPause(true)); await sleep(250);
  const pz = await ev(() => { const d = document.querySelector('.overlay.pause .dialog').getBoundingClientRect(), bs = [...document.querySelectorAll('.pause-actions .btn')].map(b => b.getBoundingClientRect());
    return { h: d.height, vh: innerHeight, centre: d.left + d.width / 2, vw: innerWidth, lefts: bs.map(b => Math.round(b.left)), widths: bs.map(b => Math.round(b.width)), tops: bs.map(b => Math.round(b.top)),
      first: document.querySelector('.pause-actions .btn').textContent }; });
  check(pz.h >= pz.vh * 0.6, 'Premor is a tall panel, like a game menu', `${Math.round(pz.h)} of ${pz.vh} px`);
  check(new Set(pz.lefts).size === 1 && new Set(pz.widths).size === 1 && pz.tops.every((t, i) => !i || t > pz.tops[i - 1]) && Math.abs(pz.lefts[0] + pz.widths[0] / 2 - pz.centre) < 2,
    'its buttons stand in one centred column of equal width, Nadaljuj first', JSON.stringify(pz));
  await shot('screens-premor');
  await ev(() => window.__ZG.setPause(false));

  // the skill screen: dots in the hero's letter colour, a full border around each card, dashed while not learned
  const sk = await ev(() => { const Z = window.__ZG, el = Z.skillPanel('kresnik', Z.S.heroes[1]); document.body.append(el);
    const cards = [...el.querySelectorAll('.sk')].map(c => { const s = getComputedStyle(c); return { on: c.classList.contains('on'), w: [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth], style: [s.borderTopStyle, s.borderLeftStyle] }; });
    const dot = getComputedStyle(el.querySelector('.sk-legend .sk-dots i')).backgroundColor; el.remove();
    return { cards, dot }; });
  check(sk.cards.every(c => new Set(c.w).size === 1 && c.w[0] !== '0px'), 'a skill card has a full border on every side', JSON.stringify(sk.cards.map(c => c.w)));
  check(sk.cards.every(c => c.style.every(s => s === (c.on ? 'solid' : 'dashed'))), 'solid when learned, dashed while not', JSON.stringify(sk.cards.map(c => [c.on, c.style])));
  check(sk.dot === col.want[1], 'the skill screen\'s dots are the colour of the hero\'s letters', `${sk.dot} vs ${col.want[1]}`);

  // the chest: one line and a square chest
  await ev(() => { const Z = window.__ZG; Z.S.know = 'malcek'; Z.go('chest', { id: 'skrinja', stop: null }); }); await sleep(300);
  const ch = await ev(() => { const o = document.querySelector('.chestbox .obj').getBoundingClientRect(); return { w: Math.round(o.width), h: Math.round(o.height), lead: document.querySelector('.chestlead').textContent,
    rules: /en poskus|priškrne/.test(document.querySelector('.chestbox').textContent), clue: !!document.querySelector('.chestclue') }; });
  check(ch.lead === 'Pred teboj se pojavi zakladna skrinja. Jo znaš odpreti?' && !ch.rules, 'the chest says one line; the rules are in its Kako se igra', ch.lead);
  check(ch.w === ch.h && ch.w >= 48, 'the chest keeps its square shape beside the text', `${ch.w}×${ch.h}`);
  check(ch.clue, 'Malček still gets the clue under it');
  // Game Director, 30 Nov 2026: ⌫ next to the word (✕ means close) takes the last letter off, so no »⌫ Zadnja črka«
  // under the letters; a tap on a picked letter takes it off with the letters after it, the first one clears the word
  const tapTile = i => ev(i => { document.querySelectorAll('.event .letters .tile')[i].click(); }, i);
  for (const i of [0, 1, 2]) await tapTile(i);
  const cb = await ev(() => { const b = document.querySelector('.event .wbtns .btn.clr'); return { text: b.textContent, label: b.getAttribute('aria-label'), sel: window.__ZG.S.ev.sel.length,
    old: [...document.querySelectorAll('.event button')].some(x => /Zadnja črka/.test(x.textContent)) }; });
  await ev(() => document.querySelector('.event .wbtns .btn.clr').click());
  const cb1 = await ev(() => window.__ZG.S.ev.sel.length);
  await tapTile(1); const cb2 = await ev(() => window.__ZG.S.ev.sel.length);
  await tapTile(0); const cb3 = await ev(() => ({ n: window.__ZG.S.ev.sel.length, back: document.querySelector('.event .wbtns .btn.clr').disabled }));
  check(cb.text === '⌫' && /zadnjo črko/.test(cb.label) && !cb.old && cb.sel === 3 && cb1 === 2 && cb2 === 1 && cb3.n === 0 && cb3.back,
    'the chest: ⌫ (not ✕) takes the last letter off, a picked letter tapped again goes, the first clears the word', JSON.stringify({ cb, cb1, cb2, cb3 }));
  await shot('screens-chest');

  // a boss wears a floating crown on the road and in battle; no caption Šef (27 Nov 2026)
  await ev(() => { const Z = window.__ZG; Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']); const ri = Z.WORLD.regions.findIndex(r => r.id === 'reka'); Z.enterRegion(ri);
    const R = Z.S.run, st = R.stops.find(s => s.kind === 'boss'); R.stops.forEach(s => { if (s !== st && s.x < st.x) s.passed = s.done = true; }); R.x = st.x - 1; Z.go('travel'); });
  await sleep(500);
  const road = await ev(() => ({ caps: [...document.querySelectorAll('.tv-obj .cap')].map(c => c.textContent), crowns: document.querySelectorAll('.tv-foes .actor.boss .crown').length }));
  await ev(() => { const Z = window.__ZG; Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'boss')); }); await sleep(500);
  const fight = await ev(() => { const c = document.querySelector('.enemies .actor.boss .crown'), sp = c && c.parentElement.querySelector('.sp'); const a = c && c.getBoundingClientRect(), b = sp && sp.getBoundingClientRect();
    return { crowns: document.querySelectorAll('.enemies .crown').length, above: !!(a && b && a.top < b.top + b.height * 0.3) }; });
  check(road.crowns === 1 && !road.caps.includes('Šef') && fight.crowns === 1 && fight.above, 'a boss has a crown floating over its head on the road and in battle, and no caption Šef', JSON.stringify({ road, fight }));
  await ev(() => { const Z = window.__ZG; Z.stopBattle && Z.B && (Z.B.over = true); Z.go('travel'); }); await sleep(200);

  // remedies by tapping (Game Director, 6 Dec 2026; was a list of heroes in Torba, road only): Uporabi closes the bag, the
  // remedy hovers over the scene, a tap picks a hero (Pozdravi takes the main button's place), a second tap heals
  await ev(() => { const Z = window.__ZG; Z.S.run.bag = {}; Z.giveItem('zeliscni-caj'); Z.giveItem('arnikino-mazilo'); Z.S.heroes[1].hp = 5; Z.S.heroes[0].hp = Z.S.heroes[0].maxHp; Z.S.heroes[2].hp = Z.S.heroes[2].maxHp; Z.go('travel'); });
  await sleep(300);
  await ev(() => window.__ZG.openBag()); await sleep(150);
  await ev(() => document.querySelector('.dialog.bag .itemrow.heal .btn').click()); await sleep(150);
  const aim = await ev(() => ({ bag: !!document.querySelector('.dialog.bag'), icon: !!document.querySelector('.scene.travel .healaim'),
    can: [...document.querySelectorAll('.scene.travel .party > *')].map(e => e.classList.contains('healable')),
    btn: (() => { const b = [...document.querySelectorAll('.tv-prompt .btn')].find(x => /Pozdravi/.test(x.textContent)); return b ? b.disabled : null; })() }));
  check(!aim.bag && aim.icon && aim.can.join() === 'false,true,false' && aim.btn === true,
    'Uporabi closes Torba: the remedy hovers over the road, only the hurt hero glows, and Pozdravi waits for a hero', JSON.stringify(aim));
  await ev(() => document.querySelectorAll('.scene.travel .party > *')[0].click()); await sleep(100);
  const full = await ev(() => window.__ZG.S.healAim && window.__ZG.S.healAim.k);
  await ev(() => document.querySelectorAll('.scene.travel .party > *')[1].click()); await sleep(150);
  const picked = await ev(() => ({ k: window.__ZG.S.healAim && window.__ZG.S.healAim.k, hp: window.__ZG.S.heroes[1].hp, btn: [...document.querySelectorAll('.tv-prompt .btn')].find(x => /Pozdravi/.test(x.textContent)).disabled,
    over: document.querySelector('.healaim').classList.contains('over') }));
  check(full === null && picked.k === 1 && picked.hp === 5 && picked.btn === false && picked.over,
    'a hero at full health cannot be picked; one tap picks the hurt hero (the remedy hovers over them) and nothing is healed yet', JSON.stringify({ full, picked }));
  await ev(() => document.querySelectorAll('.scene.travel .party > *')[1].click()); await sleep(150);
  const healed = await ev(() => { const Z = window.__ZG, st = Z.S.heroes[1]; return { hp: st.hp, max: st.maxHp, caj: Z.S.run.bag['zeliscni-caj'], aim: Z.S.healAim, icon: !!document.querySelector('.healaim'),
    arrows: document.querySelectorAll('.healfx i').length, card: (document.querySelectorAll('.tv-heroes .hpnum')[1] || {}).textContent }; });
  check(healed.hp === Math.min(healed.max, 5 + Math.round(healed.max * 0.4)) && healed.caj === 0 && !healed.aim && !healed.icon && healed.arrows > 0 && healed.card.startsWith(`${healed.hp}/`),
    'a second tap on the same hero heals: Zeliščni čaj gives 40 %, is spent, green arrows rise and the road shows the new health', JSON.stringify(healed));
  // in battle: the same, and Pošlji says Pozdravi while a remedy is in hand
  await ev(() => { const Z = window.__ZG; Z.S.heroes[1].hp = 5; Z.go('battle', Z.NODES[2]); }); await sleep(500);
  await ev(() => window.__ZG.openBag()); await sleep(150);
  await ev(() => document.querySelector('.dialog.bag .itemrow.heal .btn').click()); await sleep(150);
  await ev(() => UI.heroEls[1].click()); await sleep(100);
  const inBattle = await ev(() => { const b = document.querySelector('.btn.send'); return { label: b.textContent, disabled: b.disabled, k: window.__ZG.S.healAim && window.__ZG.S.healAim.k }; });
  await ev(() => document.querySelector('.btn.send').click()); await sleep(150);
  const after = await ev(() => { const Z = window.__ZG; return { hp: Z.S.heroes[1].hp, max: Z.S.heroes[1].maxHp, mazilo: Z.S.run.bag['arnikino-mazilo'], label: document.querySelector('.btn.send').textContent, aim: Z.S.healAim }; });
  check(inBattle.label === 'Pozdravi' && !inBattle.disabled && inBattle.k === 1 && after.hp === after.max && after.mazilo === 0 && after.label === 'Pošlji' && !after.aim,
    'in battle a remedy works too: a tap picks the hero, Pošlji becomes Pozdravi and heals (Arnikino mazilo: all of it), then says Pošlji again', JSON.stringify({ inBattle, after }));
  // a letter puts the remedy back
  await ev(() => { const Z = window.__ZG; Z.giveItem('zeliscni-caj'); Z.S.heroes[1].hp = 5; Z.openBag(); }); await sleep(150);
  await ev(() => document.querySelector('.dialog.bag .itemrow.heal .btn').click()); await sleep(100);
  await page.evaluate(() => { const t = document.querySelector('.puzzle .tile'), r = t.getBoundingClientRect(), o = { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerId: 1 };
    t.dispatchEvent(new PointerEvent('pointerdown', o)); t.dispatchEvent(new PointerEvent('pointerup', o)); }); await sleep(100);
  const back = await ev(() => ({ aim: window.__ZG.S.healAim, caj: window.__ZG.S.run.bag['zeliscni-caj'], label: document.querySelector('.btn.send').textContent }));
  check(!back.aim && back.caj === 1 && back.label === 'Pošlji', 'tapping a letter puts the remedy back in the bag', JSON.stringify(back));
  // whoever is healed in battle (a skill, Mokoš's gift, a potion), green arrows rise from them
  await sleep(400);
  const arrows = await ev(() => { const Z = window.__ZG; document.querySelectorAll('.healfx').forEach(e => e.remove()); Z.S.heroes[1].hp = 5; Z.S.heroes[0].hp = Z.S.heroes[0].maxHp; Z.healParty(6);
    return { fx: document.querySelectorAll('.healfx').length, hp: Z.S.heroes[1].hp }; });
  check(arrows.fx === 1 && arrows.hp === 11, 'a hero healed in battle by a skill gets the green arrows too (only the one who was healed)', JSON.stringify(arrows));
  await ev(() => { const Z = window.__ZG; Z.B.over = true; Z.go('travel'); }); await sleep(150);

  // the ending (27 Nov 2026): a victory — the party cheers close up, tap a hero for skills and best hits, the longest words
  await ev(() => { const Z = window.__ZG; Z.newRun('krpan'); Z.setParty(['krpan', 'kresnik', 'matjaz']); Z.S.heroes[0].sk = [3, 1, 0]; Z.S.heroes[2].down = true;
    ['ljubljana', 'kres', 'zmajevina', 'gospodar'].forEach(w => Z.noteLongWord(w));
    Z.noteHit('krpan', { value: '−41 · omama', move: 'Lipov kij', word: 'VRATA' }); Z.noteHit('krpan', { value: '+12 zdravja', move: 'x' }); Z.noteHit('krpan', { value: '−64', move: 'Lipov kij', word: 'KOLOVRAT' });
    Z.go('ending'); });
  await sleep(500);
  const end = await ev(() => { const hs = [...document.querySelectorAll('.endhero')], sp = hs.map(h => h.querySelector('.sp'));
    return { n: hs.length, big: Math.min(...hs.map(h => h.querySelector('.spr').getBoundingClientRect().height)), cheer: sp.every(e => getComputedStyle(e).animationName === 'cheer'),
      down: document.querySelectorAll('.endparty .spr.down').length, items: /Predmeti/.test(document.querySelector('.ending').textContent),
      words: [...document.querySelectorAll('.endwords .pchip')].map(c => c.firstChild.textContent) }; });
  check(end.n === 3 && end.big >= 90 && end.cheer && !end.down, 'the ending: every hero cheers close up (about 100 px on a phone, a fallen one too)', JSON.stringify(end));
  check(!end.items && end.words.join() === 'LJUBLJANA,ZMAJEVINA,GOSPODAR,KRES', 'the ending lists the longest words, longest first, instead of the items', JSON.stringify(end.words));
  await ev(() => document.querySelector('.endhero').click()); await sleep(200);
  const info = await ev(() => ({ chips: [...document.querySelectorAll('.endinfo .pchip')].map(c => c.textContent), hits: [...document.querySelectorAll('.endhits li')].map(l => l.textContent) }));
  check(info.chips[0].includes('★★') && /še ne zna/.test(info.chips[2]) && info.hits.length === 2 && /^−64/.test(info.hits[0]) && /KOLOVRAT/.test(info.hits[0]),
    'tapping a hero shows the skills learned (with their stopnja) and the hardest hits, hardest first', JSON.stringify(info));
  const eb = await ev(() => { const bs = [...document.querySelectorAll('.endbtns .btn')], r = bs.map(b => b.getBoundingClientRect()), last = [...document.querySelector('.ending').children].pop();
    return { labels: bs.map(b => b.textContent.trim()), centred: r.every(x => Math.abs((x.left + x.right) / 2 - innerWidth / 2) < 4), column: r.length === 2 && r[1].top >= r[0].bottom, lastIsButtons: last.classList.contains('endbtns') }; });
  check(eb.labels.join() === 'Nova pot,Nazaj na meni' && eb.centred && eb.column && eb.lastIsButtons, 'the ending ends with Nova pot and Nazaj na meni, centred, one under the other, below everything', JSON.stringify(eb));
  await ev(() => [...document.querySelectorAll('.endbtns .btn')][0].click()); await sleep(200);
  const to = await ev(() => window.__ZG.S.screen);
  check(to === 'newrun', 'Nova pot opens the setup of a new journey', to);

  // formation (Game Director, 6 Dec 2026): three on a side in two columns, two in front and one behind; the sides apart
  await ev(() => { const Z = window.__ZG; Z.S.mode = 'calm'; Z.newRun('krpan'); Z.joinHero('kurent'); Z.joinHero('matjaz'); document.querySelectorAll('.ach-stack').forEach(e => e.remove());
    const reg = Z.WORLD.regions[4]; Z.go('battle', { id: reg.id, bg: reg.bg, title: reg.name, sub: '', battle: { enemies: ['vila', 'mora', 'volkodlak'], scale: null, tips: [] } }); Z.B.paused = true; });
  await sleep(600);
  const form = await ev(() => { const box = s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, b: r.bottom, cls: e.className }; });
    const H = box('.party > .herowrap'), F = box('.enemies > .foewrap'), slot = x => (x.cls.match(/slot-(\w+)/) || [])[1];
    return { party: document.querySelector('.party').classList.contains('form3'), foes: document.querySelector('.enemies').classList.contains('form3'), hs: H.map(slot), fs: F.map(slot),
      apart: Math.max(...H.map(x => x.r)) < Math.min(...F.map(x => x.l)), nearLower: H[0].b > H[1].b && F[0].b > F[1].b, backBehind: H[2].r < H[0].l + 1 && F[2].l > F[0].r - 1, vw: innerWidth }; });
  check(form.party && form.foes && form.hs.join() === 'fn,ff,bm' && form.fs.join() === 'fn,ff,bm' && form.apart && form.nearLower && form.backBehind,
    'formation on a phone: two in front (the first nearer and lower) and one behind on each side, and the heroes never stand in the enemies', JSON.stringify(form));
  const two = await ev(() => { const Z = window.__ZG; Z.go('battle', { id: 'ptuj', bg: Z.WORLD.regions[0].bg, title: 'Ptuj', sub: '', battle: { enemies: ['mora', 'skrat'], scale: null, tips: [] } }); Z.B.paused = true;
    return { foes: document.querySelector('.enemies').classList.contains('form3'), party: document.querySelector('.party').classList.contains('form3') }; });
  check(!two.foes && two.party, 'two enemies still stand in a row; three heroes stand in the formation', JSON.stringify(two));
  // attack cards: the skill's name on the plate, the numbers and badges on the painting, no other text
  const card = await ev(() => { spawnCard(UI.heroEls[2], { tier: 2, c: '#36c', name: 'Kralj Matjaž', move: 'Kraljeva vojska', word: 'VIJE', value: '{atk+} +3 vsem', art: 'matjaz' });
    spawnCard(UI.heroEls[0], { tier: 3, c: '#c33', name: 'Martin Krpan', move: 'Mesarica', word: 'MESO', value: '−12 · +5 zdravja · ščit +4', extra: 'vsem nasprotnikom', art: 'krpan' });
    const cs = [...document.querySelectorAll('.cards .card.folk')].slice(-2);
    return cs.map(c => ({ cap: c.querySelector('.cap').textContent, figs: [...c.querySelectorAll('.pic .figs .fig')].map(f => [f.className.replace('fig ', ''), f.textContent, f.querySelectorAll('img.fxi').length]),
      text: c.textContent })); });
  check(card.length === 2 && card[0].cap === 'Kraljeva vojska' && JSON.stringify(card[0].figs) === JSON.stringify([['up', '+3', 1]]) && !/VIJE|vsem/.test(card[0].text)
    && card[1].cap === 'Mesarica' && JSON.stringify(card[1].figs) === JSON.stringify([['dmg', '−12', 0], ['heal', '+5', 0], ['up', '+4', 1]]) && !/MESO|vsem|zdravja|ščit/.test(card[1].text),
    'an attack card shows the skill\'s name on its plate and only numbers with badges on the painting (no word, no »vsem«)', JSON.stringify(card));
  await ev(() => { window.__ZG.B.over = true; window.__ZG.go('title'); });

  check(errors.length === 0, 'no page or console errors', errors.join(' | '));
  return ctx;
});
