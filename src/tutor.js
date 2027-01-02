// ============================================================ Kako se igra, shown instead of told
// Game Director, 30 Dec 2026: "Instead of showing a wall of text and images hidden behind a scroll, we should actually
// show an animation of how the puzzles are actually being solved." Every way to play a puzzle is a scene of its own in a
// small carousel: a finger drags or presses on a phone; on a computer it is a cursor, and one more scene shows the
// keyboard. One short line stands under each scene. src/playtest.js (showTut) and src/menu.js (Kako igrati) use it.
// 2 Jan 2027: the page is a film to watch. It starts by itself and goes on from scene to scene, round and round; under it
// stand only dots and two arrows, and a scene scrolls in from the side as the one before it scrolls out.
//
// A scene is { tab, line, run }; tab is its name for a screen reader (the dot's label). run(P) builds its picture from the real game pieces, puts it on the stage (P.mount) and
// plays it once; the player runs it again from an empty stage, so a scene never has to tidy up after itself.
// With "reduce motion" nothing moves: the scene jumps to its telling moment (P.peak), the letters numbered in order.
const SHOW_STOP = { stop: true };
const lessMotion = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

const POINTERS = {
  // the fingertip and the arrow's tip are at 0,0 of the picture (src/game.css, .ptr)
  finger: ['0 0 40 52', 'M13 21V6.5a4.5 4.5 0 0 1 9 0V19l10.2 2.2a6 6 0 0 1 4.7 6.7l-1.5 11.6A11 11 0 0 1 24.5 49h-4a11 11 0 0 1-8.7-4.3L3.2 33.3a4 4 0 0 1 6-5.3L13 31.500Z'],
  mouse: ['-2 -2 26 34', 'M0 0v24l6.2-5.6 4.2 9.6 4.6-2-4.2-9.4h8.4Z'],
};

// scenes: the scenes in order. The film goes on to the next one by itself, and after the last one to the first; an arrow or
// a dot moves it to another scene, and it goes on from there. One scene alone repeats.
const SHOW_SLIDE = 450;   // ms, as in src/game.css (.show-stage.in, .out)
function showPlayer(scenes, { swipe = false } = {}) {
  const still = lessMotion(), touch = S.mobile, many = scenes.length > 1;
  let idx = 0, paused = false, on = false, turn = 0, dots = [], box, stage, line, pauseB;
  const newStage = () => h('div', { class: 'show-stage' + (still ? ' still' : ''), 'aria-hidden': 'true' });

  function stageHand(id) {
    const here = stage, alive = () => on && id === turn && here.isConnected;
    const [box, d] = POINTERS[touch ? 'finger' : 'mouse'], svg = svgEl('svg', { viewBox: box, 'aria-hidden': 'true' });
    svg.append(svgEl('path', { d }));
    const ptr = h('div', { class: 'ptr ' + (touch ? 'finger' : 'mouse'), hidden: true }, h('i', { class: 'ring' }), svg);
    const P = { touch, still, stage: here, ptr,
      mount: (...kids) => { here.replaceChildren(h('div', { class: 'sc' }, kids), ptr); },
      // a pause that stands still while the player has paused the film, and ends the scene when it leaves the stage
      wait: ms => still ? (alive() ? Promise.resolve() : Promise.reject(SHOW_STOP)) : new Promise((res, rej) => {
        let left = ms, last = performance.now();
        (function f(t) {
          if (!alive()) return rej(SHOW_STOP);
          if (!paused && !document.hidden) left -= clamp(t - last, 0, 100);
          last = t;
          if (left <= 0) res(); else requestAnimationFrame(f);
        })(last);
      }),
      // the pointer glides to the middle of an element
      async to(el, ms = 420) {
        const s = here.getBoundingClientRect(), r = el.getBoundingClientRect(), k = (here.offsetWidth && s.width / here.offsetWidth) || 1;
        const x = (r.left - s.left + r.width / 2) / k, y = (r.top - s.top + r.height / 2) / k;
        if (ptr.hidden) { ptr.hidden = false; ptr.style.transition = 'none'; ptr.style.transform = `translate(${x + 60}px, ${y + 70}px)`; void ptr.offsetWidth; }
        ptr.style.transition = still ? 'none' : `transform ${ms}ms cubic-bezier(.4, .1, .3, 1)`;
        ptr.style.transform = `translate(${x}px, ${y}px)`;
        await P.wait(ms);
      },
      press() { ptr.classList.add('down'); }, release() { ptr.classList.remove('down'); },
      async click(el, then) { await P.to(el); P.press(); if (then) then(); await P.wait(170); P.release(); await P.wait(90); },
      leave() { ptr.hidden = true; },
      peak: () => still ? Promise.reject(SHOW_STOP) : Promise.resolve(),
    };
    return P;
  }
  async function play() {
    const id = ++turn;
    try {
      for (;;) {
        await scenes[idx].run(stageHand(id));
        if (still) return;
        await stageHand(id).wait(1000);
        if (many) { set(idx + 1, 1); return; }
      }
    } catch (e) { if (e !== SHOW_STOP) throw e; }
  }
  // way: 1 the new scene comes from the right, -1 from the left, 0 it is simply there. Past the last scene comes the first.
  function set(i, way = 0) {
    idx = (i + scenes.length) % scenes.length;
    dots.forEach((t, k) => t.setAttribute('aria-current', k === idx ? 'true' : 'false'));
    line.replaceChildren(...[scenes[idx].line].flat(Infinity).filter(x => x != null).map(x => x.nodeType ? x.cloneNode(true) : document.createTextNode(x)));
    if (way && !still && on) {
      box.querySelectorAll('.show-stage.out').forEach(e => e.remove());
      const old = stage; stage = newStage(); [old, stage].forEach(e => e.style.setProperty('--way', way));
      old.classList.remove('in'); old.classList.add('out'); stage.classList.add('in'); box.prepend(stage);
      setTimeout(() => old.remove(), SHOW_SLIDE);
    }
    if (on) play();
  }
  function setPaused(v) {
    paused = v; el.classList.toggle('paused', v);
    if (pauseB) { pauseB.textContent = v ? '▶' : '❚❚'; pauseB.setAttribute('aria-label', v ? 'Predvajaj prikaz' : 'Ustavi prikaz'); }
  }
  const take = (i, way = Math.sign(i - idx)) => { setPaused(false); if (i !== idx || still) sfx('sel', { rate: 1.1, vol: .5 }); set(i, way); };
  const step = d => { if (many) take(idx + d, d); };
  const arrow = (d, name) => h('button', { class: 'show-arrow', type: 'button', 'aria-label': name, onclick: () => step(d) }, (() => { const s = svgEl('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }); s.append(svgEl('path', { d: d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7' })); return s; })());
  const el = h('div', { class: 'show' + (swipe ? ' swipe' : ''), role: 'group', 'aria-roledescription': 'vrtiljak', 'aria-label': 'Prikaz igranja' },
    h('div', { class: 'show-box', ref: e => box = e }, stage = newStage(),
      still ? null : h('button', { class: 'show-pause', type: 'button', ref: b => pauseB = b, onclick: () => setPaused(!paused) })),
    h('p', { class: 'show-line', 'aria-hidden': 'true', ref: e => line = e }),
    many ? h('div', { class: 'show-nav' }, arrow(-1, 'Prejšnji prikaz'),
      h('div', { class: 'show-dots', role: 'group', 'aria-label': 'Prikazi' }, scenes.map((s, k) =>
        h('button', { class: 'show-dot', type: 'button', 'aria-label': `${s.tab}, ${k + 1} od ${scenes.length}`, ref: b => dots.push(b), onclick: () => take(k) }))),
      arrow(1, 'Naslednji prikaz')) : null,
    // what the scenes show, in words, for whoever cannot see them
    h('ol', { class: 'sr-only show-said' }, scenes.map(s => h('li', {}, [s.line].flat(Infinity).map(x => x && x.nodeType ? x.cloneNode(true) : x)))));
  setPaused(false); set(0);
  // swipe between scenes on a touch screen (not in Kako igrati, whose own carousel takes the swipe)
  if (swipe) {
    let x0 = null;
    el.addEventListener('pointerdown', e => { x0 = e.clientX; });
    el.addEventListener('pointerup', e => { const d = x0 == null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 45) step(d < 0 ? 1 : -1); });
  }
  return { el, step, take, start() { if (!on) { on = true; requestAnimationFrame(() => { if (on) play(); }); } }, stop() { on = false; turn++; }, get idx() { return idx; }, get on() { return on; } };
}

