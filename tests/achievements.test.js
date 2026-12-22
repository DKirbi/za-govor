// Achievements, story cards and skill cards (25 Nov 2026; src/achievements.js, data/achievements.json).
// Only real journeys count: not test mode, not practice battles. The profile (zg-dosezki) survives a reload and a new
// journey; toasts come one after another; the Dosežki in junaki page groups them with tiers and progress bars; a story
// card is earned by the heroes alive when Lintvern falls; a skill's painted card is collected the first time it fires.
// 28 Nov 2026 (Game Director): one toast at a time, three seconds, then the next in the same place — on a computer at the
// middle of the right side, on a phone at the top in the middle; the end of a journey lists everything it unlocked;
// every card, and every achievement in the menu, opens as one card on the whole screen that a tap turns over and ✕ Zapri
// closes. 8 Dec 2026: a hero's card flashes in the first time the hero comes into the party, a skill's card the first
// time it fires in a battle (the game holds); Enter, a click beside the card or Naprej (a computer) go on.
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
    return { n: A.length, sign: A.filter(a => a.sign && a.icon).length, groups: [...new Set(A.map(a => a.group))], story: A.filter(a => a.group === 'Zgodbe').length, hidden: A.filter(a => a.hidden).map(a => a.id),
      typed: A.every(a => a.rule && (a.rule.count || a.rule.set || a.rule.event)), tiers: [...new Set(A.map(a => a.tier))], party: A.find(a => a.id === 'druzina-ostane-skupaj').text }; });
  check(cat.n === 112 && cat.sign === 45 && cat.story === 15 && cat.hidden.join() === 'zlatorogova-zapuscina,zadnja-beseda' && cat.typed && cat.tiers.join() === 'bronasta,srebrna,zlata',
    '112 achievements with typed rules: 67 in data/achievements.json and one for each of the 45 signature cards (15 story cards, 6 duel cards since 30 Nov, two hidden), bronasta, srebrna, zlata', JSON.stringify(cat));
  check(/trije/.test(cat.party), 'Družina ostane skupaj asks for the party of three', cat.party);

  // ---------------------------------------------------------------- test mode and practice battles do not count
  await ev(() => { localStorage.removeItem('zg-dosezki'); window.__ZG.achReset(); });
  await battle(true); await sleep(300); await playWord(); await sleep(400);
  const t1 = await prof();
  check(!t1.counters.words && !Object.keys(t1.unlocked).length && !Object.keys(t1.cards.sign).length, 'a word in test mode counts for nothing', JSON.stringify(t1.counters));
  await ev(() => { const Z = window.__ZG; Z.S.testMode = false; const run = Z.S.run; Z.S.run = null;
    Z.go('battle', Z.NODES.find(n => n.battle && !n.stop) || { battle: { enemies: ['skrat'], scale: 1, meterStart: 0 }, title: 'Vaja', sub: '' }); window.__run = run; });
  await sleep(300); await playWord(); await sleep(400);
  // leave the practice battle first: every skill is known in it, and a blow still on its way would count for the journey
  await ev(() => { window.__ZG.S.battle = null; }); await sleep(700);
  await ev(() => { window.__ZG.S.run = window.__run; });
  const t2 = await prof();
  check(!t2.counters.words && !Object.keys(t2.unlocked).length, 'a practice battle (no journey) counts for nothing', JSON.stringify(t2.counters));

  // ---------------------------------------------------------------- a real journey battle: words, the first skill card, toasts
  // (the heroes count as met already, so only the word's toasts come here; the first encounters are tested below)
  await ev(() => { const Z = window.__ZG; Z.ACHP.seen.hero.krpan = Z.ACHP.seen.hero.kurent = 1; Z.resetRun(); Z.S.testMode = false; Z.newRun('krpan'); Z.joinHero('kurent'); });
  await battle(false); await sleep(300);
  const w1 = await playWord(); await sleep(120);
  const card = await ev(() => { const c = document.querySelector('.card.folk.paint'); return c ? { img: !!c.querySelector('.pic.paint img[src^="data:image/webp"]'), cls: c.className } : null; });
  await sleep(500);
  const p1 = await prof(), toast1 = await ev(() => { const t = document.querySelector('.ach-stack .ach-toast'); return t ? t.getAttribute('aria-label') : ''; });
  const col = await ev(() => { const s = document.querySelector('.ach-stack'), r = s && s.getBoundingClientRect(); return s && { right: Math.round(innerWidth - r.right), top: r.top / innerHeight, pe: getComputedStyle(s).pointerEvents }; });
  check(p1.counters.words === 1 && p1.unlocked['prva-beseda'] && p1.words.length === 1, 'the first real word: counted once, its base form kept, Prva beseda unlocked', JSON.stringify({ w1, c: p1.counters, words: p1.words }));
  check(!Object.keys(p1.cards.sign).length && !/karta/.test(Object.keys(p1.unlocked).join()), 'a skill used for the first time brings no card and no achievement of its own (22 Dec 2026)', JSON.stringify(p1.cards));
  check(card && card.img, 'the battle card shows Codex\'s painting by default (no setting, no address)', JSON.stringify(card));
  check(/^Dosežek: /.test(toast1), 'a short toast, never a dialog: the first unlock is on screen', toast1);
  check(col && col.right <= 12 && col.top > 0.3 && col.top < 0.55 && col.pe === 'none', 'the toasts stand at the middle of the right side and let taps through', JSON.stringify(col));
  const queued = await ev(async () => { const seen = new Map(), t0 = Date.now(); let most = 0;
    while (Date.now() - t0 < 7400) { const ts = document.querySelectorAll('.ach-stack .ach-toast'); most = Math.max(most, ts.length);
      ts.forEach(t => { const k = t.getAttribute('aria-label'); if (!seen.has(k)) seen.set(k, Date.now()); }); await new Promise(r => setTimeout(r, 100)); }
    const at = [...seen.values()]; return { seen: [...seen.keys()], most, gap: at.length > 1 ? at[1] - at[0] : null }; });
  check(queued.seen.some(t => /Prva beseda/.test(t)) && queued.most === 1, 'the word\'s toasts come one at a time, never two on screen', JSON.stringify(queued));
  // two new ones when none is showing: the first stays three seconds, then the second takes its place
  const timing = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)), q = l => [...document.querySelectorAll('.ach-stack .ach-toast')].find(t => t.getAttribute('aria-label') === l);
    for (let i = 0; i < 200 && document.querySelector('.ach-stack .ach-toast'); i++) await wait(100);   // the word's own toasts (its skill cards too) go first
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
  check(p3.counters.words === p2.counters.words && p3.unlocked['prva-zmaga'] && Object.keys(p3.cards.sign).length === Object.keys(p2.cards.sign).length,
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
  check(pg.groups.join() === 'Besede,Pošasti,Pot,Druščina,Spopadi,Skrivnost,Mojstrske karte,Karte zgodb,Karte spopadov bogov' && pg.got >= 2 && pg.bars > 10 && pg.secret[0] === '???' && pg.tier === 'bronasta' && pg.lockedStory >= 10 && /^\d+ od 112$/.test(pg.count),
    'Dosežki in junaki: groups, tier tags, progress bars, ??? for secrets and for the cards of heroes not met', JSON.stringify(pg));

  // ---------------------------------------------------------------- the hero's deck (src/cards.js; Game Director, 22 Dec 2026)
  // the hero's card, then a signature card for each skill: open while the skill is at stopnja 3 on this journey, else gray;
  // the collection (Junaki) shows every card ever won
  const dk = await ev(async () => { const Z = window.__ZG, q = s => [...document.querySelectorAll(s)], wait = ms => new Promise(r => setTimeout(r, ms)), out = {}, keep = Z.ACHP.cards.sign; Z.ACHP.cards.sign = {};
    const key = k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })), cur = () => q('.dk-tab').findIndex(t => t.getAttribute('aria-selected') === 'true');
    const see = () => q('.dk-slot').map(x => x.classList.contains('locked') ? 'gray' : 'open').join(), show = (kind, id = 'krpan') => Z.go('hero', { kind, ids: [id], sel: 0, crumb: 'Nazaj', next: () => {} });
    Z.S.testMode = false; Z.newRun('krpan'); Z.S.heroes[0].sk = [2, 1, 0]; show('look'); out.start = see();
    out.text = q('.dk-slot')[0].querySelectorAll('.dk-skill').length; out.levels = q('.dk-level').map(e => e.textContent).join(); out.pics = q('.dk-skill img').length;
    Z.S.heroes[0].sk = [3, 1, 0]; Z.ACHP.cards.sign['krpan:1'] = 1; show('look'); out.won = see(); const h0 = document.querySelector('.hm-body').offsetHeight;
    key('ArrowRight'); out.at = cur(); key(' '); out.turned = q('.dk-slot')[1].classList.contains('turned'); key('ArrowRight'); out.gray = q('.dk-flip')[0].disabled; key('ArrowRight'); key('ArrowRight'); out.last = cur(); key('ArrowLeft'); out.back = cur(); out.steady = document.querySelector('.hm-body').offsetHeight === h0;
    q('.dk-tab')[0].click(); out.tab = cur();
    const D = document.querySelector('.dk-deck'), pt = (t, x) => D.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: 300, bubbles: true, pointerId: 1 })); pt('pointerdown', 500); pt('pointermove', 380); pt('pointerup', 380); out.swiped = cur();
    Z.newRun('krpan'); show('look'); out.next = see(); show('codex'); out.codex = see(); Z.resetRun(); show('codex'); out.menu = see(); Z.ACHP.cards.sign = keep; return out; });
  check(dk.start === 'open,gray,gray,gray' && dk.text === 3 && dk.levels === 'stopnja 2,stopnja 1,še ni znana' && dk.pics === 0, 'the deck: the hero\'s card with three skills as text and their stopnje; the signature cards gray', JSON.stringify(dk));
  check(dk.won === 'open,open,gray,gray' && dk.at === 1 && dk.turned && dk.gray && dk.last === 3 && dk.back === 2 && dk.tab === 0 && dk.swiped === 1 && dk.steady, 'arrows, the small cards and a swipe go through the deck, Space turns an open card, a gray one does not turn; the height stays', JSON.stringify(dk));
  check(dk.next === 'open,gray,gray,gray' && dk.codex === 'open,open,gray,gray' && dk.menu === 'open,open,gray,gray', 'on a new journey a won card is gray until its skill is at stopnja 3 again; Junaki keeps it open', JSON.stringify(dk));
  // the texts of every card of every hero fit, on a computer and on a 360 px phone
  const fitAll = () => ev(() => { const Z = window.__ZG, bad = [], keep = Z.ACHP.cards.sign; Z.S.testMode = true; Z.CHARS.forEach(c => { Z.newRun(c.id); Z.S.heroes[0].sk = [2, 2, 2]; Z.ACHP.cards.sign = Object.fromEntries([1, 2, 3].map(t => [c.id + ':' + t, 1])); Z.go('hero', { kind: 'look', ids: [c.id], next: () => {} });
    const over = () => { const b = document.querySelector('.dk-skills'); return [...b.children].reduce((a, x) => a + x.offsetHeight, 10) > b.clientHeight; }; if (over()) bad.push(c.id);
    document.querySelectorAll('.dk-text').forEach(r => { if (r.scrollHeight > r.clientHeight) bad.push(c.id + ' back'); });
    [[1, 1, 1], [2, 2, 2]].forEach(sk => { Z.S.heroes[0].sk = sk; Z.S.heroes[0].pts = 5; Z.go('train', { back: () => {} }); if (over()) bad.push(c.id + ' train ' + sk[0]); });
    Z.S.heroes[0].sk = [3, 3, 3]; Z.go('hero', { kind: 'look', ids: [c.id], next: () => {} }); document.querySelectorAll('.dk-text').forEach(r => { if (r.scrollHeight > r.clientHeight) bad.push(c.id + ' sign'); }); }); Z.ACHP.cards.sign = keep; Z.resetRun(); return bad.join(); });
  const fitPc = await fitAll(), vp = page.viewport(); await ev(() => window.__ZG.setLayout(true)); await page.setViewport({ width: 360, height: 760 }); await sleep(300);
  const fitPh = await fitAll(); await ev(() => window.__ZG.setLayout(false)); await page.setViewport(vp); await sleep(300);
  check(!fitPc && !fitPh, 'all sixty cards fit without a scrollbar, on a computer and on a 360 px phone', JSON.stringify({ fitPc, fitPh }));
  // every achievement in the menu opens the same way, as a card
  await ev(() => window.__ZG.go('heroes')); await sleep(300);
  const achc = await ev(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), li = document.querySelector('.achlist .ach.got'); if (!li) return null; li.click(); await wait(80);
    const v = document.querySelector('.cv2.ach-cv'); if (!v) return { opened: false };
    const out = { opened: true, title: v.querySelector('.cv-medal b').textContent, reveal: v.classList.contains('reveal') };
    v.querySelector('.cv-card').click(); await wait(80); out.turned = v.classList.contains('turned'); out.text = v.querySelector('.cv-back .cv-text').textContent;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(80); out.closed = !document.querySelector('.cv2'); return out; });
  check(achc && achc.opened && !achc.reveal && achc.turned && achc.text && achc.closed, 'an achievement in Dosežki opens as a card the same way (front, back, Esc or Zapri)', JSON.stringify(achc));

  // ---------------------------------------------------------------- first encounters (Game Director, 8 Dec 2026)
  // A hero's card the first time the hero comes into the party; a signature card the first time its skill reaches stopnja 3
  // (22 Dec 2026). It was: a skill's card the first time the skill fires in a
  // journey battle, with the whole game held. Enter, a click beside the card or Naprej go on; once seen, never again.
  // (Supersedes 28 Nov: a skill's card when it is learned at a well, the first skill's card on starting or joining.)
  const encClose = async () => { for (let i = 0; i < 6; i++) { if (!(await ev(() => !!document.querySelector('.cv2')))) return i; await sleep(1350); await page.keyboard.press('Enter'); } return -1; };
  await ev(() => { const Z = window.__ZG; Z.go('title'); Z.achReset(); Z.resetRun(); Z.S.revealOff = false; Z.S.tutOn = false; Z.S.testMode = false; Z.S.mode = 'real'; });
  const h1 = await ev(async () => { const Z = window.__ZG; Z.newRun('kurent'); Z.go('travel'); await new Promise(r => setTimeout(r, 250)); const v = document.querySelector('.cv2');
    return v && { hero: v.classList.contains('hero-cv'), reveal: v.classList.contains('reveal'), kicker: v.querySelector('.cv-kicker').textContent, name: (v.querySelector('.cv-front .dk-name b') || {}).textContent,
      board: !!v.querySelector('.cv-front .dk-pic img'), moves: [...v.querySelectorAll('.cv-front .dk-row b')].map(e => e.textContent),
      skillDescriptions: v.querySelectorAll('.cv-front .dk-skill p').length, story: v.querySelectorAll('.cv-back .dk-text p').length,
      held: Z.G.card && document.body.classList.contains('held'), next: !!v.querySelector('.cv-foot .cv-next .cv-key svg'), nextText: (v.querySelector('.cv-next') || {}).textContent,
      seen: !!Z.ACHP.seen.hero.kurent, skills: Object.keys(Z.ACHP.cards.sign) }; });
  await page.keyboard.press('Enter'); await sleep(100);
  const early = await ev(() => !!document.querySelector('.cv2'));
  await sleep(800); await page.keyboard.press(' '); await sleep(120);
  const spun = await ev(() => !!document.querySelector('.cv2.turned'));
  await page.keyboard.press('Enter'); await sleep(150);
  const after1 = await ev(() => ({ open: !!document.querySelector('.cv2'), card: window.__ZG.G.card, held: document.body.classList.contains('held'), bag: !!window.__ZG.S.bagEl }));
  check(h1 && h1.hero && h1.reveal && h1.kicker === 'Prvo srečanje · junak' && h1.name === 'Kurent' && h1.board && h1.moves.join() === 'Ježevka,Zvonci,Pregon zime' && h1.skillDescriptions === 3 && h1.story >= 1 && h1.seen && !h1.skills.length,
    'a journey begins: the starter\'s card flashes in with painted folk art, three skill descriptions and sourced trivia; no signature card yet', JSON.stringify(h1));
  check(h1 && h1.held && h1.next && h1.nextText === 'Naprej', 'while a card is up the game holds; on a computer Naprej with the Enter key stands under it', JSON.stringify(h1));
  check(early && spun && !after1.open && !after1.card && !after1.held && !after1.bag, 'Enter does not throw away a card that is still landing; Space turns it; then Enter goes on and the game runs again', JSON.stringify({ early, spun, after1 }));
  // a hero who joins: their card; a click beside the card goes on, a click on it turns it
  const h2 = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)); Z.joinHero('kresnik'); await wait(900); const v = document.querySelector('.cv2');
    if (!v) return null; const out = { name: v.querySelector('.cv-front .dk-name b').textContent };
    v.querySelector('.cv-card').click(); await wait(80); out.turned = v.classList.contains('turned') && !!document.querySelector('.cv2');
    v.querySelector('.cv-stage').click(); await wait(80); out.closed = !document.querySelector('.cv2') && !Z.G.card; return out; });
  check(h2 && h2.name === 'Kresnik' && h2.turned && h2.closed, 'a hero who joins brings their card; a click on it turns it, a click beside it goes on', JSON.stringify(h2));
  // seen once: never again (a new journey with the same starter, the same hero joining again); learning a skill brings none
  const h3 = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)); Z.newRun('kurent'); Z.go('travel'); Z.joinHero('kresnik'); await wait(400);
    const a = !!document.querySelector('.cv2'); Z.S.heroes[0].pts = 1; const ok = Z.spendPoint(0, 2); await wait(600);
    return { again: a, ok, learned: !!document.querySelector('.cv2'), card2: Z.hasSign('kurent', 2), held: Z.G.card }; });
  check(!h3.again && h3.ok && !h3.learned && !h3.card2 && !h3.held, 'a hero already met brings no card; a skill learned at a well brings none either', JSON.stringify(h3));

  // a skill's first use in a journey battle: nothing stops the fight
  await ev(() => { const Z = window.__ZG; Z.newRun('krpan'); Z.go('travel'); }); await encClose();
  await ev(() => { const Z = window.__ZG; Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'battle' && !s.done)); Z.B.enemies.forEach(e => { e.charge = -99; }); Z.closeTut(); });
  await sleep(300);
  const sw = await playWord(), t1b = await ev(() => window.__ZG.B.time); await sleep(900);
  const s1 = await ev(() => ({ open: !!document.querySelector('.cv2'), card: window.__ZG.G.card, t: window.__ZG.B.time }));
  check(sw && !s1.open && !s1.card && s1.t > t1b, 'a skill used for the first time: no card, no pause, the battle runs on', JSON.stringify({ t1b, s1 }));
  // stopnja 3 costs two points; the first time ever its signature card flashes in, in Veščine, and the achievement's toast
  // follows; on a later journey it opens in the deck without a flash
  const sg = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)), out = {}; Z.B.over = true; Z.go('train', { back: () => Z.go('travel') }); const st = Z.S.heroes[0];
    for (let i = 0; i < 80 && document.querySelector('.ach-toast'); i++) await wait(100);
    st.sk = [2, 0, 0]; st.pts = 1; out.one = Z.spendPoint(0, 1); out.oneSk = st.sk.join(); st.pts = 3; Z.go('train', { back: () => Z.go('travel') });
    const b = document.querySelector('.train button.dk-next'); out.label = b.textContent; b.click(); await wait(200); const v = document.querySelector('.cv2'); out.pts = st.pts; out.sk = st.sk.join();
    out.card = v && { kicker: v.querySelector('.cv-kicker').textContent, label: v.getAttribute('aria-label'), reveal: v.classList.contains('reveal'), toast: !!document.querySelector('.ach-toast'), top: v.querySelector('.cv-back .dk-top').textContent };
    await wait(900); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await wait(100);
    out.closed = !document.querySelector('.cv2') && !Z.G.card; out.toast = (document.querySelector('.ach-toast') || { getAttribute: () => '' }).getAttribute('aria-label'); out.ach = !!Z.ACHP.unlocked['mojstrska-krpan-1']; out.got = JSON.stringify(Z.S.run.got);
    Z.newRun('krpan'); Z.go('train', { back: () => Z.go('travel') }); Z.S.heroes[0].sk = [2, 0, 0]; Z.S.heroes[0].pts = 2; out.again = Z.spendPoint(0, 1); await wait(500); out.quiet = !document.querySelector('.cv2');
    Z.go('hero', { kind: 'look', ids: ['krpan'], next: () => {} }); out.deck = !document.querySelectorAll('.dk-slot')[1].classList.contains('locked'); return out; });
  check(!sg.one && sg.oneSk === '2,0,0' && /^Stopnja 3 Za 20 točk\.2 točki$/.test(sg.label) && sg.pts === 1 && sg.sk === '3,0,0', 'stopnja 3 costs two points: one is not enough, and the button says so', JSON.stringify(sg));
  check(sg.card && sg.card.kicker === 'Nova mojstrska karta' && /^Lipov kij \(Martin Krpan\)/.test(sg.card.label) && sg.card.reveal && !sg.card.toast && /20 točk/.test(sg.card.top) && sg.closed && /Lipov kij · Martin Krpan/.test(sg.toast) && sg.ach && sg.got.includes('mojstrska-krpan-1'),
    'the first time a skill reaches stopnja 3 its signature card flashes in; then the achievement\'s toast', JSON.stringify(sg));
  check(sg.again && sg.quiet && sg.deck, 'on a later journey the card opens in the deck without a flash', JSON.stringify(sg));
  await ev(() => { const Z = window.__ZG; Z.S.mode = 'calm'; });

  // every card, in the menu too: Enter closes it at once; on a phone no Naprej button, a tap beside the card goes on
  const menuCard = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)); Z.go('heroes'); await wait(150);
    Z.openHeroCard('krpan'); await wait(60); const v = document.querySelector('.cv2'); const out = { kicker: v.querySelector('.cv-kicker').textContent, reveal: v.classList.contains('reveal') };
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await wait(60); out.closed = !document.querySelector('.cv2');
    Z.setLayout(true); Z.openSignCard('krpan', 1); await wait(60); const p = document.querySelector('.cv2');
    out.phone = { next: !!p.querySelector('.cv-next'), hint: p.querySelector('.cv-hint').textContent };
    p.click(); await wait(60); out.phone.closed = !document.querySelector('.cv2'); Z.setLayout(false); return out; });
  check(menuCard.kicker === 'Karta junaka · Martin Krpan' && !menuCard.reveal && menuCard.closed && !menuCard.phone.next && /Tapni ob karti/.test(menuCard.phone.hint) && menuCard.phone.closed,
    'a card opened from a menu closes with Enter at once; on a phone there is no Naprej button and a tap beside the card goes on', JSON.stringify(menuCard));
  await ev(() => { const Z = window.__ZG; Z.S.revealOff = true; Z.go('title'); }); await sleep(200);

  // ---------------------------------------------------------------- the end of a journey shows all it unlocked
  // the Lintvern won: the ending lists them; the last battle lost: Pot se je končala lists them (nothing new: the menu)
  const endv = await ev(async () => { const Z = window.__ZG; Z.S.testMode = false; Z.newRun('krpan'); Z.S.run.got = [{ a: 'prva-zmaga' }, { a: 'mojstrska-krpan-1' }]; Z.go('ending');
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
  const lost = await lostEnd([{ a: 'prva-zmaga' }, { a: 'mojstrska-krpan-1' }]);
  const tileOpen = await ev(async () => { document.querySelector('.ending.lost .gottile').click(); await new Promise(r => setTimeout(r, 100)); const v = !!document.querySelector('.cv2:not(.reveal)'); document.querySelector('.cv2 .cv-close').click(); return v; });
  await page.keyboard.press('Escape'); await sleep(300);
  const afterLost = await ev(() => window.__ZG.S.screen);
  check(lost.screen === 'journeyend' && !lost.run && lost.logo === 'Pot se je končala' && lost.tiles === 2 && /^Nova pot/.test(lost.btns[0]) && /^Nazaj na meni/.test(lost.btns[1]) && tileOpen && afterLost === 'title',
    'the last battle lost: Pot se je končala lists what the journey unlocked; a tile opens its card; Esc to the menu', JSON.stringify({ lost, tileOpen, afterLost }));
  const nothing = await lostEnd([]);
  check(nothing.screen === 'title', 'a lost journey that unlocked nothing goes to the menu at once, as before', JSON.stringify(nothing));
  await ev(() => window.__ZG.setDiff('lahka'));
  // every hero has paintings since 0.43.0: all fifteen character cards and all three skills of each
  const all = await ev(async () => { const Z = window.__ZG, C = Z.BGX, load = P => new Promise(r => { if (!P) return r('none'); const i = new Image(); i.onload = () => r(i.naturalWidth === 768 && i.naturalHeight === 512 ? '' : 'size'); i.onerror = () => r('broken'); i.src = P.src; });
    const bad = []; for (const c of Z.CHARS) { if (await load(C.characterCards[c.id])) bad.push(c.id); for (const n of [1, 2, 3]) if (await load(C.cards[c.id + ':' + n])) bad.push(c.id + ':' + n); }
    // the paintings are 60 different pictures
    return { bad, heroes: Z.CHARS.length, distinct: new Set([...Object.values(C.characterCards), ...Object.values(C.cards)].map(P => P.src)).size, perun: C.characterCards.perun.alt }; });
  check(!all.bad.length && all.heroes === 15 && all.distinct === 60 && /eagle/.test(all.perun), 'every hero and god has a painted character card and three painted skill cards', JSON.stringify(all));
  // a future hero without paintings: Peter Klepec with his taken away for the checks below
  await ev(() => { const Z = window.__ZG; window.__klepec = {}; for (const n of [1, 2, 3]) { window.__klepec[n] = Z.BGX.cards['klepec:' + n]; delete Z.BGX.cards['klepec:' + n]; } });
  const tbd = await ev(() => { const Z = window.__ZG; Z.ACHP.cards.sign['klepec:1'] = 1; Z.go('hero', { kind: 'codex', ids: ['klepec'], next: () => {} }); const s = document.querySelectorAll('.dk-slot')[1], out = { locked: s.classList.contains('locked'), imgs: s.querySelectorAll('img').length, name: (s.querySelector('.dk-plate b') || {}).textContent }; delete Z.ACHP.cards.sign['klepec:1']; return out; });
  check(!tbd.locked && !tbd.imgs && tbd.name === 'Pastirska palica', 'a signature card without any painting still shows its name', JSON.stringify(tbd));
  // in Liki in karte his skills play as the party shows them: an empty ??? board above him, Krpan's painting above Krpan
  await ev(() => window.__ZG.go('gallery')); await sleep(300);
  const gal = await ev(async () => { const sec = id => [...document.querySelectorAll('.gchar')].find(x => x.querySelector('h3').firstChild.textContent === id);
    const out = {};
    for (const [k, name] of [['klepec', 'Peter Klepec'], ['jurij', 'Zeleni Jurij'], ['krpan', 'Martin Krpan']]) { const g = sec(name); g.querySelector('.gbtns .btn').click(); await new Promise(r => setTimeout(r, 80));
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
  check(gal.klepec && gal.klepec.tbd === '???' && !gal.klepec.svg && gal.krpan && gal.krpan.img && gal.klepecBoards.join() === '???,???,???' && gal.krpanBoards.join() === 'img,img,img',
    'Liki in karte: a hero without paintings plays ??? cards, Krpan his paintings; the boards under each hero match', JSON.stringify(gal));
  check(gal.jurij && gal.jurij.img && gal.jurijBoards.join() === 'img,img,img', 'Zeleni Jurij plays his own painted cards (PR #69, exported 8 Dec 2026)', JSON.stringify({ jurij: gal.jurij, boards: gal.jurijBoards }));

  await ev(() => { for (const n of [1, 2, 3]) window.__ZG.BGX.cards['klepec:' + n] = window.__klepec[n]; });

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
