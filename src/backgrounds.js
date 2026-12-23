// ============================================================ background variants for A/B tests
// data/backgrounds.json names the region backgrounds being compared. Variant A is always the art in use (BG, from
// tools/art_extra.py), drawn exactly as before. A pack variant is a layered parallax background: its files, sizes
// and back-to-front order come from the pack's manifest (art/manifests/<pack>.json, by the art's author), and
// build.py builds it in only when every layer file is committed. Until then only A exists and nothing changes.
// Which variant a player sees:
//   ?ozadje=A or ?ozadje=B in the address: that one, for this visit (a preview; the statistics mark it)
//   a test with "live": true: one variant per install, drawn by "share" and kept in localStorage zg-ab
//   otherwise: B, Codex's folk parallax pack, wherever the build has it; A where it hasn't
// The folk packs are the default for everyone since 0.25.0 (Game Director, 28 Nov 2026): Nastavitve → Razvoj → Kakovost
// slik is gone. The pictures A (tools/art_extra.py) stay in the repository and the build, for ?ozadje=A and as the
// fallback of a region without a pack.
// The variant goes into the tester statistics (src/stats.js), so the rows of A and B can be compared.
const BGX = (() => { try { const v = JSON.parse($('#bgdata').textContent); return { tests: v.tests || {}, packs: v.packs || {}, cards: v.cards || {}, signCards: v.signCards || {}, characterCards: v.characterCards || {} }; } catch (e) { return { tests: {}, packs: {}, cards: {}, signCards: {}, characterCards: {} }; } })();
const AB_KEY = 'zg-ab';
const AB = (() => { try { const v = JSON.parse(localStorage.getItem(AB_KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } })();
let bgForce = (() => { try { const v = (new URLSearchParams(location.search).get('ozadje') || '').toUpperCase(); return /^[A-Z]$/.test(v) ? v : null; } catch (e) { return null; } })();
const bgPack = (key, v) => { const t = BGX.tests[key], id = t && t.variants && t.variants[v]; return id ? BGX.packs[id] || null : null; };
const bgReady = (key, v) => v === 'A' || !!bgPack(key, v);
const bgForced = key => !!(bgForce && BGX.tests[key] && bgReady(key, bgForce));
const bgDefault = key => bgReady(key, 'B') ? 'B' : 'A';   // the folk pack where the build has it
function bgDraw(share, vs) {
  const w = vs.map(v => Math.max(0, +((share || {})[v]) || 0)), sum = w.reduce((a, b) => a + b, 0);
  if (!sum) return vs[rnd(vs.length)];
  let r = Math.random() * sum;
  for (let i = 0; i < vs.length; i++) { r -= w[i]; if (r < 0) return vs[i]; }
  return vs[vs.length - 1];
}
function bgTestVariant(key) {
  const t = BGX.tests[key];
  if (!t) return 'A';
  if (bgForced(key)) return bgForce;
  if (!t.live) return bgDefault(key);
  const vs = ['A', ...Object.keys(t.variants || {})];
  if (!vs.every(v => bgReady(key, v))) return bgDefault(key);   // a variant missing from the build: the test is not running, nobody is assigned
  if (!vs.includes(AB[key])) { AB[key] = bgDraw(t.share, vs); try { localStorage.setItem(AB_KEY, JSON.stringify(AB)); } catch (e) { /* no storage: drawn again next visit */ } }
  return AB[key];
}
const bgVariant = key => bgTestVariant(key);
// ---------------------------------------------------------------- Codex's painted skill cards (BGX.cards, "hero:tier")
// The default for every hero's skill since 0.21.0 (Game Director, 26 Nov 2026): the A/B
// test against the hand-made SVG boards is over. A hero's skill without a painting shows an empty board with ??? (spawnCard
// in src/game.js; the hero screen's collection in src/achievements.js). Enemies keep their hand-made boards.
const cardPainting = (id, tier) => BGX.cards[`${id}:${tier}`] || null;
// for src/stats.js: ozadje-ptuj=B, or B(predogled) when the address chose it
const bgStatTags = () => Object.keys(BGX.tests).map(k => `ozadje-${k}=${bgVariant(k)}${bgForced(k) ? '(predogled)' : ''}`);

const bgMotion = () => !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
// The pack's layers in a scene (travel, battle, gallery), or null for variant A, whose scene keeps its one background.
// Layers behind the actors go first, under the same dimming variant A gets in that scene; a foreground layer goes
// in front of the actors but under the battle UI (game.css: .scene.pbg).
// One element outside the pack's layer list, below the lane and behind every actor.
function prepareEncounter(scene, key, where, pack, els) {
  if (!scene || !key || (where !== 'travel' && where !== 'battle')) return;
  const shade = document.createElement('i');
  shade.className = 'encounter-shade';
  shade.setAttribute('aria-hidden', 'true');
  if (key === 'gozd') scene.style.setProperty('--encounter-strength', '.35');
  const index = pack ? pack.layers.findIndex(l => l.stand != null || l.id === 'road-tile') : -1;
  if (index >= 0) {
    const lane = els[index];
    lane.classList.add('encounter-lane');
    lane.before(shade);
  } else {
    // A flat picture already contains the road. Taper the overlay out above the feet.
    shade.classList.add('flat');
    const dim = scene.querySelector(':scope > .pbg-dim');
    if (dim) dim.before(shade);
    else scene.prepend(shade);
  }
  scene.classList.toggle('encounter', where === 'battle');
}

// Call when the travel panel renders, including restored prompts and in-place updates.
// The current stop can be a well whose 'passed' flag is already set.
function syncEncounter(scene, run, objects) {
  const active = run.prompt && !run.walking
    ? objects.find(o => Math.abs(o.x - run.x) < 1) : null;
  scene.classList.toggle('encounter', !!active);
  for (const o of objects) o.el.classList.toggle('at-stop', o === active);
}

function bgLayers(scene, key, where) {
  const v = bgVariant(key), P = v === 'A' ? null : bgPack(key, v);
  if (!P || !scene) { prepareEncounter(scene, key, where, null, null); return null; }
  // `passing`: near trees the party walks past (Triglav, 27 Nov 2026): on the road only, faded while the party stands (game.css)
  const els = P.layers.map(L => h('i', { class: 'pbg-l' + (L.tileX ? ' tx' : '') + (L.front ? ' front' : '') + (L.passing ? ' passing' : ''), 'data-layer': L.id, 'aria-hidden': 'true',
    style: { 'background-image': `url(${L.src})` } }));
  const back = els.filter((el, i) => !P.layers[i].front), front = els.filter((el, i) => P.layers[i].front);
  const dim = { battle: 'linear-gradient(rgba(14,16,26,.36), rgba(14,16,26,.16))', travel: 'linear-gradient(rgba(14,16,26,.2), rgba(14,16,26,.05))' }[where];
  scene.style.removeProperty('background-image');
  scene.classList.add('pbg'); scene.classList.toggle('pbg-noroad', !!P.hideRoad);
  scene.prepend(...back, ...(dim ? [h('i', { class: 'pbg-dim', 'aria-hidden': 'true', style: { 'background-image': dim } })] : []));
  scene.append(...front);
  prepareEncounter(scene, key, where, P, els);
  const M = { key, v, P, els, scene, where, size: '' };
  if (where !== 'travel') { bgPlace(M, null, 0, performance.now()); BG_STILL.add(M); }   // the road places its layers in layoutTravel
  return M;
}
// Where each layer's picture sits. The pack's canvas is fitted to the scene: to its height, or (a pack without `whole`) to
// its width when the scene is wider than the canvas, then kept on the scene's bottom, where the actors stand. Every
// layer is registered on that canvas (x, y and its own scale, in canvas pixels) and the canvas is centred, as in battle.
// camX = how far the walk has gone in CSS pixels (travel): a tiling layer scrolls camX × its speed; a layer that does
// not tile pans once across the region with progress, from the centre towards its right edge × its pan (1 = all the
// way), so it never shows an edge. camX null = a still scene (battle, gallery). A picture drawn at least at its own
// size keeps hard pixel edges (pixel art); a larger picture shrunk to the scene is smoothed instead of aliased.
// Where the ground must reach in a scene, in CSS pixels from its top: `feet`, the highest feet of every hero, enemy
// and object on the road, and `neck`, the highest hero neck (`neck` of the sprite's height from its top). From layout
// boxes: offsets ignore the transforms of attacks and running, so the ground does not jump with them. null when
// nobody stands in the scene (the gallery).
function actorFloor(sc, neck) {
  let feet = null, nk = null, low = null;
  sc.querySelectorAll(':scope > .party .spr, :scope > .enemies .spr, :scope > .tv-objs > .tv-obj').forEach(el => {
    let y = 0, n = el;
    while (n && n !== sc) { y += n.offsetTop; n = n.offsetParent; }
    const h = el.offsetHeight;
    if (n !== sc || !h) return;
    if (feet === null || y + h < feet) feet = y + h;
    if (low === null || y + h > low) low = y + h;
    if (neck != null && el.closest('.party') && (nk === null || y + h * neck < nk)) nk = y + h * neck;
  });
  return feet === null ? null : { feet, neck: nk, low };
}
const floorKey = f => f ? `${f.feet}|${f.neck}|${f.low}` : '';
// the layers that follow the actors: a ground with `stand`, a low front layer with `below` (its top kept `below` canvas
// pixels under the lowest feet, so near rocks and grass never cover a foot or the status lines under the enemies)
const floorLayer = P => P.layers.find(L => L.stand != null || L.below != null);
const floorNeck = P => { const G = P.layers.find(L => L.stand != null); return G ? G.neck : undefined; };
function bgPlace(M, camX, progress, now) {
  const sc = M.scene, W = sc.clientWidth, H = sc.clientHeight;
  if (!H || !W) return;
  M.floor = floorLayer(M.P) ? actorFloor(sc, floorNeck(M.P)) : null;
  // whole (the folk packs; Game Director, 23 Dec 2026: the whole sky visible): always the canvas's full height, from the
  // top of the sky to the road, as on a phone. A computer's scene is wider than 16:9, more so in a short window; until
  // then the canvas was enlarged to its width and up to half of the height was cut off. The tiling layers fill the sides.
  const P = M.P, s = P.whole ? H / P.canvas.h : Math.max(H / P.canvas.h, W / P.canvas.w), cw = P.canvas.w * s, c0 = (W - cw) / 2;
  let oy = H - P.canvas.h * s;
  // Keep the three landings level with the promenade when a high battle row lifts the promenade.
  const bank = M.floor && M.key === 'ljubljanica' && P.layers.find(L => L.id === 'promenade');
  let bankSpeed, pan;
  if (bank) {
    oy = Math.min(oy, M.floor.feet - (bank.y + bank.stand) * s);
    const run = S.run, k = S.mobile ? .62 : 1;
    if (M.where === 'battle' && run) camX = run.x * k;
    bankSpeed = P.layers.find(L => L.id === 'bridge').speed;
    const castle = 1610 * s;   // spacing between the two painted approaches
    const distance = (camX || 0) * bankSpeed;
    // Keep the castle in view on longer routes and bring it fully into frame on shorter ones.
    pan = distance > castle ? castle + .22 * (distance - castle) : distance;
    if (run && run.endX >= 5 * WORLD.stopGap) {
      const remaining = (run.endX - WORLD.stopGap - run.x) * k;
      pan = Math.max(pan, castle - (remaining > 0 ? .85 : .22 * bankSpeed) * remaining);   // past it the slow pan goes on, so the town never freezes
      if (M.where === 'battle' && remaining <= 1) pan = castle;
    }
  }
  const t = bgMotion() ? now / 1000 : 0;
  M.size = W + 'x' + H;
  M.els.forEach((el, i) => {
    const L = P.layers[i], k = L.scale || 1, tw = Math.round(L.w * k * s);   // the tile as the browser repeats it
    let x = camX == null ? c0 : L.tileX ? c0 - (bank && L.speed === bankSpeed ? pan : camX * L.speed) : c0 - Math.max(0, cw - W) / 2 * clamp(progress, 0, 1) * (L.pan == null ? 1 : L.pan);
    x += L.x * s;
    if (L.tileX) { x -= L.drift * s * t; x = ((x % tw) + tw) % tw - tw; }   // the same tile, kept near zero so the numbers stay small
    // a ground layer with `stand` follows the characters: its top `stand` canvas pixels above the highest feet, or at
    // the heroes' necks if that is higher, so they walk on it with their heads against what lies behind; it repeats
    // downwards (clipped above its top) so it reaches the bottom on any screen
    // (riseOnly: a painted lane only rises from where its picture puts it, never sinks below it and opens a gap above)
    const F = L.stand != null && M.floor;
    let y = F ? Math.min(F.feet - L.stand * s, F.neck ?? Infinity, L.riseOnly ? oy + L.y * s : Infinity) : oy + L.y * s;
    if (L.below != null && M.floor) y = Math.max(y, M.floor.low + L.below * s);
    // root: a big tree on the near edge of the road (Game Director, 8 Dec 2026: trees grow on either edge of the road,
    // the party always walks between them, never over their roots): its tile's bottom sits `root` canvas pixels under
    // the scene's bottom edge on any screen, so it is always nearer than the party
    if (L.root != null) y = H - L.h * k * s + L.root * s;
    // a sky that does not repeat, in a scene wider than the canvas: enlarged to the scene's width from its top edge
    if (P.whole && !L.tileX && L.w * k >= P.canvas.w && tw < W) {
      el.style.backgroundSize = `${W}px ${Math.round(L.h * W / L.w)}px`; el.style.backgroundPosition = '0px 0px'; el.style.imageRendering = 'auto';
      return;
    }
    el.style.backgroundSize = `${tw}px ${Math.round(L.h * k * s)}px`;
    el.style.backgroundPosition = `${Math.round(x)}px ${Math.round(y)}px`;
    if (L.stand != null) { el.style.backgroundRepeat = 'repeat'; el.style.clipPath = `inset(${Math.max(0, Math.round(y))}px 0 0 0)`; }
    el.style.imageRendering = k * s >= 1 ? 'pixelated' : 'auto';
  });
}
// still scenes are placed again when their size changes (fit to screen, rotating a phone) and, with drifting layers, every frame
const BG_STILL = new Set();
(function bgFrame(now) {
  BG_STILL.forEach(M => {
    if (!M.scene.isConnected) { BG_STILL.delete(M); return; }
    const drifts = bgMotion() && M.P.layers.some(L => L.tileX && L.drift);
    // placed again when the characters' feet move: they arrive after the layers, and a status line under an enemy lifts it
    const moved = floorLayer(M.P) && floorKey(actorFloor(M.scene, floorNeck(M.P))) !== floorKey(M.floor);
    if (drifts || moved || M.size !== M.scene.clientWidth + 'x' + M.scene.clientHeight) bgPlace(M, null, 0, now);
  });
  requestAnimationFrame(bgFrame);
})(performance.now());
// Liki in karte → Ozadja: each built pack variant next to the pictures of variant A
function bgGalleryFigures() {
  const out = [];
  Object.entries(BGX.tests).forEach(([key, t]) => Object.keys(t.variants || {}).forEach(v => {
    const P = bgPack(key, v); if (!P) return;
    const box = h('div', { class: 'gpbg', style: { 'aspect-ratio': `${P.canvas.w} / ${P.canvas.h}` } });
    const M = { key, v, P, els: [], scene: box, where: 'gallery', size: '' };
    M.els = P.layers.map(L => h('i', { class: 'pbg-l' + (L.tileX ? ' tx' : ''), 'data-layer': L.id, style: { 'background-image': `url(${L.src})` } }));
    box.append(...M.els); BG_STILL.add(M);
    out.push(h('figure', {}, box, `${P.name} — različica ${v}${P.status === 'approved' ? '' : ' (v pregledu)'}`));
  }));
  return out;
}