// ------------------------------------------------------------ the pieces on the stage
const showHow = () => S.mobile ? ['drag', 'tap'] : ['drag', 'tap', 'type'];
const HOW_TAB = () => ({ drag: 'Vleci', tap: S.mobile ? 'Pritiskaj' : 'Klikaj', type: 'Tipkaj' });

// letters in rows with the line that joins the picked ones; own: { index: party slot }, the heroes' colours
const TILE_U = 100, GAP_U = 14;
function showBoard(rows, own = {}) {
  const cols = rows[0].length, W = n => n * (TILE_U + GAP_U) - GAP_U, svg = svgEl('svg', { class: 'pathsvg', viewBox: `0 0 ${W(cols)} ${W(rows.length)}` });
  const letters = [...rows.join('')], tiles = letters.map(ch => h('div', { class: 'tile' }, h('span', { class: 'ini' }), h('b', {}, ch)));
  const paint = (i, k) => { tiles[i].classList.toggle('own', k != null); tiles[i].style.setProperty('--c', k == null ? 'transparent' : ownC(k)); $('.ini', tiles[i]).textContent = k == null ? '' : SHOW_HEROES[k].ini; };
  letters.forEach((_, i) => paint(i, own[i]));
  const el = h('div', { class: 'sh-board', style: { '--cols': cols, '--rows': rows.length } }, tiles, svg);
  return { el, tiles, paint,
    pick(path, valid) {
      tiles.forEach((t, i) => { const n = path.indexOf(i); t.classList.toggle('sel', n >= 0); t.classList.toggle('valid', !!valid && n >= 0); t.dataset.n = n >= 0 ? n + 1 : ''; });
      const at = i => `${(i % cols) * (TILE_U + GAP_U) + TILE_U / 2},${Math.floor(i / cols) * (TILE_U + GAP_U) + TILE_U / 2}`;
      svg.replaceChildren(...(path.length > 1 ? [svgEl('polyline', { points: path.map(at).join(' '), class: valid ? 'ok' : '' })] : []));
    },
    // the played letters fall out and new ones take their places, as in a battle
    refill(path, next, own2 = {}) { path.forEach((i, k) => { if (next) { $('b', tiles[i]).textContent = next[k]; paint(i, own2[i]); } tiles[i].classList.remove('pop'); void tiles[i].offsetWidth; tiles[i].classList.add('pop'); }); },
  };
}
// the word being put together, and Pošlji
function showWord(send = true) {
  const word = h('div', { class: 'word' }), btn = send ? h('span', { class: 'btn send' }, 'Pošlji') : null;
  return { el: h('div', { class: 'sh-word' }, word, btn), btn,
    set(w, valid) { word.replaceChildren(...[...w].map(ch => h('span', { class: 'lt' }, ch))); word.classList.toggle('valid', !!valid); if (btn) btn.classList.toggle('ready', !!valid); } };
}
// who strikes whom: heroes on the left, an opponent on the right
const SHOW_HEROES = [ROSTER.krpan, ROSTER.kresnik];
function showDuel(heroes = 1, foe = 'skrat', bar) {
  const sp = key => h('i', { class: 'sh-sp', style: { 'background-image': `url(${SPRITES[key]})` } });
  const hs = SHOW_HEROES.slice(0, heroes).map((hr, k) => h('div', { class: 'sh-hero', style: { '--c': ownC(k) } }, h('em'), sp(hr.id)));
  let hp = 100, fill;
  const f = h('div', { class: 'sh-foe' }, sp(foe), bar || h('div', { class: 'hpbar' }, h('i', { ref: e => fill = e, style: { width: '100%' } })));
  const el = h('div', { class: 'sh-duel' }, h('div', { class: 'sh-party' }, hs), f), kick = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  return { el, foe: f, heroes: hs,
    async strike(P, ks, loss) {
      ks.forEach(k => hs[k].classList.add('atk')); await P.wait(170);
      f.style.setProperty('--hit', String(0.7 + loss / 60)); kick(f, 'struck'); hp = Math.max(0, hp - loss); if (fill) fill.style.width = hp + '%';
      await P.peak(); await P.wait(430); ks.forEach(k => hs[k].classList.remove('atk'));
    },
    async strikeBack(P) { f.classList.add('atk'); await P.wait(190); hs.forEach(e => kick(e, 'hurt')); await P.peak(); await P.wait(520); f.classList.remove('atk'); } };
}
// the keys that are pressed, one after another; end: the last one ('Enter', 'presledek')
function showKeys(word, end = 'Enter') {
  const ks = [...word].map(ch => keycap(UP(ch))), e = end ? keycap(end) : null;
  return { el: h('div', { class: 'sh-keys' }, ks, e), keys: ks, end: e };
}
async function hitKey(P, k) { k.classList.add('down'); await P.wait(140); k.classList.remove('down'); }
// the phone's own keyboard (src/mobile.js), for the križanka and the rock slide
function showPad() {
  const at = {};
  const el = h('div', { class: 'sh-pad' }, VK_ROWS.map(r => h('div', {}, [...r].map(ch => at[ch] = h('span', {}, ch)))));
  return { el, at };
}
// One word, one way: drag across `els`, press them one by one, or press keys. step(n) after each letter, n = how many.
async function showSpell(P, how, els, step, end) {
  if (how === 'type') { for (let i = 0; i < els.length; i++) { step(i + 1); await hitKey(P, els[i]); await P.wait(90); } await P.wait(260); if (end) await hitKey(P, end); return; }
  if (how === 'drag') {
    await P.to(els[0], 520); P.press(); step(1); await P.wait(200);
    for (let i = 1; i < els.length; i++) { await P.to(els[i], 300); step(i + 1); }
    await P.wait(220); P.release(); await P.wait(120); return;
  }
  for (let i = 0; i < els.length; i++) await P.click(els[i], () => step(i + 1));
  if (end) await P.click(end);
}
const showTimer = () => { const i = h('i', { style: { width: '100%' } }); return { el: h('div', { class: 'timer sh-timer' }, i), run(P, ms, to = 0) { void i.offsetWidth; i.style.transition = P.still ? 'none' : `width ${ms}ms linear`; i.style.width = to + '%'; } }; };

