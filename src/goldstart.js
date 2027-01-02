// ============================================================ the golden start: where a strong word begins
// Game Director, 30-31 Dec 2026: gold round the first letters of a word in the letter mesh. In a row the letters share one
// long frame with no lines between them; on a slant their corners stay open and a narrow neck joins them. The end is
// always open towards the next letter, so it never reads as a whole short word. It took the place of the Namig button.
// It gets the player started, so it is free only in the journey's first region (Game Director, 2 Jan 2027):
//   Malček, first region: three letters, in every battle, and again after FRAME_BACK seconds without a word.
//   Later, and on the other two everywhere: only from an item, at the start of a battle (Malček three letters, the others
//   two). Praprotno seme: three battles, a frame each, so two at once show two. Zlata nit: every battle, two frames; not
//   on Knjižni molj. Only the pedlar has them (data/world.json: only, know).
const FRAME_BACK = 12, FRAMES_MAX = 2, SEME_BATTLES = 3, FRAME_LENS = [5, 7];
// real words the frame must not point at, besides those the game never suggests (data/never-suggest.json)
const FRAME_NEVER = new Set(['vagina', 'penis', 'sperma', 'spolovilo', 'ejakulacija', 'orgazem', 'splav', 'samomor', 'posilstvo', 'urin', 'driska']);

// seeds at work: S.run.seme holds the battles each one still lasts
const semeOn = () => (S.run && S.run.seme || []).length;
const framesFree = () => LV().frame.free && (!S.run || S.run.ri === 0);
const framesDue = () => Math.min(FRAMES_MAX, (framesFree() ? 1 : 0) + (wornAt('zlata-nit') >= 0 ? 2 : 0) + semeOn());
const frameUsed = lem => B.lemmaUses.has(lem);

// The word to point at: five to seven letters, its first letters in the colours of as many heroes as possible, then its
// other letters, a base form before the others, and a start that other words share. `taken`: letters another frame already holds.
function pickFrame(n, taken = new Set()) {
  const own = i => ownerActive(B.grid[i]) && !asleep(B.grid[i].owner) ? B.grid[i].owner : -1, heroes = p => new Set(p.map(own).filter(k => k >= 0)).size;
  const all = [...allWords(4000).entries()].filter(([w, p]) => { const lem = LEMMA.get(w) || w; return w.length > n && w.length <= FRAME_LENS[1] && !FRAME_NEVER.has(lem) && !frameUsed(lem) && !p.slice(0, n).some(i => taken.has(i)); });
  const long = all.filter(([w]) => w.length >= FRAME_LENS[0]), list = long.length ? long : all;
  if (!list.length) return null;
  // a start that many words share is easier to finish
  const same = new Map(); all.forEach(([, p]) => { const k = p.slice(0, n).join(); same.set(k, (same.get(k) || 0) + 1); });
  const score = ([w, p]) => heroes(p.slice(0, n)) * 100 + heroes(p) * 30 + p.filter(i => own(i) >= 0).length * 5 + ((LEMMA.get(w) || w) === w ? 80 : 0) + Math.min(6, same.get(p.slice(0, n).join())) * 8 + w.length * 6;
  const top = list.map(e => [score(e), e]).sort((a, b) => b[0] - a[0]).slice(0, 4), [w, p] = pick(top)[1];
  return { w, p: p.slice(), n };
}
// a frame lasts until a word uses its letters or is its word, a letter in it changes or is locked, or the mesh is shuffled
function framesAlive() {
  if (!B || !B.frames) return [];
  return B.frames = B.frames.filter(F => F.p.every((i, k) => B.grid[i] && B.grid[i].ch === F.w[k] && !isLocked(B.grid[i])));
}
function showFrames(count) {
  const alive = framesAlive(), taken = new Set(alive.flatMap(F => F.p.slice(0, F.n)));
  while (alive.length < count) { const F = pickFrame(LV().frame.letters, taken); if (!F) break; F.p.slice(0, F.n).forEach(i => taken.add(i)); alive.push(F); }
  B.frames = alive; B.frameIdle = 0; paintFrames();
  return alive.length;
}
// a battle begins: seeds from the bag start to work while there is room for their frame, then every seed at work loses one
// of its battles. A lost battle gives them back with the bag (B.snapSeme).
function framesStart() {
  const R = S.run; let from = ''; B.frames = []; B.frameIdle = 0;
  if (R) {
    let used = 0;
    while (R.bag['praprotno-seme'] > 0 && framesDue() < FRAMES_MAX) { removePotion('praprotno-seme'); (R.seme || (R.seme = [])).push(SEME_BATTLES); used++; }
    if (used) { sfx('heal', { vol: .7 }); from = 'Praprotno seme, tri bitke. '; }
  }
  const n = showFrames(framesDue());
  if (R && R.seme) R.seme = R.seme.map(x => x - 1).filter(x => x > 0);
  // in the feedback line, not in the log: one more line there would make the scene shorter
  if (n) fb(from + (n > 1 ? 'Dve besedi na jeziku: začneta se v zlatih okvirjih.' : 'Beseda na jeziku: začne se v zlatem okvirju.'), 'ok');
}
function framesTick(dt) {
  if (B.cw || !framesFree()) return;
  B.frameIdle = (B.frameIdle || 0) + dt;
  if (B.frameIdle >= FRAME_BACK && !B.path.length && !framesAlive().length) showFrames(1);
}
// a word was played: did it start in a frame (the statistics' n), and which frames does it end
const framedWord = path => framesAlive().some(F => F.p.slice(0, F.n).every((i, k) => path[k] === i));
function framesPlayed(w, path) {
  const lem = LEMMA.get(w) || w, used = new Set(path); B.frameIdle = 0;
  B.frames = framesAlive().filter(F => (LEMMA.get(F.w) || F.w) !== lem && !F.p.some(i => used.has(i)));
}
function paintFrames() {
  if (!UI.meshwrap || !UI.tiles || !UI.tiles.length || B.cw) return;
  UI.meshwrap.querySelectorAll('.gf').forEach(e => e.remove());
  const gap = 600 / (UI.tiles[0].offsetWidth || 60);   // the mesh's gap is 6 px (renderSelection)
  framesAlive().forEach(F => UI.meshwrap.append(goldFrame(F.p.slice(0, F.n), COLS, ROWS, F.p[F.n], gap)));
}

