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
  await ev(() => { const Z = window.__ZG; Z.resetRun(); Z.S.testMode = false; Z.newRun('krpan'); Z.joinHero('kurent'); });
  await battle(false); await sleep(300);
  const w1 = await playWord(); await sleep(120);
  await page.waitForSelector('.float.dmg, .float.crit', { timeout: 3000 }).catch(() => {});   // the number comes with the blow (src/stage.js)
  const over = await ev(() => ({ cards: document.querySelectorAll('.battle .card, .battle .scene img[src^="data:image/webp"]').length, nums: [...document.querySelectorAll('.float.dmg, .float.crit')].map(f => f.textContent) }));
  await sleep(500);
  const p1 = await prof(), toast1 = await ev(() => { const t = document.querySelector('.ach-stack .ach-toast'); return t ? t.getAttribute('aria-label') : ''; });
  const col = await ev(() => { const s = document.querySelector('.ach-stack'), r = s && s.getBoundingClientRect(); return s && { right: Math.round(innerWidth - r.right), top: r.top / innerHeight, pe: getComputedStyle(s).pointerEvents }; });
  check(p1.counters.words === 1 && p1.unlocked['prva-beseda'] && p1.words.length === 1, 'the first real word: counted once, its base form kept, Prva beseda unlocked', JSON.stringify({ w1, c: p1.counters, words: p1.words }));
  check(!Object.keys(p1.cards.sign).length && !/karta/.test(Object.keys(p1.unlocked).join()), 'a skill used for the first time brings no card and no achievement of its own (22 Dec 2026)', JSON.stringify(p1.cards));
  check(!over.cards && over.nums.some(t => /^−\d+$/.test(t)), 'no card over the battle, only the damage numbers (23 Dec 2026)', JSON.stringify(over));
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
  check(pg.groups.join() === 'Besede,Pošasti,Pot,Druščina,Spopadi,Skrivnost,Karte veščin,Karte zgodb,Karte spopadov bogov' && pg.got >= 2 && pg.bars > 10 && pg.secret[0] === '???' && pg.tier === 'bronasta' && pg.lockedStory >= 10 && /^\d+ od 112$/.test(pg.count),
    'Dosežki in junaki: groups, tier tags, progress bars, ??? for secrets and for the cards of heroes not met', JSON.stringify(pg));

  // ---------------------------------------------------------------- the hero's deck (src/cards.js; Game Director, 22 Dec 2026)
  // the hero's card, then a page for each skill (Game Director, 30 Dec 2026): plain and one-sided until its skill is at stopnja 3
  // on this journey, then the signature card, painting in front and description on the back; Junaki shows every card ever won
  const dk = await ev(async () => { const Z = window.__ZG, q = s => [...document.querySelectorAll(s)], out = {}, keep = Z.ACHP.cards.sign; Z.ACHP.cards.sign = {};
    const key = k => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })), cur = () => q('.dk-slot').findIndex(t => t.classList.contains('cur'));
    const see = () => q('.dk-slot').map(x => x.dataset.card + (x.querySelector('.dk-page') ? '-' : '')).join(), show = (kind, id = 'krpan') => Z.go('hero', { kind, ids: [id], sel: 0, crumb: 'Nazaj', next: () => {} });
    Z.S.testMode = false; Z.newRun('krpan'); Z.S.heroes[0].sk = [2, 1, 0]; show('look'); out.start = see(); const h0 = document.querySelector('.hm-body').offsetHeight;
    out.sepless = q('.dk-tab').length; key('ArrowRight'); out.page = cur() + ' ' + q('.dk-flip')[0].disabled + ' ' + q('.dk-slot')[1].querySelectorAll('.dk-face').length; key(' '); out.stays = !q('.dk-slot')[1].classList.contains('turned');
    out.says = q('.dk-slot')[1].textContent; out.unknown = q('.dk-slot')[3].textContent;
    out.text = q('.dk-slot')[0].querySelectorAll('.dk-skill').length; out.levels = q('.dk-skill .dk-level').map(e => e.textContent).join(); out.gems = q('.dk-skill .dk-level').map(e => e.querySelectorAll('[class*=g-rank]').length).join();
    Z.S.heroes[0].sk = [3, 1, 3]; Z.ACHP.cards.sign['krpan:1'] = 1; show('look'); out.won = see(); out.sep = [...document.querySelector('.dk-tabs').children].map(e => e.classList.contains('dk-sep') ? '|' : 'k').join('');
    key('ArrowRight'); out.at = cur(); key(' '); out.turned = q('.dk-slot')[1].classList.contains('turned'); key('ArrowRight'); key('ArrowRight'); out.last = cur(); key('ArrowLeft'); key('ArrowLeft'); out.back = cur(); out.steady = document.querySelector('.hm-body').offsetHeight === h0;
    q('.dk-tab')[0].click(); out.tab = cur(); q('.dk-slot.cur .dk-row')[2].click(); out.row = cur(); q('.dk-tab')[0].click();
    const D = document.querySelector('.dk-deck'), pt = (t, x) => D.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: 300, bubbles: true, pointerId: 1 })); pt('pointerdown', 500); pt('pointermove', 380); pt('pointerup', 380); out.swiped = cur();
    Z.newRun('krpan'); show('look'); out.next = see(); show('codex'); out.codex = see(); Z.resetRun(); show('codex'); out.menu = see(); Z.ACHP.cards.sign = keep; return out; });
  check(dk.start === 'hero,s1-,s2-,s3-' && dk.page === '1 true 1' && dk.stays && dk.text === 3 && dk.levels === 'stopnja 2,stopnja 1,še ni znana' && dk.gems === '2,1,0', 'the deck without a card won: the hero\'s card and three plain pages with one side, which do not turn', JSON.stringify(dk));
  check(/Zadene nasprotnika za 16 točk/.test(dk.says) && /Stopnja 3 .*20/.test(dk.says) && /Manjka/.test(dk.says) && /Najprej se nauči: Kmečka moč|krvavi/.test(dk.unknown), 'a page says what the skill does now, what the next stopnja brings and what stands in its way', JSON.stringify([dk.says, dk.unknown]));
  check(dk.won === 'hero,s1,s2-,s3' && dk.sep === 'k|kkk' && dk.at === 1 && dk.turned && dk.last === 3 && dk.back === 1 && dk.tab === 0 && dk.row === 3 && dk.swiped === 1 && dk.steady, 'a skill at stopnja 3 has its card in the page\'s place; arrows, the small cards, a skill\'s name and a swipe reach them, Space turns one; the height stays', JSON.stringify(dk));
  check(dk.next === 'hero,s1-,s2-,s3-' && dk.codex === 'hero,s1,s2-,s3-' && dk.menu === 'hero,s1,s2-,s3-', 'on a new journey a won card is a page again until its skill is at stopnja 3; Junaki keeps it', JSON.stringify(dk));
  // the texts of every card of every hero fit, on a computer and on a 360 px phone
  const fitAll = () => ev(() => { const Z = window.__ZG, bad = [], keep = Z.ACHP.cards.sign; Z.S.testMode = true; Z.CHARS.forEach(c => { Z.newRun(c.id); Z.S.heroes[0].sk = [2, 2, 2]; Z.ACHP.cards.sign = Object.fromEntries([1, 2, 3].map(t => [c.id + ':' + t, 1])); Z.go('hero', { kind: 'look', ids: [c.id], next: () => {} });
    // the hero's card: every row on one line, the names inside their plate, all of it inside the frame
    const wide = e => e.scrollWidth > e.clientWidth + 1, over = () => { const f = document.querySelector('.dk-hero'), b = f.querySelector('.dk-skills'); return [...f.querySelectorAll('.dk-row, .dk-name, .dk-stats > div')].some(wide) || b.offsetTop + b.offsetHeight > f.clientHeight || f.querySelector('.dk-pic').offsetHeight < f.clientHeight * .28 || [...f.querySelectorAll('.dk-title')].some(wide); }; if (over()) bad.push(c.id);
    document.querySelectorAll('.dk-text').forEach(r => { if (r.scrollHeight > r.clientHeight) bad.push(c.id + ' back'); });
    [[1, 1, 1, 5], [2, 2, 2, 1]].forEach(sk => { Z.S.heroes[0].sk = sk.slice(0, 3); Z.S.heroes[0].pts = sk[3]; Z.go('train', { back: () => {} }); if (over()) bad.push(c.id + ' train ' + sk[0]); });
    Z.S.heroes[0].sk = [3, 3, 3]; Z.go('hero', { kind: 'look', ids: [c.id], next: () => {} }); document.querySelectorAll('.dk-text').forEach(r => { if (r.scrollHeight > r.clientHeight || wide(r)) bad.push(c.id + ' sign'); }); document.querySelectorAll('.dk-plate').forEach(r => { if (r.scrollHeight > r.clientHeight || wide(r)) bad.push(c.id + ' plate'); }); }); Z.ACHP.cards.sign = keep; Z.resetRun(); return bad.join(); });
  const fitPc = await fitAll(), vp = page.viewport(); await ev(() => window.__ZG.setLayout(true)); await page.setViewport({ width: 360, height: 760 }); await sleep(300);
  const fitPh = await fitAll(); await ev(() => window.__ZG.setLayout(false)); await page.setViewport(vp); await sleep(300);
  check(!fitPc && !fitPh, 'all sixty cards fit without a scrollbar, on a computer and on a 360 px phone', JSON.stringify({ fitPc, fitPh }));
  // Veščine: the points in the corner, a button at each skill with its price in diamonds, on the hero's card and on the skill's
  // page; a tap on a skill's name, or on a price that cannot be paid, opens the page; the party's relics stand in the row
  const vs = await ev(() => { const Z = window.__ZG, q = s => [...document.querySelectorAll(s)], out = {}, row = () => q('.dk-hero .dk-skill').map(r => { const b = r.querySelector('.dk-buy'); return (b.classList.contains('go') ? '>' : b.classList.contains('on') ? '+' : '-') + b.querySelectorAll('.dk-gem').length; }).join();
    const cur = () => document.querySelector('.dk-slot.cur').dataset.card, purse = () => document.querySelector('.dk-pts b').textContent, page = () => (document.querySelector('.dk-slot.cur .dk-page') || {}).textContent || '', home = () => q('.dk-tab')[0].click();
    Z.S.revealOff = true; Z.S.testMode = false; Z.newRun('krpan'); const st = Z.S.heroes[0]; st.sk = [2, 1, 0]; st.pts = 1; Z.giveItem('krpanova-sol'); Z.giveItem('perunova-sekira'); Z.giveItem('ziva-voda'); Z.go('train', { back: () => {} });
    out.row = row(); out.purse = purse(); out.cards = q('.dk-tabs > *').map(e => e.classList.contains('dk-sep') ? '|' : e.classList.contains('item') ? 'i' : 'k').join('');
    q('.dk-slot.cur .dk-buy')[0].click(); out.why = cur() + ' ' + page(); out.none = q('.dk-slot.cur .dk-up').length; out.spent0 = st.pts; home();
    q('.dk-slot.cur .dk-row')[1].click(); out.name = cur() + ' ' + page(); out.up = q('.dk-slot.cur .dk-up')[0].getAttribute('aria-label'); q('.dk-slot.cur .dk-up')[0].click(); out.after = st.sk.join() + ' ' + purse() + ' ' + cur() + ' ' + row(); out.now = page(); out.pop = q('.dk-level .gained').length;
    st.pts = 2; Z.go('train', { back: () => {} }); q('.dk-slot.cur .dk-buy')[1].click(); out.card = st.sk.join() + ' ' + cur() + ' ' + q('.dk-slot.cur .dk-plate').length + ' ' + q('.dk-slot').length;
    q('.dk-tab')[4].click(); out.item = q('.dk-slot.cur .dk-title')[0].textContent; st.pts = 3; Z.go('hero', { kind: 'look', ids: ['krpan'], next: () => {} }); out.road = row(); q('.dk-slot.cur .dk-buy')[0].click(); out.where = page(); out.kept = st.pts; return out; });
  check(vs.row === '-2,+1,+1' && vs.purse === '1' && /^s1 .*Manjka še 1 točka veščin\./.test(vs.why) && !vs.none && vs.spent0 === 1 && vs.after === '2,2,0 0 s2 -2,-2,-1', 'Veščine: one diamond or two at each skill; a step too dear opens the skill\'s page, which says why; one paid for is taken and the corner counts down', JSON.stringify(vs));
  check(/^s2 .*Dvakrat udari s pestjo/.test(vs.name) && /Stopnja 2 .*20/.test(vs.name) && vs.up === 'Kmečka moč: nadgradi na stopnjo 2, 1 točka' && /Vrže vrečo soli/.test(vs.now) && /Stopnja 3/.test(vs.now) && vs.pop === 2, 'a skill\'s name opens its page: what it does, what the next stopnja brings, and the button that buys it; the page follows', JSON.stringify(vs));
  check(vs.card === '2,3,0 s2 1 6', 'the signature card takes the page\'s place, on top, the moment its skill reaches stopnja 3', JSON.stringify(vs));
  check(vs.cards === 'k|kkkii' && vs.item === 'Krpanova sol', 'the party\'s relics stand as cards in the row; potions do not', JSON.stringify(vs));
  check(vs.road === '-2,>0,-1' && /pri vodnjaku ali na kažipotu/.test(vs.where) && vs.kept === 3, 'on the road the same page sells nothing and says where points are spent', JSON.stringify(vs));
  // a god's card says so, a hero's does not
  const gods = await ev(() => { const Z = window.__ZG; return Z.CHARS.map(c => { Z.go('hero', { kind: 'codex', ids: [c.id], crumb: 'Nazaj', next: () => {} }); const g = document.querySelector('.dk-hero .dk-name .dk-orn .dk-god'); return g ? c.id + ':' + g.textContent : ''; }).filter(Boolean).sort().join(); });
  check(gods === 'dazbog:bog,mokos:boginja,perun:bog,stribog:bog,svarog:bog,veles:bog', 'the six gods carry a tag on their card, no hero does', gods);
  // the words of the cards belong to the skills the game has
  // the back of a skill card: the effect, the skill's own story, the three diamonds; no numbers of stopnja 3 (Game Director, 23 Dec 2026)
  const org = await ev(() => { const Z = window.__ZG, keep = Z.ACHP.cards.sign, all = [], bad = []; Z.resetRun(); Z.ACHP.cards.sign = Object.fromEntries(Z.CHARS.flatMap(c => [1, 2, 3].map(t => [c.id + ':' + t, 1])));
    Z.CHARS.forEach(c => { Z.go('hero', { kind: 'codex', ids: [c.id], sel: 0, crumb: 'Nazaj', next: () => {} });
      [...document.querySelectorAll('.dk-slot .dk-back')].slice(1, 4).forEach((b, i) => { const q = s => b.querySelectorAll(s), t = q('.dk-lore').length === 1 ? q('.dk-lore')[0].textContent : ''; all.push(t);
        const skill = Z.BGX.deck.heroes[c.id].skills[i], credit = q('button.dk-source');
        if (t !== skill.story || credit.length !== 1 || credit[0].textContent !== skill.sourceLine || !skill.sourceNote ||
            !skill.sources.length || !skill.sources.every(s => s.title && s.url.startsWith('https://'))) bad.push(c.id + ':' + (i + 1) + ' source');
        if (t.length < 80 || /undefined/.test(b.textContent) || q('.dk-effect').length !== 1 || q('.dk-top').length || q('.dk-level [class*=g-rank]').length !== 3 || getComputedStyle(q('.dk-lore')[0]).fontStyle !== 'italic') bad.push(c.id + ':' + (i + 1)); }); });
    Z.ACHP.cards.sign = keep; return { n: all.length, own: new Set(all).size, bad }; });
  check(org.n === 45 && org.own === 45 && !org.bad.length, 'the back of all 45 skill cards: the effect, a story of its own in italics, a source credit and three diamonds', JSON.stringify(org));
  // Opening the sources must not flip or dismiss the card underneath.
  await ev(() => { window.__ZG.openSignCard('krpan', 1); document.querySelector('.cv-card').click(); });
  await sleep(700);   // the back shows once the card is past its edge
  await page.focus('.cv-back .dk-source'); await page.keyboard.press('Enter');
  const links = await ev(() => {
    const d = document.querySelector('.dk-sources[open]'), skill = window.__ZG.BGX.deck.heroes.krpan.skills[0];
    return !!d && d.querySelector('p').textContent === skill.sourceNote && d.querySelectorAll('a').length === skill.sources.length &&
      skill.sources.every((s, i) => { const a = d.querySelectorAll('a')[i]; return a.getAttribute('href') === s.url && a.textContent.startsWith(s.title); });
  });
  await page.keyboard.press('Escape');
  const returned = await ev(() => !!document.querySelector('.cv2.turned .dk-source:focus') && !document.querySelector('.dk-sources[open]'));
  check(links && returned, 'Enter opens the note and references, Escape restores focus to the same card back', JSON.stringify({ links, returned }));
  const back = await ev(() => {
    document.querySelector('.cv-back .dk-source')?.click();
    const open = !!document.querySelector('.dk-sources[open]');
    window.zgBack();
    const stayed = !!document.querySelector('.cv2.turned') && !document.querySelector('.dk-sources[open]');
    document.querySelector('.cv-close')?.click();
    return open && stayed;
  });
  check(back, 'Android Back dismisses only the source note');
  const words = await ev(() => { const Z = window.__ZG; return Z.CHARS.filter(c => { const D = Z.BGX.deck.heroes[c.id]; return !D || !D.bio || !D.lore || D.skills.map(s => s.name).join() !== c.moves.join() || D.skills.some(s => !s.story || !s.icon); }).map(c => c.id); });
  check(!words.length, 'data/deck.json names the same three skills as the game, for all fifteen heroes', words.join());
  // every achievement in the menu opens the same way, as a card
  await ev(() => window.__ZG.go('heroes')); await sleep(300);
  const achc = await ev(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), li = document.querySelector('.achlist .ach.got'); if (!li) return null; li.click(); await wait(80);
    const v = document.querySelector('.cv2.ach-cv'); if (!v) return { opened: false };
    const out = { opened: true, title: v.querySelector('.cv-medal b').textContent, reveal: v.classList.contains('reveal') };
    v.querySelector('.cv-card').click(); await wait(80); out.turned = v.classList.contains('turned'); out.text = v.querySelector('.cv-back .cv-text').textContent;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(80); out.closed = !document.querySelector('.cv2'); return out; });
  check(achc && achc.opened && !achc.reveal && achc.turned && achc.text && achc.closed, 'an achievement in Dosežki opens as a card the same way (front, back, Esc or Zapri)', JSON.stringify(achc));

  // ---------------------------------------------------------------- first encounters (Game Director, 8 Dec 2026)
  // A god's card the first time the god comes (a hero's is on the meeting screen, no flash: 27 Dec 2026); a signature card the first time its skill reaches stopnja 3
  // (22 Dec 2026). It was: a skill's card the first time the skill fires in a
  // journey battle, with the whole game held. Enter, a click beside the card or Naprej go on; once seen, never again.
  // (Supersedes 28 Nov: a skill's card when it is learned at a well, the first skill's card on starting or joining.)
  const encClose = async () => { for (let i = 0; i < 6; i++) { if (!(await ev(() => !!document.querySelector('.cv2')))) return i; await sleep(1350); await page.keyboard.press('Enter'); } return -1; };
  await ev(() => { const Z = window.__ZG; Z.go('title'); Z.achReset(); Z.resetRun(); Z.S.revealOff = false; Z.S.tutOn = false; Z.S.testMode = false; Z.S.mode = 'real'; });
  // the three starters are known from the start: a journey with any of them begins on the road, with no card over it
  const st0 = await ev(async () => { const Z = window.__ZG, out = []; for (const id of ['krpan', 'jurij', 'kurent']) { Z.newRun(id); Z.go('travel'); await new Promise(r => setTimeout(r, 450));
    out.push({ id, card: !!document.querySelector('.cv2'), held: !!Z.G.card }); }
    Z.go('heroes'); [...document.querySelectorAll('[role=tab]')].find(b => /Junaki/.test(b.textContent)).click(); out.open = document.querySelectorAll('.herogrid button.pickcard').length;
    return { out, open: out.open }; });
  check(st0.out.every(x => !x.card && !x.held) && st0.open === 3, 'a journey with a starter brings no card; the three starters\' cards are open in Junaki on a fresh profile', JSON.stringify(st0));
  // a hero met on the road: the meeting shows the card once; joining goes straight back to the road
  const mt = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)); Z.newRun('krpan'); const R = Z.S.run;
    R.stops = [{ x: 620, kind: 'hero', hero: 'kresnik', done: false, passed: false }, { kind: 'chest', x: 1240, passed: false, done: false }]; R.endX = 1860; R.x = 620; R.walking = false; R.prompt = null; Z.go('travel'); await wait(150);
    Z.travelAct('go'); await wait(300); const out = { screen: Z.S.screen, card: (document.querySelector('.hm-card .dk-name b') || {}).textContent, over: !!document.querySelector('.cv2') };
    [...document.querySelectorAll('button')].find(b => /Kresnik gre s teboj/.test(b.textContent)).click(); await wait(900);
    return { ...out, after: Z.S.screen, party: Z.S.heroes.map(x => x.id).join(), again: !!document.querySelector('.cv2'), held: !!Z.G.card }; });
  check(mt.screen === 'hero' && mt.card === 'Kresnik' && !mt.over && mt.after === 'travel' && mt.party === 'krpan,kresnik' && !mt.again && !mt.held,
    'a hero met on the road shows their card once, at the meeting; joining does not show it again', JSON.stringify(mt));
  const h1 = await ev(async () => { const Z = window.__ZG; Z.newRun('kurent'); const R = Z.S.run; R.prayers.push({ god: 'perun', ri: 0, result: null }); Z.godArrives(); await new Promise(r => setTimeout(r, 250)); const v = document.querySelector('.cv2');
    return v && { hero: v.classList.contains('hero-cv'), reveal: v.classList.contains('reveal'), kicker: v.querySelector('.cv-kicker').textContent, name: (v.querySelector('.cv-front .dk-name b') || {}).textContent,
      board: !!v.querySelector('.cv-front .dk-pic img'), moves: [...v.querySelectorAll('.cv-front .dk-row b')].map(e => e.textContent),
      skillDescriptions: v.querySelectorAll('.cv-front .dk-skill p').length, story: v.querySelectorAll('.cv-back .dk-text p').length,
      held: Z.G.card && document.body.classList.contains('held'), next: !!v.querySelector('.cv-foot .cv-next .cv-key svg'), nextText: (v.querySelector('.cv-next') || {}).textContent,
      seen: !!Z.ACHP.seen.hero.perun, skills: Object.keys(Z.ACHP.cards.sign) }; });
  await page.keyboard.press('Enter'); await sleep(100);
  const early = await ev(() => !!document.querySelector('.cv2'));
  await sleep(800); await page.keyboard.press(' '); await sleep(120);
  const spun = await ev(() => !!document.querySelector('.cv2.turned'));
  await page.keyboard.press('Enter'); await sleep(150);
  const after1 = await ev(() => ({ open: !!document.querySelector('.cv2'), card: window.__ZG.G.card, held: document.body.classList.contains('held'), bag: !!window.__ZG.S.bagEl }));
  check(h1 && h1.hero && h1.reveal && h1.kicker === 'Prvo srečanje · bog' && h1.name === 'Perun' && h1.board && h1.moves.length === 3 && h1.skillDescriptions === 0 && h1.story === 2 && h1.seen && !h1.skills.length,
    'a god comes for the first time: the god\'s card flashes in with painted folk art, its three skills and the folklore on the back; no signature card yet', JSON.stringify(h1));
  check(h1 && h1.held && h1.next && h1.nextText === 'Naprej', 'while a card is up the game holds; on a computer Naprej with the Enter key stands under it', JSON.stringify(h1));
  check(early && spun && !after1.open && !after1.card && !after1.held && !after1.bag, 'Enter does not throw away a card that is still landing; Space turns it; then Enter goes on and the game runs again', JSON.stringify({ early, spun, after1 }));
  // another god: a click beside the card goes on, a click on it turns it
  const h2 = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)); Z.S.run.prayers = [{ god: 'mokos', ri: 0, result: null }]; Z.godArrives(); await wait(900); const v = document.querySelector('.cv2');
    if (!v) return null; const out = { name: v.querySelector('.cv-front .dk-name b').textContent };
    v.querySelector('.cv-card').click(); await wait(80); out.turned = v.classList.contains('turned') && !!document.querySelector('.cv2');
    v.querySelector('.cv-stage').click(); await wait(80); out.closed = !document.querySelector('.cv2') && !Z.G.card; return out; });
  check(h2 && h2.name === 'Mokoš' && h2.turned && h2.closed, 'a click on the card turns it, a click beside it goes on', JSON.stringify(h2));
  // seen once: never again; a god who then joins brings none, nor does learning a skill
  const h3 = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)); Z.newRun('kurent'); Z.S.run.prayers.push({ god: 'perun', ri: 0, result: null }); Z.godArrives(); await wait(400);
    const a = !!document.querySelector('.cv2'); Z.go('travel'); Z.joinHero('perun'); await wait(400); const joined = !!document.querySelector('.cv2');
    Z.S.heroes[0].pts = 1; const ok = Z.spendPoint(0, 2); await wait(600);
    return { again: a, joined, ok, learned: !!document.querySelector('.cv2'), card2: Z.hasSign('kurent', 2), held: Z.G.card }; });
  check(!h3.again && !h3.joined && h3.ok && !h3.learned && !h3.card2 && !h3.held, 'a god already met brings no card, joining brings none, a skill learned at a well brings none either', JSON.stringify(h3));

  // a skill's first use in a journey battle: nothing stops the fight
  await ev(() => { const Z = window.__ZG; Z.newRun('krpan'); Z.go('travel'); }); await encClose();
  await ev(() => { const Z = window.__ZG; Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'battle' && !s.done)); Z.B.enemies.forEach(e => { e.charge = -99; }); Z.closeTut(); });
  await sleep(300);
  const sw = await playWord(), t1b = await ev(() => window.__ZG.B.time); await sleep(900);
  const s1 = await ev(() => ({ open: !!document.querySelector('.cv2'), card: window.__ZG.G.card, t: window.__ZG.B.time }));
  check(sw && !s1.open && !s1.card && s1.t > t1b, 'a skill used for the first time: no card, no pause, the battle runs on', JSON.stringify({ t1b, s1 }));
  // stopnja 3 costs two points; every time, the page turns into its card in the deck (Game Director, 30 Dec 2026): the
  // description first, then the painting in front and the description on the back. The first time ever a toast follows
  const sg = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)), out = {}; Z.B.over = true; Z.go('train', { back: () => Z.go('travel') }); const st = Z.S.heroes[0], q = s => document.querySelector(s), vis = s => getComputedStyle(q('.dk-slot.cur ' + s)).visibility;
    for (let i = 0; i < 80 && q('.ach-toast'); i++) await wait(100);
    st.sk = [2, 0, 0]; st.pts = 1; out.one = Z.spendPoint(0, 1); out.oneSk = st.sk.join(); st.pts = 3; Z.go('train', { back: () => Z.go('travel') });
    const b = q('.train .dk-slot.cur button.dk-buy.on'); out.label = b.getAttribute('aria-label'); out.cost = b.querySelectorAll('.dk-gem').length; out.purse = q('.dk-pts b').textContent; b.click(); await wait(200);
    out.pts = st.pts; out.sk = st.sk.join(); out.at = q('.dk-slot.cur').dataset.card; out.rise = !!q('.dk-deck.rising .dk-slot.cur.rise .dk-burst'); out.first = vis('.dk-back') + ',' + vis('.dk-face:not(.dk-back)'); out.early = !!q('.ach-toast'); out.over = !!q('.cv2') || Z.G.card;
    await wait(2700); out.done = !q('.rising, .rise, .dk-burst, .dk-rays'); out.then = vis('.dk-back') + ',' + vis('.dk-face:not(.dk-back)'); out.plate = q('.dk-slot.cur .dk-plate').textContent;
    q('.dk-flip').click(); await wait(700); out.back = vis('.dk-back') + ',' + vis('.dk-face:not(.dk-back)'); out.effect = q('.dk-slot.cur .dk-back .dk-effect').textContent; out.gems = q('.dk-slot.cur .dk-back').querySelectorAll('.dk-level [class*=g-rank]').length;
    out.toast = (q('.ach-toast') || { getAttribute: () => '' }).getAttribute('aria-label'); out.ach = !!Z.ACHP.unlocked['mojstrska-krpan-1']; out.got = JSON.stringify(Z.S.run.got);
    for (let i = 0; i < 80 && q('.ach-toast'); i++) await wait(100);
    Z.newRun('krpan'); Z.S.heroes[0].sk = [2, 0, 0]; Z.S.heroes[0].pts = 2; Z.go('train', { back: () => Z.go('travel') }); q('.train .dk-slot.cur button.dk-buy.on').click(); await wait(200); out.again = !!q('.dk-slot.cur.rise'); await wait(2600); out.quiet = !q('.ach-toast') && !q('.cv2');
    return out; });
  check(!sg.one && sg.oneSk === '2,0,0' && sg.label === 'Lipov kij: nadgradi na stopnjo 3, 2 točki' && sg.cost === 2 && sg.purse === '3' && sg.pts === 1 && sg.sk === '3,0,0', 'stopnja 3 costs two points: one is not enough; the button shows two diamonds, the corner the points', JSON.stringify(sg));
  check(sg.at === 's1' && sg.rise && sg.first === 'visible,hidden' && !sg.early && !sg.over && sg.done && sg.then === 'hidden,visible' && /20 točk/.test(sg.plate) && sg.back === 'visible,hidden' && /lipovim kijem/.test(sg.effect) && sg.gems === 3,
    'at stopnja 3 the page turns into its card: the description, then the painting; turned again, the description is its back, and only one side is ever visible', JSON.stringify(sg));
  check(/Lipov kij · Martin Krpan/.test(sg.toast) && sg.ach && sg.got.includes('mojstrska-krpan-1') && sg.again && sg.quiet, 'the achievement\'s toast follows the first time ever; on a later journey the page turns again, without a toast', JSON.stringify(sg));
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
  // every hero has paintings: a character card and a signature card for each skill, each with its shine
  const all = await ev(async () => { const Z = window.__ZG, C = Z.BGX, load = (P, w, h) => new Promise(r => { if (!P) return r('none'); const i = new Image(); i.onload = () => r(i.naturalWidth === w && i.naturalHeight === h ? '' : 'size'); i.onerror = () => r('broken'); i.src = P.src; });
    const bad = []; for (const c of Z.CHARS) { if (await load(C.characterCards[c.id], 768, 512) || await load(C.covers[c.id], 768, 512)) bad.push(c.id); for (const n of [1, 2, 3]) if (await load(C.signCards[c.id + ':' + n], 640, 960)) bad.push(c.id + ':' + n); }
    for (const [id, P] of Object.entries(C.collection.art)) if (await load(P, 600, 400)) bad.push(id);
    return { bad, heroes: Z.CHARS.length, distinct: new Set([...Object.values(C.characterCards), ...Object.values(C.covers), ...Object.values(C.signCards), ...Object.values(C.collection.art)].map(P => P.src)).size, perun: C.characterCards.perun.alt }; });
  check(!all.bad.length && all.heroes === 15 && all.distinct === 113 && /eagle/.test(all.perun), 'fifteen covers and fifteen story paintings, 45 signature cards, 13 opponents and 25 items: 113 different paintings', JSON.stringify(all));
  const foil = await ev(async () => { const Z = window.__ZG, wait = ms => new Promise(r => setTimeout(r, ms)), bad = [];
    for (const c of Z.CHARS) for (const n of [1, 2, 3]) { Z.openSignCard(c.id, n); const v = document.querySelector('.cv2'), f = v.querySelector('.foil svg'), b = f && f.querySelector('.fa').getBBox();
      if (!f || !(b.width > 0) || b.x < -4 || b.x + b.width > 324 || b.y + b.height > 484) bad.push(c.id + n); v.querySelector('.cv-close').click(); }
    Z.openSignCard('krpan', 1); await wait(250); const g = document.querySelector('.cv2 .foil linearGradient'), t1 = g.getAttribute('gradientTransform'); await wait(250); const t2 = g.getAttribute('gradientTransform');
    document.querySelector('.cv2 .cv-close').click(); return { bad, moves: t1 !== t2 }; });
  check(!foil.bad.length && foil.moves, 'every signature card has its traced shine inside the painting, and the light moves', JSON.stringify(foil));
  // the collection: an opponent opens once beaten, an item once found; the two to come are open and say so
  const coll = await ev(async () => { const Z = window.__ZG, q = s => [...document.querySelectorAll(s)], keepC = Z.ACHP.counters, keepI = Z.ACHP.sets.items; Z.ACHP.counters = { 'foe:skrat': 1 }; Z.ACHP.sets.items = ['krpanova-sol'];
    Z.S.heroesTab = 'nasprotniki'; Z.go('heroes'); await new Promise(r => setTimeout(r, 100)); const out = { soon: q('#tp-nasprotniki .colltile').map(b => b.dataset.card), items: q('#tp-predmeti .colltile').length, open: q('#tp-predmeti button.colltile').map(b => b.dataset.card) };
    document.querySelector('.foecard-open').click(); out.foe = document.querySelector('.cv2 .dk-name b').textContent; document.querySelector('.cv2 .cv-close').click();
    const bad = []; const look = (open, id) => { open(id); q('.cv2 .dk-text, .cv2 .dk-f').forEach(e => { if (e.scrollHeight > e.clientHeight + 1 || /undefined/.test(e.textContent)) bad.push(id); }); document.querySelector('.cv2 .cv-close').click(); };
    Object.keys(Z.COLL.foes).forEach(k => look(Z.openFoeCard, k)); Object.keys(Z.COLL.items).forEach(k => look(Z.openItemCard, k)); out.bad = bad;
    // every move an opponent has in battle is on its card
    out.moves = Object.keys(Z.ENEMIES).filter(k => Object.values(Z.ENEMIES[k].moves).some(m => !Z.COLL.foes[k].moves[m]));
    Z.ACHP.counters = keepC; Z.ACHP.sets.items = keepI; return out; });
  check(coll.soon.join() === 'jaga-baba,crni-pes' && coll.items === 25 && coll.open.join() === 'krpanova-sol' && coll.foe === 'Škrat' && !coll.bad.length && !coll.moves.length,
    'the collection: 25 items, only the found one open; a beaten opponent opens its card; every text fits; Jaga baba and Črni pes are marked as coming', JSON.stringify(coll));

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
