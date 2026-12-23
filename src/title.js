// ============================================================ title scene: "Za govor!" over a painted dusk landscape
// Codex's folk-art menu redesign (PR #83): docs/art-benchmarks/folk-title-menu holds the masters and the handoff.
// TITLE_PAINT (build.py, from art/exports/title) has the painting and the four flame poses.
// titleStage() returns the whole header; it is self-contained so any start-screen layout can put it on top.
// - Back to front: the painting, a canvas that moves its clouds and lake, the fire with its embers, the wordmark.
// - It spans the full window (in phone mode, the full phone column) and fades into the dark page at the bottom,
//   so the menu underneath keeps its contrast.
// - Idle motion shares one 24-second loop. Its clock is performance.now() (--t for the CSS part), so rebuilding the
//   start screen does not restart it.
// - The pointer shifts clouds and reflections a little; a click or tap on the lake makes a ripple. Decoration only.
// - prefers-reduced-motion shows the still painting and one still flame.
const TITLE_PAINT = /*__TITLE_PAINT__*/ {};
const TITLE_TAGLINE = 'Besedna igra slovenskih pripovedk';
const TITLE_LOOP = 24;             // seconds; every CSS period below divides it or fades out at its ends
const TS_PARTS = (() => {
  const out = [], put = (k, x, y, size, d, off, more) => out.push({ k, x, y, size, d, off, ...more });
  [[28.71, 13.79], [30.69, 8.28], [35.81, 4.97], [40.14, 10.62], [44.56, 5.79], [49.59, 1.79], [56.08, 13.79], [60.46, 3.45],
    [63.09, 1.52], [69.03, 7.17], [72.3, 16], [77.97, 2.48], [83.96, 4.55], [86.96, 10.76], [96.13, 15.86]]
    .forEach(([x, y], i) => put('star', x, y, i % 3 ? 2 : 3, [3, 4, 6, 8][i % 4], i * .79));
  [[38, 71], [42, 75], [57, 72], [63, 76], [29, 82], [68, 81], [77, 82]].forEach(([x, y], i) => put('fly', x, y, 2, [3, 4, 6, 12][i % 4], i));
  [[14, 23], [17, 26], [18, 19]].forEach(([x, y], i) => put('leaf', x, y, 4, [6, 8, 12][i], i * 3));
  for (let i = 0; i < 13; i++) put('ember', ((i * 13) % 46) - 25, 0, i % 4 ? 1.4 : 2, [2, 2.4, 3, 4][i % 4], i * .62,
    { drift: ((i * 37) % 90) - 35, rise: -(36 + (i * 53) % 114) });
  return out;
})();

// opts.maxVh: the most of the screen height the scene may take (default .72; the main menu asks for less)
function titleStage(opts = {}) {
  const part = p => h('span', { class: 'ts-p ts-' + p.k, style: { '--x': p.x + '%', '--y': p.y + '%', '--size': p.size + 'px',
    '--d': p.d + 's', '--off': p.off.toFixed(2), '--drift': (p.drift || 0) + 'px', '--rise': (p.rise || 0) + 'px' } });
  const parts = k => TS_PARTS.filter(p => (p.k === 'ember') === k).map(part);
  const canvas = h('canvas', { class: 'ts-motion' });
  const painting = h('div', { class: 'ts-painting', 'aria-hidden': 'true', style: { 'background-image': `url(${TITLE_PAINT.land})` } },
    canvas, h('div', { class: 'ts-mist' }), ...parts(false),
    h('div', { class: 'ts-fire' }, h('div', { class: 'ts-light' }),
      h('div', { class: 'ts-flame' }, h('img', { src: TITLE_PAINT.fire, alt: '', draggable: 'false' })), ...parts(true)));
  const heart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');   // drawn: a ♥ character is an emoji on phones
  heart.setAttribute('viewBox', '0 0 20 18'); heart.setAttribute('class', 'ts-heart');
  heart.innerHTML = '<path d="M10 18C8 14 0 11 0 5a5 5 0 0 1 10-1.6A5 5 0 0 1 20 5c0 6-8 9-10 13z"/>';
  const mark = h('div', { class: 'ts-mark', 'aria-hidden': 'true' },
    h('div', { class: 'ts-logo' }, 'Za govor', h('span', { class: 'ts-excl' }, heart)),
    h('div', { class: 'ts-ribbon' }, h('span', { class: 'ts-face' }, TITLE_TAGLINE)));
  const st = h('header', { class: 'title-stage', 'data-maxvh': opts.maxVh || .72, style: { '--t': (performance.now() / 1000).toFixed(2) } },
    painting, h('div', { class: 'ts-fade' }), mark,
    h('h1', { class: 'sr-only' }, 'Za govor!'),
    h('p', { class: 'sr-only' }, TITLE_TAGLINE));
  queueMicrotask(() => { layoutTitleStage(); titleMotion(st, painting, canvas); });
  return st;
}