// The picture: one outline round the letters of `path`, in units of a hundredth of a tile. next: the letter after them.
let GF_ID = 0;
function goldFrame(path, cols, rows, next, G = 14) {
  const U = 100, P = U + G, IN = Math.min(3, G * .2), W = Math.min(8, G * .62), MID = 50 + IN + W / 2, C = 50 + G / 2, id = 'gf' + (++GF_ID);
  const at = i => [i % cols * P, Math.floor(i / cols) * P], rect = (x, y, width, height, rx) => svgEl('rect', { x, y, width, height, ...(rx ? { rx } : {}) });
  const shapes = [], cuts = []; let rails = '';
  path.forEach(i => { const [x, y] = at(i); shapes.push(rect(x - IN, y - IN, U + 2 * IN, U + 2 * IN, 20)); });
  const way = (a, b) => { const [x, y] = at(a), [u, v] = at(b); return [x, y, Math.sign(u - x), Math.sign(v - y), u, v]; };
  const neck = (cx, cy, dx, dy, r, s) => shapes.push(svgEl('path', { d: `M${cx - dx * r} ${cy - dy * r}L${cx + dx * s} ${cy + dy * s}`, class: 'neck' }));
  path.slice(1).forEach((b, k) => { const [x, y, dx, dy, u, v] = way(path[k], b);
    if (dx && dy) neck(x + 50 + dx * C, y + 50 + dy * C, dx, dy, 26, 26);
    else shapes.push(dx ? rect(Math.min(x, u) + 50, y - IN, P, U + 2 * IN) : rect(x - IN, Math.min(y, v) + 50, U + 2 * IN, P)); });
  if (next != null) { const [x, y, dx, dy] = way(path[path.length - 1], next);
    if (dx && dy) { const cx = x + 50 + dx * C, cy = y + 50 + dy * C; neck(cx, cy, dx, dy, 24, 8); cuts.push(svgEl('circle', { cx: cx + dx * 17, cy: cy + dy * 17, r: 15 })); }
    else {   // the side towards the next letter goes, and the other two run on a little
      cuts.push(dx ? rect(dx > 0 ? x + U + 1 : x - 15, y - IN, 14, U + 2 * IN) : rect(x - IN, dy > 0 ? y + U + 1 : y - 15, U + 2 * IN, 14));
      shapes.push(dx ? rect(dx > 0 ? x + 50 : x - IN, y - IN, 50 + IN, U + 2 * IN) : rect(x - IN, dy > 0 ? y + 50 : y - IN, U + 2 * IN, 50 + IN));
      for (const s of [-1, 1]) rails += dx ? `M${x + 50 + dx * 46} ${y + 50 + s * MID}h${dx * 36}` : `M${x + 50 + s * MID} ${y + 50 + dy * 46}v${dy * 36}`; } }
  const w = cols * P - G, hh = rows * P - G, box = { x: -30, y: -30, width: w + 60, height: hh + 60 };
  const svg = svgEl('svg', { class: 'gf', viewBox: `0 0 ${w} ${hh}`, 'aria-hidden': 'true' }), mask = svgEl('mask', { id, maskUnits: 'userSpaceOnUse', ...box }), go = svgEl('g', { class: 'gf-go' });
  const put = (o, on, out) => { const c = o.cloneNode(), isNeck = c.getAttribute('class') === 'neck'; c.setAttribute('class', (isNeck ? 'gfm-neck' : 'gfm') + (on ? ' on' : '')); c.style.strokeWidth = isNeck ? 18 + out * 2 : out * 2; mask.append(c); };
  shapes.forEach(o => put(o, true, W)); shapes.forEach(o => put(o, false, 0)); cuts.forEach(o => put(o, false, 0));
  go.append(svgEl('rect', { ...box, mask: `url(#${id})` })); if (rails) { const r = svgEl('path', { d: rails, class: 'gf-rail' }); r.style.strokeWidth = W; go.append(r); }
  if (path.length > 1) { const [x, y, dx, dy] = way(path[0], path[1]); go.append(svgEl('circle', { cx: x + 50 - dx * MID, cy: y + 50 - dy * MID, r: 12 })); }   // the dot: the word begins here
  svg.append(mask, go); return svg;
}
