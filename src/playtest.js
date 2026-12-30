// ============================================================ playtest round 2: pause, puzzle intros, fullscreen, fit to screen
// One hold switch for the whole game: while the player pauses, reads a puzzle intro or looks at a first-encounter card
// (G.card, src/achievements.js), no clock runs (battle, crossword, chest, rock slide, delayed attacks, the walk) and the
// puzzle itself is blurred.
const G = { paused: false, tut: null, card: false, pauseEl: null, hadFocus: false };
const held = () => G.paused || !!G.tut || G.card;

// Delayed game actions run on the game clock, so they wait while the game is held.
const LATER = [];
function later(fn, ms) { LATER.push({ fn, t: ms / 1000 }); }
function runLater(dt) {
  if (!LATER.length) return;
  const due = [];
  for (const j of LATER) { j.t -= dt; if (j.t <= 0) due.push(j); }
  for (const j of due) LATER.splice(LATER.indexOf(j), 1);
  for (const j of due) { try { j.fn(); } catch (err) { console.error(err); } }
}

const TIMED = { battle: 1, chest: 1, trap: 1, darts: 1 };
function pausable() {
  if (S.bagEl || G.card) return false;
  if (S.screen === 'battle') return !!B && !B.over;
  if (S.screen === 'chest' || S.screen === 'trap' || S.screen === 'darts') return !!S.ev && !S.ev.done;
  return false;
}
function applyHeld() { document.body.classList.toggle('held', held()); }
// Premor sits in the header of every timed puzzle (battle, chest, rock slide, darts), at its right end.
// On a phone it is a labelled, thumb-size button; on a computer Esc does the same and the key is shown.
function pauseBtn() {
  const ic = svgEl('svg', { viewBox: '0 0 14 14', 'aria-hidden': 'true' }); ic.append(svgEl('path', { d: 'M3 2h3v10H3zM8 2h3v10H8z', fill: 'currentColor' }));
  return h('button', { class: 'btn small pausebtn', title: 'Premor (Esc): čas se ustavi, uganka se zakrije', onclick: () => setPause(true) },
    ic, h('span', {}, 'Premor'), S.mobile ? null : keycap('Esc'));
}
// Sound on/off and the master volume: one control, in Nastavitve and in the pause window.
function soundControls() {
  let range, row;
  const pct = () => Math.round(VOLUME * 100) + ' %';
  const out = h('output', {}, pct());
  const sync = () => { range.disabled = !SOUND_ON; row.classList.toggle('off', !SOUND_ON); };
  const el = h('div', { class: 'soundctl' },
    h('label', { class: 'toggle' },
      h('input', { type: 'checkbox', class: 'snd-on', checked: SOUND_ON, onchange: e => { setSound(e.target.checked); sync(); } }),
      h('span', {}, 'Zvočni učinki', h('small', {}, 'Udarci, uroki, skrinje in meni.'))),
    row = h('label', { class: 'volrow' }, h('span', {}, 'Glasnost'),
      range = h('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(VOLUME * 100), 'aria-label': 'Glasnost zvočnih učinkov',
        oninput: e => { setVolume(e.target.value / 100); out.textContent = pct(); },
        onchange: () => sfx('hit1', { soft: true, vol: ATK_VOL }) }), out));
  sync();
  return el;
}
function dropFocus() {
  const a = document.activeElement;
  G.hadFocus = isTextInput(a);
  if (a && a !== document.body && a.blur) a.blur();
}
function refocusPuzzle(always) {
  if (!(always || G.hadFocus || !S.mobile)) return;
  if (S.screen === 'battle' && B && B.cw) focusCwInput();
  else if (S.screen === 'trap' && S.ev && !S.ev.done && UI.trapInput && !S.mobile) UI.trapInput.focus();
}

// ------------------------------------------------------------ pause
function setPause(on) {
  on = !!on;
  if (on === G.paused || (on && (G.tut || !pausable()))) return;
  G.paused = on;
  if (on) {
    dropFocus();
    let first;
    G.pauseEl = h('div', { class: 'overlay pause', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Premor' }, h('div', { class: 'dialog' },
      h('h2', {}, 'Premor'),
      h('div', { class: 'muted' }, 'Čas stoji. Uganka je zakrita, dokler ne nadaljuješ.'),
      h('div', { class: 'pause-actions' },
        h('button', { class: 'btn primary', ref: el => first = el, onclick: () => setPause(false) }, 'Nadaljuj ', keycap('Esc')),
        h('button', { class: 'btn', onclick: () => showTut(curTutKind(), true) }, 'Kako se igra'),
        reportButton(),
        S.mobile ? null : h('button', { class: 'btn', onclick: toggleFullscreen }, isFs() ? 'Zapri cel zaslon' : 'Cel zaslon'),
        S.run ? exitBtn('', leaveJourney) : null),
      S.run ? h('p', { class: 'muted saveline' }, saveLine()) : null,
      soundControls()));
    document.body.append(G.pauseEl);
    first.focus();
  } else {
    G.pauseEl.remove(); G.pauseEl = null;
    refocusPuzzle(false);
  }
  applyHeld();
}
function togglePause() { setPause(!G.paused); }
// leaving the window mid-puzzle pauses a timed game instead of letting the clock run out unseen
window.addEventListener('blur', () => { if (S.mode === 'real' && !held()) setPause(true); });

// ------------------------------------------------------------ puzzle intros ("Kako se igra")
const TUT_SEEN = new Set((() => { try { return JSON.parse(localStorage.getItem('zg-tut') || '[]'); } catch (e) { return []; } })());
function saveTutSeen() { try { localStorage.setItem('zg-tut', JSON.stringify([...TUT_SEEN])); } catch (e) { /* no storage */ } }
function resetTuts() { TUT_SEEN.clear(); saveTutSeen(); }
const curTutKind = () => S.screen === 'battle' ? (B && B.cw ? (B.cw.D.style === 'wheel' ? wheelTutKind(B.cw.kind) : B.cw.kind) : 'mesh') : S.screen;
const K = t => keycap(t);

