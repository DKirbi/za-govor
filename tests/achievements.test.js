// Achievements, story cards and skill cards (25 Nov 2026; src/achievements.js, data/achievements.json).
// Only real journeys count: not test mode, not practice battles. The profile (zg-dosezki) survives a reload and a new
// journey; toasts come one after another; the Dosežki in junaki page groups them with tiers and progress bars; a story
// card is earned by the heroes alive when Lintvern falls; a skill's painted card is collected the first time it fires.
// 28 Nov 2026 (Game Director): one toast at a time, three seconds, then the next in the same place — on a computer at the
// middle of the right side, on a phone at the top in the middle; the end of a journey lists everything it unlocked;
// a card won for the first time flashes in over the battle's result; every card, and every achievement in the menu,
// opens as one card on the whole screen that a tap turns over and ✕ Zapri closes.
// Battle cards (Game Director, 26 Nov 2026): a hero's skill shows Codex's painting over any background, or an
// empty board with ??? until it is painted; enemies keep their hand-made SVG boards.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Achievements and folk cards');

run(async () => {
  const ctx = await openGame();
  const { page, errors } = ctx;
  const ev = (fn, ...a) => page.evaluate(fn, ...a);
  // a word the mesh holds, sent the way a player sends it (Enter); one through a hero's letters when there is one, so a
  // hero's skill fires (a word on plain letters is the party's shared blow and shows no skill card)
  const playWord = (min = 4) => ev(min => { const Z = window.__ZG, B = Z.B; if (!B || B.over) return null;
    const ws = [...Z.allWords().keys()].filter(x => x.length >= min);
    const w = ws.find(x => (Z.findPath(x) || []).some(i => B.grid[i] && B.grid[i].owner >= 0)) || ws[0]; Z.closeTut(); B.path = Z.findPath(w); B.typed = w;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); return w; }, min);
  const prof = () => ev(() => JSON.parse(JSON.stringify(window.__ZG.ACHP)));
  const battle = (testMode, kind = 'battle') => ev(([testMode, kind]) => { const Z = window.__ZG; Z.S.testMode = testMode; Z.S.mode = 'calm';
    if (!Z.S.run) { Z.newRun('krpan'); Z.joinHero('kurent'); }
    Z.stopBattle(Z.S.run.stops.find(s => s.kind === kind && !s.done)); Z.B.enemies.forEach(e => { e.charge = -99; }); }, [testMode, kind]);

  // ---------------------------------------------------------------- the catalogue
  const cat = await ev(() => { const A = window.__ZG.ACH.achievements;
    return { n: A.length, groups: [...new Set(A.map(a => a.group))], story: A.filter(a => a.group === 'Zgodbe').length, hidden: A.filter(a => a.hidden).map(a => a.id),
      typed: A.every(a => a.rule && (a.rule.count || a.rule.set || a.rule.event)), tiers: [...new Set(A.map(a => a.tier))], party: A.find(a => a.id === 'druzina-ostane-skupaj').text }; });
  check(cat.n === 67 && cat.story === 15 && cat.hidden.join() === 'zlatorogova-zapuscina,zadnja-beseda' && cat.typed && cat.tiers.join() === 'bronasta,srebrna,zlata',
    'data/achievements.json: 67 achievements with typed rules (15 story cards, 6 duel cards since 30 Nov, two hidden), bronasta, srebrna, zlata', JSON.stringify(cat));
  check(/trije/.test(cat.party), 'Družina ostane skupaj asks for the party of three', cat.party);

  // ---------------------------------------------------------------- test mode and practice battles do not count
  await ev(() => { localStorage.removeItem('zg-dosezki'); window.__ZG.achReset(); });
  await battle(true); await sleep(300); await playWord(); await sleep(400);
  const t1 = await prof();
  check(!t1.counters.words && !Object.keys(t1.unlocked).length && !Object.keys(t1.cards.skill).length, 'a word in test mode counts for nothing', JSON.stringify(t1.counters));
  await ev(() => { const Z = window.__ZG; Z.S.testMode = false; const run = Z.S.run; Z.S.run = null;
    Z.go('battle', Z.NODES.find(n => n.battle && !n.stop) || { battle: { enemies: ['skrat'], scale: 1, meterStart: 0 }, title: 'Vaja', sub: '' }); window.__run = run; });
  await sleep(300); await playWord(); await sleep(400);
  await ev(() => { window.__ZG.S.run = window.__run; });
  const t2 = await prof();
  check(!t2.counters.words && !Object.keys(t2.unlocked).length, 'a practice battle (no journey) counts for nothing', JSON.stringify(t2.counters));

  // ---------------------------------------------------------------- a real journey battle: words, the first skill card, toasts
  await ev(() => { const Z = window.__ZG; Z.resetRun(); Z.S.testMode = false; Z.newRun('krpan'); Z.joinHero('kurent'); });
  await battle(false); await sleep(300);
  const w1 = await playWord(); await sleep(120);
  const card = await ev(() => { const c = document.querySelector('.card.folk.paint'); return c ? { img: !!c.querySelector('.pic.paint img[src^="data:image/webp"]'), cls: c.className } : null; });
  await sleep(500);
  const p1 = await prof(), toast1 = await ev(() => { const t = document.querySelector('.ach-stack .ach-toast'); return t ? t.getAttribute('aria-label') : ''; });
  const col = await ev(() => { const s = document.querySelector('.ach-stack'), r = s && s.getBoundingClientRect(); return s && { right: Math.round(innerWidth - r.right), top: r.top / innerHeight, pe: getComputedStyle(s).pointerEvents }; });
  check(p1.counters.words === 1 && p1.unlocked['prva-beseda'] && p1.words.length === 1, 'the first real word: counted once, its base form kept, Prva beseda unlocked', JSON.stringify({ w1, c: p1.counters, words: p1.words }));
  check(p1.cards.skill['krpan:1'] && p1.cards.skill['kurent:1'] && Object.keys(p1.cards.skill).length === 2, 'the heroes who start and join a journey bring their first skill\'s card (28 Nov: cards come with learning, not with a skill firing)', JSON.stringify(p1.cards.skill));
  check(card && card.img, 'the battle card shows Codex\'s painting by default (no setting, no address)', JSON.stringify(card));
  check(/^(Dosežek: Prva beseda|Nova karta: )/.test(toast1), 'a short toast, never a dialog: the first unlock is on screen', toast1);
  check(col && col.right <= 12 && col.top > 0.3 && col.top < 0.55 && col.pe === 'none', 'the toasts stand at the middle of the right side and let taps through', JSON.stringify(col));
  const queued = await ev(async () => { const seen = new Map(), t0 = Date.now(); let most = 0;
    while (Date.now() - t0 < 7400) { const ts = document.querySelectorAll('.ach-stack .ach-toast'); most = Math.max(most, ts.length);
      ts.forEach(t => { const k = t.getAttribute('aria-label'); if (!seen.has(k)) seen.set(k, Date.now()); }); await new Promise(r => setTimeout(r, 100)); }
    const at = [...seen.values()]; return { seen: [...seen.keys()], most, gap: at.length > 1 ? at[1] - at[0] : null }; });
  check(queued.seen.length >= 2 && queued.seen.some(t => /^Nova karta: .+ · (Martin Krpan|Kurent)$/.test(t)) && queued.seen.some(t => /Prva beseda/.test(t)) && queued.most === 1,
    'several unlocks at once: one toast at a time, never two on screen', JSON.stringify(queued));
  // two new ones when none is showing: the first stays three seconds, then the second takes its place
  const timing = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)), q = l => [...document.querySelectorAll('.ach-stack .ach-toast')].find(t => t.getAttribute('aria-label') === l);
    for (let i = 0; i < 80 && document.querySelector('.ach-stack .ach-toast'); i++) await wait(100);
    Z.achToast({ kind: 'Dosežek', title: 'A' }); Z.achToast({ kind: 'Dosežek', title: 'B' }); const t0 = performance.now();
    await wait(450); const rA = q('Dosežek: A').getBoundingClientRect();
    let tGone = null, tB = null; while (performance.now() - t0 < 4500 && tB == null) { if (tGone == null && !q('Dosežek: A')) tGone = performance.now() - t0; if (q('Dosežek: B')) tB = performance.now() - t0; await wait(40); }
    await wait(450); const rB = q('Dosežek: B').getBoundingClientRect();
    return { tB: Math.round(tB), same: Math.abs(rA.top - rB.top) < 2 && Math.abs(rA.left - rB.left) < 2 }; });
  check(timing.tB >= 2900 && timing.tB <= 3300 && timing.same, 'a toast lasts three seconds; the next takes the same place', JSON.stringify(timing));
  // on a phone: the top, in the middle, over the header, never over the letters
  const ph = await ev(async () => { const Z = window.__ZG; Z.setLayout(true); Z.achToast({ kind: 'Dosežek', title: 'Preizkus', sub: 'zlata', tier: 'zlata' });
    await new Promise(r => setTimeout(r, 400)); const t = [...document.querySelectorAll('.ach-stack .ach-toast')].pop(), r = t.getBoundingClientRect(), cs = getComputedStyle(t);
    const out = { top: Math.round(r.top), mid: Math.round((r.left + r.right) / 2 - innerWidth / 2), border: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth] };
    Z.setLayout(false); return out; });
  check(ph.top <= 24 && Math.abs(ph.mid) <= 3 && ph.border.every(b => b === '3px'), 'on a phone the toast comes at the top, in the middle; a thick border all round', JSON.stringify(ph));

  // the card test is gone from the tester statistics
  const tags = await ev(() => window.__ZG.bgStatTags());
  check(!tags.some(t => t.startsWith('karte=')) && tags.some(t => t.startsWith('ozadje-')), 'the tester statistics carry the background tests only, no card variant', JSON.stringify(tags));

  // ---------------------------------------------------------------- the battle is won: counters and the page
  await ev(() => { const Z = window.__ZG; Z.B.enemies.forEach(e => { if (e.hp > 0) Z.damageEnemy(e, 9999); }); });
  await sleep(1900);
  const p2 = await prof();
  check(p2.counters.battlesWon === 1 && p2.unlocked['prva-zmaga'] && Object.keys(p2.counters).some(k => k.startsWith('foe:')) && (p2.sets.foeTypes || []).length >= 1,
    'a won battle: Prva zmaga, the enemy kinds counted', JSON.stringify({ c: p2.counters, s: p2.sets }));

  // persists through a reload and a new journey
  await page.reload(); await page.waitForFunction(() => !!window.__ZG); await sleep(300);
  await ev(() => { const Z = window.__ZG; Z.S.tutOn = false; Z.newRun('kurent'); });
  const p3 = await prof();
  check(p3.counters.words === p2.counters.words && p3.unlocked['prva-zmaga'] && Object.keys(p3.cards.skill).length === Object.keys(p2.cards.skill).length,
    'the profile survives a reload and a new journey', JSON.stringify({ before: p2.counters.words, after: p3.counters.words }));

  // Mojster veščine (Game Director, 27 Nov 2026): a skill used at its highest stopnja in a journey battle, not before
  const rankWord = async sk => { await ev(sk => { window.__ZG.S.heroes[0].sk = sk; }, sk); await battle(false); await sleep(300); const w = await playWord(); await sleep(500);
    const P = await prof(); await ev(() => window.__ZG.stopBattle && window.__ZG.B && (window.__ZG.B.over = true)); return { w, got: !!P.unlocked['mojster-vescine'] }; };
  const r2 = await rankWord([2, 0, 0]), r3 = await rankWord([3, 0, 0]);
  check(!r2.got && r3.got, 'Mojster veščine: a skill fired at stopnja 2 earns nothing, at stopnja 3 it is unlocked', JSON.stringify({ r2, r3 }));
  await ev(() => window.__ZG.go('heroes')); await sleep(300);
  const pg = await ev(() => { const q = s => [...document.querySelectorAll(s)];
    return { groups: q('.achs .achgroup h3').map(h => h.firstChild.textContent), got: q('.ach.got').length, bars: q('.ach .ach-bar').length,
      secret: q('.ach.secret b').slice(0, 1).map(b => b.firstChild.textContent), tier: (document.querySelector('.ach.got .ach-tier') || {}).textContent,
      lockedStory: q('.storycards .ach.secret').length, count: document.querySelector('.achs h2 .tag').textContent }; });
  check(pg.groups.join() === 'Besede,Pošasti,Pot,Druščina,Spopadi,Skrivnost,Karte zgodb,Karte spopadov bogov' && pg.got >= 2 && pg.bars > 10 && pg.secret[0] === '???' && pg.tier === 'bronasta' && pg.lockedStory >= 10 && /^\d+ od 67$/.test(pg.count),
    'Dosežki in junaki: groups, tier tags, progress bars, ??? for secrets and for the cards of heroes not met', JSON.stringify(pg));

  // ---------------------------------------------------------------- the hero screen: bio ↔ skill cards, a card full screen
  await ev(() => { const Z = window.__ZG; Z.go('hero', { kind: 'codex', ids: ['krpan'], crumb: 'Nazaj', next: () => Z.go('heroes') }); }); await sleep(300);
  const hs = await ev(async () => { const btn = [...document.querySelectorAll('.hm-actions .btn')].find(b => b.textContent === 'Karte veščin'); if (!btn) return null; btn.click();
    await new Promise(r => setTimeout(r, 100));
    const q = s => [...document.querySelectorAll(s)];
    const out = { shown: !document.querySelector('.skillcards').hidden, flipHidden: document.querySelector('.flip').hidden, open: q('.skillcards .sc:not(.locked) img').length, locked: q('.skillcards .sc.locked').length };
    const o = document.querySelector('.skillcards .sc-open'); if (o) { o.click(); await new Promise(r => setTimeout(r, 100)); out.viewer = !!document.querySelector('.cardview img'); }
    return out; });
  await page.keyboard.press('Escape'); await sleep(150);
  const closed = await ev(() => !document.querySelector('.cardview'));
  const krpanCards = Object.keys(p3.cards.skill).filter(k => k.startsWith('krpan:')).length;
  check(hs && hs.shown && hs.flipHidden && hs.open === krpanCards && hs.open + hs.locked === 3, 'the hero screen switches to the skill cards: collected ones painted, the rest ???', JSON.stringify({ hs, krpanCards }));
  check(hs && (hs.open ? hs.viewer && closed : true), 'a tapped card opens full screen; Esc closes it', JSON.stringify({ viewer: hs && hs.viewer, closed }));
  // the card turns over (tap) to its back: the skill at each stopnja and when it was won; ✕ Zapri on top closes it
  const turn = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms));
    Z.openSkillCard('krpan', 1); await wait(80); const v = document.querySelector('.cv2'); if (!v) return null;
    const out = { reveal: v.classList.contains('reveal'), kicker: v.querySelector('.cv-kicker').textContent, close: !!v.querySelector('.cv-top .cv-close') };
    v.querySelector('.cv-card').click(); await wait(80); out.turned = v.classList.contains('turned'); out.ranks = v.querySelectorAll('.cv-back .cv-ranks li').length;
    v.querySelector('.cv-close').click(); await wait(80); out.closed = !document.querySelector('.cv2') && !Z.S.bagEl; return out; });
  check(turn && !turn.reveal && /^Karta veščine/.test(turn.kicker) && turn.close && turn.turned && turn.ranks === 3 && turn.closed,
    'a card in the menu: no effects; a tap turns it over to its three stopnje; Zapri on top closes it', JSON.stringify(turn));
  // every achievement in the menu opens the same way, as a card
  await ev(() => window.__ZG.go('heroes')); await sleep(300);
  const achc = await ev(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), li = document.querySelector('.achlist .ach.got'); if (!li) return null; li.click(); await wait(80);
    const v = document.querySelector('.cv2.ach-cv'); if (!v) return { opened: false };
    const out = { opened: true, title: v.querySelector('.cv-medal b').textContent, reveal: v.classList.contains('reveal') };
    v.querySelector('.cv-card').click(); await wait(80); out.turned = v.classList.contains('turned'); out.text = v.querySelector('.cv-back .cv-text').textContent;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(80); out.closed = !document.querySelector('.cv2'); return out; });
  check(achc && achc.opened && !achc.reveal && achc.turned && achc.text && achc.closed, 'an achievement in Dosežki opens as a card the same way (front, back, Esc or Zapri)', JSON.stringify(achc));

  // ---------------------------------------------------------------- learning a skill at a well flashes its card in
  // (Game Director, 28 Nov 2026: skills are hardly looked at in a battle, so the card comes when the skill is learned)
  const closeAll = async () => { for (let i = 0; i < 4; i++) { await sleep(450); if (!(await ev(() => { const b = document.querySelector('.cv2 .cv-close'); if (b) b.click(); return !!b; }))) break; } };
  const lid = await ev(() => { const Z = window.__ZG; Z.S.revealOff = false; Z.S.tutOn = false; Z.S.testMode = false;
    return ['kurent', 'matjaz', 'kresnik', 'krpan'].find(id => Z.cardPainting(id, 2) && Z.cardPainting(id, 3) && !Z.hasSkillCard(id, 2) && !Z.hasSkillCard(id, 3)); });
  await ev(id => { const Z = window.__ZG; Z.newRun(id); Z.go('travel'); }, lid); await closeAll();
  const won = { left: [[lid, 2], [lid, 3]] };
  const lr1 = await ev(async () => { const Z = window.__ZG, st = Z.S.heroes[0]; st.pts = 2; const before = !!document.querySelector('.cv2'); const ok = Z.spendPoint(0, 2);
    await new Promise(r => setTimeout(r, 600)); const v = document.querySelector('.cv2');
    return { ok, before, v: v && { reveal: v.classList.contains('reveal'), flash: !!v.querySelector('.cv-flash'), kicker: v.querySelector('.cv-kicker').textContent, label: v.getAttribute('aria-label') } }; });
  await page.keyboard.press(' '); await sleep(150);
  const turnedKey = await ev(() => !!document.querySelector('.cv2.turned'));
  await ev(() => document.querySelector('.cv2 .cv-close').click()); await sleep(300);
  const up = await ev(async () => { const Z = window.__ZG; const ok = Z.spendPoint(0, 2); await new Promise(r => setTimeout(r, 600)); return { ok, open: !!document.querySelector('.cv2') }; });
  const lr2 = await ev(async () => { const Z = window.__ZG; Z.S.heroes[0].pts = 1; const ok = Z.spendPoint(0, 3); await new Promise(r => setTimeout(r, 600)); const v = document.querySelector('.cv2');
    return { ok, v: v && { reveal: v.classList.contains('reveal'), label: v.getAttribute('aria-label') } }; });
  await closeAll();
  const cardsNow = await ev(id => ({ c2: window.__ZG.hasSkillCard(id, 2), c3: window.__ZG.hasSkillCard(id, 3), open: !!document.querySelector('.cv2') }), lid);
  check(lid && lr1.ok && !lr1.before && lr1.v && lr1.v.reveal && lr1.v.flash && lr1.v.kicker === 'Nova karta veščine' && turnedKey,
    'a skill learned at a well: its card flashes in (Nova karta veščine) at once; Space turns it over', JSON.stringify({ lid, lr1, turnedKey }));
  check(up.ok && !up.open && lr2.ok && lr2.v && lr2.v.reveal && lr2.v.label !== lr1.v.label && cardsNow.c2 && cardsNow.c3 && !cardsNow.open,
    'raising a known skill brings no card; learning the third brings its own; Zapri closes it', JSON.stringify({ up, lr2, cardsNow }));
  const kept = await ev(() => JSON.stringify(window.__ZG.S.run.got || []));
  check(won.left.every(([id, t]) => kept.includes(`{"c":"${id}","t":${t}}`)), 'the journey keeps every card and achievement it unlocked', kept);
  await ev(() => { const Z = window.__ZG; Z.S.revealOff = true; Z.go('title'); }); await sleep(200);

  // ---------------------------------------------------------------- the end of a journey shows all it unlocked
  // the Lintvern won: the ending lists them; the last battle lost: Pot se je končala lists them (nothing new: the menu)
  const endv = await ev(async () => { const Z = window.__ZG; Z.S.testMode = false; Z.newRun('krpan'); Z.S.run.got = [{ a: 'prva-zmaga' }, { c: 'krpan', t: 1 }]; Z.go('ending');
    await new Promise(r => setTimeout(r, 200)); return [...document.querySelectorAll('.ending .endgot .gottile')].map(b => b.getAttribute('aria-label')); });
  check(endv.length >= 2 && endv.some(l => /^Prva zmaga/.test(l)) && endv.some(l => /^Lipov kij \(Martin Krpan\)/.test(l)), 'the ending lists every achievement and new card of the journey', JSON.stringify(endv));
  await ev(() => window.__ZG.go('title'));
  const lostEnd = async got => {
    await ev(got => { const Z = window.__ZG; Z.setDiff('srednja'); Z.S.testMode = false; Z.newRun('krpan'); Z.enterRegion(1); Z.S.run.got = got;
      Z.stopBattle(Z.S.run.stops.find(x => x.enemies)); Z.B.enemies.forEach(e => { e.charge = -99; }); Z.S.heroes.forEach((x, k) => woundHero(k, 9999)); checkEnd(); }, got);
    await sleep(1600); await page.keyboard.press('Enter'); await sleep(500);
    return ev(() => ({ screen: window.__ZG.S.screen, run: !!window.__ZG.S.run, logo: (document.querySelector('.ending.lost .logo') || {}).textContent, tiles: document.querySelectorAll('.ending.lost .gottile').length,
      btns: [...document.querySelectorAll('.ending.lost .endbtns .btn')].map(b => b.textContent.trim()) }));
  };
  const lost = await lostEnd([{ a: 'prva-zmaga' }, { c: 'krpan', t: 1 }]);
  const tileOpen = await ev(async () => { document.querySelector('.ending.lost .gottile').click(); await new Promise(r => setTimeout(r, 100)); const v = !!document.querySelector('.cv2:not(.reveal)'); document.querySelector('.cv2 .cv-close').click(); return v; });
  await page.keyboard.press('Escape'); await sleep(300);
  const afterLost = await ev(() => window.__ZG.S.screen);
  check(lost.screen === 'journeyend' && !lost.run && lost.logo === 'Pot se je končala' && lost.tiles === 2 && /^Nova pot/.test(lost.btns[0]) && /^Nazaj na meni/.test(lost.btns[1]) && tileOpen && afterLost === 'title',
    'the last battle lost: Pot se je končala lists what the journey unlocked; a tile opens its card; Esc to the menu', JSON.stringify({ lost, tileOpen, afterLost }));
  const nothing = await lostEnd([]);
  check(nothing.screen === 'title', 'a lost journey that unlocked nothing goes to the menu at once, as before', JSON.stringify(nothing));
  await ev(() => window.__ZG.setDiff('lahka'));
  await ev(() => { const Z = window.__ZG; Z.go('hero', { kind: 'codex', ids: ['jurij'], crumb: 'Nazaj', next: () => Z.go('heroes') }); }); await sleep(300);
  const tbd = await ev(async () => { const btn = [...document.querySelectorAll('.hm-actions .btn')].find(b => b.textContent === 'Karte veščin'); if (!btn) return null; btn.click();
    await new Promise(r => setTimeout(r, 100)); const q = s => [...document.querySelectorAll(s)];
    return { nums: q('.skillcards .sc.tbd .sc-num').map(b => b.textContent), names: q('.skillcards .sc.tbd .sc-cap b').map(x => x.textContent), caps: q('.skillcards .sc.tbd .sc-cap span').map(x => x.textContent),
      imgs: q('.skillcards img').length, locked: q('.skillcards .sc.locked').length, qs: q('.skillcards .sc-board').filter(b => /\?\?\?/.test(b.textContent)).length,
      moves: window.__ZG.CHARS.find(c => c.id === 'jurij').moves, lead: document.querySelector('.skillcards .sc-lead').textContent }; });
  // Game Director, 6 Dec 2026: a skill without its painting still shows the skill (supersedes the ??? boards of 26 Nov here)
  check(tbd && tbd.nums.join() === 'I,II,III' && tbd.names.join() === tbd.moves.join() && /pozdravi/i.test(tbd.caps[0]) && tbd.imgs === 0 && !tbd.locked && !tbd.qs && /še nastajajo/.test(tbd.lead),
    'a hero without paintings (Zeleni Jurij) shows his skills on Karte veščin: name and what it does, the skill\'s number where the painting will go', JSON.stringify(tbd));
  // in Liki in karte his skills play as the party shows them: an empty ??? board above him, Krpan's painting above Krpan
  await ev(() => window.__ZG.go('gallery')); await sleep(300);
  const gal = await ev(async () => { const sec = id => [...document.querySelectorAll('.gchar')].find(x => x.querySelector('h3').firstChild.textContent === id);
    const out = {};
    for (const [k, name] of [['jurij', 'Zeleni Jurij'], ['krpan', 'Martin Krpan']]) { const g = sec(name); g.querySelector('.gbtns .btn').click(); await new Promise(r => setTimeout(r, 80));
      const c = g.querySelector('.card.folk'); out[k] = c ? { tbd: c.querySelector('.pic .tbd') ? c.querySelector('.pic .tbd').textContent : null, img: !!c.querySelector('.pic img'), svg: !!c.querySelector('.pic svg') } : null;
      out[k + 'Boards'] = [...g.querySelectorAll('.gboard')].map(b => b.querySelector('img') ? 'img' : b.querySelector('svg') ? 'svg' : b.textContent.slice(0, 3)); }
    // the backgrounds don't change the cards: over the folk pack and over the old picture (?ozadje=A) Krpan's paintings play
    for (const [f, v] of [['low', 'A'], ['high', null]]) { window.__ZG.setBgForce(v); const g = sec('Martin Krpan'); g.querySelector('.gbtns .btn').click(); await new Promise(r => setTimeout(r, 80));
      const c = [...g.querySelectorAll('.card.folk')].pop(); out[f] = c ? { img: !!c.querySelector('.pic.paint img'), svg: !!c.querySelector('.pic svg') } : null; }
    window.__ZG.setBgForce(null);
    const foe = [...document.querySelectorAll('.gchar')].find(x => x.querySelector('h3').firstChild.textContent === 'Mora');
    foe.querySelector('.gbtns .btn').click(); await new Promise(r => setTimeout(r, 80));
    const fc = foe.querySelector('.card.foecard'); out.foe = fc ? { svg: !!fc.querySelector('.pic svg'), paint: fc.classList.contains('paint') } : null;
    return out; });
  check(gal.low && gal.low.img && !gal.low.svg && gal.high && gal.high.img && !gal.high.svg, 'over any background the painted card plays, never the hand-made SVG board', JSON.stringify({ low: gal.low, high: gal.high }));
  check(gal.foe && gal.foe.svg && !gal.foe.paint, 'an enemy\'s attack keeps its hand-made board (Mora)', JSON.stringify(gal.foe));
  check(gal.jurij && gal.jurij.tbd === '???' && !gal.jurij.svg && gal.krpan && gal.krpan.img && gal.jurijBoards.join() === '???,???,???' && gal.krpanBoards.join() === 'img,img,img',
    'Liki in karte: a hero without paintings plays ??? cards, Krpan his paintings; the boards under each hero match', JSON.stringify(gal));

  // ---------------------------------------------------------------- Lintvern falls: story cards for the heroes alive
  await ev(() => { const Z = window.__ZG; Z.achReset(); Z.resetRun(); Z.S.testMode = false; Z.S.mode = 'calm'; Z.newRun('krpan'); Z.joinHero('kurent'); Z.joinHero('matjaz');
    Z.enterRegion(Z.WORLD.regions.length - 1); });
  await ev(() => { const Z = window.__ZG; Z.S.heroes[1].hp = 0; Z.S.heroes[1].down = true; Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'boss')); Z.B.enemies.forEach(e => { e.charge = -99; e.evDone = e.bars; }); });   // his events as played
  await sleep(300);
  await ev(() => { const Z = window.__ZG; Z.B.enemies.forEach(e => { if (e.hp > 0) Z.damageEnemy(e, 99999); }); });
  await sleep(1900);
  await ev(() => window.__ZG.go('ending')); await sleep(300);
  const fin = await prof();
  check(fin.cards.story.krpan && fin.cards.story.matjaz && !fin.cards.story.kurent && fin.unlocked['slovenija-v-besedah'] && fin.unlocked['zmajeva-tehtnica'],
    'Lintvern falls: Krpan and Matjaž (alive) earn their story cards, Kurent (down at the win) does not; Slovenija v besedah', JSON.stringify({ story: fin.cards.story, unlocked: Object.keys(fin.unlocked) }));
  check(!fin.unlocked['druzina-ostane-skupaj'], 'one hero down: Družina ostane skupaj stays locked');
  check((fin.sets.knowsWon || []).length === 1 && (fin.sets.folkWon || []).includes('kurent'), 'the journey counts for its Znanje and for every hero who travelled to the end', JSON.stringify(fin.sets));

  check(errors.length === 0, 'no page errors', errors.join(' | '));
  return ctx;
});