// ------------------------------------------------------------ Mreža črk
// Game Director, 31 Dec 2026: the first example is pressed and has the golden frame, the second is dragged and has none, the
// third is the zagovor. A word's coloured letters light up with their heroes before the blow, so the colours need no scene.
// hint: JUNAKI, its first letters framed. drag: VODA, then ZVEZDA on the letters that fall in after it.
const SHOW_MESH = {
  hint: { rows: ['junar', 'sovek', 'lpdim'], own: { 1: 0, 2: 1, 9: 0 }, path: [0, 1, 2, 3, 9, 13], word: 'junaki' },
  rows: ['zvore', 'uadza', 'mstdč'], own: { 7: 0, 13: 0 }, one: [1, 2, 7, 6], fall: 'renv', two: [0, 6, 2, 8, 13, 9],   // then: Z R E R E / U V N Z A / M S T D Č
};
async function showMeshWord(P, how, b, w, keys, path, word) {
  await showSpell(P, how, how === 'type' ? keys.keys : path.map(i => b.tiles[i]), n => { const ok = n === path.length; b.pick(path.slice(0, n), ok); w.set(word.slice(0, n), ok); }, how === 'type' ? keys.end : how === 'tap' ? w.btn : null);
}
// the word's coloured letters call their heroes, and those heroes strike
async function showCall(P, b, d, path, ks, loss) {
  const on = v => { path.forEach(i => b.tiles[i].classList.toggle('call', v && b.tiles[i].classList.contains('own'))); ks.forEach(k => d.heroes[k].classList.toggle('call', v)); };
  on(true); await P.wait(420); await d.strike(P, ks, loss); on(false); b.pick([]);
}
const sceneMesh = (how, frame) => async P => {
  const M = SHOW_MESH, H = M.hint, one = how !== 'drag', b = one ? showBoard(H.rows, H.own) : showBoard(M.rows, M.own), w = showWord(), d = showDuel(2), keys = how === 'type' ? showKeys(H.word) : null;
  P.mount(h('div', { class: 'sh-main' }, w.el, b.el, keys && keys.el), d.el);
  if (one) {
    const gf = frame ? goldFrame(H.path.slice(0, frame), 5, 3, H.path[frame]) : null;
    if (gf) { b.el.append(gf); await P.wait(1100); } else await P.wait(500);
    await showMeshWord(P, how, b, w, keys, H.path, H.word);
    if (gf && !P.still) gf.remove();
    await showCall(P, b, d, H.path, [0, 1], 62); w.set(''); b.refill(H.path); P.leave(); await P.wait(500); return;
  }
  await P.wait(500);
  if (!P.still) {
    await showMeshWord(P, how, b, w, null, M.one, 'voda');
    await showCall(P, b, d, M.one, [0], 22); w.set('');
  }
  b.refill(M.one, M.fall, { 6: 1 }); await P.wait(450);
  await showMeshWord(P, how, b, w, null, M.two, 'zvezda');
  await showCall(P, b, d, M.two, [0, 1], 62); w.set(''); b.refill(M.two); P.leave(); await P.wait(300);
};
// the full button is pressed, the letter circle opens, and the crossword fills: one word dragged, the other pressed
async function sceneZagovor(P) {
  const fill = h('i', { style: { width: '70%' } }), meter = h('div', { class: 'meter' }, fill), btn = h('span', { class: 'btn' }, 'Izreci zagovor'), d = showDuel(1);
  const { K, g, wh, w } = wheelStage(P), main = h('div', { class: 'sh-main sh-zag' }, meter, btn);
  P.mount(main, d.el);
  await P.wait(500); fill.style.width = '100%'; await P.wait(450); meter.classList.add('full'); btn.classList.add('primary'); await P.wait(350);
  await P.click(btn, () => btn.classList.add('down'));
  main.className = 'sh-main sh-kolo sh-open'; main.replaceChildren(g.el, h('div', { class: 'sh-side' }, w.el, wh.el)); await P.wait(600);
  const go = async (how, sel, word, cells) => {
    await showSpell(P, how, sel.map(i => wh.ls[i]), n => { wh.pick(sel.slice(0, n)); w.set(word.slice(0, n), n === word.length); }, how === 'tap' ? w.btn : null);
    for (let i = 0; i < cells.length; i++) { g.put(cells[i], word[i], 'ok'); await P.wait(70); }
    await P.wait(200);
  };
  await go('drag', K.lev, 'lev', K.down); wh.pick([]); w.set(''); await P.wait(250);
  await go('tap', K.vesel, 'vesel', K.across); P.leave();
  await d.strike(P, [0], 85); wh.pick([]); w.set(''); await P.wait(500);
}