// Full width of the window (or of the phone column). The height follows the width, up to maxVh of the screen, and gives
// way when the menu below would not fit; then the menu also starts up to 48 px inside the faded grass. The painting keeps close to its own 3:1: a phone shows its middle (the
// travellers, the fire, Triglav); a very wide window shows all of it, its sides fading into the page.
function layoutTitleStage() {
  const st = document.querySelector('.title-stage'); if (!st || !st.parentElement) return;
  const par = st.parentElement.getBoundingClientRect(), vh = window.innerHeight;
  let left = 0, width = document.documentElement.clientWidth;
  if (S.mobile) { const a = app.getBoundingClientRect(); left = a.left; width = a.width; }
  const narrow = width <= 600, clamp = (lo, v, hi) => Math.max(lo, Math.min(v, hi));
  let height = narrow ? clamp(280, vh * .37, 340) : Math.max(290, Math.min(width * .36, vh * (+st.dataset.maxvh || .72)));
  const sat = safeTop();   // under a phone's status bar (edge-to-edge Android app) the painted sky simply continues
  let below = 0;
  for (let el = st.nextElementSibling; el; el = el.nextElementSibling) {
    const c = getComputedStyle(el); below += (el.matches('.mainmenu') ? el.firstElementChild : el).offsetHeight + (el.matches('.mainmenu') ? 0 : parseFloat(c.marginTop) || 0); }
  const room = vh - sat - below - 18, over = Math.round(clamp(0, height - room, 48));
  height = Math.round(Math.max(narrow ? 250 : 270, Math.min(height, room + over))) + sat;
  const pw = Math.round(Math.min(Math.max(width, height * 2.53), height * 3.6));
  st.classList.toggle('narrow', narrow);
  st.classList.toggle('sides', pw < width);
  for (const [k, v] of [['--w', width], ['--art-h', height - sat], ['--pw', pw], ['--sat-px', sat]]) st.style.setProperty(k, v + 'px');
  const menu = st.nextElementSibling; if (menu && menu.matches('.mainmenu')) menu.style.marginTop = -over + 'px';
  st.style.width = width + 'px';
  st.style.height = height + 'px';
  st.style.marginLeft = (left - par.left) + 'px';
  // the scene starts at the very top of the page, whatever margins the start screen has
  st.style.marginTop = '0px';
  st.style.marginTop = -Math.round(st.getBoundingClientRect().top + window.scrollY) + 'px';
}
// height of the system status bar over the page (0 in a browser): measured, because --sat is a var() chain
function safeTop() {
  const p = h('div', { style: { position: 'absolute', visibility: 'hidden', height: 'var(--sat)' } });
  document.body.append(p); const v = p.offsetHeight; p.remove(); return v;
}
window.addEventListener('resize', () => requestAnimationFrame(layoutTitleStage));

