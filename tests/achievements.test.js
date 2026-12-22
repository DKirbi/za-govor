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
    return { n: A.length, skill: A.filter(a => a.skill && a.icon).length, groups: [...new Set(A.map(a => a.group))], story: A.filter(a => a.group === 'Zgodbe').length, hidden: A.filter(a => a.hidden).map(a => a.id),
      typed: A.every(a => a.rule && (a.rule.count || a.rule.set || a.rule.event)), tiers: [...new Set(A.map(a => a.tier))], party: A.find(a => a.id === 'druzina-ostane-skupaj').text }; });
  check(cat.n === 112 && cat.skill === 45 && cat.story === 15 && cat.hidden.join() === 'zlatorogova-zapuscina,zadnja-beseda' && cat.typed && cat.tiers.join() === 'bronasta,srebrna,zlata',
    '112 achievements with typed rules: 67 in data/achievements.json and one for each of the 45 skill cards (15 story cards, 6 duel cards since 30 Nov, two hidden), bronasta, srebrna, zlata', JSON.stringify(cat));
  check(/trije/.test(cat.party), 'Družina ostane skupaj asks for the party of three', cat.party);

  // ---------------------------------------------------------------- test mode and practice battles do not count
  await ev(() => { localStorage.removeItem('zg-dosezki'); window.__ZG.achReset(); });
  await battle(true); await sleep(300); await playWord(); await sleep(400);
  const t1 = await prof();
  check(!t1.counters.words && !Object.keys(t1.unlocked).length && !Object.keys(t1.cards.skill).length, 'a word in test mode counts for nothing', JSON.stringify(t1.counters));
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
  const fired = Object.keys(p1.cards.skill), knownNow = await ev(() => { const Z = window.__ZG; return Z.HEROES.flatMap((hr, k) => [1, 2, 3].filter(t => Z.S.heroes[k].sk[t - 1] > 0).map(t => hr.id + ':' + t)); });
  check(fired.length >= 1 && fired.every(k => knownNow.includes(k)), 'a skill\'s card is collected the first time the skill fires in a journey battle (8 Dec 2026), not on joining', JSON.stringify({ fired, knownNow, w1 }));
  check(card && card.img, 'the battle card shows Codex\'s painting by default (no setting, no address)', JSON.stringify(card));
  check(/^(Dosežek: Prva beseda|Dosežek · nova karta: )/.test(toast1), 'a short toast, never a dialog: the first unlock is on screen', toast1);
  check(col && col.right <= 12 && col.top > 0.3 && col.top < 0.55 && col.pe === 'none', 'the toasts stand at the middle of the right side and let taps through', JSON.stringify(col));
  const queued = await ev(async () => { const seen = new Map(), t0 = Date.now(); let most = 0;
    while (Date.now() - t0 < 7400) { const ts = document.querySelectorAll('.ach-stack .ach-toast'); most = Math.max(most, ts.length);
      ts.forEach(t => { const k = t.getAttribute('aria-label'); if (!seen.has(k)) seen.set(k, Date.now()); }); await new Promise(r => setTimeout(r, 100)); }
    const at = [...seen.values()]; return { seen: [...seen.keys()], most, gap: at.length > 1 ? at[1] - at[0] : null }; });
  check(queued.seen.length >= 2 && queued.seen.some(t => /^Dosežek · nova karta: .+ · (Martin Krpan|Kurent)$/.test(t)) && queued.seen.some(t => /Prva beseda/.test(t)) && queued.most === 1,
    'several unlocks at once: one toast at a time, never two on screen', JSON.stringify(queued));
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
  check(pg.groups.join() === 'Besede,Pošasti,Pot,Druščina,Spopadi,Skrivnost,Karte veščin,Karte zgodb,Karte spopadov bogov' && pg.got >= 2 && pg.bars > 10 && pg.secret[0] === '???' && pg.tier === 'bronasta' && pg.lockedStory >= 10 && /^\d+ od 112$/.test(pg.count),
    'Dosežki in junaki: groups, tier tags, progress bars, ??? for secrets and for the cards of heroes not met', JSON.stringify(pg));

  // ---------------------------------------------------------------- the hero screen: bio ↔ skill cards, a card full screen
  await ev(() => { const Z = window.__ZG; Z.go('hero', { kind: 'codex', ids: ['krpan'], crumb: 'Nazaj', next: () => Z.go('heroes') }); }); await sleep(300);
  const hs = await ev(async () => { const q = s => [...document.querySelectorAll(s)], Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms));
    const h0 = document.querySelector('.hm-body').offsetHeight; q('.hm-actions .btn')[0].click(); await wait(100);
    const rows = q('#cbp-vescine .card-back-skill'), P = document.querySelector('#cbp-vescine');
    const out = { buttons: q('.hm-actions .btn').length, steady: document.querySelector('.hm-body').offsetHeight === h0, first: rows.every(x => x.firstChild.classList.contains('sc-pic')),
      equal: Math.max(...rows.map(r => r.offsetHeight)) - Math.min(...rows.map(r => r.offsetHeight)) <= 1, fits: P.scrollHeight <= P.clientHeight && rows.every(r => r.lastChild.offsetHeight <= r.clientHeight), n: rows.length };
    document.querySelector('#cbp-vescine .sc-open').click(); await wait(100); out.viewer = !!document.querySelector('.cardview img'); out.back = document.querySelector('.flip').classList.contains('back');
    return out; });
  await page.keyboard.press('Escape'); await sleep(150);
  const closed = await ev(() => !document.querySelector('.cardview'));
  check(hs && hs.buttons === 1 && hs.steady && hs.first && hs.equal && hs.fits && hs.n === 3, 'the back of the hero\'s card: three equal rows, a small card before each skill, nothing scrolls, the height stays', JSON.stringify(hs));
  check(hs && hs.viewer && hs.back && closed, 'a tapped card opens full screen without turning the hero\'s card; Esc closes it', JSON.stringify({ hs, closed }));
  // in colour once the skill is unlocked, not when it is first used (Game Director, 22 Dec 2026)
  const fresh = await ev(async () => { const Z = window.__ZG, keep = JSON.stringify(Z.ACHP.cards.skill), out = {}; Object.keys(Z.ACHP.cards.skill).forEach(k => delete Z.ACHP.cards.skill[k]);
    const see = () => [...document.querySelectorAll('#cbp-vescine .sc-pic')].map(x => x.classList.contains('locked') ? getComputedStyle(x.querySelector('img')).filter.includes('grayscale(1)') ? 'bw' : '?' : 'open').join();
    const show = kind => Z.go('hero', { kind, ids: ['jurij'], crumb: 'Nazaj', next: () => {} });
    Z.S.testMode = false; Z.newRun('jurij'); show('look'); out.start = see(); Z.S.heroes[0].pts = 1; Z.spendPoint(0, 2); show('look'); out.learned = see();
    Z.newRun('jurij'); show('look'); out.next = see(); Z.resetRun(); show('codex'); out.codex = see(); Object.assign(Z.ACHP.cards.skill, JSON.parse(keep)); return out; });
  check(fresh.start === 'open,bw,bw' && fresh.learned === 'open,open,bw' && fresh.next === 'open,bw,bw' && fresh.codex === 'open,open,bw',
    'a skill\'s card turns to colour when the skill is unlocked: on a journey by what the hero knows now, outside one by what they ever learned', JSON.stringify(fresh));
  // the text of every hero fits its row, and the trivia its tab, on a computer and on a 360 px phone
  const fitAll = () => ev(() => { const Z = window.__ZG, bad = []; Z.CHARS.forEach(c => { Z.go('hero', { kind: 'codex', ids: [c.id], next: () => {} }); document.querySelector('.hm-actions .btn').click();
    const a = document.querySelector('#cbp-vescine'); if (a.scrollHeight > a.clientHeight || [...a.children].some(r => r.lastChild.offsetHeight > r.clientHeight)) bad.push(c.id);
    document.querySelector('#cbt-zanimivosti').click(); const z = document.querySelector('#cbp-zanimivosti'); if (z.scrollHeight > z.clientHeight) bad.push(c.id + ' z'); }); return bad.join(); });
  const fitPc = await fitAll(), vp = page.viewport(); await ev(() => window.__ZG.setLayout(true)); await page.setViewport({ width: 360, height: 740 }); await sleep(300);
  const fitPh = await fitAll(); await ev(() => window.__ZG.setLayout(false)); await page.setViewport(vp); await sleep(300);
  check(!fitPc && !fitPh, 'all fifteen backs fit without a scrollbar, on a computer and on a 360 px phone', JSON.stringify({ fitPc, fitPh }));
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

  // ---------------------------------------------------------------- first encounters (Game Director, 8 Dec 2026)
  // A hero's card the first time the hero comes into the party; a skill's card the first time the skill fires in a
  // journey battle, with the whole game held. Enter, a click beside the card or Naprej go on; once seen, never again.
  // (Supersedes 28 Nov: a skill's card when it is learned at a well, the first skill's card on starting or joining.)
  const encClose = async () => { for (let i = 0; i < 6; i++) { if (!(await ev(() => !!document.querySelector('.cv2')))) return i; await sleep(1350); await page.keyboard.press('Enter'); } return -1; };
  await ev(() => { const Z = window.__ZG; Z.go('title'); Z.achReset(); Z.resetRun(); Z.S.revealOff = false; Z.S.tutOn = false; Z.S.testMode = false; Z.S.mode = 'real'; });
  const h1 = await ev(async () => { const Z = window.__ZG; Z.newRun('kurent'); Z.go('travel'); await new Promise(r => setTimeout(r, 250)); const v = document.querySelector('.cv2');
    return v && { hero: v.classList.contains('hero-cv'), reveal: v.classList.contains('reveal'), kicker: v.querySelector('.cv-kicker').textContent, name: (v.querySelector('.cv-heroplate b') || {}).textContent,
      board: !!v.querySelector('.cv-front .cv-board img'), moves: [...v.querySelectorAll('.cv-moves em')].map(e => e.textContent.replace(/●/g, '')),
      skillDescriptions: v.querySelectorAll('.cv-back .card-back-skill').length, story: v.querySelectorAll('.cv-back .cb-zanimivosti p').length, tabs: [...v.querySelectorAll('.cv-back .cb-tab')].map(b => b.textContent).join(),
      held: Z.G.card && document.body.classList.contains('held'), next: !!v.querySelector('.cv-foot .cv-next .cv-key svg'), nextText: (v.querySelector('.cv-next') || {}).textContent,
      seen: !!Z.ACHP.seen.hero.kurent, skills: Object.keys(Z.ACHP.cards.skill) }; });
  await page.keyboard.press('Enter'); await sleep(100);
  const early = await ev(() => !!document.querySelector('.cv2'));
  await sleep(800); await page.keyboard.press(' '); await sleep(120);
  const spun = await ev(() => !!document.querySelector('.cv2.turned'));
  await page.keyboard.press('Enter'); await sleep(150);
  const after1 = await ev(() => ({ open: !!document.querySelector('.cv2'), card: window.__ZG.G.card, held: document.body.classList.contains('held'), bag: !!window.__ZG.S.bagEl }));
  check(h1 && h1.hero && h1.reveal && h1.kicker === 'Prvo srečanje · junak' && h1.name === 'Kurent' && h1.board && h1.moves.join() === 'Ježevka,Zvonci,Pregon zime' && h1.skillDescriptions === 3 && h1.tabs === 'Veščine,Zanimivosti' && h1.story >= 1 && h1.seen && !h1.skills.length,
    'a journey begins: the starter\'s card flashes in with painted folk art, three skill descriptions and sourced trivia; no skill card yet', JSON.stringify(h1));
  check(h1 && h1.held && h1.next && h1.nextText === 'Naprej', 'while a card is up the game holds; on a computer Naprej with the Enter key stands under it', JSON.stringify(h1));
  check(early && spun && !after1.open && !after1.card && !after1.held && !after1.bag, 'Enter does not throw away a card that is still landing; Space turns it; then Enter goes on and the game runs again', JSON.stringify({ early, spun, after1 }));
  // a hero who joins: their card; a click beside the card goes on, a click on it turns it
  const h2 = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)); Z.joinHero('kresnik'); await wait(900); const v = document.querySelector('.cv2');
    if (!v) return null; const out = { name: v.querySelector('.cv-heroplate b').textContent };
    v.querySelector('.cv-card').click(); await wait(80); out.turned = v.classList.contains('turned') && !!document.querySelector('.cv2');
    v.querySelector('.cv-stage').click(); await wait(80); out.closed = !document.querySelector('.cv2') && !Z.G.card; return out; });
  check(h2 && h2.name === 'Kresnik' && h2.turned && h2.closed, 'a hero who joins brings their card; a click on it turns it, a click beside it goes on', JSON.stringify(h2));
  // seen once: never again (a new journey with the same starter, the same hero joining again); learning a skill brings none
  const h3 = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)); Z.newRun('kurent'); Z.go('travel'); Z.joinHero('kresnik'); await wait(400);
    const a = !!document.querySelector('.cv2'); Z.S.heroes[0].pts = 1; const ok = Z.spendPoint(0, 2); await wait(600);
    return { again: a, ok, learned: !!document.querySelector('.cv2'), card2: Z.hasSkillCard('kurent', 2), held: Z.G.card }; });
  check(!h3.again && h3.ok && !h3.learned && !h3.card2 && !h3.held, 'a hero already met brings no card; a skill learned at a well brings none either (its card waits for its first use)', JSON.stringify(h3));

  // a skill's first use in a journey battle: the blow lands, the game holds, the card comes, Enter goes on
  await ev(() => { const Z = window.__ZG; Z.newRun('krpan'); Z.go('travel'); }); await encClose();
  await ev(() => { const Z = window.__ZG; Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'battle' && !s.done)); Z.B.enemies.forEach(e => { e.charge = -99; }); Z.closeTut(); });
  await sleep(300);
  const sw = await playWord(); await sleep(250);
  const s1 = await ev(() => { const Z = window.__ZG, v = document.querySelector('.cv2');
    return { held: Z.G.card && document.body.classList.contains('held'), v: !!v, beat: !!(v && v.classList.contains('beat')), opacity: v ? +getComputedStyle(v).opacity : null, t: Z.B.time }; });
  await page.keyboard.press('Enter'); await sleep(900);
  const s2 = await ev(() => { const Z = window.__ZG, v = document.querySelector('.cv2');
    return v && { kicker: v.querySelector('.cv-kicker').textContent, label: v.getAttribute('aria-label'), opacity: +getComputedStyle(v).opacity, t: Z.B.time, got: Z.hasSkillCard('krpan', 1), key: !!v.querySelector('.cv-next .cv-key') }; });
  await sleep(300); await page.keyboard.press('Enter'); await sleep(400);
  const s3 = await ev(() => ({ open: !!document.querySelector('.cv2'), card: window.__ZG.G.card, t: window.__ZG.B.time }));
  check(sw && s1.held && s1.v && s1.beat && s1.opacity < 0.2, 'a skill fires for the first time: the game holds at once, the card waits a moment unseen so the blow is seen first', JSON.stringify(s1));
  check(s2 && s2.kicker === 'Nova karta veščine' && /^Lipov kij \(Martin Krpan\)/.test(s2.label) && s2.opacity > 0.9 && s2.got && s2.key && s2.t === s1.t,
    'then the skill\'s card flashes in (collected now); the Enter that sent the word does not close it; no clock runs under it', JSON.stringify({ s1t: s1.t, s2 }));
  check(!s3.open && !s3.card && s3.t > s1.t, 'Enter goes on, and the battle runs again', JSON.stringify(s3));
  // left alone, a skill's first card goes by itself after about three seconds and the achievement's toast follows
  const flash = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 80 && document.querySelector('.ach-toast'); i++) await wait(100);   // the toasts before it
    Z.S.heroes[0].sk = [1, 1, 0]; const t0 = performance.now(); Z.encSkill('krpan', 2); await wait(1500); const up = !!document.querySelector('.cv2'), quiet = !document.querySelector('.ach-toast');
    while (document.querySelector('.cv2') && performance.now() - t0 < 8000) await wait(50); const ms = Math.round(performance.now() - t0); await wait(60);
    const t = document.querySelector('.ach-toast'); return { up, quiet, ms, toast: t && t.getAttribute('aria-label'), ach: !!Z.ACHP.unlocked['karta-krpan-2'], held: Z.G.card }; });
  check(flash.up && flash.quiet && flash.ms > 2800 && flash.ms < 5000 && /Kmečka moč · Martin Krpan/.test(flash.toast || '') && flash.ach && !flash.held,
    'a skill\'s first card leaves by itself; the game goes on and the achievement\'s toast follows', JSON.stringify(flash));
  const s4w = await playWord(); await sleep(700);
  const s4 = await ev(() => ({ open: !!document.querySelector('.cv2'), card: window.__ZG.G.card, n: Object.keys(window.__ZG.ACHP.cards.skill).length }));
  check(s4w && !s4.open && !s4.card && s4.n === 2, 'the same skill again: no card, no hold', JSON.stringify(s4));
  const kept = await ev(() => JSON.stringify(window.__ZG.S.run.got || []));
  check(kept.includes('{"c":"krpan","t":1}'), 'the journey keeps every card and achievement it unlocked', kept);
  await ev(() => { const Z = window.__ZG; Z.B.over = true; Z.S.mode = 'calm'; });

  // every card, in the menu too: Enter closes it at once; on a phone no Naprej button, a tap beside the card goes on
  const menuCard = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)); Z.go('heroes'); await wait(150);
    Z.openHeroCard('krpan'); await wait(60); const v = document.querySelector('.cv2'); const out = { kicker: v.querySelector('.cv-kicker').textContent, reveal: v.classList.contains('reveal') };
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); await wait(60); out.closed = !document.querySelector('.cv2');
    Z.setLayout(true); Z.openSkillCard('krpan', 1); await wait(60); const p = document.querySelector('.cv2');
    out.phone = { next: !!p.querySelector('.cv-next'), hint: p.querySelector('.cv-hint').textContent };
    p.click(); await wait(60); out.phone.closed = !document.querySelector('.cv2'); Z.setLayout(false); return out; });
  check(menuCard.kicker === 'Karta junaka · Martin Krpan' && !menuCard.reveal && menuCard.closed && !menuCard.phone.next && /Tapni ob karti/.test(menuCard.phone.hint) && menuCard.phone.closed,
    'a card opened from a menu closes with Enter at once; on a phone there is no Naprej button and a tap beside the card goes on', JSON.stringify(menuCard));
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
  // every hero has paintings since 0.43.0: all fifteen character cards and all three skills of each
  const all = await ev(async () => { const Z = window.__ZG, C = Z.BGX, load = P => new Promise(r => { if (!P) return r('none'); const i = new Image(); i.onload = () => r(i.naturalWidth === 768 && i.naturalHeight === 512 ? '' : 'size'); i.onerror = () => r('broken'); i.src = P.src; });
    const bad = []; for (const c of Z.CHARS) { if (await load(C.characterCards[c.id])) bad.push(c.id); for (const n of [1, 2, 3]) if (await load(C.cards[c.id + ':' + n])) bad.push(c.id + ':' + n); }
    // the paintings are 60 different pictures
    return { bad, heroes: Z.CHARS.length, distinct: new Set([...Object.values(C.characterCards), ...Object.values(C.cards)].map(P => P.src)).size, perun: C.characterCards.perun.alt }; });
  check(!all.bad.length && all.heroes === 15 && all.distinct === 60 && /eagle/.test(all.perun), 'every hero and god has a painted character card and three painted skill cards', JSON.stringify(all));
  // a future hero without paintings: Peter Klepec with his taken away for the checks below
  await ev(() => { const Z = window.__ZG; window.__klepec = {}; for (const n of [1, 2, 3]) { window.__klepec[n] = Z.BGX.cards['klepec:' + n]; delete Z.BGX.cards['klepec:' + n]; } });
  await ev(() => { const Z = window.__ZG; Z.go('hero', { kind: 'codex', ids: ['klepec'], crumb: 'Nazaj', next: () => Z.go('heroes') }); }); await sleep(300);
  const tbd = await ev(() => { const q = s => [...document.querySelectorAll('#cbp-vescine ' + s)];
    return { nums: q('.sc-pic.tbd .sc-num').map(b => b.textContent), names: q('.cb-head b').map(x => x.textContent), imgs: q('.sc-pic img').length, moves: window.__ZG.CHARS.find(c => c.id === 'klepec').moves }; });
  // Game Director, 6 Dec 2026: a skill without its painting still shows the skill
  check(tbd.nums.join() === 'I,II,III' && tbd.names.join() === tbd.moves.join() && tbd.imgs === 0,
    'a hero without paintings (Peter Klepec with his taken away) shows his skills, with the skill\'s number where the painting will go', JSON.stringify(tbd));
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
