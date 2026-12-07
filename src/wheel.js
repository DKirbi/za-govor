
// ============================================================ Kolo črk: every crossword on a letter wheel
// Game Director, 27 Nov 2026: the zagovor gets a crossword "with the new circular Wordscapes style. Less words
// available make the puzzles harder." As decided on 24 Nov (docs/progression-design.md §11.4): the grid only shows
// progress; words are made by dragging over the letters of a wheel; there are no clues (SUPERSEDED 6 Dec 2026: every
// wheel shows numbered hints, see hintFor below). Help is also letters already shown in the grid (by Znanje) and Razkrij črko. The theme lives in its key word (PERUN, KRESNIK, MOKOŠ …), which the
// wheel always spells; the other words are everyday words (LEX.suggestedWords) from the same letters.
// Difficulty is how many words the letters allow: of several wheels, Malček gets the richest, Učenjak a middle one and
// Knjižni molj the poorest that still fills the grid (about 25, 18 and 9 words). Fewer words on the wheel, fewer lucky
// finds; Malček's words are also shorter and some of their letters are shown.
// A real word from the wheel that is not in the grid is an extra word: a weak hit (once per word).
// Every crossword (Game Director, 28 Nov 2026: "prioritise the wheels because the crosswords might be too difficult for
// some"): the zagovor, Zaseda and an enemy's lock crossword all open on the wheel unless the player chooses otherwise in
// Nastavitve → Križanke: Kolo črk (the default on every device), Klasična križanka, or Oboje (they take turns, the
// wheel first). An accessibility choice, not a difficulty one: Znanje sets the difficulty of both, the timers, hits and
// rewards are the same, and the choice is never part of Nova pot. Stored as zg-kolo ('kolo', 'klasika', 'oboje').
// No enemy uses a lock crossword since the bosses' health bars (0.23.0) took Vrtinec's and Zmajeva uganka's place; the
// lock's wheel stays ready for one. A boss's health-bar events (src/bosses.js) follow the same choice (Game Director,
// 28 Nov 2026): on the wheel by default, a typed crossword under Klasična križanka, and under Oboje they take their turn.
const WHEEL_LV = {
  malcek: { letters: 7, count: 5, minLen: 3, maxLen: 6, pick: 'rich', given: 0.3 },
  ucenjak: { letters: 7, count: 6, minLen: 3, maxLen: 7, pick: 'mid', given: 0.12 },
  molj: { letters: 7, count: 6, minLen: 4, maxLen: 7, pick: 'poor', given: 0 },
};
// Zaseda and an enemy's lock are short and timed: four words, as their typed crosswords have (LEVELS[…].easy.count),
// and shorter ones on Malček (a boss's event sizes its own wheel from WHEEL_LV, src/bosses.js)
const WHEEL_EASY = {
  malcek: { letters: 7, count: 4, minLen: 3, maxLen: 5, pick: 'rich', given: 0.3 },
  ucenjak: { letters: 7, count: 4, minLen: 3, maxLen: 6, pick: 'mid', given: 0.12 },
  molj: { letters: 7, count: 4, minLen: 4, maxLen: 6, pick: 'poor', given: 0 },
};
const shortWheel = kind => kind === 'ambush' || kind === 'lock';
const WL = kind => { const T = shortWheel(kind) ? WHEEL_EASY : WHEEL_LV; return T[S.know] || T.malcek; };
const WHEEL_PREFS = ['kolo', 'klasika', 'oboje'];
let WHEEL_PREF = (() => { try { return localStorage.getItem('zg-kolo'); } catch (e) { return null; } })();
const wheelPref = () => WHEEL_PREFS.includes(WHEEL_PREF) ? WHEEL_PREF : 'kolo';
const wheelOn = () => wheelPref() !== 'klasika';   // the wheel may come (always, or every other crossword)
function setWheelPref(v) { WHEEL_PREF = v; wheelTurn = 0; try { localStorage.setItem('zg-kolo', v); } catch (e) { /* no storage */ } }
// Oboje: the crosswords take turns, the wheel first; the turn is asked only when a crossword opens
let wheelTurn = 0;
function wheelNext() { const p = wheelPref(); if (p !== 'oboje') return p === 'kolo'; return wheelTurn++ % 2 === 0; }
const isWheel = () => !!(B && B.cw && B.cw.D.style === 'wheel');
// the wheel's Kako se igra: one per kind, since Zaseda and the locks are timed and end differently (a boss's event
// shows the zagovor's, as before)
const wheelTutKind = kind => shortWheel(kind) ? 'kolo-' + kind : 'kolo';