// ------------------------------------------------------------ Kolo črk
function showWheel(letters) {
  const n = letters.length, pos = [...letters].map((_, i) => { const a = 2 * Math.PI * i / n - Math.PI / 2; return [50 + 36 * Math.cos(a), 50 + 36 * Math.sin(a)]; });
  const svg = svgEl('svg', { class: 'wlines', viewBox: '0 0 100 100' }), ls = [...letters].map((ch, i) => h('span', { class: 'wl', style: { left: pos[i][0] + '%', top: pos[i][1] + '%' } }, UP(ch)));
  return { el: h('div', { class: 'wheel mini' }, svg, ls), ls,
    pick(sel) { ls.forEach((l, i) => { const k = sel.indexOf(i); l.classList.toggle('on', k >= 0); l.dataset.n = k >= 0 ? k + 1 : ''; });
      svg.replaceChildren(...(sel.length > 1 ? [svgEl('polyline', { points: sel.map(i => pos[i].join(',')).join(' ') })] : [])); } };
}
// a small crossword: rows of letters ('.' empty), each cell found by "row,col"; tabs: the numbers beside the words
function showGrid(rows, tabs = []) {
  const at = {}, cells = rows.flatMap((row, r) => [...row].map((ch, c) => ch === '.' ? h('div', { class: 'cell void' }) : (at[r + ',' + c] = h('div', { class: 'cell' }, h('b')))));
  const ts = tabs.map(([n, dir, r, c]) => h('i', { class: `cwtab ${dir === 'A' ? 'a' : 'd'}`, style: { '--r': r, '--c': c } }, String(n), h('s', {}, dir === 'A' ? '▸' : '▾')));
  const el = h('div', { class: 'cwgrid' + (tabs.length ? ' tabbed' : ''), style: { 'grid-template-columns': `repeat(${rows[0].length}, var(--cell))` } }, cells, ts);
  const put = (key, ch, cls) => { const e = at[key]; $('b', e).textContent = ch; e.className = 'cell ' + (cls || ''); };
  return { el, at, tabs: ts, put, word(keys, w, cls) { keys.forEach((k, i) => put(k, w[i] || '', cls)); } };
}
// VESEL across, LEV down from its last letter
const SHOW_KOLO = { letters: 'evsle', rows: ['vesel', '....e', '....v'], across: ['0,0', '0,1', '0,2', '0,3', '0,4'], down: ['0,4', '1,4', '2,4'], lev: [3, 0, 1], vesel: [1, 0, 2, 4, 3] };
const wheelStage = (P, gold) => {
  const K = SHOW_KOLO, g = showGrid(K.rows, [[1, 'A', 0, 0], [2, 'D', 0, 4]]), wh = showWheel(K.letters), w = showWord(true), d = showDuel(1);
  if (gold) K.across.forEach(k => g.at[k].classList.add('geslo'));
  return { K, g, wh, w, d };
};
const sceneKolo = how => async P => {
  const { K, g, wh, w, d } = wheelStage(P), keys = how === 'type' ? showKeys('vesel') : null;
  P.mount(h('div', { class: 'sh-main sh-kolo' }, g.el, h('div', { class: 'sh-side' }, w.el, wh.el), keys && keys.el), d.el);
  await P.wait(500);
  const go = async (sel, word, cells, ks) => {
    await showSpell(P, how, how === 'type' ? ks.keys : sel.map(i => wh.ls[i]), n => { wh.pick(sel.slice(0, n)); w.set(word.slice(0, n), n === word.length); }, how === 'type' ? ks.end : how === 'tap' ? w.btn : null);
    g.word(cells, word, 'ok');
  };
  if (how === 'drag' && !P.still) { await go(K.lev, 'lev', K.down); await d.strike(P, [0], 30); wh.pick([]); w.set(''); await P.wait(300); }
  await go(K.vesel, 'vesel', K.across, keys); await d.strike(P, [0], 45); wh.pick([]); w.set(''); P.leave(); await P.wait(400);
};
// the number beside a word is the number of its hint
async function sceneHints(P) {
  const K = SHOW_KOLO, g = showGrid(K.rows, [[1, 'A', 0, 0], [2, 'D', 0, 4]]);
  const list = [['1', 'Dobre volje'], ['2', 'Kralj živali']].map(([n, t]) => h('div', { class: 'sh-hint' }, h('b', {}, n), t));
  P.mount(h('div', { class: 'sh-main sh-hints' }, h('div', { class: 'sh-list' }, list), g.el));
  await P.wait(500);
  for (const [i, cells, word] of [[0, K.across, 'vesel'], [1, K.down, 'lev']]) {
    list[i].classList.add('on'); g.tabs[i].classList.add('on'); cells.forEach(k => g.at[k].classList.add('sh-lit')); await P.wait(1100);
    if (i) await P.peak();
    g.word(cells, word, 'ok'); list[i].classList.remove('on'); list[i].classList.add('ok'); g.tabs[i].classList.remove('on'); g.tabs[i].classList.add('ok'); await P.wait(600);
  }
}
// a lock: the gold word is the geslo, and finding it opens the mesh at once
async function sceneGeslo(P) {
  const { K, g, wh, w, d } = wheelStage(P, true), lock = h('div', { class: 'sh-lock' }, '🔒');
  d.el.append(lock);
  P.mount(h('div', { class: 'sh-main sh-kolo' }, g.el, h('div', { class: 'sh-side' }, w.el, wh.el)), d.el);
  await P.wait(700);
  await showSpell(P, 'drag', K.vesel.map(i => wh.ls[i]), n => { wh.pick(K.vesel.slice(0, n)); w.set('vesel'.slice(0, n), n === 5); });
  g.word(K.across, 'vesel', 'ok geslo'); lock.textContent = '🔓'; lock.classList.add('open'); await P.wait(350);
  await d.strike(P, [0], 60); P.leave(); await P.wait(500);
}
// the red line runs out and the opponent strikes
const sceneClock = pic => async P => {
  const t = showTimer(), d = showDuel(1); P.mount(h('div', { class: 'sh-main sh-clock' }, t.el, pic()), d.el);
  await P.wait(400); t.run(P, 2400); await P.wait(1500); d.foe.classList.add('glow'); await P.wait(900); await d.strikeBack(P); d.foe.classList.remove('glow'); await P.wait(500);
};

