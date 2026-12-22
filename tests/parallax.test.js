// Codex's folk parallax packs in game (25–27 Nov 2026; tools/art_folk_parallax.py, data/backgrounds.json): each region's
// variant B, previewed with ?ozadje=B. The speeds are measured, not looked at: walking a known distance moves every
// tiling layer by distance × its speed; the lane the party walks on moves at exactly 1; nothing drawn in front of
// another layer moves slower than it (reflections excepted: they follow what they mirror); front layers stay under the
// feet; and in battle the actors stand on the painted lane, on a phone and on a desktop.
const { openGame, runner, sleep } = require('./harness');
const { check, run } = runner('Folk parallax packs (variant B of all ten regions)');

const REGIONS = [['ptuj', 0], ['peca', 1], ['triglav', 2], ['bled', 3], ['gozd', 4], ['piran', 5], ['predjama', 6], ['barje', 7], ['ljubljanica', 8], ['grad', 9]]
  .filter(([k]) => !process.env.ZG_REGIONS || process.env.ZG_REGIONS.split(',').includes(k));   // ZG_REGIONS=predjama,peca to measure a few
// layers that stand on one another move together, or one slides along the other while the party walks (27 Nov 2026):
// the Piran house on its far shore, the Lokva falling out of Predjama's cliff, the Barje willows and pile dwellings in
// their channels, the Ljubljanski grad trees rooted at the lane's far edge
// Composited on the pack's canvas at many scroll positions: in how many columns the far layers (slower than 0.2: sky,
// clouds, distant hills) show in a gap between a nearer slice and the lane's top edge (Game Director, 27 Nov 2026:
// "slices floating in the air"). The lane is at its canvas place, the lowest it ever is (it only rises to the feet).
async function floating(pid) {
  const P = window.__ZG.BGX.packs[pid], W = P.canvas.w, H = P.canvas.h, li = P.layers.findIndex(l => l.stand != null), lane = P.layers[li];
  const near = P.layers.slice(0, li).filter(l => !l.front && l.speed >= 0.2);
  const mask = async l => { const im = new Image(); im.src = l.src; await im.decode();
    const w = Math.round(l.w * (l.scale || 1)), h = Math.round(l.h * (l.scale || 1)), c = new OffscreenCanvas(w, h), g = c.getContext('2d');
    g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 160 ? 1 : 0;
    return { a, w, h }; };
  const M = new Map(); for (const l of [...near, lane]) M.set(l, await mask(l));
  const at = (l, cam, x, y) => { const m = M.get(l), yy = y - Math.round(l.y); if (yy < 0 || yy >= m.h) return 0;
    const xx = (((x - Math.round(l.x) + Math.round(cam * l.speed)) % m.w) + m.w) % m.w; return m.a[yy * m.w + xx]; };
  let cols = 0, bad = 0, worst = 0, cams = 0;
  for (let cam = 0; cam < 4000; cam += 211) { cams++;
    for (let x = 0; x < W; x += 3) {
      let top = -1; for (let y = 0; y < H; y++) if (at(lane, cam, x, y)) { top = y; break; }
      if (top < 1) continue;
      cols++; let n = 0, y = top - 1;
      while (y >= 0 && !near.some(l => at(l, cam, x, y))) { n++; y--; }
      if (y >= 0 && n >= 2 && n <= 80) { bad++; worst = Math.max(worst, n); }   // sandwiched: a slice floats over the lane
    } }
  return { cols, bad, worst, cams };
}
// Predjamski grad (Game Director, 27 Nov 2026): the castle's cliff is only one part of a mountain that goes on both
// ways, with mountains behind it. Measured at many scroll positions: the mountain repeats exactly with the cliff, its
// summit always lies behind the cliff, and in every column there is mountain or cliff (no lone rock on a plain).
async function inMountain(pid) {
  const P = window.__ZG.BGX.packs[pid], W = P.canvas.w, hill = P.layers.find(l => l.id === 'hill'), cliff = P.layers.find(l => l.id === 'castle-cliff');
  const mask = async l => { const im = new Image(); im.src = l.src; await im.decode();
    const w = Math.round(l.w * (l.scale || 1)), h = Math.round(l.h * (l.scale || 1)), c = new OffscreenCanvas(w, h), g = c.getContext('2d');
    g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 160 ? 1 : 0;
    return { a, w, h }; };
  const mh = await mask(hill), mc = await mask(cliff);
  const at = (l, m, cam, x, y) => { const yy = y - Math.round(l.y); if (yy < 0 || yy >= m.h) return 0;
    const xx = (((x - Math.round(l.x) + Math.round(cam * l.speed)) % m.w) + m.w) % m.w; return m.a[yy * m.w + xx]; };
  let sx = 0, sy = mh.h; for (let x = 0; x < mh.w; x++) for (let y = 0; y < sy; y++) if (mh.a[y * mh.w + x]) { sy = y; sx = x; break; }
  let seen = 0, hidden = 0, cols = 0, bare = 0;
  for (let cam = 0; cam < 4000; cam += 97) {
    const x = (((sx + Math.round(hill.x) - Math.round(cam * hill.speed)) % mh.w) + mh.w) % mh.w;
    for (let k = x; k < W; k += mh.w) { seen++; if (at(cliff, mc, cam, k, sy + Math.round(hill.y))) hidden++; }
    for (let c = 0; c < W; c += 4) { cols++; let any = false;
      for (let y = 0; y < P.canvas.h && !any; y++) any = !!(at(hill, mh, cam, c, y) || at(cliff, mc, cam, c, y));
      if (!any) bare++; } }
  return { same: hill.speed === cliff.speed && mh.w === mc.w, tile: [mh.w, mc.w], seen, hidden, cols, bare };
}
// Ljubljanica (Game Director, 27 Nov 2026): "twin castles" and "a bridge that keeps going and going". The castle's tower
// top is one place per tile of the town (it is not mirrored), and the bridge stands alone: most of its tile is empty.
async function oneCastle(pid) {
  const P = window.__ZG.BGX.packs[pid], L = id => P.layers.find(l => l.id === id);
  const mask = async l => { const im = new Image(); im.src = l.src; await im.decode();
    const c = new OffscreenCanvas(l.w, l.h), g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, l.w, l.h).data, a = new Uint8Array(l.w * l.h);
    for (let i = 0; i < l.w * l.h; i++) a[i] = d[i * 4 + 3] > 160 ? 1 : 0;
    return { a, w: l.w, h: l.h }; };
  const t = await mask(L('town-castle')), b = await mask(L('bridge'));
  const tops = Array.from({ length: t.w }, (_, x) => { for (let y = 0; y < t.h; y++) if (t.a[y * t.w + x]) return y; return t.h; });
  const best = Math.min(...tops); let runs = 0;
  for (let x = 0; x < t.w; x++) if (tops[x] <= best + 6 && (x === 0 || tops[x - 1] > best + 6)) runs++;
  let used = 0; for (let x = 0; x < b.w; x++) { for (let y = 0; y < b.h; y++) if (b.a[y * b.w + x]) { used++; break; } }
  return { castles: runs, bridgeShare: +(used / b.w).toFixed(2), bridgeTile: b.w, glued: L('bridge').speed === L('quay').speed && L('quay').speed === L('town-castle').speed };
}
// Grounded (Game Director, 6 Dec 2026: "the mountains are set too high as they are hovering in air", seen on the wider
// computer scene): every landscape layer stands on land. Composited on the pack's canvas at many scroll positions, in every
// column where a layer's paint ends (its base), what shows right under it is another layer's paint, not the sky or the
// clouds, in at least 99 % of columns. Layers that were too high sink (tools/art_folk_parallax.py `sink`). Not measured:
// trees, whose branches hang over the sky by nature, and Piran's salt pans, whose water shows the sunset sky as its
// reflection between the dikes.
const HANGS = /oak|tree|landmarks/, SKYLIT = { piran: ['hills', 'far-shore', 'embankments'] };
async function grounded(pid) {
  const P = window.__ZG.BGX.packs[pid], W = P.canvas.w, H = P.canvas.h, SKY = /sky|cloud|^sun$|moon/;
  const layers = P.layers.filter(l => !l.front);
  const mask = async l => { const im = new Image(); im.src = l.src; await im.decode();
    const w = Math.round(l.w * (l.scale || 1)), h = Math.round(l.h * (l.scale || 1)), c = new OffscreenCanvas(w, h), g = c.getContext('2d');
    g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data, a = new Uint8Array(w * h), bot = new Int16Array(w).fill(-1);
    for (let i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 160 ? 1 : 0;
    for (let x = 0; x < w; x++) for (let y = h - 1; y >= 0; y--) if (a[y * w + x]) { bot[x] = y; break; }
    return { a, w, h, bot }; };
  const M = new Map(); for (const l of layers) M.set(l, await mask(l));
  const col = (l, cam, x) => { const m = M.get(l); if (l.tileX) return (((x - Math.round(l.x) + Math.round(cam * l.speed)) % m.w) + m.w) % m.w;
    const xx = x - Math.round(l.x); return xx >= 0 && xx < m.w ? xx : -1; };
  const top = (cam, x, y) => { for (let i = layers.length - 1; i >= 0; i--) { const l = layers[i], m = M.get(l), yy = y - Math.round(l.y);
    if (yy < 0 || yy >= m.h) continue; const xx = col(l, cam, x); if (xx >= 0 && m.a[yy * m.w + xx]) return l; } return null; };
  const out = {};
  layers.forEach(L => {
    if (SKY.test(L.id) || L.stand != null || L.passing) return;
    let cols = 0, bad = 0, worst = 0;
    for (let cam = 0; cam < 4000; cam += 233) for (let x = 0; x < W; x += 2) {
      const xx = col(L, cam, x); if (xx < 0) continue; const b = M.get(L).bot[xx]; if (b < 0) continue;
      const y = Math.round(L.y) + b + 1; if (y >= H) continue;
      const v = top(cam, x, y); if (v === L) continue;
      cols++;
      if (!v || SKY.test(v.id)) { bad++; let n = 0; while (y + n < H) { const u = top(cam, x, y + n); if (u && !SKY.test(u.id)) break; n++; } worst = Math.max(worst, n); }
    }
    out[L.id] = { pct: cols ? +(100 * bad / cols).toFixed(2) : 0, worst };
  });
  return out;
}
const GLUED = { piran: [['house', 'far-shore']], predjama: [['stream', 'castle-cliff'], ['hill', 'castle-cliff']],
  ljubljanica: [['bridge', 'quay'], ['quay', 'town-castle']], barje: [['landmarks', 'channels']], grad: [['near-foreground-tree-frame', 'foreground-grass-lane']] };
const WALK = 1500;   // world px walked between the two measurements

run(async () => {
  const shots = [];
  for (const phone of [false, true]) {
    const ctx = await openGame({ phone, width: 1280, height: 800 });
    const { page, errors } = ctx;
    const ev = (fn, ...a) => page.evaluate(fn, ...a);
    const dev = phone ? 'phone' : 'desktop';
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);   // no cloud drift while measuring
    for (const [key, ri] of REGIONS) {
      const pid = `${key}-ljudska`;
      // the pack is built in, previewed as B, and its layers decode at their manifest size
      const info = await ev(async pid => { const P = window.__ZG.BGX.packs[pid]; if (!P) return null;
        const ok = await Promise.all(P.layers.map(l => new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth === l.w && im.naturalHeight === l.h); im.onerror = () => res(false); im.src = l.src; })));
        return { n: P.layers.length, webp: P.layers.every(l => l.src.startsWith('data:image/webp')), decoded: ok.every(Boolean), layers: P.layers.map(l => ({ id: l.id, speed: l.speed, tileX: l.tileX, front: l.front, stand: l.stand })) }; }, pid);
      if (!phone) {
        check(info && info.n >= 7 && info.webp && info.decoded, `${key}: the pack is built in, every layer WebP and decoded at its size`, JSON.stringify(info && { n: info.n, webp: info.webp, decoded: info.decoded }));
        const L = info.layers, lane = L.filter(l => l.stand != null);
        check(lane.length === 1 && lane[0].speed === 1 && lane[0].tileX, `${key}: the walking lane tiles at exactly 1.0`, JSON.stringify(lane));
        // back to front, nothing moves slower than what is behind it (reflections follow what they mirror)
        const moving = L.filter(l => l.tileX && !/reflection/.test(l.id));
        const breaks = moving.slice(1).filter((l, i) => l.speed + 1e-9 < moving[i].speed).map(l => l.id);
        check(!breaks.length, `${key}: speeds never decrease from back to front`, moving.map(l => `${l.id} ${l.speed}`).join(', '));
        check(L.filter(l => l.front).every(l => l.speed >= 1), `${key}: front layers move at least as fast as the lane`, JSON.stringify(L.filter(l => l.front)));
        // the trees the party walks past are out of focus (blurred in tools/art_folk_parallax.py), so the party is the sharp
        // thing on the road (Game Director, 8 Dec 2026)
        const conf = JSON.parse(require('fs').readFileSync(require('path').resolve(__dirname, '../data/backgrounds.json'), 'utf8')).packs[pid], tune = conf.layers;
        const man = JSON.parse(require('fs').readFileSync(require('path').resolve(__dirname, '..', conf.manifest), 'utf8')).layers;
        const passing = man.filter(l => tune[l.id] && tune[l.id].passing);
        if (passing.length) check(passing.every(l => l.blur > 0), `${key}: the trees the party walks past are out of focus`, passing.map(l => `${l.id} blur ${l.blur || 0}`).join(', '));
        // painted over the lane = nearer than the lane = in front of the actors (Game Director, 8 Dec 2026: the heroes walked
        // over Ptuj's oak, whose roots lie below their feet, because it was drawn behind them)
        const overLane = L.slice(L.findIndex(l => l.stand != null) + 1);
        check(overLane.every(l => l.front), `${key}: every layer painted over the walking lane stands in front of the actors`,
          overLane.map(l => `${l.id}${l.front ? ' front' : ' BEHIND'}`).join(', ') || 'none');
        check(L.filter(l => l.tileX && l.speed >= 0.2).length === L.filter(l => l.speed >= 0.2).length, `${key}: every layer at 0.2 or faster tiles, so it really scrolls with the walk`);
        (GLUED[key] || []).forEach(([a, b]) => { const A = L.find(l => l.id === a), Bl = L.find(l => l.id === b);
          check(A && Bl && A.speed === Bl.speed, `${key}: ${a} stands on ${b} and moves with it`, A && Bl ? `${A.speed} and ${Bl.speed}` : 'missing'); });
        if (key === 'predjama') {
          const mt = await ev(inMountain, pid);
          check(mt.same && mt.seen > 10 && mt.hidden === mt.seen && mt.bare === 0,
            'predjama: the castle stands in a mountain that goes on: it repeats with the cliff, its summit always behind the cliff, mountain in every column',
            JSON.stringify(mt));
          check(L.some(l => l.id === 'mountains' && l.speed < 0.12), 'predjama: far mountains behind the karst ridge', JSON.stringify(L.map(l => `${l.id} ${l.speed}`)));
        }
        if (key === 'ljubljanica') {
          const oc = await ev(oneCastle, pid);
          check(oc.castles === 1 && oc.bridgeShare < 0.4 && oc.glued, 'ljubljanica: one castle per stretch of town (no twin castles); the bridge stands alone on the quay, not without end',
            JSON.stringify(oc));
        }
        const gr = await ev(grounded, pid), skip = SKYLIT[key] || [];
        const air = Object.entries(gr).filter(([id, o]) => !HANGS.test(id) && !skip.includes(id) && o.pct > 1);
        check(!air.length, `${key}: every hill and mountain stands on land: no sky under a layer's base (at most 1 % of columns)`,
          Object.entries(gr).filter(([id]) => !HANGS.test(id) && !skip.includes(id)).map(([id, o]) => `${id} ${o.pct} %${o.worst ? ` (≤ ${o.worst} px)` : ''}`).join(', '));
        const fl = await ev(floating, pid);
        check(fl.cols > 1000 && fl.bad / fl.cols <= 0.005, `${key}: no slice floats over the lane: the far sky and hills never show between a slice and the lane's top edge`,
          `${(100 * fl.bad / fl.cols).toFixed(2)} % of ${fl.cols} columns at ${fl.cams} scroll positions${fl.bad ? `, worst ${fl.worst} canvas px` : ''}`);
      }
      // walk: measure each tiling layer before and after WALK world px
      await ev((ri) => { const Z = window.__ZG; Z.S.testMode = true; Z.S.mode = 'calm'; Z.setBgForce('B'); Z.newRun('krpan'); Z.joinHero('kurent'); Z.joinHero('matjaz'); Z.enterRegion(ri); Z.go('travel'); }, ri);
      await sleep(250);
      const at = x => ev(async x => { const R = window.__ZG.S.run; R.prompt = null; R.walking = false; R.x = x; await new Promise(r => setTimeout(r, 160));
        const sc = document.querySelector('.scene'), out = {};
        sc.querySelectorAll(':scope > .pbg-l').forEach(e => { out[e.dataset.layer] = { x: parseFloat(e.style.backgroundPositionX), tw: parseFloat(e.style.backgroundSize) }; });
        return { out, k: window.__ZG.S.mobile ? 0.62 : 1, layers: [...sc.querySelectorAll(':scope > .pbg-l')].map(e => e.dataset.layer) }; }, x);
      const a = await at(200), b = await at(200 + WALK);
      const P = await ev(pid => window.__ZG.BGX.packs[pid].layers.map(l => ({ id: l.id, speed: l.speed, tileX: l.tileX })), pid);
      const bad = [];
      P.filter(l => l.tileX).forEach(l => {
        const A = a.out[l.id], Bm = b.out[l.id], tw = Bm.tw, want = -WALK * a.k * l.speed;
        let moved = Bm.x - A.x; moved = ((moved - want) % tw + tw * 1.5) % tw - tw / 2 + want;   // the tile wraps: compare modulo its width
        if (Math.abs(moved - want) > 2) bad.push(`${l.id}: ${Math.round(moved)} not ${Math.round(want)}`);
      });
      check(a.layers.length === P.length && !bad.length, `${key} (${dev}): after ${WALK} px every tiling layer moved by distance × speed`, bad.join('; ') || `${P.filter(l => l.tileX).length} layers`);
      shots.push(page.screenshot({ path: require('path').join(require('./harness').OUT_DIR, `parallax-${key}-${dev}-road.png`) }));
      // trees the party walks past (`passing`, Triglav): in front of the party, faster than the lane, seen while it walks,
      // faded while it stands (a stop, a prompt) so they never hide anyone during a choice
      const pass = await ev(async () => { const R = window.__ZG.S.run, sc = document.querySelector('.scene'), els = [...sc.querySelectorAll(':scope > .pbg-l.passing')];
        if (!els.length) return null;
        const party = +getComputedStyle(sc.querySelector(':scope > .party')).zIndex || 0, op = () => els.map(e => +getComputedStyle(e).opacity);
        R.walking = false; await new Promise(r => setTimeout(r, 120)); const still = op();
        const was = R.stops.map(st => st.passed); R.stops.forEach(st => { st.passed = true; }); R.x = 0; R.prompt = null;   // a clear stretch of road
        R.walking = true; await new Promise(r => setTimeout(r, 160)); const walking = op(); R.walking = false;
        R.stops.forEach((st, i) => { st.passed = was[i]; });
        // where each one's picture ends at the bottom, in scene px (Game Director, 8 Dec 2026: a big near tree grows on the
        // near edge of the road, its roots at or below the scene's bottom edge, never between the party's feet and the edge)
        const H = sc.clientHeight, roots = els.map(e => Math.round(parseFloat(e.style.backgroundPositionY) + parseFloat(e.style.backgroundSize.split(' ')[1]) - H));
        return { z: els.map(e => +getComputedStyle(e).zIndex), party, still, walking, roots, ids: els.map(e => e.dataset.layer) }; });
      if (pass) check(pass.z.every(z => z > pass.party) && pass.walking.every(o => o === 1) && pass.still.every(o => o < 0.5),
        `${key} (${dev}): the trees the party walks past stand in front of it while it walks, and fade while it stands`, JSON.stringify(pass));
      if (pass) check(pass.roots.every(r => r >= 0), `${key} (${dev}): the trees the party walks past are rooted at or below the scene's bottom edge`,
        pass.ids.map((id, i) => `${id} ${pass.roots[i]} px`).join(', '));
      await Promise.all(shots.splice(0));
      // battle: the actors stand on the painted lane; front layers stay under the lowest feet
      await ev(() => { const Z = window.__ZG; Z.stopBattle(Z.S.run.stops.find(s => s.kind === 'battle' || s.kind === 'boss')); Z.B.enemies.forEach(e => { e.charge = -99; }); });
      await sleep(450);
      const feet = await ev(async pid => {
        const sc = document.querySelector('.scene'), r = sc.getBoundingClientRect(), P = window.__ZG.BGX.packs[pid];
        const lane = P.layers.find(l => l.stand != null), el = sc.querySelector(`[data-layer="${lane.id}"]`);
        const laneTop = parseFloat(el.style.backgroundPosition.split(' ')[1]);
        const z = window.__ZG.ZOOM || 1;   // in the scene's own pixels, as the layers' positions (a computer's battle may be scaled to fit)
        const sprites = [...sc.querySelectorAll('.party .sp, .enemies .sp')].filter(e => e.getBoundingClientRect().width).map(e => Math.round((e.getBoundingClientRect().bottom - r.top) / z));
        const fronts = P.layers.filter(l => l.front && !l.passing).map(l => parseFloat(sc.querySelector(`[data-layer="${l.id}"]`).style.backgroundPosition.split(' ')[1]));
        const passing = P.layers.filter(l => l.passing).map(l => getComputedStyle(sc.querySelector(`[data-layer="${l.id}"]`)).display);
        return { laneTop: Math.round(laneTop), feet: sprites, fronts: fronts.map(Math.round), passing, H: Math.round(r.height / z) }; }, pid);
      check(feet.feet.length >= 2 && feet.feet.every(f => f >= feet.laneTop), `${key} (${dev}): in battle every hero and enemy stands on the painted lane`, JSON.stringify(feet));
      check(feet.fronts.every(y => y >= Math.max(...feet.feet)), `${key} (${dev}): front layers stay under the lowest feet`, JSON.stringify(feet));
      if (feet.passing.length) check(feet.passing.every(p => p === 'none'), `${key} (${dev}): the trees the party walks past are not in a battle`, feet.passing.join());
      await page.screenshot({ path: require('path').join(require('./harness').OUT_DIR, `parallax-${key}-${dev}-battle.png`) });
    }
    check(errors.length === 0, `no page errors (${dev})`, errors.join(' | '));
    await ctx.browser.close();
  }
});
