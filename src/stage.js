// ============================================================ the folk theatre: painted battle animations (23 Dec 2026)
// Game Director, 23 Dec 2026: Codex's scenes (PR #87) in the battle, without the painted cards; the numbers stay.
// Direction: docs/art-workflow/FOLK_COMBAT_ANIMATION.md, FOLK_COMBAT_ROSTER.md. How it is built: docs/combat-stage.md.
//
//  staged(info, fn)  runs one action's rules (fn) and only looks: it compares the battle before and after, so the scene
//                    shows who was really hit, healed, raised, shielded, blocked or missed. It never decides anything.
//                    The floating numbers of the action are held back until its blow lands on the picture.
//  Stage.play(p)     plays a scene on two canvases, one behind the actors and one in front of them. The actors stay the
//                    battle's own elements: a scene only leans, lifts or turns them to their attack picture.
//
// The scenes keep Codex's drawing board: the attacker at x 190, the enemies at 566, 719 and 889, feet at about 391, a
// hero 198 tall (enemy turns: the enemy at 758–810, the party at 344, 142 and −60). spot() finds where the same actors
// stand now, and at() moves every point of the board there: near an actor nothing is stretched, only the empty middle is.
// One clock, 24 held pictures a second; it stops with the game's pause and ends with the battle. With reduced motion no
// scene plays: the actor holds the attack picture and the numbers show at once.
const STAGE_SPEED = 1.2, STAGE_HERO = 198;
let REC = null;   // the action being noted, or null
const stageOn = () => bgMotion() && S.screen === 'battle' && !!(B && UI.scene && UI.scene.isConnected);
const heroRef = k => ({ k }), foeRef = e => ({ e });
const refEl = r => r === 'party' ? UI.party : r.el || (r.e ? r.e.el : (UI.heroEls || [])[r.k]);
const refOf = el => { if (el === UI.party) return 'party'; const k = (UI.heroEls || []).indexOf(el); if (k >= 0) return heroRef(k); const e = B && B.enemies.find(x => x.el === el); return e ? foeRef(e) : { el }; };

function staged(info, fn) {
  if (REC || !stageOn()) return fn();
  const foes = B.enemies.filter(e => e.hp > 0), heroes = HEROES.map((_, k) => S.heroes[k]);
  const was = { foes: foes.map(e => [e, e.hp, e.stone || 0, e.burn, e.burnTurns, !!e.weak]), hp: heroes.map(st => [st.hp, st.down]), shield: B.shield, ward: B.ward || 0, evade: B.evade, rov: B.rov, guard: B.guard && B.guard.left, sleep: { ...B.sleep }, double: B.double };
  const at = new Map(); foes.forEach(e => at.set(e, Stage.spot(foeRef(e)))); heroes.forEach((_, k) => at.set(k, Stage.spot(heroRef(k))));
  const r = REC = { ...info, floats: [] }, b = B;
  try { return fn(); } finally {
    REC = null;
    if (B === b && stageOn()) {
      r.hit = was.foes.filter(([e, hp]) => e.hp < hp).map(x => x[0]);
      r.stoned = was.foes.filter(([e, , s]) => (e.stone || 0) > s).map(x => x[0]);
      r.burning = was.foes.filter(([e, , , u, n]) => e.hp > 0 && (e.burn !== u || e.burnTurns > n)).map(x => x[0]);
      r.cured = was.foes.filter(([e, hp]) => e.hp > hp).map(x => x[0]);
      r.wounded = []; r.healed = []; r.raised = [];
      was.hp.forEach(([hp, down], k) => { const st = S.heroes[k]; if (!st) return; if (down && !st.down) r.raised.push(k); else if (st.hp > hp && !down) r.healed.push(k); else if (st.hp < hp) r.wounded.push(k); });
      r.shielded = B.shield > was.shield || (B.ward || 0) > was.ward;
      r.blocked = B.shield < was.shield || (B.ward || 0) < was.ward;
      r.dodged = B.evade < was.evade || (!!was.rov && !B.rov);
      r.guard = was.guard && (B.guard ? B.guard.left : 0) < was.guard ? r.wounded.find(k => !was.hp[k][1]) : null;
      r.slept = Object.keys(B.sleep).filter(k => !was.sleep[k]).map(Number);
      r.brighter = B.double > (was.double || 1);
      r.at = at;
      try { Stage.record(r); } catch (err) { console.error(err); r.floats.forEach(f => floatOn(refEl(f[0]), f[1], f[2])); }
    } else r.floats.forEach(f => floatOn(refEl(f[0]), f[1], f[2]));
  }
}