// ------------------------------------------------------------ Klasična križanka
// MUHA down, KRUH across: the clue over the grid belongs to the lit word
const SHOW_CROSS = { rows: ['..m..', 'kruh.', '..h..', '..a..'], muha: ['0,2', '1,2', '2,2', '3,2'], kruh: ['1,0', '1,1', '1,2', '1,3'], clue: { muha: ['1', 'Brenči in nadleguje (4)'], kruh: ['2', 'Speče ga pek (4)'] } };
function crossStage(P, keysWord) {
  const C = SHOW_CROSS, g = showGrid(C.rows, [[1, 'D', 0, 2], [2, 'A', 1, 0]]), clue = h('div', { class: 'curclue' }), d = showDuel(1);
  const pad = P.touch ? showPad() : null, keys = P.touch ? null : showKeys(keysWord, null), done = {};
  const aim = (w, at = 0) => { C[w].forEach((k, i) => { if (!g.at[k].classList.contains('ok')) g.at[k].className = 'cell ' + (i === at ? 'cur inent' : i < at ? 'typed inent' : 'inent'); }); clue.replaceChildren(h('b', { class: 'num' }, C.clue[w][0]), C.clue[w][1]);
    g.tabs.forEach((t, i) => t.classList.toggle('on', (i === 0) === (w === 'muha') && !done[w])); };
  const type = async (word, keyEls, from = 0) => {
    for (let i = from; i < word.length; i++) {
      const put = () => { if (!g.at[C[word][i]].classList.contains('ok')) g.put(C[word][i], word[i], 'typed inent'); if (i + 1 < word.length) aim(word, i + 1); };
      if (P.touch) await P.click(pad.at[word[i]], () => { pad.at[word[i]].classList.add('down'); setTimeout(() => pad.at[word[i]].classList.remove('down'), P.still ? 0 : 200); put(); });
      else { put(); await hitKey(P, keyEls[i]); await P.wait(130); }
    }
    done[word] = true; g.word(C[word], word, 'ok'); g.tabs[word === 'muha' ? 0 : 1].className = `cwtab ${word === 'muha' ? 'd' : 'a'} ok`;
  };
  P.mount(h('div', { class: 'sh-main sh-cross' }, clue, h('div', { class: 'sh-row' }, g.el, P.touch ? d.el : null), pad ? pad.el : keys.el), P.touch ? null : d.el);
  return { g, d, keys, aim, type };
}
async function sceneCrossType(P) {
  const x = crossStage(P, 'muha'); x.aim('muha'); await P.wait(900);
  await x.type('muha', x.keys && x.keys.keys); await x.d.strike(P, [0], 45); P.leave(); await P.wait(500);
}
async function sceneCrossPick(P) {
  const x = crossStage(P, 'kruh'); x.aim('muha'); await P.wait(700);
  await P.click(x.g.at['1,0'], () => { SHOW_CROSS.muha.forEach(k => { x.g.at[k].className = 'cell'; }); x.aim('kruh'); }); await P.wait(500);
  if (!P.touch) P.leave();
  await x.type('kruh', x.keys && x.keys.keys); await x.d.strike(P, [0], 45); P.leave(); await P.wait(500);
}