// a word fits the wheel when it needs no letter more often than the wheel has it (Č, Š and Ž are letters of their own)
const letterCounts = w => { const m = new Map(); for (const ch of w) m.set(ch, (m.get(ch) || 0) + 1); return m; };
function fitsWheel(w, have) {
  const m = new Map();
  for (const ch of w) { const n = (m.get(ch) || 0) + 1; if (n > (have.get(ch) || 0)) return false; m.set(ch, n); }
  return true;
}
// grid words are base forms (VESEL, SVILA, GLIVA): without clues an inflected form (ŠOKOM, TRAVI) is guesswork; any real
// word from the wheel still counts as an extra word
const WHEEL_BASE = new Map();
const wheelBase = (min, max) => { const k = min + '-' + max; if (!WHEEL_BASE.has(k)) WHEEL_BASE.set(k, LEX.suggestedWords(min, max).filter(w => LEMMA.get(w) === w)); return WHEEL_BASE.get(k); };
const wheelWords = (letters, L) => { const have = letterCounts(letters); return wheelBase(L.minLen, Math.min(L.maxLen, letters.length)).filter(w => fitsWheel(w, have)); };
// the key word's letters, then common letters (the mesh's bag) up to the wheel's size, about half of them vowels
function wheelLetters(key, n) {
  const out = key ? [...key] : [];
  for (let guard = 0; out.length < n && guard < 400; guard++) {
    const ch = BAG[rnd(BAG.length)], v = out.filter(isVowel).length;
    if (isVowel(ch) ? v >= Math.ceil(n / 2) : out.length - v >= n - 2) continue;
    if (out.filter(x => x === ch).length >= 2) continue;   // no letter three times
    out.push(ch);
  }
  return out;
}
// Hints on every wheel (Game Director, 6 Dec 2026, superseding "no clues" of 24 Nov): the grid shows one numbered list of
// hints, as the typed crosswords do (cwClueList, cwTabs in src/game.js). A grid word's hint is its clue in this Znanje's
// banks, then in any bank, then in the reviewed wheel hints (bank kolo: data/wheel-hints.tsv, rows marked potrjeno, built
// by tools/cluebank.py; the Game Director reviews every hint before it ships). Wheels whose whole grid can be hinted come
// first; until the reviewed hints cover enough words, a grid may keep a word without one, listed as "beseda s kolesa".
// Each Znanje takes hints from its own crossword banks (LEVELS[…].fin and .easy), the wheel's, then easier banks (a
// Knjižni molj wheel may use a Malček clue); never a harder one, so a Malček wheel never borrows a Knjižni molj clue.
let HINTS = null;
const EASIER = { malcek: [], ucenjak: ['malcek'], molj: ['ucenjak', 'malcek'] };
function hintFor(w) {
  if (!HINTS) HINTS = Object.fromEntries(Object.entries(BANKS).map(([b, rows]) => [b, new Map(rows.map(o => [o.a, o.c]))]));
  const W = UP(w), lv = LV(), order = [...new Set([...((lv.fin || {}).banks || []), ...((lv.easy || {}).banks || []), 'kolo', ...(EASIER[S.know] || [])])];
  for (const b of order) { const c = HINTS[b] && HINTS[b].get(W); if (c) return c; }
  return '';
}
// the key word's hint: its theme's (the zagovor), else as a boss's key (bossKeyClue: a theme or a bank)
const keyHint = (th, key) => { const K = UP(key), t = (th.keys || []).find(k => UP(k[0]) === K && k[1]); return t ? t[1] : ((bossKeyClue(key)[0] || [])[1] || hintFor(key)); };
function makeWheel(id, kind = 'finisher', L = WL(kind), opt = {}) {   // opt.keys: the key words to try (a boss's event), opt.title
  const th = opt.keys ? { title: opt.title || 'Kolo črk', keys: opt.keys.map(k => [k]) } : CLUES.themes[id] || { title: 'Zagovor', keys: [] };
  const keys = shuffle(th.keys.map(k => k[0].toLowerCase()).filter(k => [...k].length <= L.letters));
  for (const key of [...keys, null]) {
    const cands = [];
    for (let t = 0; t < 36; t++) {
      const letters = wheelLetters(key, L.letters), words = wheelWords(letters, L).filter(w => w !== key);
      // without a key word the grid starts from a word of 5 letters or more (genCross), so the wheel must spell one
      if (words.length >= L.count + 2 && (key || words.some(w => w.length >= 5))) cands.push({ letters, words, hinted: words.filter(hintFor) });
    }
    if (!cands.length) continue;
    // Znanje picks the band first (Malček the richest third of the letter sets, Učenjak the middle, Knjižni molj the
    // poorest), so easier wheels keep allowing more words; inside the band, letter sets whose whole grid can be hinted
    // come first, then those with the most hinted words; the other letter sets follow in the band's order
    cands.sort((a, b) => a.words.length - b.words.length);
    const n = cands.length, mid = n >> 1, third = Math.max(1, Math.ceil(n / 3));
    const all = L.pick === 'poor' ? cands : L.pick === 'rich' ? [...cands].reverse() : [...cands.slice(mid), ...cands.slice(0, mid).reverse()];
    const band = all.slice(0, third), hintRank = c => (c.hinted.length >= L.count ? 1e3 : 0) + c.hinted.length;
    const order = [...band.map((c, i) => [c, i]).sort((x, y) => hintRank(y[0]) - hintRank(x[0]) || x[1] - y[1]).map(x => x[0]), ...all.slice(third)];
    const main = key ? [UP(key), keyHint(th, key)] : null;
    for (const c of order.slice(0, 8)) {
      // hinted words only when they can fill the grid; otherwise every word, the hinted ones preferred (genCross)
      let D = c.hinted.length >= L.count && (key || c.hinted.some(w => w.length >= 5)) ? genCross(c.hinted.map(w => ({ a: UP(w), c: hintFor(w) })), { main, count: L.count, maxR: 8, maxC: 8 }) : null;
      if (!D || D.entries.length < L.count) D = genCross(c.words.map(w => ({ a: UP(w), c: hintFor(w) })), { main, count: L.count, maxR: 8, maxC: 8 });
      if (D.entries.length < L.count) continue;
      return Object.assign(D, { style: 'wheel', title: th.title, letters: shuffle(c.letters), key, words: c.words.length,
        avail: new Set(c.words.concat(key ? [key] : [])) });
    }
  }
  return null;
}
// letters already shown in the grid (Malček and Učenjak): every word keeps at least two of its letters to find
function wheelSetup(C) {
  C.given = new Set(); C.extra = new Set(); C.sel = []; C.drag = false; C.moved = false;
  const share = WL(C.kind).given, total = C.cells.size;
  for (const key of shuffle([...C.cells.keys()])) {
    if (C.given.size >= Math.round(total * share)) break;
    const ok = C.cells.get(key).ents.every(k => { const e = C.D.entries[k];
      return [...e.answer].filter((_, p) => { const q = cellKey(e, p); return q !== key && !C.given.has(q); }).length >= 2; });
    if (ok) { C.given.add(key); C.fill.set(key, C.cells.get(key).ch); }
  }
}