const Stage = (() => {
const { sin, cos, PI, max, min, floor, hypot, atan2 } = Math;
const INK = '#4c2b1d', RED = '#b93419';
let list = [], raf = 0, last = 0, frame = -1, posed = new Set(), g = null, P = null, depth = 0;
const layers = new Map();   // scene element -> its two canvases

// ---------------------------------------------------------------- time, as in Codex's player
const unit = v => max(0, min(1, v)), phase = (v, a, b) => unit((v - a) / (b - a)), ease = t => t * t * (3 - 2 * t), go = (t, a, b) => ease(phase(t, a, b));
const win = (t, a, b, fade = .14) => phase(t, a, a + fade) * (1 - phase(t, b - fade, b)), arch = f => 4 * f * (1 - f);

// ---------------------------------------------------------------- places
function spot(ref, scene = UI.scene) {
  const el = refEl(ref); if (!el || !el.isConnected || !scene) return null;
  const c = actorCenter(el, scene), hgt = c.bottom - c.top; return { x: c.x, y: c.bottom, h: hgt };
}
// [board x, board y of the feet, place in the scene], from left to right on the board
function anchors(p) {
  p.pins.forEach(a => { const s = spot(a.ref, p.scene); if (s) a.at = s; });   // someone who left the stage keeps the last place
  return p.pins.filter(a => a.at).sort((a, b) => a.x - b.x);
}
function at(x, y) {
  const A = P.A, k = P.k; let i = 0;
  while (i < A.length - 1 && x > A[i + 1].x) i++;
  const a = A[i], b = A[i + 1];
  const from = q => [q.at.x + (x - q.x) * k, q.at.y - (q.y - y) * k];
  if (x <= a.x || !b) return from(a);
  const s = ease((x - a.x) / (b.x - a.x)), p = from(a), q = from(b);
  return [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
}
function place(x, y, r, scale, opacity = 1) {
  g.save();
  if (!depth++) { const [X, Y] = at(x, y); g.translate(X, Y); g.scale(P.k, P.k); } else g.translate(x, y);
  g.rotate(r); g.scale(scale, scale); g.globalAlpha *= unit(opacity);
}
const un = () => { depth--; g.restore(); };
function prop(id, x, y, scale = 1, r = 0, opacity = 1, flip = false) {
  if (!(opacity > 0) || !(scale > 0)) return;
  const img = STAGE_PROPS.sheet(id);
  place(x, y, r, scale, opacity); if (flip) g.scale(-1, 1);
  g.drawImage(img, -img.width / 4, -img.height / 4, img.width / 2, img.height / 2); un();
}
// lean (radians), lift and shift (board units) and the attack picture, on the battle's own element
function pose(ref, { lean = 0, lift = 0, dx = 0, act = false, bare = false, fade = 1 } = {}) {
  const el = refEl(ref); if (!el || !el.isConnected || el.classList.contains('down')) return;
  const q = P.poses.get(el) || { lean: 0, lift: 0, dx: 0, act: false, bare: false, fade: 1 };
  q.lean += lean; q.lift += lift; q.dx += dx; q.act = q.act || act; q.bare = q.bare || bare; q.fade = min(q.fade, fade); q.k = P.k; P.poses.set(el, q);
}

// ---------------------------------------------------------------- the shared gestures
const pivot = (t, angle = .06) => { const u = go(t, .06, .26) - go(t, P.len - .56, P.len - .22); pose(P.src, { lean: u * angle, dx: u * 8, act: u > .53 }); };
// the attacker stays planted: a small preparation and one held picture
function planted(t, hit, act = true, extra = {}) {
  const a = t - hit, wind = go(a, -.38, -.22) - go(a, -.22, -.08), push = go(a, -.2, -.04) - go(a, .08, .32);
  pose(P.src, { act: act && a >= -.18 && a < .16, lean: .045 * push - .038 * wind, ...extra });
}
// one sword and one club for everyone, over whoever is really struck
function impact(kind, t, hit, [x, y], mirror = false) {
  const f = Math.round(t * 24) - Math.ceil(hit * 24 - .0001); if (f < -7 || f > 7) return;
  const blunt = kind === 'club', fall = go(f, blunt ? -5 : -4, 0), stop = go(f, 1, 5);
  place(x, y - 72, 0, 1, win(f, -7, 7, 3)); if (mirror) g.scale(-1, 1);
  if (kind === 'sword' || blunt) {
    place(-81, -19 + fall * 13, -1.05 + 1.55 * fall - .11 * stop + (blunt ? -.22 : 0), 1.04);
    if (f >= -3 && f <= 3) { place(0, 0, blunt ? 0 : -.24, 1); prop('sweep', 73, -59, 1, 0, win(f, -3, 4, 2)); un(); }
    prop(kind, 61.5, -12); un();
  } else { const u = go(f, -4, 0) - .36 * stop; prop(kind, -55 + 54 * u, -27 + 25 * u, kind === 'fist' ? 1.48 : 1, -.28 + .37 * u, go(f, -5, -3)); }
  un();
}
function fly(id, t, start, end, x, y, tx, ty, height, size = 1, spin = 0, angle = 0) {
  const u = phase(t, start, end); if (u === 0 || u === 1) return;
  prop(id, x + (tx - x) * u, y + (ty - y) * u - height * arch(u), size, angle + spin * u, win(u, 0, 1, .1));
}
function sign(id, x, y, age, duration = 1, k = 1) { prop(id, x, y - 28 * go(age, 0, duration), k * (.74 + .26 * go(age, 0, .15)), .1 * sin(age * 7), win(age, 0, duration, .13)); }
function ray(x, y, tx, ty, w, alpha) {
  if (!alpha) return; const [a, b] = at(x, y), [c, d] = at(tx, ty), img = STAGE_PROPS.sheet('beam');
  g.save(); g.translate(a, b); g.rotate(atan2(d - b, c - a)); g.globalAlpha *= unit(alpha); g.drawImage(img, 0, -38 * w * P.k, hypot(c - a, d - b), 76 * w * P.k); g.restore();
}
function cloud(x, t, start, end, scale, storm = true) { const a = go(t, start, start + .35), l = go(t, end - .3, end); prop(storm ? 'storm' : 'cloud', x + 12 * (a - l), -60 + (a - l) * 122, scale); }
const guard = (t, start, end, x, type = 'crest', size = .74) => { const u = win(t, start, end, .24); prop(type, x, 373 - 61 * u, size, 0, u); };
const each = fn => P.F.forEach((f, i) => fn(f, i, P.hits[i]));   // every enemy the action really reached: f = [x, y] on the board

// ---------------------------------------------------------------- the heroes. t: seconds, front: before or behind the actors
const HERO = {
  perun(t, front, tier) {
    if (!front) {
      if (tier === 1) cloud(587, t, 0, 1.12, .76, false);
      if (tier === 2) cloud(582, t, 0, 1.43, 1.36);
      if (tier === 3) each(([x], i) => { cloud(x - 24, t, .12 * i, 1.63 + i * .12, 1.22 - i * .05); prop('rain', x - 24 - 24 * t, 133 + ((t + i * .3) * 84) % 35, 1, 0, win(t, .32 + i * .12, 1.31 + i * .12, .16)); });
      return;
    }
    const h0 = P.hits[0], cue = go(t, .06, .22) - go(t, tier === 3 ? 1.13 : h0 + .16, tier === 3 ? 1.48 : h0 + .4);
    pose(P.src, { act: cue > .53, lean: -.075 * cue, dx: 12 * cue });
    if (tier === 1) { const u = go(t, .28, .46); prop('bolt', 610 - 34 * u, 92 + 92 * u, 1.28, .04, win(t, .27, .76, .065)); }
    else if (tier === 2) {
      for (let i = 0; i < 2; i++) { const u = phase(t, .24 + i * .2, .75 + i * .2); prop('thunder', 311 + 224 * u, 198 - 59 * sin(u * PI) + 20 * i, 1.08, -.08 + .38 * u, win(u, 0, 1, .18)); }
      prop('bolt', 590, 163, 1.32, -.05, win(t, .64, 1.04, .08));
    } else each(([x], i, hit) => { const age = t - hit; prop(i === 1 ? 'fork' : 'bolt', x + [6, 0, 31][i], 80 + go(age, -.12, 0) * 82, i === 1 ? .93 : 1.28, i === 2 ? .07 : 0, win(age, -.12, i === 1 ? .35 : .28, .08)); });
  },
  kurent(t, front, tier) {
    if (!front) return;
    if (tier === 1) { planted(t, P.hits[0]); return impact('club', t, P.hits[0], P.F[0]); }
    if (tier === 3) {   // the snowman slips below the snow, a flower takes his place
      const melt = go(t, .91, 1.72), up = go(t, 0, .32);
      place(434, 388, 0, 1); g.beginPath(); g.rect(-89, -183, 158, 183); g.clip();
      prop('snowman', 0, 65 - 123 * up + 122 * melt, 1.1, -melt * .22); prop('sprig', -2, 32 - 58 * go(t, 1.42, 2), 1.2, 0, 1 - go(t, 2.45, 2.75)); un();
      prop('snow', 434, 388, 1 - .38 * melt, 0, win(t, 0, 2.75, .22));
    }
    const beats = P.beats, count = (t - beats[0]) / (beats[1] - beats[0]), on = go(t, 0, .14) * (1 - go(t, beats[4], beats[4] + .32));
    const sway = cos(PI * count) * on, hop = sin(PI * count) ** 2 * on * 29, f = count - floor(count), beat = win(f, 0, .65, .16) * on;
    pose(P.src, { lean: sway * .145, lift: hop, dx: -sway * 9 });
    if (beat > 0) { const x = 189 - sway * 9; for (const s of [-1, 1]) { const d = 208 * (.35 + .12 * f); prop('vibration', x + d * s, 393 - hop - 64 + s * sway * .145 * d, .98 * (.88 + .12 * beat), sway * .145, beat, s < 0); } prop('kick', x - 47 * sway, 397, .8, -sway * .27, beat, sway < 0); }
    each(([x, y], i, end) => { for (let k = 0; k < 2; k++) {   // two notes to each enemy the song reaches
      const f2 = phase(t, beats[i] + k * .135, end + k * .135); if (f2 <= 0 || f2 >= 1) continue;
      const u = 1 - (1 - f2) ** 1.17, hgt = (119 + i * 24 - k * 46) * arch(u);
      prop(['carmine', 'indigo', 'pair', 'ochre', 'indigo', 'carmine'][i * 2 + k], 205 + (x - 203) * u, 320 + (y - 409) * u - hgt + 13 * sin(PI * u * 4 + i), (k ? .84 : 1.12) * (.6 + .4 * go(f2, 0, .18)), .25 * sin(f2 * PI * 3 + i) - .1, win(f2, 0, 1, .12)); } });
  },
  stribog(t, front, tier) {
    if (!front && tier !== 3) return;
    const blow = t > .16 && t < P.len - .45, m = tier + 5; if (front) pose(P.src, { act: blow, lean: blow ? .045 : 0 });
    for (let i = 0; i < (tier === 1 ? 1 : 2); i++) {
      const f = phase(t, .2 + i * .45, m === 8 ? 1.78 + i * .43 : 1.36 + i * .45), a = win(f, 0, 1, .18); if (!a) continue;
      if (!front) { prop('wave', 285 + 700 * f, 354 - 49 * arch(f), 1.31 - i * .29, -.06, a); continue; }
      const x = 296 + 672 * f, y = 218 + 22 * sin(f * PI * 2 - i) - 38 * i;
      prop(i || m === 6 ? 'curl' : 'gust', x, y, [.92, 1.08, 1.24][tier - 1] * (.65 + .33 * go(f, 0, .23)), .26 * cos(f * PI * 2 - i), a);
      for (let j = 0; j < 4; j++) { const r = f * PI * 2.7 + j * 1.72; prop(j === 1 ? 'russet' : 'leaf', x + 54 * cos(r) + j * 23 - 63, y + 71 * sin(r), .85 + .22 * (j % 2), r, a); }
    }
  },
  svarog(t, front, tier) {
    if (!front) return; const hit = P.hits[0], strike = tier === 3 ? .48 : .34;
    if (tier === 1) { planted(t, hit); return impact('club', t, hit, P.F[0]); }
    const down = go(t, strike - .12, strike) - go(t, strike + .23, strike + .45), hot = win(t, .08, strike + .76, .17);
    if (tier === 3) { cloud(380, t, .04, 2.1, 1.1, true); for (let i = 0; i < 5; i++) prop('rays', 338 + i * 36, 119 + 18 * sin(i), .34, 0, win(t, .19 + i * .04, 1.67, .2)); }
    pose(P.src, { act: down > .54, lean: down * .02 - (1 - down) * .065 * hot });
    prop('anvil', 272, 419 - 35 * hot, 1, 0, hot); prop('iron', 268, 346, .86, 0, win(t, .11, strike + .16, .09)); prop('rays', 286, 318, .9, .32, win(t, strike - .03, strike + .3, .07));
    fly(tier === 3 ? 'sun' : 'iron', t, strike, hit, 285, 340, 564, 314, 77, tier === 3 ? .68 : .8, PI * 1.35);
  },
  mokos(t, front, tier) {
    const hit = P.hits[0];
    if (!front) { if (tier === 3) prop('rainbow', 285, 218 - 117 * go(t, .23, 1.15), 1.42, 0, win(t, .2, 2.48, .35)); return; }
    pivot(t, -.04); fly('bead', t, .23, hit, 241, 231, 556, 309, 62, .93, 1); prop('foam', 554, 327, .63, -.18, win(t, hit - .05, hit + .38, .12));
    if (tier === 2) { const s = win(t, .19, 1.95, .28); prop('spring', 289, 424 - 64 * s, 1, 0, s); }
    if (tier === 3) { const s = win(t, .6, 1.84, .22); prop('thread', 82, 307 - 99 * s, 1.12, -.14, s); }
    P.al.forEach(([x], i) => { for (let j = 0; j < tier; j++) fly('bead', t, .41 + j * .16 + i * .1, 1.06 + j * .16 + i * .1, 287, 341, x, 282, 120, .55 + j * .06, -1); });
  },
  veles(t, front, tier) {
    if (!front) { if (tier === 3) each(([x], i) => { const u = win(t, .25 + i * .26, 2.22, .25); prop('roots', x, 414 - 63 * u, 1.19, i * .07, u, i === 1); }); return; }
    pivot(t);
    if (tier === 1) fly('serpent', t, .2, .77, 271, 211, 545, 302, 31, 1, .32, -.06);
    if (tier === 2) { const d = go(t, .43, .67); prop('paw', 347 + 179 * go(t, .15, .65), 149 + 184 * d, 1.12, -.57 + .66 * d, win(t, .13, 1.12, .18)); prop('rays', 594, 251, 1, .45, win(t, .62, .99, .09)); }
    if (tier === 3) {
      for (let i = 0; i < 4; i++) { const u = win(t, .16 + i * .18, 1.65 + i * .12, .22); prop('roots', 337 + i * 60, 397 - 15 * u, .82, .04, u, i % 2); }
      each(([x, y], i) => { const u = win(t, .64 + i * .28, 2.18, .19); prop('serpent', x, y + 5 - 43 * u, .83, -.12, u, i === 1); });
    }
  },
  dazbog(t, front, tier) {
    const hit = P.hits[0], u = go(t, .12, hit), x = [466, 401, 45 + t * 367][tier - 1], y = [104, 240 - 126 * u, 111 - 29 * sin(PI * t / 2.6)][tier - 1], a = win(t, .02, P.len - .12, .31);
    if (!front) {
      if (tier === 2) prop('dawn', 401, y + 45, 1.22, 0, a);
      prop('sun', x, y, tier === 1 ? .79 : 1.04, t * .64, a);
      if (tier === 3) { prop('pony', x + 151, y + 26 - sin(t * 16) * 6, .94, .06, a); prop('cart', x + 46, y + 22, .91, .03, a); prop('wheel', x - 11, y + 49, .61, t * 5, a); prop('cloud', x + 45, y + 121, 1.36, 0, a); }
      return;
    }
    pivot(t); if (tier === 1) fly('sun', t, .14, .53, 253, 278, x, y, 39, .4, 1.2);
    ray(x, y + 21, 529, 277, tier === 1 ? .68 : .92, win(t, hit - .22, hit + .35, .155));
    if (P.r.brighter) { fly('sun', t, hit, hit + .53, x, y, 174, 152, 45, .51, 1.42); sign('sun', 178, 151, t - hit - .4, .78, .44); }
  },
  kresnik(t, front, tier) {
    if (!front) return;
    if (tier === 1) { planted(t, P.hits[0]); return impact('sword', t, P.hits[0], P.F[0]); }
    pivot(t); if (tier !== 2) return;
    each(([x, y], i) => { const [fx, fy] = i ? [P.F[0][0], 325] : [253, 350], f = phase(t, i ? .71 : .24, i ? 1.03 : .71); prop('fireline', fx + (x - fx) * f, fy + (y - 62 - fy) * f - 60 * arch(f), 1, -.8 + 1.54 * f, win(f, 0, 1, .21)); });
  },
  jurij(t, front, tier) {
    if (!front) return; const hit = P.hits[0];
    pivot(t, -.055); fly('leaf', t, .2, hit, 282, 208, 572, 314, 33, 1.52, 3.8);
    P.al.forEach(([x], i) => { fly('bud', t, .24 + i * .12, 1 + i * .12, 268, 230, x, 307, 100, .96, -.95, .72); if (tier > 1) for (let j = 0; j < 3; j++) fly('leaf', t, .4 + .16 * j, 1.04 + .16 * j, 326, 108, x, 285, 58, 1, 3 + j); });
    if (tier === 1) return;
    const b = win(t, .14, P.len - .08, .32); prop('branch', 334, 166 - 42 * b, 1.23, -.27 * b, b);
    [[347, 146], [373, 112], [413, 140], [456, 170], [439, 130], [458, 84], [491, 122], [521, 104]].forEach(([x, y], j) => prop('leaf', x - 70, y - 25, 1.03 * go(t, .26 + j * .109, .5 + j * .109), j % 2 ? -.61 : 1.2, b));
    for (let i = 0; i < (tier === 3 ? 6 : 3); i++) sign('sprig', 40 + i * 55, 413, t - .65 - i * .115, 1.09, .75 + i % 2 * .25);
  },
  vida(t, front, tier) {
    if (!front) return; pivot(t, -.065); prop('rays', 252, 224, .55, 1.43, win(t, .19, P.len - .35, .18));
    if (tier === 2) { const f = phase(t, .22, 1.16); prop('foam', 237 + 380 * f, 361 - 18 * sin(f * PI), 1.25, -.06, win(f, 0, 1, .16)); }
    if (tier === 3) for (let j = 0; j < 3; j++) fly('gull', t, .2 + j * .24, 1.82 + j * .22, 260, 197, 958, 135 + 22 * j, 91 - j * 16, .85, .39, -.23);
    for (let i = 0; i < [2, 3, 5][tier - 1]; i++) { const st = P.beats[i], f = phase(t, st, min(P.len - .04, st + .66 + .12 * i)), [x, y] = P.F[tier === 3 ? min(P.F.length - 1, i) : 0];
      prop(['indigo', 'pair', 'carmine', 'ochre', 'indigo'][i], 222 + (x - 222) * f, 220 + (y - 313) * f - 74 * arch(f) + 18 * sin(PI * 3 * f + i), 1.02, .16 * sin(7 * f), win(f, 0, 1, .13)); }
  },
  krpan(t, front, tier) {
    if (!front) return; const hit = P.hits[0];
    if (tier === 1) { planted(t, hit); impact('club', t, hit, P.F[0]); return sign('dust', 547, 392, t - hit, .58, 1.25); }
    if (tier === 3) { planted(t, hit, false, { bare: true }); return impact('sword', t, hit, P.F[0]); }
    if (P.rank === 1) { const beats = [.45, .82]; pose(P.src, { bare: true, lean: beats.reduce((s, b) => s + .062 * win(t, b - .13, b + .16, .12), 0) }); return beats.forEach(b => impact('fist', t, b, P.F[0])); }
    planted(t, .4, false, { bare: true });   // stopnja 2: one sack of salt; stopnja 3: two (Game Director, 22 Dec 2026)
    for (let j = 0; j < P.rank - 1; j++) { const f = phase(t, .4 + j * .13, .87 + j * .13), [x, y] = P.F[min(j, P.F.length - 1)];
      prop('salt', 268 + 31 * j + (x - 32 - (268 + 31 * j)) * f, 278 + j * 18 - 161 * arch(f) + (y - 51 - 278 - j * 18) * f, .83, .31 - j * .53 + f * 1.85, win(t, .1 + j * .05, 1.14 + j * .13, .11)); sign('dust', x - 14, 390, t - .9 - j * .13, .57, 1.26); }
  },
  matjaz(t, front, tier) {
    if (tier === 1) { if (front) { planted(t, P.hits[0]); impact('sword', t, P.hits[0], P.F[0]); } return; }
    if (tier === 2) {
      if (front) { pose(P.src, { lean: -.055 * arch(phase(t, 0, 1.5)) }); return sign('rays', 190, 181, t - .34, 1.36); }
      for (let i = 0; i < 2; i++) { const u = win(t, .32 + i * .24, 2.08, .32); prop('standard', 72 + 247 * i, 311 - 82 * u, .88, .07 * sin(8 * t + i), u, i === 1); } return;
    }
    if (!front) { const up = go(t, .72, 1.28); prop('trunk', 110, 316 - 63 * up, .78 + .61 * up, 0, win(t, .05, 2.45, .32)); return; }
    pose(P.src, { act: t > 1.36 && t < 1.89 }); leaves(t, 1.09, 105, 149); each(([x], i) => fly('sun', t, 1.23, P.hits[i], 210, 222, x, 302, 59, .55, 2));
  },
  erazem(t, front, tier) {
    if (tier === 1) { if (front) { planted(t, P.hits[0]); impact('sword', t, P.hits[0], P.F[0]); } return; }
    if (tier === 2) { if (!front) return; pose(P.src, { act: t > .19 && t < .69 }); fly('cherries', t, .24, .87, 250, 224, 568, 318, 107, 1.06, 1); return P.al.forEach(([x]) => fly('leaf', t, .81, 1.31, 548, 291, x, 229, 107, 1.54, 2)); }
    const u = win(t, .1, P.len - .1, .33); if (!front) return prop('arch', 197, 455 - 133 * u, 1.18, 0, u);   // the way under the rock is open
    if (P.counter) { planted(t, P.hits[0]); impact('sword', t, P.hits[0], P.F[0]); } else pose(P.src, { fade: 1 - .55 * u });
  },
  ajda(t, front, tier) {
    if (tier === 1) {
      if (!front) return; pose(P.src, { act: t > .16 && t < .45, lean: -.1 * arch(phase(t, 0, .5)) }); const f = phase(t, .42, .94);
      prop('stone', 266 + 305 * f, 230 - 142 * arch(f) + 97 * f, .53 + .4 * f, f * 2, win(t, .38, 1.14, .11));
      return each(([x, y], i) => { sign('dust', x, y, t - .92 - i * .12, .59); if (i) fly('stone', t, .93, 1.13 + i * .08, 558, 321, x, y - 54, 83, .36, i * 2); });
    }
    if (tier === 2) { const u = win(t, .2, P.len - .1, .35); if (!front) prop('arch', 190, 391 - 134 * u, 1.39, 0, u); else pose(P.src, { lean: -.05 * u }); return; }
    if (!front) return; pose(P.src, { lean: .11 * arch(phase(t, .12, 1.17)) });
    each(([x], i) => { fly('stone', t, .25 + i * .12, .8 + i * .24, 245, 305, x, 339, 32, .4, 1.8); sign('dust', x, 386, t - .76 - i * .24, .67); });
  },
  klepec(t, front, tier) {
    if (!front) return; const hit = P.hits[0]; planted(t, hit, false); if (tier === 2) leaves(t, hit, 566, 325);
    if (tier === 3) {
      const k = go(t, hit, hit + .38);
      for (const s of [-1, 1]) { place(566 + s * 64 * k, 361 + 12 * k, s * k * .62, 1, win(t, .49, 1.83, .21)); g.beginPath(); g.rect(s < 0 ? -50 : 0, -56, 50, 112); g.clip(); prop('stump', 0, 0); un(); }
      sign('rays', 205, 181, t - 1.32, .79, 1.14);
    }
    impact('club', t, hit, P.F[0]);
  },
  // the party's common blow (no hero's letters in the word): a fist from nobody in particular
  common(t, front) { if (front) impact('fist', t, P.hits[0], P.F[0]); },
};
function leaves(t, start, x, y, n = 5) { for (let j = 0; j < n; j++) { const f = phase(t, start + .04 * j, start + .04 * j + .63); prop(j % 2 ? 'leaf' : 'russet', x + 100 * sin(j * 3.1 + 1) * f, y - 78 * arch(f) + 50 * f, 1, j + f * 3, win(f, 0, 1, .15)); } }
// [seconds, when each enemy is struck, the beats of a song]
const TIME = {
  perun: [[1.18, [.46]], [1.55, [.72]], [1.98, [.58, .78, .98]]], kurent: [[1.29, [.51]], [2, [.83, 1.26, 1.68], [.2, .56, .92, 1.28, 1.64]], [2.76, [1.15, 1.66, 2.14], [.43, .88, 1.33, 1.78, 2.2]]],
  stribog: [[1.65, [.65, .87, 1.12]], [2.02, [.68, .9, 1.16]], [2.35, [.91, 1.18, 1.48]]], svarog: [[1.45, [.66]], [1.95, [.69]], [2.45, [.89]]], mokos: [[1.73, [.72]], [2.12, [.85]], [2.65, [.75]]],
  veles: [[1.54, [.65]], [1.72, [.67]], [2.42, [.82, 1.1, 1.38]]], dazbog: [[1.43, [.64]], [2.17, [.96]], [2.61, [1.12]]], kresnik: [[1.54, [.53]], [1.85, [.7, 1.02]], [1.9, [.48, .69, .9]]],
  jurij: [[1.75, [.67]], [2.15, [.79]], [2.76, [.91]]], vida: [[1.73, [.87], [.27, .63]], [2.08, [.89], [.21, .56, .89]], [2.64, [.94, 1.2, 1.46], [.22, .58, .94, 1.32, 1.64]]], krpan: [[1.45, [.56]], [1.7, [.45]], [1.62, [.61]]],
  matjaz: [[1.64, [.57]], [2.24, []], [2.64, [1.62, 1.68, 1.74]]], erazem: [[1.47, [.55]], [1.95, [.81]], [1.3, []]], ajda: [[1.97, [.94, 1.06, 1.18]], [1.6, []], [2.29, [.78, 1.02, 1.26]]], klepec: [[1.79, [.78]], [1.95, [.86]], [2.14, [1.07]]],
  common: [[1, [.4]]],
};
const GUARD = { svarog: ['shield', .8], matjaz: ['round', .9] };
// what the action really left behind, over the ones it left it on
function outcome(t) {
  const r = P.r, h0 = P.hits[0] || .5;
  P.al.forEach(([x, , k], i) => { if (r.raised.includes(k)) for (let j = 0; j < 3; j++) sign('sprig', x - 50 + j * 50, 405, t - h0 - .3 - j * .12, .72, .72); if (r.raised.includes(k) || r.healed.includes(k)) sign('heart', x, 179, t - h0 - .2 - i * .08, .8, .9); });
  if (r.healed.includes(P.src.k)) sign('heart', 190, 179, t - h0 - .2, .8, .9);
  if (r.shielded) guard(t, h0 + .1, h0 + .1 + .95, 300, ...(GUARD[P.key] || ['crest', .74]));
  each(([x, y], i, hit) => {
    const e = P.foes[i], a = win(t, hit - .02, hit + .79, .14); if (!e) return;
    if (r.burning.includes(e)) {
      if (e.dot === 'zastrupljen') sign('venom', x + 34, y - 160, t - hit, .78, .85);
      else if (e.dot === 'krvavi') for (let j = 0; j < 2; j++) { place(x, y - 61 + 8 * j, -.44, 1, win(t, hit + .1 + j * .06, hit + .7, .14)); g.fillStyle = RED; g.fill(new Path2D('M-34 0Q-5 -14 32 -2Q-8 -5 -34 0')); un(); }
      else prop('blaze', x + 26, y - 28 - 15 * a, .85 + .05 * sin(18 * t), .1 * sin(t * 12), a);
    }
    if (r.stoned.includes(e)) { const s = win(t, hit - .1, P.len - .15, .14); prop('stone', x, y - 38, 1.05, 0, s); prop('faceplate', x, y - (i ? 111 : 96), .84, 0, s); }
  });
}
// an enemy (or, on the other side, a hero) tips back as the blow lands
function flinch(ref, t, hit, x, y, dir) {
  const a = t - hit, u = go(a, 0, .1) - go(a, .14, .38); if (u <= 0) return;
  pose(ref, { lean: .15 * u * dir, dx: 11 * u * dir, lift: 6 * u }); if (a < .29) prop('kick', x + 34 * dir, y - 161 - 16 * u, .9, .42 * dir, win(a, 0, .29, .055), dir < 0);
}

// ---------------------------------------------------------------- the enemies' turns. P.F: the heroes reached, P.miss: they slipped away
const FOE = {
  bite(t, id) { if (id === 'zmajcek') sign('spark', 708, 235, t - .09, .52, .57); if (id === 'mladic') sign('dust', 704, 352, t - .1, .64, .65); each(([x, y], i, hit) => impact('fangs', t, hit, [x, y + (id === 'pesjan' ? 26 : 0)], true)); },
  teeth(t) { sign('moon', 761, 168, t - .12, .94, .71); each((f, i, hit) => impact('fangs', t, hit, f, true)); },
  hunt(t) { for (let j = 0; j < 2; j++) sign('paw', 591 - j * 125, 382, t - .16 - .29 * j, .58, .58); FOE.bite(t, 'pesjan'); },
  pick(t) { each((f, i, hit) => impact('club', t, hit, f, true)); },
  howl(t) { sign('moon', 651, 147, t - .09, 1.77, 1.06); for (let j = 0; j < 3; j++) fly('vibration', t, .28 + .24 * j, .87 + .24 * j, 698, 248, 603, 158, 24, .8, -.52, 2.9); sign('crestFire', 758, 188, t - .76, 1.23, .77); },
  veil(t) { const [x] = P.F[0], h = P.hits[0]; fly('veil', t, .19, h + .07, 694, 285, x, 298, 80, 1.02, -.36, .16); prop('veil', x, 313, .98, .15, win(t, .75, 1.45, .17)); },
  curse(t) { const [x] = P.F[0], h = P.hits[0]; fly('hex', t, .19, h + .07, 694, 285, x, 298, 80, 1.02, -.36, .16); sign('hex', x, 302, t - .74, .74, .72); },
  song(t) { const [x] = P.F[0]; sign('moon', 491, 168, t - .12, 1.88); for (let j = 0; j < 3; j++) fly(['indigo', 'pair', 'carmine'][j], t, .18 + .33 * j, 1.01 + .32 * j, 725, 238, x + 24, 246, 92 - j * 17, 1.13, -.61, .3); sign('lid', x + 31, 190, t - P.hits[0] + .12, 1, .96); },
  gaze(t) { const [x] = P.F[0]; sign('eye', 701, 211, t - .09, .94, .82); fly('eye', t, .49, 1.18, 685, 190, x + 19, 178, 41, .85); sign('lid', x + 31, 190, t - P.hits[0] + .12, 1, .96); },
  sparks(t) { for (let j = 0; j < 5; j++) fly('spark', t, .22 + .08 * j, 1.05, 711, 284, P.F[j % P.F.length][0] + 23 * cos(j * 3), 311 + 18 * sin(j * 4), 112 - j * 14, .58 + .13 * (j % 3), 2); each(([x]) => sign('spark', x, 320, t - .9, .53, 1.05)); },
  rockfall(t, id) { const dust = id === 'mladic'; for (let j = 0; j < 4; j++) { const st = .23 + .17 * j, x = 450 - j * 107; fly(dust ? 'dust' : 'stone', t, st, st + .57, dust ? 698 : x + 21, dust ? 244 : 95, x, 392, dust ? 98 : 0, dust ? .85 : .47, dust ? .43 : 1.87); prop('stone', x, 399, .48, -.17 + j * .18, win(t, st + .46, P.len - .04, .16)); sign('dust', x, 390, t - st - .48, .55, .72); } },
  heal(t) { const [x] = P.F[0]; for (let i = 0; i < 3; i++) fly('bead', t, .22 + .18 * i, .96 + .18 * i, 683, 266, x, 305, 147 - i * 22, .82, .59, -.34); sign('heart', x, 149, t - 1.08, .98); sign('foam', x, 398, t - .86, .93, 1.19); },
  flood(t) { const a = win(t, .28, P.len - .06, .37); waterline(490 - 56 * a + 5 * sin(7 * t), 127 * go(t, .21, 1.64), a); for (let i = 0; i < 2; i++) { const f = phase(t, .18 + .37 * i, 1.48 + .38 * i); prop('wave', 698 - 811 * f, 359 - 35 * arch(f), .89, -.06, win(f, 0, 1, .17), true); } },
  wave(t) { const [x] = P.F[0], f = go(t, .22, .83); prop('wave', 685 - (657 - x) * f, 320 - 27 * arch(f), .95, -.16 * (1 - f), win(t, .23, 1.32, .19), true); sign('foam', x, 338, t - .76, .77, 1.04); },
  embrace(t) { const [x] = P.F[0], f = go(t, .22, .94); prop('wave', 685 - (657 - x) * f, 320 - 27 * arch(f), .95, -.16 * (1 - f), win(t, .23, 1.32, .19), true); prop('wave', x - 113 + 73 * f, 320, .94, 0, win(t, .62, 1.41, .2)); sign('foam', x, 338, t - .76, .77, 1.04); },
  claws(t) { const [x] = P.F[0], f = go(t, .47, .77); prop('talons', x + 62 - 68 * f, 231 + 84 * f, 1.26, .21, win(t, .45, 1.3, .16)); },
  stomp(t) { for (let i = 0; i < 3; i++) prop('crack', 598 - i * 210, 395, 1, 0, win(t, .83 + i * .087, 1.96, .14)); sign('dust', 740, 400, t - .82, .81, 1.2);
    P.al.forEach(([x]) => { for (const s of [-1, 1]) prop('spark', x + s * 36 * cos(t * 6), 183 + s * 14 * sin(t * 6), .54, t * 3, win(t, 1.12, 2.1, .15)); }); },
  breath(t) {
    prop('breath', 570, 275, .85, -.32, win(t, 1.39, 2.38, .14));
    for (let j = 0; j < 4; j++) { const f = phase(t, 1.41 + .135 * j, 2.34 + .135 * j); prop('breath', 639 - 750 * f, 271 + (P.miss ? 118 : 65) * go(f, 0, .62) + 8 * sin(7 * f + j), .65 + (P.miss ? .18 : .34) * go(f, 0, .39), -.29 * (1 - f), win(f, 0, 1, .17)); }
    if (!P.miss) each(([x], i) => sign('blaze', x + 44, 373, t - 2.17 - .22 * i, 1.02, .72));
  },
  whirl(t) { event(t, 'riverWheel'); }, firestorm(t) { event(t, 'blaze'); },
  rally(t) { sign('crestFire', 808, 122, t - .09, 2.32, 1.04); for (let j = 0; j < 3; j++) fly('vibration', t, .27 + .22 * j, .84 + .22 * j, 707, 165, 544, 115, 22, .95, .56, 2.78);
    P.come.forEach((e, i) => { const u = 1 - go(t, .88 + i * .2, 1.55 + i * .2); pose(foeRef(e), { dx: 110 * u, lift: 90 * u, fade: go(t, .85 + i * .2, 1.35 + i * .2) }); }); },
  chain(t, id, front) { each(([x], i, hit) => { if (!front) cloud(x, t, .12 * i, 1.84 + .11 * i, 1.09); else prop('bolt', x + 10, 110 + 80 * go(t, hit - .16, hit), max(.6, 1.27 - .32 * i), .04, win(t, hit - .16, hit + .49, .1)); }); },
  forge(t, id, front) { if (!front) return; const s = win(t, .04, P.len - .13, .26); prop('anvil', 653, 382, .97, 0, s); prop('iron', 654, 335, .94, 0, win(t, .14, .53, .09)); sign('rays', 650, 318, t - .38, .54); impact('club', t, P.hits[0], P.F[0], true);
    for (let j = 0; j < 3; j++) { fly('iron', t, .51 + .11 * j, 1.14 + .15 * j, 657, 327, 154 + 82 * j, 403, 83, .68, -2.14); prop('iron', 154 + 82 * j, 403, .68, 0, win(t, 1.04 + .15 * j, 2.28, .19)); } },
  drain(t, id, front) { if (!front) return; each(([x], i) => { const st = .53 + .34 * i; prop('foam', x, 340, .78, 0, win(t, st - .08, st + .32, .1)); if (P.r.cured.length) for (let j = 0; j < 2; j++) fly('bead', t, st + .14 * j, st + .98 + .14 * j, x, 302, 734, 218, 108 - j * 31, 1 - j * .25, .56, -.41); }); if (P.r.cured.length) sign('heart', 794, 143, t - 1.58, 1.05, 1.06); },
  chariot(t, id, front) { const u = go(t, .1, 1.78), x = 731 - 510 * u, y = 119 - 31 * arch(u), s = win(t, .04, P.len - .13, .26);
    if (!front) { prop('pony', x - 136, y + 9 + 5 * sin(17 * t), .83, .07, s, true); prop('cart', x - 36, y + 25, .82, .05, s, true); prop('wheel', x + 15, y + 48, .55, -5 * t, s); return prop('sun', x, y, .83 + .27 * u, -t, s); }
    each(([tx]) => ray(x, y + 32, tx, 297, .68, win(t, .83, 1.53, .21))); sign('sun', 796, 149, t - 1.46, 1.13, .57); },
  breeze(t, id, front) { gale(t, false, front); }, tempest(t, id, front) { gale(t, true, front); },
  root(t, id, front) { if (!front) return; for (let j = 0; j < 5; j++) { const f = win(t, .18 + j * .19, 2.25, .23); prop('roots', 656 - j * 137, 417 - 50 * f, .95, 0, f, j % 2); } each(([x]) => prop('serpent', x, 343, .81, -.12, win(t, 1.02, 2.13, .22), true)); },
};
function gale(t, big, front) {
  if (!front) { if (big) prop('wave', 706 - 794 * phase(t, .19, 1.81), 326, 1.22, 0, win(t, .04, P.len - .13, .26), true); return; }
  for (let j = 0; j < (big ? 2 : 1); j++) { const f = phase(t, .18 + .38 * j, (big ? 1.66 : 1.26) + .33 * j), x = 692 - 787 * f, y = 259 - 63 * arch(f) + j * 61, a = win(f, 0, 1, .16);
    prop(big ? 'gust' : 'curl', x, y, big ? 1.24 : 1.01, .22 * cos(f * 6), a, true); for (let i = 0; i < 3; i++) prop(i === 1 ? 'russet' : 'leaf', x + 83 * cos(i * 2 + f * 7), y + 61 * sin(i * 2 + f * 7), 1, i + f * 6, a); }
}
// one unbroken strip of water across the whole scene, whatever its width
function waterline(y, drift, alpha) {
  const img = STAGE_PROPS.sheet('river'), k = P.k, Y = at(262, y)[1];
  g.save(); g.globalAlpha *= unit(alpha); for (let x = -224 - drift % 224; x * k < P.scene.clientWidth; x += 223) g.drawImage(img, x * k, Y - 30 * k, 224 * k, 61 * k); g.restore();
}
function event(t, what) {
  const fire = what === 'blaze', fade = 1 - go(t, 1.55, 2.31), x = 396;
  if (fire) for (let j = 0; j < 6; j++) prop('blaze', 627 - 103 * j, 126 - 26 * sin(j * 1.9 + t * 3), .82, -.23, fade); else prop('riverWheel', x, 153, 1.22, t * 3.1, fade);
  each(([tx]) => { if (fire) fly('blaze', t, 1.25, 1.79, tx + 53, 124, tx - 17, 369, 0, .91, .33, -.1); else fly('foam', t, 1.16, 1.83, x, 164, tx, 367, 32, 1.05, -.56, .36); sign(fire ? 'spark' : 'foam', tx, 370, t - 1.53, .81, .94); });
}
// scene: [seconds, when the heroes are struck, when it starts (a real charge has already shown the rest)]
const FTIME = { bite: [1.42, [.58, .66, .74]], teeth: [1.56, [.65]], hunt: [1.98, [1.03, 1.03, 1.03]], pick: [1.55, [.62]], howl: [2.04, []], veil: [1.69, [.81]], curse: [1.73, [.82]], song: [2.45, [1.43]], gaze: [2.18, [1.26]], sparks: [1.94, [.95, .95, .95]], rockfall: [2.12, []],
  heal: [2.13, []], flood: [2.15, []], wave: [1.67, [.83]], embrace: [1.92, [.94]], claws: [1.67, [.71]], stomp: [2.25, [1.03, 1.11, 1.19]], breath: [3.4, [1.84, 2.17, 2.3], 1.3], whirl: [2.6, [1.57, 1.57, 1.57], 1.1], firestorm: [2.6, [1.58, 1.58, 1.58], 1.1], rally: [2.58, []],
  chain: [2.34, [.78, 1.01, 1.24]], forge: [2.41, [.84, 1.09, 1.2]], drain: [2.65, [.64, .98, 1.32]], chariot: [2.69, [1.02, 1.02, 1.02]], breeze: [1.71, [.68, .96, 1.1]], tempest: [2.38, [.85, 1.18, 1.35]], root: [2.43, [.72, .96, 1.2]] };
// these keep the quiet picture: the attack picture shows a tool the blow does not use, or (the dragons) the flame of the breath
const STILL = new Set(['bite', 'teeth', 'howl', 'hunt', 'claws', 'stomp', 'rally', 'firestorm']);
const FOE_SCENE = { skrat: { attack: 'bite' }, mora: { attack: 'veil', sleep: 'song' }, volkodlak: { attack: 'teeth' }, vila: { attack: 'wave' }, vesca: { attack: 'curse', sleep: 'gaze' }, perkmandeljc: { attack: 'pick' }, pesjan: { attack: 'bite', heavy: 'hunt' }, zmajcek: { attack: 'bite', heavy: 'sparks' }, mladic: { attack: 'bite' },
  povodni: { attack: 'embrace', event: 'whirl' }, lintvern: { attack: 'claws', scratch: 'claws', stomp: 'stomp', breath: 'breath', event: 'firestorm' }, bog: { perun: 'chain', svarog: 'forge', mokos: 'drain', dazbog: 'chariot', stribog: 'tempest', veles: 'root' } };
const foeScene = (e, act) => e.god ? (act === 'gust' ? 'breeze' : act === 'special' ? FOE_SCENE.bog[e.god] : 'bite') : (FOE_SCENE[e.key] || {})[act] || { heal: 'heal', flood: 'flood', lock: 'rockfall', sleep: 'song', howl: 'howl', rally: 'rally' }[act] || 'bite';

// ---------------------------------------------------------------- from a noted action to a scene
const FX = [[566, 387], [719, 367], [889, 397]], PX = [344, 142, -60];
function record(r) {
  if (r.foe && !r.act) return flush(r.floats, 0);
  const p = { r, scene: UI.scene, t: 0, poses: null, al: [], come: r.come || [] };
  if (r.foe) {
    const e = r.foe, key = foeScene(e, r.act); p.src = foeRef(e); p.key = key; p.id = e.key; p.fn = FOE[key]; p.foeTurn = true;
    const [len, hits, from = 0] = FTIME[key]; p.len = len; p.t = from;
    const all = ['hunt', 'sparks', 'stomp', 'breath', 'whirl', 'firestorm', 'chain', 'forge', 'drain', 'chariot', 'breeze', 'tempest', 'root'].includes(key), up = [...r.at.keys()].filter(k => typeof k === 'number' && r.at.get(k) && (!S.heroes[k].down || r.wounded.includes(k)));
    p.miss = r.dodged && !r.wounded.length;
    let who = key === 'song' || key === 'gaze' ? r.slept : all ? up : r.wounded.slice(0, 1);
    if (!who.length) who = up.slice(-1);   // the shield took it, or everyone slipped away
    who = who.slice().sort((a, b) => r.at.get(b).x - r.at.get(a).x);
    if (key === 'heal') { p.F = [[517, 393]]; p.pins = [{ x: 517, y: 393, ref: foeRef(r.cured[0] || e), at: r.at.get(r.cured[0] || e) }]; p.heroes = []; }
    else { p.F = who.map((k, i) => [who.length === 1 ? 262 : PX[i], 391]); p.heroes = who; p.pins = who.map((k, i) => ({ x: p.F[i][0], y: 391, ref: heroRef(k), at: r.at.get(k) })); }
    p.al = p.F.filter((_, i) => r.slept.includes(who[i]));
    p.pins.push({ x: key === 'claws' || key === 'stomp' || key === 'breath' || key === 'rally' ? 810 : 770, y: 393, ref: p.src, at: r.at.get(e) });
    p.hits = p.F.map((_, i) => hits[i] ?? (hits.length ? hits[hits.length - 1] : 99));
    p.contact = hits[0] ?? .4;
  } else {
    let key = r.key, tier = r.tier || 1; const k = r.k;
    if (!TIME[key]) key = 'common';
    if (r.strike && ['matjaz2', 'erazem3', 'ajda2', 'ajda3'].includes(key + tier)) tier = 1;   // a crossword's word always strikes
    p.src = r.el ? { el: r.el } : heroRef(k); p.key = key; p.tier = tier; p.rank = r.rank || 1; p.counter = r.counter; p.fn = HERO[key];
    let [len, hits, beats] = TIME[key][min(tier, TIME[key].length) - 1];
    if (key === 'krpan' && tier === 2) [len, hits] = p.rank === 1 ? [1.7, [.45]] : [1.96, [.89, 1.02]];
    if (r.counter) { [len, hits] = [1.7, [.8]]; p.t = -(r.wait || 0); }
    p.len = len; p.beats = beats;
    p.foes = [...new Set([...r.hit, ...r.stoned, ...(r.target ? [r.target] : [])])].slice(0, 3);
    if (r.target && r.hit.includes(r.target)) p.foes = [r.target, ...p.foes.filter(e => e !== r.target)];
    else if (r.hit.length || r.stoned.length) p.foes = p.foes.filter(e => e !== r.target || r.stoned.includes(e));
    p.F = p.foes.map((_, i) => FX[i]);
    p.hits = p.F.map((_, i) => hits[i] ?? (hits.length ? hits[hits.length - 1] + .12 * (i - hits.length + 1) : 99)); if (!p.hits.length) p.hits = [hits[0] ?? .5];
    const seat = r.el ? r.seat : r.at.get(k) || spot(heroRef(k));
    p.pins = [{ x: 190, y: 391, ref: p.src, at: seat }, ...p.foes.map((e, i) => ({ x: FX[i][0], y: FX[i][1], ref: e.el instanceof Element && r.el ? { el: e.el } : foeRef(e), at: r.at.get(e) }))];
    (r.el ? [] : [...r.raised, ...r.healed.filter(j => j !== k)]).forEach((j, i) => { p.al.push([-40 - 120 * i, 391, j]); p.pins.push({ x: -40 - 120 * i, y: 391, ref: heroRef(j), at: r.at.get(j) || spot(heroRef(j)) }); });
    p.contact = hits[0] ?? .4;
    if (!p.F.length && !['matjaz2', 'erazem3', 'ajda2'].includes(key + tier)) return flush(r.floats, 0);   // nobody was reached: nothing to show
    // a beaten or struck enemy falls or flickers when the blow lands on the picture, not before
    if (!r.el) r.hit.forEach(e => { const i = p.foes.indexOf(e), s = secs2(p, i < 0 ? p.contact : p.hits[i]); e.fallAt = performance.now() + s * 1000; if (e.el) e.el.classList.remove('hit', 'dead'); p.fall = p.fall || []; p.fall.push([e, i < 0 ? p.contact : p.hits[i]]); });
  }
  if (p.key === 'krpan' && p.tier === 2 && p.rank === 1) p.second = .82;
  // Skrivni rov: the hero who slipped away strikes back in a scene of his own, once the enemy's blow has passed
  if (r.foe && r.counter != null) {
    const back = r.floats.filter(([ref]) => ref.e === r.foe); r.floats = r.floats.filter(f => !back.includes(f));
    if (r.hit.includes(r.foe)) record({ k: r.counter, key: 'erazem', tier: 3, rank: 3, counter: true, wait: p.contact - p.t, target: r.foe, hit: [r.foe], stoned: [], burning: [], cured: [], wounded: [], healed: [], raised: [], slept: [], floats: back, at: r.at });
  }
  p.floats = r.floats.map(([ref, text, kind]) => ({ ref, text, kind, at: when(p, ref) }));
  play(p);
}
const secs2 = (p, t) => max(0, (t - p.t) / STAGE_SPEED);
function when(p, ref) {
  if (ref.e) { const i = (p.foes || []).indexOf(ref.e); let t = i >= 0 ? p.hits[i] : p.contact; p.seen = p.seen || new Map(); const n = p.seen.get(ref.e) || 0; p.seen.set(ref.e, n + 1); if (n && p.second) t = p.second; return t; }
  if (ref.k != null && p.foeTurn) { const i = p.heroes.indexOf(ref.k); return i >= 0 ? min(p.hits[i], p.len) : p.contact; }
  return p.contact;
}
const flush = (floats, now) => floats.forEach(f => { const [ref, text, kind] = Array.isArray(f) ? f : [f.ref, f.text, f.kind]; floatOn(refEl(ref), text, kind); });
function play(p) {
  // the same actor again: the older scene has landed its blows by now, its trailing leaves can go
  list = list.filter(q => q.scene !== p.scene || refEl(q.src) !== refEl(p.src) || (end(q), false));
  while (list.filter(q => q.scene === p.scene).length >= 4) { const q = list.find(x => x.scene === p.scene); end(q); list.splice(list.indexOf(q), 1); }
  list.push(p); wake();
}
function land(p) {   // numbers and falls whose moment has come
  if (p.floats) p.floats = p.floats.filter(f => p.t < f.at || (flush([f]), false));
  if (p.fall) p.fall = p.fall.filter(([e, at0]) => { if (p.t < at0) return true; e.fallAt = 0; if (e.el && e.el.isConnected) { if (e.hp <= 0) e.el.classList.add('dead'); } return false; });
}
const end = p => { p.t = 99; land(p); };
function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

// ---------------------------------------------------------------- a boss getting ready: drawn from the real charge, gone the moment it breaks
function warnings() {
  if (!stageOn() || B.over) return [];
  return B.enemies.filter(e => e.hp > 0 && (e.charging || (e.gather && !e.god))).map(e => ({ src: foeRef(e), scene: UI.scene, warn: true, e, pins: [{ x: 262, y: 391, ref: heroRef(living().slice(-1)[0] ?? 0) }, { x: 810, y: 393, ref: foeRef(e) }] }));
}
function warn(p, t, front) {
  const e = p.e;
  if (e.charging) { if (!front) return;   // he draws breath: smoke curls in, one flame grows in his throat
    const u = unit(e.charge); for (let i = 0; i < 3; i++) { const v = (t * .9 + i / 3) % 1; prop('curl', 560 + 154 * v, 154 + 14 * i - 42 * arch(v), .94 - .66 * v, .5 * v, win(v, 0, 1, .18) * .9); }
    prop('blaze', 731, 186, .3 + .6 * u, -.35, .95); return pose(p.src, { lean: .05 * sin(t * 3) * u }); }
  if (front) return; const u = 1 - unit(e.gather.left / e.gather.max);   // behind the actors, so names and health stay readable
  if (e.key === 'lintvern') for (let j = 0; j < 6; j++) { const a = unit(u * 7 - j); prop('blaze', 627 - 103 * j, 126 - 26 * sin(j * 1.9 + t * 3), .82 * a, -.23, a * .9); }
  else prop('riverWheel', 578 - 182 * u, 153, .35 + .87 * u, t * 3.1, .85);
}

// ---------------------------------------------------------------- drawing
function canvases(scene) {
  let L = layers.get(scene);
  if (!L) {
    const mk = cls => { const c = h('canvas', { class: 'stagefx ' + cls, 'aria-hidden': 'true' }); return { c, x: c.getContext('2d') }; };
    L = [mk('back'), mk('front')]; scene.insertBefore(L[0].c, scene.querySelector('.party')); scene.append(L[1].c); layers.set(scene, L);
  }
  const w = scene.clientWidth, hgt = scene.clientHeight, d = min(2, window.devicePixelRatio || 1);
  if (L.w !== w || L.h !== hgt || L.d !== d) { L.w = w; L.h = hgt; L.d = d; L.forEach(l => { l.c.width = w * d; l.c.height = hgt * d; }); }
  return L;
}
function draw(now) {
  const all = [...warnings(), ...list], scenes = new Set(all.map(p => p.scene)), poses = new Map();
  for (const [s, L] of layers) if (!s.isConnected) layers.delete(s); else if (!scenes.has(s)) L.forEach(l => l.x.clearRect(0, 0, l.c.width, l.c.height));
  scenes.forEach(s => { const L = canvases(s); L.forEach(l => { l.x.setTransform(1, 0, 0, 1, 0, 0); l.x.clearRect(0, 0, l.c.width, l.c.height); l.x.setTransform(L.d, 0, 0, L.d, 0, 0); l.x.imageSmoothingQuality = 'high'; }); });
  for (const p of all) {
    p.A = anchors(p); if (!p.A.length) continue;
    const hero = p.pins.find(a => a.ref.k != null || a.ref.el), body = hero && hero.at ? hero.at.h : min(...p.A.map(a => a.at.h));
    p.k = body / STAGE_HERO * 1.08; p.poses = poses; P = p;
    const t = p.warn ? now / 1000 : floor(p.t * 24 + .0001) / 24;
    [false, true].forEach((front, i) => {
      g = layers.get(p.scene)[i].x; depth = 0; g.save();
      if (p.warn) warn(p, t, front);
      else if (p.foeTurn) {
        if (front) { const act = win(t, (p.hits[0] > 90 ? .5 : p.hits[0]) - .34, p.key === 'breath' ? 2.5 : (p.hits[0] > 90 ? .5 : p.hits[0]) + .22, .1); pose(p.src, { lean: -.09 * act, act: act > .4 && !STILL.has(p.key) && !(p.id === 'mladic' && p.key === 'rockfall'), lift: p.key === 'stomp' ? 18 * (go(t, .26, .72) - go(t, .72, .92)) : 0 }); }
        if (p.fn.length > 2 || front) p.fn(t, p.id, front);
        if (front) p.heroes.forEach((k, i2) => { const [x, y] = p.F[i2]; if (p.miss) { const a = win(t, p.hits[i2] - .35, p.hits[i2] + .4, .2); pose(heroRef(k), { dx: -46 * a, lift: 30 * a, lean: -.2 * a }); }
          else if (p.r.wounded.includes(k)) flinch(heroRef(k), t, p.hits[i2], x, y, -1);
          else if (p.r.blocked && i2 === 0) prop('crest', x + 92, 310, 1.05, 0, win(t, p.hits[0] - .3, p.hits[0] + .5, .15)); });
      } else {
        p.fn(t, front, p.tier);
        if (front) { outcome(t); if (p.r.hit.length) p.foes.forEach((e, i2) => { if (p.r.hit.includes(e)) { flinch(p.pins[1 + i2].ref, t, p.hits[i2], ...p.F[i2], 1); if (p.second && !i2) flinch(p.pins[1].ref, t, p.second, ...p.F[0], 1); } }); }
      }
      g.restore(); while (depth > 0) { g.restore(); depth--; }
    });
  }
  // the poses go on together, so two scenes can move the same actor; an actor nobody moves any more gets its own animation back
  posed.forEach(el => { if (!poses.has(el)) { el.classList.remove('staged', 'bare'); const i = el.querySelector('.sp'); if (i) { i.style.transform = i.style.backgroundPosition = i.style.opacity = ''; } } });
  poses.forEach((q, el) => { const i = el.querySelector('.sp'); if (!i) return; const turned = el.classList.contains('turned') ? -1 : 1;
    el.classList.add('staged'); el.classList.toggle('bare', q.bare);
    i.style.transform = `translate(${(q.dx * q.k * turned).toFixed(1)}px, ${(-q.lift * q.k).toFixed(1)}px) rotate(${(q.lean * turned).toFixed(3)}rad)`;
    i.style.backgroundPosition = q.act ? '100% 0' : '0 0'; i.style.opacity = q.fade < 1 ? q.fade.toFixed(2) : ''; });
  posed = new Set(poses.keys());
}
function tick(now) {
  const dt = min(.1, (now - last) / 1000); last = now;
  if (!(held() || (B && B.paused))) {
    list.forEach(p => { p.t += dt * STAGE_SPEED; if (p.scene.isConnected) land(p); });
    list = list.filter(p => p.scene.isConnected && p.t < p.len);
  }
  const f = floor(now * .024); if (f !== frame) { frame = f; try { draw(now); } catch (err) { console.error(err); list.forEach(end); list = []; } }
  if (list.length || warnings().length) raf = requestAnimationFrame(tick); else { raf = 0; draw(now); }
}
// Liki in karte: a skill of a hero on the gallery's little stage, at stopnja 3
function show(scene, el, key, tier, foeEl) {
  const at0 = r => spot(r, scene), foe = { el: foeEl, hp: 1, dot: key === 'veles' ? 'zastrupljen' : key === 'krpan' ? 'krvavi' : 'gori' }, tag = key + tier;
  const r = { el, key, tier, rank: 3, hit: [foe], stoned: tag === 'ajda3' ? [foe] : [], burning: ['veles1', 'veles2', 'veles3', 'krpan3', 'kresnik1', 'kresnik2', 'kresnik3'].includes(tag) ? [foe] : [], healed: [], raised: [], wounded: [], cured: [], slept: [], shielded: ['svarog1', 'svarog2', 'svarog3', 'matjaz1'].includes(tag), brighter: key === 'dazbog' && tier > 1, floats: [], seat: at0({ el }), at: new Map([[foe, at0({ el: foeEl })]]) };
  const keep = UI.scene; UI.scene = scene; try { record(r); } finally { UI.scene = keep; }
}
// as a battle opens: paint the props its actors use one by one between frames, so the first blow does not stutter
function warm() {
  const uses = f => [...String(f).matchAll(/'(\w+)'/g)].map(m => m[1]).filter(n => STAGE_PROPS.defs[n]);
  const fns = [impact, flinch, outcome, ...HEROES.map(x => HERO[x.id]), ...B.enemies.flatMap(e => [...new Set([...e.pattern, 'event'])].map(a => FOE[foeScene(e, a)]))].filter(Boolean);
  const todo = [...new Set([...fns.flatMap(uses), 'sword', 'club', 'fangs', 'crest'])], b = B;
  const next = () => { if (B !== b || B.over || !todo.length) return; if (!list.length) STAGE_PROPS.sheet(todo.shift()); setTimeout(next, 40); };
  if (bgMotion()) setTimeout(next, 600);
}
// tests: hold the scenes at t seconds of their own clock (the battle paused) and draw them
function seek(t) { list.forEach(p => { p.t = t; land(p); }); draw(t * 1000); }
return { spot, record, play, wake, warm, seek, show, get list() { return list; }, clear() { list.forEach(end); list = []; }, foeScene, TIME, FTIME, HERO, FOE };
})();