// ------------------------------------------------------------ Skrinja, konice, plaz
const showChest = open => objEl('skrinja', open ? 1 : 0);
const sceneChest = (how, word, whole) => async P => {
  const L = 'lokab', used = []; for (const ch of word) used.push([...L].findIndex((x, i) => x === ch && !used.includes(i)));
  const tiles = [...L].map(ch => h('div', { class: 'tile' }, ch)), t = showTimer(), lt = Array.from({ length: 5 }, () => h('span', { class: 'lt' })), guess = h('div', { class: 'guess' }, lt);
  const btn = h('span', { class: 'btn send' }, 'Pošlji'), box = h('div', { class: 'sh-chest' }, showChest(false)), keys = how === 'type' ? showKeys(word) : null;
  P.mount(h('div', { class: 'sh-main sh-chestbox' }, t.el, h('div', { class: 'letters' }, tiles), h('div', { class: 'sh-word' }, guess, btn), keys && keys.el), box);
  t.run(P, 9000, 20); await P.wait(600);
  await showSpell(P, how, how === 'type' ? keys.keys : used.map(i => tiles[i]), n => { used.slice(0, n).forEach(i => tiles[i].classList.add('used')); lt.forEach((e, i) => { e.textContent = i < n ? word[i] : ''; }); btn.classList.toggle('ready', n === word.length); }, how === 'type' ? keys.end : btn);
  guess.classList.add(whole ? 'ok' : 'part'); if (whole) box.replaceChildren(showChest(true));
  box.append(h('div', { class: 'sh-loot' }, Array.from({ length: whole ? 6 : 2 }, (_, i) => h('i', { style: { '--n': i, '--of': whole ? 6 : 2, 'background-image': `url(${ART.zlatnik})` } }))));
  await P.peak(); P.leave(); await P.wait(1400);
};
const sceneDarts = how => async P => {
  const cols = ['ks', 'er', 'ea', 'sp', 'at', 'rv'], word = 'kras', row = [0, 1, 1, 0], d = showDuel(1), t = showTimer(), keys = how === 'type' ? showKeys(word) : null;
  const els = cols.map(c => h('div', { class: 'dartcol' }, [...c].map(ch => h('div', { class: 'tile' }, ch)))), btn = h('span', { class: 'btn send' }, 'Pošlji'), w = h('div', { class: 'word' });
  d.foe.remove();
  P.mount(h('div', { class: 'sh-main' }, t.el, h('div', { class: 'dartcols' }, els), h('div', { class: 'sh-word' }, w, btn), keys && keys.el), d.el); $('.sc', P.stage).classList.add('col');
  const next = n => els.forEach((e, i) => e.classList.toggle('next', i === n)); next(0); t.run(P, 9000, 25); await P.wait(600);
  await showSpell(P, how, how === 'type' ? keys.keys : row.map((r, c) => els[c].children[r]), n => { els[n - 1].children[row[n - 1]].classList.add('sel'); next(n); w.replaceChildren(...[...word.slice(0, n)].map(ch => h('span', { class: 'lt' }, ch))); btn.classList.toggle('ready', n === 4); w.classList.toggle('valid', n === 4); }, how === 'type' ? keys.end : btn);
  next(-1); els.forEach((e, i) => e.classList.add(i < 4 ? 'shut' : 'open')); P.leave(); await P.wait(500);
  d.heroes[0].classList.add('hurt'); await P.peak(); await P.wait(1200);
};
const sceneTrap = (word, whole) => async P => {
  const all = 'kruh', rocks = [...all].map((ch, i) => h('div', { class: 'rock', style: { '--n': i, 'background-image': `url(${ART.skala})` } }, ch)), w = h('div', { class: 'word' }), btn = h('span', { class: 'btn send' }, 'Pošlji');
  const pad = P.touch ? showPad() : null, keys = P.touch ? null : showKeys(word), d = showDuel(1); d.foe.remove();
  const fall = h('div', { class: 'sh-fall' }, rocks);
  P.mount(h('div', { class: 'sh-main sh-trap' }, fall, h('div', { class: 'sh-word' }, P.touch ? d.heroes[0] : null, w, btn), pad ? pad.el : keys.el), P.touch ? null : d.el);
  await P.wait(700); fall.classList.add('go');
  const step = n => { w.replaceChildren(...[...word.slice(0, n)].map(ch => h('span', { class: 'lt' }, ch))); btn.classList.toggle('ready', n === word.length); w.classList.toggle('valid', n === word.length); };
  await showSpell(P, P.touch ? 'tap' : 'type', P.touch ? [...word].map(ch => pad.at[ch]) : keys.keys, step, P.touch ? btn : keys.end);
  rocks.forEach((r, i) => r.classList.add(word.includes(all[i]) ? 't-ok' : 't-miss')); await P.peak(); P.leave(); await P.wait(650);
  rocks.forEach((r, i) => r.classList.add(word.includes(all[i]) ? 'gone' : 'land')); if (!whole) d.heroes[0].classList.add('hurt'); await P.wait(1100);
};