function renderWheel() {
  const C = B.cw, D = C.D, n = D.letters.length;
  // one short row (Game Director, 27 Nov 2026: save vertical space, no rules repeated): the rules are behind ?, which
  // opens Kako se igra over the puzzle and stops the clock; a gold dot marks it until it has been opened once
  // Zaseda and the locks keep their typed crossword's way out: Preskoči, and Predaj se when there is no clock; a boss's
  // event has none (src/bosses.js)
  const tk = wheelTutKind(C.kind), seen = TUT_SEEN.has(tk), boss = C.kind === 'boss';
  const out = C.kind === 'finisher'
    ? h('button', { class: 'wx', type: 'button', 'aria-label': 'Prekliči zagovor (moč ostane)', title: 'Prekliči zagovor — moč ostane', onclick: () => { closeCrossword(); fb('Zagovor prekinjen — moč ostane shranjena.', 'warn'); } }, '✕')
    : C.kind === 'ambush' ? h('button', { class: 'btn small wout', type: 'button', title: 'Preskoči zasedo — bitka se začne v mreži črk', onclick: () => cwFail() }, 'Preskoči')
    : C.kind === 'lock' && C.timer === Infinity ? h('button', { class: 'btn small wout', type: 'button', title: 'Predaj se — nasprotnik udari z vso močjo', onclick: () => cwFail() }, 'Predaj se') : null;
  UI.puzzle.append(h('div', { class: 'whead' }, h('span', { class: 'k ' + C.kind }, CW_LABEL[C.kind]), h('b', {}, D.title), h('span', { class: 'grow' }),
    h('button', { class: 'wq' + (seen ? '' : ' new'), type: 'button', 'aria-label': 'Kako se igra kolo črk', title: 'Kako se igra', onclick: () => { showTut(tk, true); wheelPaint(); } }, '?'),
    out));
  // a boss's event: its health bars, the time, the next blow and the party's health over the wheel (its own clock, so
  // no timer bar); Zaseda and the locks: the red timer bar of their typed crossword
  UI.cwTimer = null;
  UI.bossStrip = boss ? h('div', { class: 'bossstrip', 'aria-live': 'off' }) : null;
  if (boss) UI.puzzle.append(UI.bossStrip);
  else if (C.timer !== Infinity) UI.puzzle.append(h('div', { class: 'timer' }, h('i', { ref: el => UI.cwTimer = el, style: { width: clamp(100 * C.timer / C.timerMax, 0, 100) + '%' } })));
  C.cellEls = new Map();
  // a computer (Game Director, 6 Dec 2026): the keyboard comes first. The crossword is large on the left (its cells sized
  // to the room it has, game.css); the word being typed, a smaller wheel for the mouse and the help stand on its right
  const wide = !S.mobile;
  const grid = h('div', { class: 'cwgrid wgrid', style: { 'grid-template-columns': `repeat(${D.cols}, var(--cell))`, '--gc': D.cols, '--gr': D.rows } });
  for (let r = 0; r < D.rows; r++) for (let c = 0; c < D.cols; c++) {
    const key = r + ',' + c;
    if (!C.cells.has(key)) { grid.append(h('div', { class: 'cell void' })); continue; }
    const el = h('div', { class: 'cell' }, h('b', {})); C.cellEls.set(key, el); grid.append(el);
  }
  // the numbered hints left of the grid and a tab with the number beside each word, as on the typed crosswords
  const list = cwClueList(C, null);
  cwTabs(C, grid);
  // the letters on a circle: their centres in % of the wheel, where the line between them is drawn too
  C.pos = D.letters.map((_, i) => { const a = 2 * Math.PI * i / n - Math.PI / 2; return [50 + 36 * Math.cos(a), 50 + 36 * Math.sin(a)]; });
  C.wlEls = D.letters.map((ch, i) => h('span', { class: 'wl', style: { left: C.pos[i][0] + '%', top: C.pos[i][1] + '%' } }, UP(ch)));
  C.line = svgEl('polyline', { fill: 'none', stroke: 'var(--gold)', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .75 });
  const svg = svgEl('svg', { class: 'wlines', viewBox: '0 0 100 100', preserveAspectRatio: 'none' }); svg.append(C.line);
  C.wheel = h('div', { class: 'wheel', role: 'group', 'aria-label': 'Kolo črk' }, svg, ...C.wlEls,
    h('button', { class: 'wshuffle', title: 'Premešaj črke (presledek)', 'aria-label': 'Premešaj črke', onpointerdown: e => e.stopPropagation(), onclick: wheelShuffle }, '⟳'));
  wheelPointer(C);
  // on a computer the word stands in a field that asks for the keyboard while it is empty (game.css: data-ph)
  C.wordEl = h('div', { class: 'wword', 'aria-live': 'polite', 'data-ph': wide ? 'Tipkaj besedo in pritisni Enter' : null });
  C.revTxt = h('span');
  C.revBtn = C.reveals > 0 ? h('button', { class: 'btn small wrev', title: 'Razkrij črko (?): pokaže eno črko v križanki; beseda z njo udari s pol moči', onclick: wheelReveal },
    C.revTxt, wide ? [' ', h('kbd', {}, '?')] : null) : null;
  C.extraEl = h('span', { class: 'wextra muted' });
  // a tapped word goes out with a second tap on its last letter (Game Director, 6 Dec 2026) or with Pošlji, and ⌫ takes
  // its last letter off (30 Nov 2026, as in the mesh); the two buttons take the count's place while letters are tapped,
  // so the row stays one row and a drag never shows them
  C.backBtn = h('button', { class: 'btn clr back', type: 'button', 'aria-label': 'Briši zadnjo črko', title: 'Briši zadnjo črko (Backspace)', onclick: wheelBack }, '⌫');
  C.sendBtn = h('button', { class: 'btn primary small send', type: 'button', title: 'Pošlji besedo (Enter)', onclick: () => wheelSubmit() }, 'Pošlji');
  C.tapEl = h('span', { class: 'wtap' }, C.backBtn, C.sendBtn);
  // the word being made sits between Razkrij črko and the count (or ⌫ and Pošlji), in one row over the wheel. On a
  // computer three columns (Game Director, 7 Dec 2026): the numbered hints, the crossword large in the middle, and the
  // word typed in a field over a smaller wheel, with Razkrij črko and the count under it
  const gw = h('div', { class: 'wgridwrap' }, grid);
  if (wide) UI.puzzle.append(h('div', { class: 'wbody wide' }, list, gw,
    h('div', { class: 'wside' }, h('div', { class: 'wfield' }, C.wordEl, C.tapEl), C.wheel, h('div', { class: 'wfoot' }, C.revBtn || h('span'), C.extraEl))));
  else {
    const top = h('div', { class: 'cwbody wtop' }, gw, list);
    UI.puzzle.append(h('div', { class: 'wbody' }, top, h('div', { class: 'wrow' }, C.revBtn || h('span'), C.wordEl, h('span', { class: 'wend' }, C.extraEl, C.tapEl)), C.wheel));
    cwFit(C, top, grid);
  }
  C.wide = wide;
  if (B.paused) UI.puzzle.append(h('div', { class: 'pausebanner' }, h('div', {}, 'Premor — ', h('button', { class: 'btn', onclick: togglePause }, 'Nadaljuj'))));
  wheelPaint();
}
function wheelPaint() {
  const C = B && B.cw; if (!C || !C.cellEls || C.D.style !== 'wheel') return;
  const mainKeys = new Set(); C.D.entries.forEach(e => { if (e.main) [...e.answer].forEach((_, p) => mainKeys.add(cellKey(e, p))); });
  for (const [key, el] of C.cellEls) {
    const ok = C.locked.has(key), shown = C.fill.get(key) || '';
    el.className = 'cell' + (ok ? ' ok' : C.revealed.has(key) ? ' rev' : C.given.has(key) ? ' given' : '') + (C.flash.has(key) ? ' flash' : '') + (mainKeys.has(key) ? ' main' : '');
    el.querySelector('b').textContent = shown;
  }
  C.wlEls.forEach((el, i) => { el.textContent = UP(C.D.letters[i]); el.classList.toggle('on', C.sel.includes(i)); });
  const pts = C.sel.map(i => C.pos[i]); if (C.drag && C.pt && pts.length) pts.push(C.pt);
  C.line.setAttribute('points', pts.map(p => p.join(',')).join(' '));
  // a new word started: the last word's message gives way at once, so letters typed quickly after it show (6 Dec 2026)
  if (C.sel.length && C.wordEl.classList.contains('said')) { clearTimeout(C.sayT); C.wordEl.className = 'wword'; }
  if (!C.wordEl.classList.contains('said')) {
    C.wordEl.textContent = UP(C.sel.map(i => C.D.letters[i]).join(''));
    // a timed wheel says in a few words what it wants while nothing is being made (the rules are behind ?)
    if (!C.sel.length && shortWheel(C.kind)) C.wordEl.append(h('span', { class: 'ph' }, C.kind === 'ambush' ? 'vsaka beseda je udarec'
      : C.D.entries.some(e => e.main) ? 'zlata beseda te reši takoj' : 'reši križanko, da se rešiš'));
  }
  if (C.revBtn) { C.revTxt.textContent = `Razkrij · ${C.reveals}`; C.revBtn.disabled = C.reveals <= 0; }
  if (C.clueEls) C.clueEls.forEach((el, k) => el.classList.toggle('ok', C.solved.has(k)));
  cwTabsPaint(C, -1);
  if (C.kind === 'boss') bossStrip();
  if (!C.sel.length) C.tapped = false;
  const tapping = C.sel.length > 0 && C.tapped && !(C.drag && C.moved);
  // a computer types its letters, so ⌫ and Pošlji show while there is a word (typed, tapped or not yet sent); the count
  // has a row of its own there and never gives way
  const wordUp = C.wide ? C.sel.length > 0 && !(C.drag && C.moved) : tapping;
  C.tapEl.hidden = !wordUp; C.extraEl.hidden = !C.wide && tapping; C.sendBtn.disabled = C.sel.length < 2;
  C.extraEl.textContent = `še ${C.D.entries.length - C.solved.size}` + (C.extra.size ? ` · +${C.extra.size}` : '');
  C.extraEl.title = `Besed v križanki še: ${C.D.entries.length - C.solved.size}` + (C.extra.size ? `; dodatnih besed: ${C.extra.size}` : '');
  const q = UI.puzzle.querySelector('.wq'); if (q) q.classList.toggle('new', !TUT_SEEN.has(wheelTutKind(C.kind)));
}
// drag over the letters (the line follows the finger) and let go to send; going back to the letter before the last takes
// the last one off. Or tap them one by one, as in the mesh (progression-design §11.5): the last letter again sends the
// word (Game Director, 6 Dec 2026, back from 30 Nov when it took the letter off; ⌫ does that now), Pošlji sends too, the
// first letter again clears the word (it wins when the word is one letter), one in between goes back to it. What a tap
// does is decided when the finger lifts (tapOn), so a drag from there is still a drag; any change under the moving finger
// (even sliding back a letter) means it was not a tap.
function wheelPointer(C) {
  let tapOn = null;
  const W = C.wheel;
  const at = e => { const r = W.getBoundingClientRect(); return [100 * (e.clientX - r.left) / r.width, 100 * (e.clientY - r.top) / r.height]; };
  const hit = p => C.pos.findIndex(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 11);
  W.addEventListener('pointerdown', e => {
    if (B.cw !== C || B.paused) return;
    const p = at(e), i = hit(p); if (i < 0) return;
    e.preventDefault(); try { W.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ }
    tapOn = null;
    if (C.sel.length && !C.drag) {   // tapping on: the first letter again clears, the last again sends (on lift)
      const j = C.sel.indexOf(i);
      if (j === 0) { tapOn = 'clear'; C.sel = [i]; }   // a drag from here starts the word again
      else if (j === C.sel.length - 1) tapOn = 'send';
      else if (j > 0) C.sel = C.sel.slice(0, j + 1); else C.sel.push(i);
    } else C.sel = [i];
    C.drag = true; C.moved = false; C.pt = p; sfx('sel', { rate: 1.2, vol: .4 }); wheelPaint();
  });
  W.addEventListener('pointermove', e => {
    if (!C.drag || B.cw !== C) return;
    C.pt = at(e); const i = hit(C.pt);
    if (i >= 0 && i !== C.sel[C.sel.length - 1]) {
      if (i === C.sel[C.sel.length - 2]) { C.sel.pop(); tapOn = null; }
      else if (!C.sel.includes(i)) { C.sel.push(i); C.moved = true; tapOn = null; sfx('sel', { rate: 1.2 + C.sel.length * .08, vol: .4 }); }
    }
    wheelPaint();
  });
  const up = () => {
    if (!C.drag || B.cw !== C) return; C.drag = false; C.pt = null;
    if (C.moved || tapOn === 'send') { tapOn = null; wheelSubmit(); return; }
    if (tapOn === 'clear') C.sel = [];
    C.tapped = C.sel.length > 0; tapOn = null; wheelPaint();
  };
  W.addEventListener('pointerup', up);
  W.addEventListener('pointercancel', () => { if (tapOn === 'send') tapOn = null; up(); });   // a cancelled touch sends nothing it was not already sending
}
function wheelSay(text, kind) {
  const C = B.cw; if (!C || !C.wordEl) return;
  C.wordEl.textContent = text; C.wordEl.className = 'wword said ' + kind;
  clearTimeout(C.sayT); C.sayT = setTimeout(() => { if (C.wordEl) { C.wordEl.className = 'wword'; wheelPaint(); } }, 1300);
}
function wheelSubmit() {
  const C = B && B.cw; if (!C || C.D.style !== 'wheel') return;
  const w = C.sel.map(i => C.D.letters[i]).join(''); C.sel = []; C.drag = false; C.pt = null;
  if ([...w].length < 2) { wheelPaint(); return; }
  bossEventSent();   // Mirni način: a boss strikes after every third word sent in its event (src/bosses.js)
  if (B.cw !== C) return;
  const k = C.D.entries.findIndex((e, k) => !C.solved.has(k) && e.answer.toLowerCase() === w);
  if (k >= 0) { wheelSolve(k); return; }
  if (C.D.entries.some((e, k) => C.solved.has(k) && e.answer.toLowerCase() === w)) { wheelSay(`${UP(w)} — že najdena`, 'warn'); sfx('bad'); wheelPaint(); return; }
  if ([...w].length >= MINW() && (C.D.avail.has(w) || WORDS.has(w))) {
    if (C.extra.has(w)) { wheelSay(`${UP(w)} — že najdena`, 'warn'); wheelPaint(); return; }
    C.extra.add(w);
    const t = cwTarget(), d = t ? damageEnemy(t, [...w].length * lvlMult(), { event: C.kind === 'boss' }) : 0;   // a weak hit, about a three-letter mesh word
    wheelSay(`${UP(w)} — dodatna beseda` + (d ? `, −${d}` : ''), 'ok'); sfx('sel', { rate: 1.6 });
    renderEnemies(); if (B.cw === C) wheelPaint(); checkEnd(); return;
  }
  wheelSay(`${UP(w)} ni v križanki`, 'bad'); sfx('bad'); wheelPaint();
}
function wheelSolve(k) {
  const C = B.cw, e = C.D.entries[k], keys = [...e.answer].map((_, p) => cellKey(e, p));
  const hidden = keys.filter(key => !C.locked.has(key) && !C.given.has(key) && !C.revealed.has(key)).length;
  const aided = keys.some(key => C.revealed.has(key) && !C.locked.has(key));
  C.solved.add(k);
  keys.forEach((key, p) => { C.locked.add(key); C.fill.set(key, e.answer[p].toLowerCase()); C.flash.add(key); });
  setTimeout(() => { keys.forEach(key => C.flash.delete(key)); if (B && B.cw === C) wheelPaint(); }, 700);
  sfx('sel', { rate: 1.5 });
  // a lock's key word (URŠKA, ZMAJ) is its geslo: found, it frees the party at once, stronger the less of it was shown,
  // as guessing the typed crossword's geslo does
  if (e.main && C.kind === 'lock') { cwEntrySolved({ ...e, geslo: true }, hidden, aided); if (B.cw === C) cwComplete(); return; }
  cwEntrySolved(e, hidden, aided);
  if (B.cw !== C) return;   // that hit ended the battle
  if (C.solved.size === C.D.entries.length) { cwComplete(); return; }
  wheelSay(`${UP(e.answer)} — napad!`, 'ok'); wheelPaint();
}
function wheelReveal() {
  const C = B && B.cw; if (!C || C.D.style !== 'wheel' || C.reveals <= 0) return;
  const open = [...C.cells.keys()].filter(k => !C.locked.has(k) && !C.given.has(k) && !C.revealed.has(k));
  if (!open.length) return;
  const k = pick(open); C.fill.set(k, C.cells.get(k).ch); C.revealed.add(k); C.reveals--;
  sfx('sel', { rate: .8, vol: .5 }); wheelPaint();
}
function wheelShuffle() {
  const C = B && B.cw; if (!C || C.D.style !== 'wheel') return;
  const before = C.D.letters.join('');
  for (let t = 0; t < 6 && C.D.letters.join('') === before; t++) C.D.letters = shuffle(C.D.letters);
  C.sel = []; sfx('sel', { rate: .9, vol: .5 }); wheelPaint();
}
// a computer's keys: a letter takes the first free one of it on the wheel, Backspace the last, Delete the whole word,
// Enter sends, the space bar shuffles and ? shows a letter
function wheelKey(e) {
  const C = B.cw, k = e.key;
  if (k === 'Enter') { e.preventDefault(); wheelSubmit(); return; }
  if (k === 'Backspace') { e.preventDefault(); wheelBack(); return; }
  if (k === ' ') { e.preventDefault(); wheelShuffle(); return; }
  if (k === '?') { e.preventDefault(); wheelReveal(); return; }
  const ch = letterKey(e); if (!ch) return;
  e.preventDefault();
  const i = C.D.letters.findIndex((x, j) => letterEq(x, ch) && !C.sel.includes(j));
  if (i >= 0) { C.sel.push(i); C.drag = false; C.tapped = true; sfx('sel', { rate: 1.2, vol: .4 }); wheelPaint(); } else wheelSay(`${UP(ch)} ni na kolesu`, 'bad');
}
function wheelBack() { const C = B && B.cw; if (!C || C.D.style !== 'wheel') return; C.sel.pop(); wheelPaint(); }
// Delete clears the whole word, as it does in the mesh (a computer's keys, 6 Dec 2026)
function wheelClear() { const C = B && B.cw; if (!C || C.D.style !== 'wheel') return; C.sel = []; C.drag = false; C.pt = null; wheelPaint(); }