// Figures are built from the real game pieces (tiles, cells, rocks, the chest sprite) in a solved state.
function figMesh() {
  const L = 'kvoreadlsitm', path = [1, 2, 6, 5], size = 40, gap = 5, own = ROSTER.krpan;
  const pts = path.map(i => `${(i % 4) * (size + gap) + size / 2},${Math.floor(i / 4) * (size + gap) + size / 2}`).join(' ');
  const svg = svgEl('svg', { class: 'pathsvg' });
  svg.append(svgEl('polyline', { points: pts, fill: 'none', stroke: 'var(--path-valid)', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.6 }));
  return [
    h('div', { class: 'meshwrap' },
      h('div', { class: 'mesh' }, [...L].map((ch, i) => h('div', { class: 'tile' + (path.includes(i) ? ' sel valid' : '') + (i === 6 || i === 8 ? ' own' : ''), style: { '--c': ownC(0) } },
        i === 6 || i === 8 ? h('span', { class: 'ini' }, own.ini || own.name[0]) : null, ch))), svg),
    h('div', { class: 'tut-res ok' }, h('b', {}, 'VODA'), ' — štiri sosednje črke, prava beseda. Črka D je obarvana, zato napade ', own.name, '.')];
}
function figCross() {
  // KRUH across is solved (green); MUHA down is half typed (black). One number per word, in reading order, on a tab
  // beside the word (Game Director, 6 Dec 2026): MUHA 1, KRUH 2
  const rows = ['..m..', 'kruh.', '..h..', '..?..'], cls = { '1,0': 'ok', '1,1': 'ok', '1,2': 'ok', '1,3': 'ok', '0,2': 'typed inent', '2,2': 'typed inent', '3,2': 'cur inent' };
  const cells = [];
  rows.forEach((row, r) => [...row].forEach((ch, c) => cells.push(ch === '.' ? h('div', { class: 'cell void' })
    : h('div', { class: 'cell ' + (cls[r + ',' + c] || '') }, h('b', {}, ch === '?' ? '' : ch)))));
  const tab = (n, dir, r, c, st) => h('i', { class: `cwtab ${dir === 'A' ? 'a' : 'd'} ${st}`, style: { '--r': r, '--c': c } }, String(n), h('s', {}, dir === 'A' ? '▸' : '▾'));
  return [
    h('div', { class: 'cwgrid tabbed', style: { 'grid-template-columns': 'repeat(5, var(--cell))' } }, cells, tab(1, 'D', 0, 2, 'on'), tab(2, 'A', 1, 0, 'ok')),
    h('div', { class: 'curclue' }, h('b', { class: 'num' }, '1'), 'Brenči in nadleguje (4)'),
    h('div', { class: 'tut-key' },
      h('i', { style: { background: 'var(--good)' } }), h('span', {}, 'prava beseda: napad se sproži'),
      h('i', { style: { background: 'var(--cell-typed)', border: '1px solid var(--line)' } }), h('span', {}, 'vpisano, a še ni prav: nič se ne zgodi'))];
}
function figWheel() {
  // VESEL is found (green), LEV is being dragged on the wheel
  const rows = ['vesel', '..?..', '..v..'], cls = { '0,0': 'ok', '0,1': 'ok', '0,2': 'ok', '0,3': 'ok', '0,4': 'ok', '2,2': 'given' };
  const cells = [];
  rows.forEach((row, r) => [...row].forEach((ch, c) => cells.push(ch === '.' ? h('div', { class: 'cell void' }) : h('div', { class: 'cell ' + (cls[r + ',' + c] || '') }, h('b', {}, ch === '?' ? '' : ch)))));
  const L = 'evsle', n = L.length, pos = [...L].map((_, i) => { const a = 2 * Math.PI * i / n - Math.PI / 2; return [50 + 36 * Math.cos(a), 50 + 36 * Math.sin(a)]; });
  const sel = [3, 0, 1];   // L, E, V
  const line = svgEl('polyline', { points: sel.map(i => pos[i].join(',')).join(' '), fill: 'none', stroke: 'var(--gold)', 'stroke-width': 4.5, 'stroke-linecap': 'round', opacity: .75 });
  const svg = svgEl('svg', { class: 'wlines', viewBox: '0 0 100 100', preserveAspectRatio: 'none' }); svg.append(line);
  return [
    h('div', { class: 'cwgrid wgrid', style: { 'grid-template-columns': 'repeat(5, var(--cell))' } }, cells),
    h('div', { class: 'wword' }, 'LEV'),
    h('div', { class: 'wheel mini' }, svg, [...L].map((ch, i) => h('span', { class: 'wl' + (sel.includes(i) ? ' on' : ''), style: { left: pos[i][0] + '%', top: pos[i][1] + '%' } }, UP(ch)))),
    h('div', { class: 'tut-key' }, h('i', { style: { background: 'var(--good)' } }), h('span', {}, 'najdena beseda: napad se sproži'))];
}
function figChest() {
  const tiles = w => h('div', { class: 'letters' }, [...w].map(ch => h('div', { class: 'tile' }, ch)));
  const guess = (w, n, cls) => h('div', { class: 'guess ' + cls }, Array.from({ length: n }, (_, k) => h('span', { class: 'lt' }, w[k] || '')));
  return [
    tiles('lokab'), h('div', { class: 'tut-arrow' }, 'Namig: plava po nebu'),
    h('div', { class: 'tut-row' }, objEl('skrinja', 1), h('div', {}, guess('oblak', 5, 'ok'), h('div', { class: 'tut-res ok' }, h('b', {}, 'OBLAK'), ' — vse črke: skrinja se odpre.'))),
    h('div', { class: 'tut-sep' }),
    h('div', { class: 'tut-row' }, objEl('skrinja', 0), h('div', {}, guess('bok', 5, 'part'), h('div', { class: 'tut-res part' }, h('b', {}, 'BOK'), ' — prava, a krajša beseda: le del nagrade.')))];
}
function figTrap() {
  const rocks = (word, all) => h('div', { class: 'tut-rocks' }, [...all].map(ch => h('div', { class: 'rock ' + (word.includes(ch) ? 't-ok' : 't-miss'), style: { 'background-image': `url(${ART.skala})` } }, ch)));
  return [
    rocks('kruh', 'kruh'), h('div', { class: 'tut-typed' }, 'kruh'),
    h('div', { class: 'tut-res ok' }, h('b', {}, 'KRUH'), ' vsebuje vse štiri črke: ves plaz se razbije.'),
    h('div', { class: 'tut-sep' }),
    rocks('ura', 'kruh'), h('div', { class: 'tut-typed' }, 'ura'),
    h('div', { class: 'tut-res part' }, h('b', {}, 'URA'), ' razbije U in R. Skali K in H te oplazita.')];
}
function figDarts() {
  const wall = (cols, sel) => h('div', { class: 'dartcols' }, cols.map((col, c) => h('div', { class: 'dartcol' }, [...col].map((ch, r) => h('div', { class: 'tile' + (sel[c] === r ? ' sel' : '') }, ch)))));
  const cols = ['kso', 'ermu', 'eauo', 'spjk', 'aten', 'rvlm'].map(x => x.slice(0, 2));   // two rows are enough to show it: the picture stays short
  return [
    wall(cols, [0, 1, 1, 0, 0, 0]),
    h('div', { class: 'tut-res part' }, h('b', {}, 'KRASAR'), ' ni beseda: vseh šest konic se sproži v družino.'),
    h('div', { class: 'tut-sep' }),
    wall(cols, [0, 1, 1, 0]),
    h('div', { class: 'tut-res part' }, h('b', {}, 'KRAS'), ' — prava beseda iz prvih štirih rež: štiri reže zapre, dve konici zadeneta družino.')];
}
function tutCross(kind) {
  const real = S.mode === 'real', C = B && B.cw, geslo = !!(C && C.D && C.D.style === 'geslo'), secs = C && C.timerMax !== Infinity ? Math.round(C.timerMax) : 0;
  const lead = { finisher: 'Zagovor je poln. Vsaka pravilno rešena beseda je napad, cela križanka pa še mogočnejši udarec.',
    lock: 'Nasprotnik te je ujel v križanko. Mreža črk je zaprta, dokler križanke ne rešiš.',
    ambush: 'Tokrat udariš prvi. Vsaka pravilno rešena beseda je udarec, preden te nasprotniki opazijo.',
    boss: 'Preizkušnja! Vsaka pravilno rešena beseda nasprotniku vzame del vrstice zdravja. Ko je križanka rešena, pade cela vrstica.' }[kind];
  const time = kind === 'boss' ? (secs ? `Čas kaže črta nad križanko (${secs} s). Vsakih ${BOSS_EVENT.every} sekund nasprotnik udari vso družino. Ko čas poteče, preostanek vrstice vzameš na mreži črk.`
      : `Časa ni, a na vsake ${BOSS_EVENT.calmEvery} pravilne besede nasprotnik udari vso družino.`)
    : kind === 'finisher' ? (real ? 'Časa ni, a nasprotniki napadajo naprej, le pol počasneje. Križanko lahko prekličeš; moč zagovora ostane.' : 'Časa ni in nasprotniki čakajo. Križanko lahko prekličeš; moč zagovora ostane.')
    : !secs ? 'V mirnem načinu časa ni.'
    : kind === 'lock' ? `Rdeča črta nad križanko je čas (${secs} s). Ko poteče, nasprotnik udari z vso močjo.`
    : `Rdeča črta nad križanko je čas (${secs} s). Ko poteče, te opazijo in bitka se nadaljuje v mreži črk.`;
  return { title: { finisher: 'Zagovor: križanka', lock: 'Zaklepanje: križanka', ambush: 'Zaseda: križanka', boss: 'Preizkušnja: križanka' }[kind], lead, fig: figCross(), calm: kind === 'finisher' || !secs, time,
    steps: [
      S.mobile ? ['Rumeno polje kaže opis označene besede. Odgovor vpiši s tipkovnico pod križanko. Številka ob besedi v križanki je številka njenega opisa.'] : ['Rumeno polje kaže opis označene besede. Vpiši odgovor. Številka ob besedi v križanki je številka njenega opisa.'],
      ['Prava beseda pozeleni in takoj sproži napad. Črne črke pomenijo, da beseda še ni prava.'],
      S.mobile ? ['Tipka Naprej skoči na naslednjo besedo; izbereš jo lahko tudi s pritiskom na mrežo.' + (LV().reveals ? ' Gumb »Razkrij črko« pokaže eno črko.' : '')]
        : [K('Tab'), ' skoči na naslednjo besedo', ...(LV().reveals ? [', ', K('?'), ' razkrije eno črko (število je omejeno).'] : ['.'])],
      geslo ? ['Zlat stolpec skriva geslo. Če ga uganeš, je križanka rešena takoj.'] : null] };
}
// Kolo črk (src/wheel.js): the same wheel for every crossword; the zagovor, Zaseda and the locks differ in what a word
// does, the clock, and how a lock ends (its gold key word is the geslo)
function tutWheel(kind) {
  const real = S.mode === 'real', C = B && B.cw && B.cw.D.style === 'wheel' ? B.cw : null, secs = C && C.timerMax !== Infinity ? Math.round(C.timerMax) : 0;
  const key = !C || C.D.entries.some(e => e.main);
  const lead = { finisher: 'Zagovor je poln. Iz črk na kolesu sestavi besede, ki se skrivajo v križanki. Vsaka je napad, cela križanka še mogočnejši udarec.',
    lock: 'Nasprotnik te je ujel v uganko. Mreža črk je zaprta, dokler iz črk na kolesu ne sestaviš besed v križanki.',
    ambush: 'Tokrat udariš prvi. Iz črk na kolesu sestavi besede v križanki: vsaka je udarec, preden te nasprotniki opazijo.' }[kind];
  const time = kind === 'finisher' ? (real ? 'Časa ni, a nasprotniki napadajo naprej, le pol počasneje. Zagovor lahko prekličeš; moč ostane.' : 'Časa ni in nasprotniki čakajo. Zagovor lahko prekličeš; moč ostane.')
    : !secs ? (C ? 'V mirnem načinu časa ni.' : 'V realnem času kaže rdeča črta nad križanko, koliko časa ostane; v mirnem načinu časa ni.')
    : kind === 'lock' ? `Rdeča črta nad križanko je čas (${secs} s). Ko poteče, nasprotnik udari z vso močjo.`
    : `Rdeča črta nad križanko je čas (${secs} s). Ko poteče, te opazijo in bitka se nadaljuje v mreži črk.`;
  return { title: { finisher: 'Zagovor: kolo črk', lock: 'Zaklepanje: kolo črk', ambush: 'Zaseda: kolo črk' }[kind], lead, fig: figWheel(), calm: kind === 'finisher' || !secs, time,
    steps: [
      S.mobile ? ['Vleci s prstom po črkah na kolesu in ga dvigni, ko je beseda cela. Črke lahko tudi pritiskaš eno za drugo in besedo pošlješ s Pošlji ali še enkrat zadnjo črko; ponoven pritisk na prvo črko počisti besedo.'] : ['Vleci z miško po črkah na kolesu, klikaj jih ali tipkaj; ', K('Enter'), ', Pošlji ali ponoven klik na zadnjo črko pošlje besedo. Ponoven klik na prvo črko jo počisti.'],
      ['Ob vsaki besedi v križanki je številka njenega opisa na levi. Dolžino kaže križanka, nekaj črk je lahko že vpisanih. Beseda iz križanke pozeleni in takoj sproži napad.'],
      kind === 'lock' && key ? ['Zlato obrobljena beseda je geslo: ko jo najdeš, se rešiš takoj. Čim manj njenih črk je bilo vidnih, tem močnejši je protinapad.'] : null,
      ['Prava beseda, ki je ni v križanki, je dodatna beseda: šibek udarec. ⟳ v sredini kolesa premeša črke.' + (LV().reveals ? ' Gumb »Razkrij črko« pokaže eno črko.' : '')]] };
}
// a boss gathering strength (src/bosses.js, Game Director 6 Dec 2026): told once, before the duel; in the fight only the
// ring and the pulse show it. Kako igrati shows it with Perun.
function figGather(e) {
  const art = e ? foeArt(e) : 'perun', C = 2 * Math.PI * 15;
  const svg = svgEl('svg', { viewBox: '0 0 40 40', 'aria-hidden': 'true' });
  svg.append(svgEl('circle', { class: 'bk', cx: 20, cy: 20, r: 19 }), svgEl('circle', { class: 'tr', cx: 20, cy: 20, r: 15 }),
    svgEl('circle', { class: 'pg', cx: 20, cy: 20, r: 15, 'stroke-dasharray': C.toFixed(2), 'stroke-dashoffset': (C * 0.4).toFixed(2) }));
  const bar = h('div', { class: 'hpbar bossbar', style: { '--n': 2 } },
    h('span', { class: 'seg' }, h('i', { style: { width: '100%' } }), h('b', { class: 'evmark' })),
    h('span', { class: 'seg open' }, h('i', { style: { width: '50%' } }), h('b', { class: 'evmark live' })));
  return [h('div', { class: 'tut-gather' },
    h('div', { class: 'tg-stage' }, h('span', { class: 'gring' }, svg, h('b', {}, Math.max(1, Math.round(gatherMax() * 0.6)))),
      h('i', { class: 'tg-sp', style: { 'background-image': `url(${SPRITES[art] || SPRITES.perun})` } })),
    bar,
    h('div', { class: 'tut-res part' }, h('b', {}, 'zlata oznaka'), ' — tu začne zbirati moč; črtasti del vrstice mu lahko vzameš'))];
}
function tutGather() {
  const e = B && B.enemies ? B.enemies.find(x => x.bars > 1) : null, real = S.mode === 'real', n = gatherMax();
  const ev = e ? evName(e) : 'Nevihta';
  return { title: e ? `${e.name} zbira moč` : 'Zbiranje moči', cap: 'Ko zažari zlati krog', lead: `Pred napadom ${ev} mora nasprotnik zbrati moč. Takrat ne napada.`, fig: figGather(e), calm: !real,
    time: real ? `Krog se polni ${n} sekund (${LV().name}).` : `V mirnem načinu krog šteje besede: ${n} ${wordsWord(n)}.`,
    steps: [
      ['Zlata oznaka na vrstici zdravja pokaže, kje začne zbirati moč.'],
      [real ? `Ko nad njim zažari zlati krog, ne napada. Imaš ${n} sekund, da ga raniš s čim več besedami.` : `Ko nad njim zažari zlati krog, ne napada. Do napada imaš ${n} ${wordsWord(n)}.`],
      ['Če mu v tem času vzameš vso vrstico zdravja, napad prekineš in križanke ni.'],
      [`Ko je krog poln, udari z napadom ${ev}: odpre se križanka. Vsaka rešena beseda mu vzame del vrstice zdravja.`]] };
}
// seconds of the running event, when there is one (Kako igrati shows the same intros without an event)
const evSecs = k => S.ev && S.ev[k] ? ` (${Math.round(S.ev[k])} s)` : '';
const TUT = {
  mesh: () => ({ title: 'Mreža črk', lead: 'Iz sosednjih črk sestavi slovensko besedo. Vsaka beseda je napad na nasprotnika.', fig: figMesh(), calm: S.mode !== 'real',
    time: S.mode === 'real' ? 'Nasprotniki napadajo sproti. Ko nasprotnik zažari, sledi udarec, zato so hitre besede vredne več kot popolne.' : 'V mirnem načinu nasprotniki počakajo na tvojo besedo.',
    steps: [
      S.mobile ? ['Vleci s prstom po sosednjih črkah, tudi poševno, ali pa jih pritiskaj eno za drugo.'] : ['Tipkaj besedo; pot po sosednjih črkah se poišče sama. Lahko tudi vlečeš z miško ali klikaš črke eno za drugo; ponoven klik na zadnjo črko pošlje besedo, na prvo pa jo počisti.'],
      S.mobile ? [`Ko spustiš prst, se beseda pošlje sama. Če črke pritiskaš, pritisni Pošlji ob besedi ali še enkrat zadnjo črko; ponoven pritisk na prvo črko počisti besedo. Beseda ima vsaj ${MINW()} črke; daljša udari močneje.`] : [K('Enter'), ` ali Pošlji odda besedo. Imeti mora vsaj ${MINW()} črke; daljša udari močneje.`],
      B && B.starters && B.starters.length ? ['Na začetku poti v vrsticah mreže ležijo cele besede, z leve ali z desne. Poišči jih za prve udarce.'] : null,
      [h('span', { class: 'tile own mini', style: { '--c': ownC(0) } }, h('span', { class: 'ini' }, ROSTER.krpan.ini), 'd'), ' Barvne črke pripadajo junakom: ko jih uporabiš, napade junak te barve. Več črk iste barve sproži močnejšo veščino.'],
      S.mobile ? ['Vsaka črka polni zagovor. Ko je poln, gumb Izreci zagovor odpre križanko za mogočen udarec.'] : ['Vsaka črka polni zagovor. Ko je poln, ', K('presledek'), ' odpre križanko za mogočen udarec.']].filter(Boolean) }),
  finisher: () => tutCross('finisher'), lock: () => tutCross('lock'), ambush: () => tutCross('ambush'), boss: () => tutCross('boss'),
  naboj: tutGather,
  kolo: () => tutWheel('finisher'), 'kolo-lock': () => tutWheel('lock'), 'kolo-ambush': () => tutWheel('ambush'),
  chest: () => ({ title: 'Zaklenjena skrinja', lead: 'Iz premešanih črk sestavi skrito besedo. Namig pove, kaj iščeš.', fig: figChest(),
    time: `Rdeča črta je čas${evSecs('timeMax')}. Ko poteče, skrinja ostane zaklenjena.`,
    steps: [
      S.mobile ? ['Pritiskaj črke v pravem vrstnem redu. Če se zmotiš, ⌫ ob besedi briše zadnjo črko; pritisk na že izbrano črko jo odstrani skupaj s črkami za njo, prva počisti besedo.'] : ['Tipkaj črke ali klikaj nanje. Če se zmotiš, ⌫ ali Backspace briše zadnjo črko, Del počisti besedo; klik na že izbrano črko jo odstrani skupaj s črkami za njo.'],
      S.mobile ? ['Pritisni Pošlji. Prva prava beseda zaključi dogodek.'] : [K('Enter'), ' odda besedo. Prva prava beseda zaključi dogodek.'],
      ['Beseda iz vseh črk odpre skrinjo in prinese celo nagrado. Krajša prava beseda prinese le del.']] }),
  darts: () => ({ title: 'Past s konicami', lead: 'Zid z režami. Iz vsake reže vzemi eno črko, od leve proti desni.', fig: figDarts(),
    time: `Rdeča črta je čas${evSecs('timeMax')}. Ko poteče, se vse konice sprožijo nate.`,
    steps: [
      S.mobile ? ['Pritisni eno črko v prvi reži, nato v drugi in tako naprej.'] : ['Tipkaj črke ali klikaj nanje: najprej prva reža, nato druga in tako naprej.'],
      ['Besedo lahko pošlješ, še preden prideš do zadnje reže. Vsaka črka prave besede zapre eno režo.'],
      ['Konice iz odprtih rež zadenejo junake. Beseda iz vseh rež jih ustavi skoraj vse, ena te le oplazi; beseda, ki ne obstaja, ne zapre nobene.']] }),
  trap: () => ({ title: 'Plaz kamenja', lead: 'S pobočja padajo skale. Vsaka nosi črko in ena sama beseda jih lahko razbije.', fig: figTrap(),
    time: `Skale padajo ${S.ev ? Math.round(S.ev.fall) + ' s' : 'nekaj sekund'}. Šteje prva prava beseda; če ne pošlješ nobene, skale udarijo s polno močjo.`,
    steps: [
      ['Poglej črke na skalah.'],
      [S.mobile ? 'Vpiši eno besedo s tipkami spodaj in pritisni Pošlji.' : 'Vpiši eno besedo in jo pošlji.', ' Vsebuje naj čim več teh črk; v besedi so lahko kjerkoli.'],
      ['Skale s črkami iz besede se razbijejo. Ostale te oplazijo.']] }),
};
function showTut(kind, force) {
  if (G.tut || !TUT[kind]) return false;
  if (!force && (!S.tutOn || TUT_SEEN.has(kind))) return false;
  TUT_SEEN.add(kind); saveTutSeen();
  const T = TUT[kind](), fromPause = G.paused;
  if (!fromPause) dropFocus();
  // A screen with the skeleton (battle, road) opens the intro in its deck, over the puzzle it explains, and the scene
  // stays in view above it (Game Director, 8 Dec 2026). Asked from the pause window, that window steps aside until Nazaj.
  // The chest, the rock slide and the darts have no scene yet: their intro is still a window over the whole screen.
  const deck = SCR && SCR.querySelector('.split > .deck');
  let first;
  const el = h('div', { class: 'overlay tut' + (deck ? ' indeck' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Kako se igra: ' + T.title }, h('div', { class: 'dialog tutdlg' },
    h('div', { class: 'tut-scroll' },   // in a deck only this part scrolls, Začni stays at the foot
      h('div', { class: 'tut-k' }, 'Kako se igra', h('span', { class: 'stop' }, 'čas stoji')),
      h('h2', {}, T.title),
      h('p', { class: 'tut-lead' }, T.lead),
      h('div', { class: 'tut-body' },
        h('figure', { class: 'tut-fig' }, h('div', { class: 'tut-cap' }, T.cap || 'Primer rešene uganke'), T.fig),
        h('div', {},
          h('ol', { class: 'tut-steps' }, T.steps.filter(Boolean).map(s => h('li', {}, h('span', {}, s)))),
          h('p', { class: 'tut-time' + (T.calm ? ' calm' : '') }, T.time)))),
    h('div', { class: 'tut-foot' },
      h('span', { class: 'muted' }, fromPause ? 'Čas stoji tudi v premoru.' : 'Čas steče šele, ko začneš. Razlaga je vedno na voljo v premoru.'),
      h('button', { class: 'btn primary', ref: b => first = b, onclick: closeTut }, fromPause ? 'Nazaj ' : 'Začni ', K('Enter')))));
  (deck || document.body).append(el);
  if (deck) deck.classList.add('tutting');
  if (deck && fromPause && G.pauseEl) G.pauseEl.hidden = true;
  G.tut = { kind, el, fromPause, deck };
  applyHeld();
  first.focus({ preventScroll: true });
  return true;
}
function closeTut() {
  const T = G.tut; if (!T) return;
  T.el.remove(); G.tut = null;
  if (T.deck) T.deck.classList.remove('tutting');
  if (G.pauseEl) G.pauseEl.hidden = false;
  applyHeld();
  if (T.fromPause && G.pauseEl) { const b = $('.btn.primary', G.pauseEl); if (b) b.focus(); }
  else refocusPuzzle(true);
  fitSoon();
}

// Overlay keys come first (capture), so nothing typed reaches the puzzle underneath, and Esc pauses from anywhere,
// including the crossword and rock-slide text fields.
window.addEventListener('keydown', e => {
  // the exit question (src/save.js) takes the keys while it is open (it is asked on the road only)
  if (S.exitEl) { if (S.overlayKey) S.overlayKey(e); e.stopImmediatePropagation(); return; }
  if (G.tut || G.paused) {
    const onControl = e.target && e.target.closest && e.target.closest('.overlay button, .overlay input');
    // text fields in the pause window (Prijavi besedo) type normally; only Esc still resumes
    if (onControl && isTextInput(e.target) && e.key !== 'Escape') return;
    if (e.key === 'Escape' || (!onControl && (e.key === 'Enter' || e.key === ' '))) { e.preventDefault(); if (G.tut) closeTut(); else setPause(false); }
    e.stopImmediatePropagation();
    return;
  }
  if (e.key === 'Escape' && !S.overlayKey && pausable()) { e.preventDefault(); e.stopImmediatePropagation(); setPause(true); }
}, true);

// ------------------------------------------------------------ fullscreen + fit to screen
function toast(text) {
  const old = $('.toast'); if (old) old.remove();   // (the achievements' column on the right is its own: .ach-toast)
  const t = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(t); aboveButtons(t); setTimeout(() => t.remove(), 6500);
}
// A notification never covers a button (Game Director, 23 Dec 2026): it stands in the space above the ones at the bottom.
function aboveButtons(t) {
  const H = window.innerHeight, hits = [...document.querySelectorAll('button, a[href], input, select')].filter(b => !t.contains(b) && b.offsetParent).map(b => b.getBoundingClientRect()).filter(r => r.width && r.height);
  for (let i = 0; i < 12; i++) {
    const r = t.getBoundingClientRect(), over = hits.filter(b => b.left < r.right && b.right > r.left && b.top < r.bottom + 6 && b.bottom > r.top - 6);
    if (!over.length) return;
    const top = Math.min(...over.map(b => b.top));
    if (top - r.height < H * 0.35) { t.style.bottom = ''; return; }   // buttons all the way up (a list): the usual place
    t.style.bottom = Math.round(H - top + 10) + 'px';
  }
}
const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function toggleFullscreen() {
  const fail = () => toast('Celozaslonski način tukaj ni na voljo. Odpri prototip v svojem zavihku ali pritisni F11; prikaz se oknu prilagodi tudi brez tega.');
  try {
    if (isFs()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!rq) return fail();
    const p = rq.call(el); if (p && p.catch) p.catch(fail);
  } catch (e) { fail(); }
}
const FIT = { battle: 1, result: 1, chest: 1, trap: 1, darts: 1, travel: 1, hero: 1, pick: 1 };
// A battle's scene is 430 px tall on a computer (game.css; 330 before 6 Dec 2026). When the screen is too tall for the
// window, the scene gives way only as far as needed for the rest to read at FIT_ZOOM or more, never below SCENE_MIN; the
// whole screen is then scaled to fit. So a laptop keeps a good part of the taller scene and the puzzle shrinks a little,
// and only a short window takes the scene down to its old minimum.
const SCENE_H = 430, SCENE_SOFT = 360, SCENE_MIN = 240, FIT_ZOOM = 0.85, APP_W = 1000, APP_PAD = 32;
let ZOOM = 1, fitRaf = 0;

// One skeleton for the road and the battle (Game Director, 8 Dec 2026: "so we always have the two parts of the screen
// separated, the animation part and the interaction part"): a header, the scene, and the deck under it. The road's deck
// is as tall as a letter-mesh battle's, so the two screens need the same height, fitScreen cuts and scales them the same,
// and walking into a fight moves nothing. Each battle measures its deck at every fit, with the key legend and without it
// (body.tight), by layout, Znanje and party size, and the numbers are kept between visits. Until a battle has been
// measured, the nearest measured one (or a typical one) stands in.
const DECK_GUESS = { pc: [634, 558], phone: [491, 491] };
const DECK = (() => { try { const d = JSON.parse(localStorage.getItem('zg-deck') || '{}'); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } })();
// layout | Znanje | heroes | the deck's width (text wraps by it), to 10 px
const deckKey = deck => [S.mobile ? 'phone' : 'pc', S.know, HEROES.length, Math.round(deck.getBoundingClientRect().width / 10) * 10].join('|');
function deckRef(deck) {
  const k = deckKey(deck); if (DECK[k]) return DECK[k];
  const [lay, know, n, w] = k.split('|'), d = x => Math.abs(x[2] - n) * 1e4 + Math.abs(x[3] - w);
  const near = Object.keys(DECK).map(x => x.split('|')).filter(x => x[0] === lay && x[1] === know).sort((a, b) => d(a) - d(b))[0];
  return near ? DECK[near.join('|')] : DECK_GUESS[lay];
}
// with the zoom reset (fitScreen): a battle on its letter mesh notes its deck, the road takes the nearest noted one
function fitDeck() {
  const deck = SCR.querySelector('.split > .deck'); if (!deck) return;
  if (deck.classList.contains('road')) { const [full, tight] = deckRef(deck); deck.style.setProperty('--deck', full + 'px'); deck.style.setProperty('--deck-tight', tight + 'px'); return; }
  const tall = !S.mobile && S.screen === 'battle' && !!B && !!B.cw && HEROES.length > 0;   // a crossword stands where the mesh stood
  deck.classList.toggle('held-tall', tall);
  if (tall) {
    const [full, tight] = deckRef(deck), room = document.body.classList.contains('tight') ? tight : full, grid = deck.querySelector('.cwgrid:not(.wgrid)');
    deck.style.setProperty('--deck', full + 'px'); deck.style.setProperty('--deck-tight', tight + 'px');
    // a crossword with many rows gets smaller cells before it pushes the scene
    for (let c = grid ? parseInt(getComputedStyle(grid).getPropertyValue('--cell'), 10) : 0; c > 22 && deck.getBoundingClientRect().height > room + 1; c--) grid.style.setProperty('--cell', (c - 1) + 'px');
    return;
  }
  if (S.screen !== 'battle' || !B || B.cw || B.over || !HEROES.length) return;
  const hgt = () => Math.round(deck.getBoundingClientRect().height * 10) / 10;
  const was = document.body.classList.contains('tight'), full = hgt();
  document.body.classList.add('tight'); const tight = hgt();   // a phone has no key legend: the same
  document.body.classList.toggle('tight', was);
  const k = deckKey(deck), old = DECK[k];
  if (full < 80 || (old && old[0] === full && old[1] === tight)) return;
  DECK[k] = [full, tight];
  const ks = Object.keys(DECK); if (ks.length > 40) delete DECK[ks[0]];   // a few windows' worth is plenty
  try { localStorage.setItem('zg-deck', JSON.stringify(DECK)); } catch (e) { /* no storage */ }
}

// One width for the whole game on a computer (Game Director, 23 Dec 2026: "make sure that we have a width of the screen
// determined and then follow it"). Every screen used to be scaled by its own content: in fullscreen 1920×1080 the column
// was 760 px on Svetišče, 984 on the road, 1098 to 1404 in the events. Now the window alone sets the scale, from what the
// road and a battle need (COLUMN_NEED: their height, and in a short window, TIGHT_UNDER, with smaller letters and no key legend), and every screen takes that width.
// Content that is too tall for the window is drawn smaller inside the same width; it never narrows or widens the column.
const COLUMN_NEED = [1124, 1048], TIGHT_UNDER = 980;
const windowRoom = () => window.innerHeight - 28, isTight = () => windowRoom() < TIGHT_UNDER;
// how much of the scene's height goes: first some sky (down to SCENE_SOFT) so that nothing has to be scaled, then, where
// the rest would still read under FIT_ZOOM, as much as that takes
const sceneCut = (need, avail) => { const soft = clamp(Math.ceil(need - avail), 0, SCENE_H - SCENE_SOFT);
  return clamp(Math.max(soft, Math.ceil(need - avail / FIT_ZOOM)), 0, SCENE_H - SCENE_MIN); };
function stageScale() {
  const avail = windowRoom(), full = COLUMN_NEED[isTight() ? 1 : 0], zw = (window.innerWidth - APP_PAD) / (APP_W - APP_PAD);
  const need = full - (full > avail ? sceneCut(full, avail) : 0);
  const z = clamp(Math.min(avail / need, isFs() ? Math.min(zw, 2) : 1), 0.6, 2);
  return Math.abs(z - 1) < 0.015 ? 1 : Math.round(z * 1000) / 1000;
}
// A phone's screen without scrolling (Game Director, 30 Dec 2026, on an iPhone: Safari's two bars leave about 635 of its 812 px).
// The road and the battle are as tall as the screen under their top (.split, game.css) and the scene takes what the deck
// leaves. When the deck leaves too little the screen gives way in this order: body.short (the header in one row, tighter
// rows), the scene to PHONE_SCENE[0], the letters to PHONE_TILE[0], the scene to PHONE_SCENE[1], the letters to
// PHONE_TILE[1]; a crossword has no letters in a grid, so its wheel and then its cells give way. Only what is still too tall scrolls.
// The road takes the deck its battle was fitted to, so walking into a fight moves nothing here either.
const PHONE_SCENE = [156, 120, 104], PHONE_TILE = [44, 36], PHONE_WHEEL = [180, 165], PHONE_CELL = [22, 18], SHORT_SAVES = 34;
const PHONE_DECK = {};   // deckKey | the window's height: the fitted deck of a letter-mesh battle
function fitPhone() {
  document.body.classList.remove('short', 'lowscene', 'finehints');
  const split = SCR.querySelector('.split'), scene = split && split.querySelector(':scope > .scene'), deck = split && split.querySelector(':scope > .deck');
  if (!deck || !scene) return fitDeck();
  const set = (k, v) => v == null ? split.style.removeProperty(k) : split.style.setProperty(k, v + 'px'), box = e => e.getBoundingClientRect();
  const top = () => set('--battle-top', Math.round(box(split).top + window.scrollY));
  const over = () => Math.ceil(box(deck).bottom - box(split).bottom - .05);
  let low = PHONE_SCENE[0];
  const sceneTo = min => { const o = over(); if (o > 0) { set('--scene-min', low = Math.max(min, low - o)); document.body.classList.add('lowscene'); } };
  ['--scene-min', '--tile-max', '--wheel-max'].forEach(k => set(k, null)); top();
  fitDeck();
  if (over() <= 0) return;
  document.body.classList.add('short'); top(); set('--scene-min', low);
  const key = deckKey(deck) + '|' + window.innerHeight, mesh = deck.querySelector('.mesh'), wheel = deck.querySelector('.wheel');
  if (deck.classList.contains('road')) {
    const room = box(split).bottom - box(scene).top - low - (box(deck).top - box(scene).bottom);
    deck.style.setProperty('--deck', Math.floor(PHONE_DECK[key] || Math.min(deckRef(deck)[0] - SHORT_SAVES, room)) + 'px');
    return sceneTo(PHONE_SCENE[1]);
  }
  if (mesh) {
    const rows = Math.ceil(B.grid.length / 6), tiles = min => { const o = over(); if (o > 0) set('--tile-max', Math.max(min, Math.floor(mesh.firstChild.offsetWidth - o / rows))); };
    tiles(PHONE_TILE[0]); sceneTo(PHONE_SCENE[1]); tiles(PHONE_TILE[1]);
    PHONE_DECK[key] = box(deck).height;
    return;
  }
  const grid = deck.querySelector('.cwgrid'), body = deck.querySelector('.cwbody'), round = min => { if (wheel && over() > 0) set('--wheel-max', Math.max(min, wheel.offsetWidth - over())); };
  sceneTo(PHONE_SCENE[1]);
  // nobody taps the cells of a wheel's crossword: they may get smaller, so that the hints stand beside a wide one too
  if (wheel && body && over() > 0 && !body.classList.contains('hintside')) cwFit(B.cw, body, grid, PHONE_CELL[1]);
  round(PHONE_WHEEL[0]);
  for (let c = grid ? parseInt(getComputedStyle(grid).getPropertyValue('--cell'), 10) : 0; c > PHONE_CELL[wheel ? 1 : 0] && over() > 0; c--) grid.style.setProperty('--cell', (c - 1) + 'px');
  if (over() > 0) document.body.classList.add('finehints');   // many hints on two and three lines: a little smaller
  sceneTo(PHONE_SCENE[2]); round(PHONE_WHEEL[1]);
}
function fitScreen() {
  if (!SCR) return;
  const wide = !S.mobile && S.screen !== 'title';   // the start screen's painting is as wide as the window
  // a screen with fixed belts (src/menu.js, belts) scrolls its middle, and a page scrolls, instead of shrinking to the window
  const on = wide && !!FIT[S.screen] && !document.body.classList.contains('belted');
  const scene = SCR.querySelector('.split > .scene');   // the battle's and the road's (the same skeleton)
  SCR.style.zoom = ''; app.style.maxWidth = ''; if (scene) scene.style.height = '';
  document.body.classList.toggle('fit', on); document.body.classList.toggle('tight', on && isTight());
  ZOOM = 1;
  if (S.mobile) fitPhone(); else fitDeck();
  if (!wide) return;
  const stage = stageScale(), column = Math.round(APP_PAD + (APP_W - APP_PAD) * stage) + 'px';
  const draw = z => { ZOOM = Math.round(z * 1000) / 1000; SCR.style.zoom = ZOOM === 1 ? '' : ZOOM; app.style.maxWidth = column; };
  if (!on) return draw(Math.max(1, stage));
  const top = SCR.getBoundingClientRect().top + window.scrollY;
  const avail = window.innerHeight - top - 12;
  let need = SCR.offsetHeight;
  if (need < 40 || avail < 200) return draw(stage);
  if (scene && need > avail) { const cut = sceneCut(need, avail); if (cut) { scene.style.height = (SCENE_H - cut) + 'px'; need -= cut; } }
  draw(avail / need > stage * 0.99 ? stage : clamp(avail / need, 0.6, 2));
}
function fitSoon() { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(() => { fitScreen(); if (S.screen === 'travel') layoutTravel(); }); }
// content that grows after the last fit (a taller crossword, more word proposals) must not push the page into scrolling
if (window.ResizeObserver) new ResizeObserver(() => {
  if (S.mobile || !FIT[S.screen] || !SCR || document.body.classList.contains('belted')) return;
  if (document.documentElement.scrollHeight > window.innerHeight + 2 && ZOOM > 0.6) fitSoon();
}).observe(app);
window.addEventListener('resize', () => { fitSoon(); if (S.screen === 'howto' && UI.car) UI.car.fit(); });
// the fullscreen switch in Nastavitve follows the real state (Esc or F11 can change it too)
for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => {
  const fs = $('.set-fs'); if (fs) fs.checked = isFs();
  fitSoon();
});