// ------------------------------------------------------------ a boss gathering strength
function gatherStage(e) {
  const art = e ? foeArt(e) : 'perun', C = 2 * Math.PI * 15, n = gatherMax(), svg = svgEl('svg', { viewBox: '0 0 40 40' }), pg = svgEl('circle', { class: 'pg', cx: 20, cy: 20, r: 15, 'stroke-dasharray': C.toFixed(2), 'stroke-dashoffset': C.toFixed(2) });
  svg.append(svgEl('circle', { class: 'bk', cx: 20, cy: 20, r: 19 }), svgEl('circle', { class: 'tr', cx: 20, cy: 20, r: 15 }), pg);
  const num2 = h('b', {}, String(n)), ring = h('span', { class: 'gring' }, svg, num2), fill = h('i', { style: { width: '78%' } }), mark = h('b', { class: 'evmark' }), seg = h('span', { class: 'seg' }, fill, mark);
  const bar = h('div', { class: 'hpbar bossbar', style: { '--n': 2 } }, h('span', { class: 'seg' }, h('i', { style: { width: '100%' } }), h('b', { class: 'evmark' })), seg);
  const d = showDuel(2, SPRITES[art] ? art : 'perun', bar); d.el.classList.add('tut-gather'); d.foe.prepend(ring); ring.hidden = true;
  const charge = f => { pg.setAttribute('stroke-dashoffset', (C * (1 - f)).toFixed(2)); num2.textContent = String(Math.max(0, Math.round(n * (1 - f)))); };
  return { d, ring, fill, async open(P) { await P.wait(500); d.strike(P, [0], 0).catch(() => {}); await P.wait(200); fill.style.width = '50%'; mark.classList.add('live'); seg.classList.add('open'); ring.hidden = false; charge(0); d.foe.classList.add('glow'); await P.wait(500); }, charge };
}
const sceneGather = e => async P => {
  const g = gatherStage(e); P.mount(g.d.el); if (P.still) { await g.open(P); g.charge(.4); return; }
  await g.open(P); for (let i = 1; i <= 8; i++) { g.charge(i / 14); await P.wait(230); if (i === 3 || i === 6) { g.fill.style.width = 50 - i * 4 + '%'; await g.d.strike(P, [i === 3 ? 0 : 1], 0); } }
  await P.wait(300);
};
const sceneBreak = e => async P => {
  const g = gatherStage(e); P.mount(g.d.el); await g.open(P);
  for (let i = 1; i <= 3; i++) { g.charge(i / 6); g.fill.style.width = Math.max(0, 50 - i * 16.7) + '%'; g.d.strike(P, [i % 2], 20).catch(() => {}); await P.wait(620); }
  g.ring.classList.add('broken'); g.d.foe.classList.remove('glow'); await P.peak(); await P.wait(1300);
};
const sceneBurst = e => async P => {
  const g = gatherStage(e), pop = h('div', { class: 'sh-pop', hidden: true }, showWheel('evsle').el); P.mount(g.d.el, pop); await g.open(P);
  for (let i = 1; i <= 8; i++) { g.charge(i / 8); await P.wait(170); }
  await g.d.strikeBack({ ...P, peak: () => Promise.resolve() }); pop.hidden = false; await P.peak(); await P.wait(1200);
};