// ------------------------------------------------------------ the moving clouds and lake (a canvas over the painting)
// Patches of the painting itself are redrawn slightly shifted. All coordinates are fractions of the painting.
const TITLE_MOTION = {
  img: null,
  // inside the painted banks and behind the three silhouettes; it also keeps a ripple off the bank and the island
  water: 'M0 .65L.058 .651L.057 .725L0 .724Z M.118 .651L.299 .653L.312 .659L.441 .66L.432 .71L.43 .753L.321 .753L.221 .736L.119 .733Z '
    + 'M.437 .638L.576 .639L.575 .661L.574 .718L.558 .722L.553 .707L.443 .707L.435 .73Z M.578 .644L.766 .646L.765 .735L.697 .738L.58 .732Z '
    + 'M.968 .654L1 .654L1 .711L.968 .72Z',
  clouds: [{ x: .145, y: .337, w: .206, h: .068, drift: .016, phase: 0 }, { x: .641, y: .297, w: .16, h: .057, drift: .012, phase: 1.2 },
    { x: .741, y: .209, w: .226, h: .078, drift: .018, phase: 2 }, { x: .862, y: .318, w: .135, h: .06, drift: .009, phase: .7 }],
  // painted reflections, the brightest below the sunset: x, y, width
  glints: [[.164, .665, .078], [.225, .688, .049], [.245, .657, .075], [.388, .699, .024], [.39, .715, .024], [.448, .65, .061], [.482, .665, .095],
    [.512, .685, .071], [.543, .699, .045], [.609, .671, .068], [.645, .693, .081], [.686, .662, .053], [.73, .708, .051]],
};
// a cloud's patch with feathered edges, so its brushwork blends into the still sky
function titleCloud(c) {
  const mk = () => Object.assign(document.createElement('canvas'), { width: Math.round(c.w * 1200), height: Math.round(c.h * 440) });
  const patch = mk(), mask = mk(), m = mask.getContext('2d');
  const feather = (x, y, edge) => {
    const g = m.createLinearGradient(0, 0, x, y);
    g.addColorStop(0, 'transparent'); g.addColorStop(edge, '#000'); g.addColorStop(1 - edge, '#000'); g.addColorStop(1, 'transparent');
    m.fillStyle = g; m.fillRect(0, 0, mask.width, mask.height);
  };
  feather(mask.width, 0, .13); m.globalCompositeOperation = 'destination-in'; feather(0, mask.height, .24);
  return { ...c, patch, mask, brush: patch.getContext('2d') };
}
function titleMotion(st, painting, canvas) {
  const g = canvas.getContext('2d'); if (!g || !st.isConnected) return;
  const T = TITLE_MOTION, still = matchMedia('(prefers-reduced-motion: reduce)');
  if (!T.img) { T.img = new Image(); T.img.src = TITLE_PAINT.land; }
  const img = T.img, water = new Path2D(T.water), clouds = T.clouds.map(titleCloud), ripples = [];
  let px = 0, target = 0, last = 0;

  function drawClouds(a, W, H) {
    for (const c of clouds) {
      const b = c.brush, sx = c.x + Math.sin(a + c.phase) * c.drift + px * .006, sy = c.y + Math.sin(a + c.phase + .6) * .0016;
      b.globalCompositeOperation = 'copy';
      b.drawImage(img, sx * img.width, sy * img.height, c.w * img.width, c.h * img.height, 0, 0, c.patch.width, c.patch.height);
      b.globalCompositeOperation = 'destination-in'; b.drawImage(c.mask, 0, 0);
      g.drawImage(c.patch, c.x * W, c.y * H, c.w * W, c.h * H);
    }
  }
  function drawWater(a, time, W, H) {
    g.save();
    g.scale(W, H); g.clip(water); g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = .78;
    const row = Math.max(2, Math.round(H / 160));
    for (let y = Math.ceil(H * .63); y < H * .755; y += row) {
      const d = y / H, dx = Math.sin(a * 8 + d * 160) * 2.6 + Math.sin(a * 5 - d * 240) * 1.5 + px * 2, dy = Math.sin(a * 7 + d * 115) * 1.1;
      g.drawImage(img, 0, (y + dy) * img.height / H, img.width, row * img.height / H, dx, y, W, row);
    }
    g.globalAlpha = 1;
    for (const [x, y, w] of T.glints) {
      const pulse = .07 + .24 * (.5 + .5 * Math.sin(a * 9 + x * 41 + y * 82)) ** 2, half = w * W / 2;
      const cx = (x + Math.sin(a * 5 + y * 70) * .004 + px * .004) * W, l = g.createLinearGradient(cx - half, 0, cx + half, 0);
      l.addColorStop(0, 'transparent'); l.addColorStop(.47, `rgba(255,195,137,${pulse})`); l.addColorStop(1, 'transparent');
      g.fillStyle = l; g.fillRect(cx - half, y * H, 2 * half, Math.max(1, H / 390));
    }
    for (const r of ripples) for (const wait of [0, .28]) {
      const k = (time - r.t - wait) / 1.5; if (k < 0 || k >= 1) continue;
      const R = (3 + 41 * k) * W / 1050;
      g.beginPath(); g.ellipse(r.x * W, r.y * H, R, R * .21, 0, 0, 2 * Math.PI);
      g.strokeStyle = `rgba(251,198,155,${.48 * (1 - k)})`; g.lineWidth = Math.max(1, H / 360); g.stroke();
    }
    g.restore();
  }
  function frame(now) {
    if (!st.isConnected) return;   // the start screen is gone or was rebuilt: this loop ends with it
    requestAnimationFrame(frame);
    if (now - last < 32 || !img.complete || !img.naturalWidth) return;   // about 30 frames a second
    last = now;
    canvas.hidden = still.matches; if (still.matches) return;
    const k = Math.min(devicePixelRatio || 1, 1600 / painting.clientWidth), W = Math.round(painting.clientWidth * k), H = Math.round(painting.clientHeight * k);
    if (!W || !H) return;
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const time = now / 1000, a = 2 * Math.PI * time / TITLE_LOOP;
    px += (target - px) * .09;
    while (ripples.length && ripples[0].t + 1.8 < time) ripples.shift();
    g.clearRect(0, 0, W, H);
    drawClouds(a, W, H); drawWater(a, time, W, H);
    canvas.dataset.ripples = ripples.length;
  }
  requestAnimationFrame(frame);

  st.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = st.getBoundingClientRect(); target = 2 * (e.clientX - r.left) / r.width - 1; });
  st.addEventListener('pointerleave', () => { target = 0; });
  st.addEventListener('click', e => {
    if (still.matches) return;
    const r = painting.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (!g.isPointInPath(water, x, y)) return;
    ripples.push({ x, y, t: performance.now() / 1000 }); if (ripples.length > 4) ripples.shift();
  });
}