// ------------------------------------------------------------ which scenes explain which puzzle
const KEY_ENTER = () => keycap('Enter');
// secs: the running puzzle is timed; e: the boss of this battle; both: Kako igrati, which tells what holds for every kind
function showScenes(kind, { timed = false, e = null } = {}) {
  const T = HOW_TAB(), m = S.mobile;
  const press = m ? 'Pritiskaj črko za črko in pritisni Pošlji.' : 'Klikaj črko za črko in klikni Pošlji.', type = { tab: T.type, line: ['Ali pa besedo natipkaj in pritisni ', KEY_ENTER(), '.'] };
  if (kind === 'mesh') {
    // the frame is shown where the player will meet it: in Kako igrati, in Malček's first region, and in a battle that has one now
    const frame = !B || framesFree() ? 3 : framesAlive().length ? LV().frame.letters : 0;
    return [
      { tab: T.tap, run: sceneMesh('tap', frame), line: (frame ? 'Zlati okvir pokaže začetek besede. ' : '') + press },
      { tab: T.drag, run: sceneMesh('drag'), line: 'Ali pa povleci čez sosednje črke. Daljša beseda udari močneje.' },
      { tab: 'Zagovor', run: sceneZagovor, line: 'Besede polnijo zagovor. Ko je poln, ga izreci in reši križanko.' },
      m ? null : { ...type, run: sceneMesh('type') }].filter(Boolean);
  }
  if (kind.startsWith('kolo')) return [
    { tab: T.tap, run: sceneKolo('tap'), line: press + ' Beseda iz križanke je napad.' },
    { tab: T.drag, run: sceneKolo('drag'), line: 'Ali pa povleci čez črke na kolesu.' },
    m ? null : { ...type, run: sceneKolo('type') },
    { tab: 'Namig', run: sceneHints, line: 'Številka ob besedi je številka njenega namiga.' },
    kind === 'kolo-lock' ? { tab: 'Geslo', run: sceneGeslo, line: 'Zlata beseda je geslo: ko jo najdeš, se rešiš takoj.' } : null,
    timed ? sceneTime(kind.slice(5), () => showGrid(SHOW_KOLO.rows).el) : null].filter(Boolean);
  if (kind === 'naboj') { const n = gatherMax(), real = S.mode === 'real'; return [
    { tab: 'Zbira moč', run: sceneGather(e), line: real ? `Zlati krog: ${n} sekund ne napada. Udarjaj!` : `Zlati krog: do napada imaš ${n} ${wordsWord(n)}.` },
    { tab: 'Prekini', run: sceneBreak(e), line: 'Če mu prej vzameš vso vrstico zdravja, napad prekineš in križanke ni.' },
    { tab: 'Udari', run: sceneBurst(e), line: 'Ko je krog poln, udari in odpre se križanka.' }]; }
  if (kind === 'chest') return [
    { tab: T.tap, run: sceneChest('tap', 'oblak', true), line: 'Iz vseh črk sestavi skrito besedo in skrinja se odpre.' },
    m ? null : { tab: T.type, run: sceneChest('type', 'oblak', true), line: ['Ali pa besedo natipkaj in pritisni ', KEY_ENTER(), '.'] },
    { tab: 'Krajša beseda', run: sceneChest(m ? 'tap' : 'type', 'bok', false), line: 'Krajša prava beseda prinese le del nagrade.' }].filter(Boolean);
  if (kind === 'darts') return [
    { tab: T.tap, run: sceneDarts('tap'), line: 'Iz vsake reže vzemi eno črko, z leve proti desni. Odprte reže te zadenejo.' },
    m ? null : { tab: T.type, run: sceneDarts('type'), line: ['Ali pa besedo natipkaj in pritisni ', KEY_ENTER(), '.'] }].filter(Boolean);
  if (kind === 'trap') return [
    { tab: 'Vse skale', run: sceneTrap('kruh', true), line: 'Napiši besedo s črkami na skalah. Vrstni red ni pomemben.' },
    { tab: 'Nekaj skal', run: sceneTrap('ura', false), line: 'Skale, katerih črk v besedi ni, te oplazijo.' }];
  // the typed crosswords: finisher, lock, ambush, boss
  return [
    { tab: m ? 'Vpiši' : 'Tipkaj', run: sceneCrossType, line: 'Vpiši odgovor na rumeni opis. Prava beseda je napad.' },
    { tab: 'Izberi', run: sceneCrossPick, line: m ? 'Pritisni drugo besedo in reši najprej njo.' : ['Klikni drugo besedo ali pritisni ', keycap('Tab'), '.'] },
    timed ? sceneTime(kind, () => showGrid(SHOW_CROSS.rows).el) : null].filter(Boolean);
}
const sceneTime = (kind, pic) => ({ tab: 'Čas', run: sceneClock(pic), line: { lock: 'Ko rdeča črta poteče, nasprotnik udari z vso močjo.', ambush: 'Ko rdeča črta poteče, te opazijo.', boss: `Vsakih ${BOSS_EVENT.every} sekund nasprotnik udari vso družino.` }[kind] });
