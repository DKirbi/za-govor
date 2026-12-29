// The themer. A theme is: a look to start from, a few sliders that move whole groups, and tokens set by hand on top.
// It dresses the real game (game.html, play.js), checks WCAG (wcag.js) and sends the theme to GitHub (github.js).
// TOKENS, WCAG and SHIPPED come from data.js, made by tools/theme.py. The guide is docs/theming.md.
{
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const KNOBS = [
  { id: 'gh', n: 'Ground hue', min: 0, max: 360, step: 1, hue: 1, unit: '°', u: 'Turns every background, panel and line to this hue.' },
  { id: 'gt', n: 'Ground tint', min: 0, max: 5, step: .05, def: 1, unit: '×', u: 'How much of that hue shows. 0 is grey.' },
  { id: 'gl', n: 'Ground lightness', min: -.15, max: .15, step: .005, def: 0, u: 'All backgrounds darker or lighter together.' },
  { id: 'ah', n: 'Accent hue', min: 0, max: 360, step: 1, hue: 1, unit: '°', u: 'The gold: main button, selection, meters.' },
  { id: 'at', n: 'Accent strength', min: 0, max: 1.8, step: .05, def: 1, unit: '×', u: '' },
  { id: 'tc', n: 'Text contrast', min: -.12, max: .2, step: .005, def: 0, u: 'Pushes text away from the ground, or closer.' }];
const TK = Object.fromEntries(TOKENS.map(t => [t.n, t]));
// name, note, least, most, step, unit; what a token is by default comes from the game (src/tokens.css)
const NUMS = {
  round: ['Roundness', 'All corners together.', 0, 2.5, .05, '×'], density: ['Spacing', 'Gaps and padding everywhere.', .6, 1.5, .05, '×'], text: ['Text size', 'All interface text. The mesh and the cards size their own.', .8, 1.35, .01, '×'], control: ['Button height', 'Under 1 is too small for thumbs.', .55, 1.5, .05, '×'], motion: ['Transitions', '0 switches transitions off. Pictures keep their own animation.', 0, 2, .1, '×'],
  'radius-xs': ['Corner: crossword cells', '', 0, 20, 1, 'px'], 'radius-sm': ['Corner: word bar letters', '', 0, 24, 1, 'px'], 'radius-md': ['Corner: buttons and tiles', '', 0, 30, 1, 'px'], radius: ['Corner: panels and cards', '', 0, 36, 1, 'px'], 'radius-lg': ['Corner: dialogs', '', 0, 44, 1, 'px'], 'radius-pill': ['Corner: chips and pills', '', 0, 99, 1, 'px'],
  'line-thin': ['Line: panels and buttons', '', 0, 4, 1, 'px'], 'line-strong': ['Line: selection and tiles', '', 0, 6, 1, 'px'],
  'space-2': ['Gap: dots', '', 0, 12, 1, 'px'], 'space-4': ['Gap: keyboard keys', '', 0, 16, 1, 'px'], 'space-6': ['Gap: letters and chips', '', 0, 20, 1, 'px'], 'space-8': ['Gap: buttons in a row', '', 0, 24, 1, 'px'], 'space-10': ['Gap: panels', '', 0, 30, 1, 'px'], 'space-12': ['Gap: choice cards', '', 0, 34, 1, 'px'], 'space-16': ['Gap: page sections', '', 0, 40, 1, 'px'], 'space-18': ['Gap: clues and grid', '', 0, 44, 1, 'px'],
  'weight-500': ['Weight: quiet', '', 100, 900, 100, ''], 'weight-600': ['Weight: labels', '', 100, 900, 100, ''], 'weight-700': ['Weight: buttons, titles', '', 100, 900, 100, ''], 'weight-800': ['Weight: letters, headings', '', 100, 900, 100, ''] };
const FIG = { hero: ['Heroes', 1, 2, .05, '×'], foe: ['Opponents', 1, 2, .05, '×'], bar: ['Health bar, width', .5, 1, .02, '×'], 'bar-height': ['Health bar, thickness', 8, 30, 1, 'px'], number: ['Health number', 8, 18, .5, 'px'], diamond: ['Diamond', 6, 20, 1, 'px'], dot: ['Dots until an attack', 5, 14, 1, 'px'], arrow: ['Arrow', 10, 40, 1, 'px'], edge: ['Distance from the edge', 0, 140, 2, 'px'] };
for (const [k, [n, ...rest]] of Object.entries(FIG)) for (const [end, where] of [['', 'computer'], ['-phone', 'phone']]) if (TK['figure-' + k + end]) NUMS['figure-' + k + end] = [`${n}, ${where}`, '', ...rest];
for (const n in NUMS) if (!TK[n]) delete NUMS[n];
const COLOURS = TOKENS.filter(t => t.kind === 'color' && t.same !== 'bg');
const PRESETS = {
  temno: { n: 'Temni prikaz', base: 'temno' }, svetlo: { n: 'Svetli prikaz', base: 'svetlo' },
  lipa: { n: 'Lipa', base: 'svetlo', k: { gh: 128, gt: .85, gl: .005, ah: 103, at: 1.05 }, s: { 'heal-bg': '#2c7528', good: '#2f9e6b', 'good-ink': '#0f5c3b' , 'party-1': '#c3322f', 'party-2': '#1c7a00', 'party-3': '#2568c6', focus: '#817500', 'faint-phone': '#676c63' } , r: { round: 1.5 } },
  kres: { n: 'Kres', base: 'temno', k: { gh: 28, gt: 3, gl: 0, ah: 52, at: 1.15 }, s: { 'heal-bg': '#2c7528', danger: '#ff7f9b' , 'faint': '#908786', 'party-1': '#ea584f' } },
  soline: { n: 'Soline', base: 'svetlo', k: { gh: 225, gt: .42, gl: .035, ah: 62, at: .95 }, s: { 'heal-bg': '#2c7528', 'party-1': '#cc3b36', 'party-2': '#1e8100', 'party-3': '#2c6ecc', focus: '#b5690e', 'faint-phone': '#667175' }, r: { round: 1.8, density: 1.05 } },
  zima: { n: 'Zimska noč', base: 'temno', k: { gh: 245, gt: 2.6, ah: 225, at: .75 }, s: { 'heal-bg': '#2c7528', faint: '#8d95a3', 'party-1': '#ee6a62', 'card-night': '#071420', 'card-top': '#1a3041f5', 'card-bottom': '#0b1829f5', 'deck-tab-bg': '#14283a', 'deck-points-edge': '#0a1623', 'deck-tabs-bg': '#0b1b2bee', 'deck-hero-bg': '#0f2030ee', 'deck-crumbs-bg': '#07142000' }, g: { Cards: { h: -165, c: .75 }, 'Skill cards': { h: 150, c: .6 }, Collection: { h: 20 }, Coins: { h: 140, c: .5 }, Title: { h: 160, c: .6 }, Deck: { h: 150, c: .6 } }, r: { round: .8 } },
  kontrast: { n: 'Visok kontrast', base: 'temno', k: { gt: 0, gl: -.08, tc: .12 }, s: { 'heal-bg': '#2c7528', dim: '#dcd8cf', faint: '#bdb8ad', line: '#a3a8b8', focus: '#ffffff' }, r: { round: .5, text: 1.08, 'line-thin': 2, 'line-strong': 3 } } };
const GROUND = 'bg bg2 panel panel2 line track dot-empty loader-bg wheel-bg wheel-bg-2 wheel-line wheel-edge wheel-shuffle-bg boss-track tile tile-line tile-locked-a tile-locked-b key key-side'.split(' '), ACCENT = 'gold gold-ink clue-tab clue-tab-line mark menu-sub cell-active meter-shine wheel-letter-on-edge crossword-keyword-bg loader-rule focus'.split(' '), TEXT = 'ink dim faint faint-phone dim-phone tile-ink loader-ink'.split(' ');
const clone = o => JSON.parse(JSON.stringify(o));
const from = id => { const p = PRESETS[id]; return { preset: id, base: p.base, k: { ...p.k }, s: { ...p.s }, r: { ...p.r }, g: clone(p.g || {}), f: { ...p.f }, name: p.n, target: 'theme' }; };
const GROUPS = [...new Set(COLOURS.map(t => t.group))];
const FONTS = { 'font-ui': 'Interface', 'font-head': 'Names and card titles', 'font-story': 'Stories and speech', 'font-label': 'Numbers in scenes' };
const STACKS = { '': 'As in the game', 'system-ui, sans-serif': 'System', 'Georgia, serif': 'Georgia', '"Palatino Linotype", Palatino, serif': 'Palatino', '"Trebuchet MS", sans-serif': 'Trebuchet', 'Verdana, sans-serif': 'Verdana', '"Avenir Next", Avenir, "Segoe UI", sans-serif': 'Avenir', '"ZG Gelasio", Georgia, serif': 'Gelasio (bold only)', 'ui-monospace, Menlo, Consolas, monospace': 'Monospace', 'ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif': 'Rounded' };
let st = from('temno'), past = [], next = [], tab = 'themes', screen = 'battle', phone = matchMedia('(max-width: 759px)').matches, pick = null, compare = false, playing = false, play = null, sending = false, mine = {}, query = '', fmt = 'json';
try { mine = JSON.parse(localStorage.getItem('zg-themes') || '{}'); const l = JSON.parse(localStorage.getItem('zg-themer') || 'null'); if (l) { st = { g: {}, f: {}, target: 'theme', ...l.st }; screen = l.screen; phone = l.phone; } } catch (e) {}

const knob = id => st.k[id] ?? KNOBS.find(k => k.id === id).def;
const touched = () => ['k', 's', 'r', 'g', 'f'].some(x => Object.keys(st[x] || {}).length);
function colour(n, S = st) {
  if (S.s[n]) return S.s[n];
  const v = TK[n][S.base], al = v.slice(7), k = S.k, like = TK[n].same;
  if (like && v === TK[like][S.base]) return colour(like, S);   // focus is gold until it gets a colour of its own
  const q = (S.g || {})[TK[n].group];
  if (al && n !== 'tile-line' && !q) return v;
  let [L, C, H] = toLch(v); const was = [L, C, H].join();
  if (GROUND.includes(n)) { if (k.gh != null) { H = k.gh; C = Math.max(C, .012); } C *= k.gt ?? 1; if (!n.startsWith('key')) L += k.gl ?? 0; }
  else if (ACCENT.includes(n)) { if (k.ah != null) H = k.ah; C *= k.at ?? 1; }
  else if (TEXT.includes(n)) { L += (k.tc ?? 0) * (S.base === 'svetlo' ? -1 : 1); if (k.gh != null) { H = k.gh; C = Math.min(C, .035); } if (k.gt === 0) C = 0; }
  if (q) { H = (H + (q.h || 0) + 360) % 360; C *= q.c ?? 1; L += q.l || 0; }
  return [L, C, H].join() === was ? v : toHex(L, C, H) + al;
}
// a size as it comes out: set by hand, or the game's own times its multiplier (corners: roundness, gaps: spacing)
const own = (n, S = st) => TK[n][S.base], num = (n, S = st) => S.r[n] ?? own(n, S) * (TK[n].times ? num(TK[n].times, S) : 1);
const fmtN = n => +num(n).toFixed(2) + (TK[n].kind === 'px' ? 'px' : '');
// only what differs from the look it starts from
const vars = () => { const b = from(st.base), o = {}; for (const { n, same } of COLOURS) { const c = colour(n); if (c !== colour(n, b) && !(same && !st.s[n] && own(n) === own(same))) o[n] = c; }
  for (const n in st.r) if (NUMS[n] && Math.abs(num(n) - num(n, b)) > .001) o[n] = fmtN(n); for (const f in st.f) o[f] = st.f[f]; return o; };

// the game screen
let queued = 0;
const push = () => { if (queued || !play) return; queued = requestAnimationFrame(() => { queued = 0; const on = touched() && !compare; play.dress(st.base, on ? vars() : {}); }); };
const size = () => phone ? [390, 844] : [1100, 960];
function fit() { const [w, h] = size(), v = $('#view'), room = v.clientWidth - (matchMedia('(max-width: 759px)').matches ? 16 : 28), z = Math.min(phone ? 1.15 : 1, room / w); const f = $('#fr'); f.style.cssText = `width:${w}px;height:${h}px;transform:scale(${z})`; $('#fit').style.cssText = `width:${w * z}px;height:${h * z}px`; }
function show() {
  $('#scr').value = screen; $('#dp').setAttribute('aria-pressed', phone); $('#dc').setAttribute('aria-pressed', !phone); fit(); keep(); mode(false); if (!play) return;
  void $('#fr').offsetWidth; if (!play.screens[screen]) screen = 'battle'; $('#fr').title = 'Game screen: ' + play.screens[screen].name;
  if (!play.show(screen, phone)) { play = null; $('#wait').hidden = false; $('#fr').contentWindow.location.reload(); return; }   // start afresh when a screen will not open
  push();
}
function mode(on) { playing = on; $('#go').setAttribute('aria-pressed', on); $('#go').textContent = on ? 'Pick' : 'Play'; $('#go').title = on ? 'Stop the game and tap things to change them' : 'Let the game run and play it in this theme'; if (play) play.play(on); }
function ready() {
  play = $('#fr').contentWindow.__PLAY; play.known = Object.fromEntries([...COLOURS.map(t => t.n), ...Object.keys(NUMS), ...Object.keys(FONTS)].map(n => [n, TK[n].kind]));
  play.onpick = p => { pick = p; tab = 'element'; $('#app').classList.remove('big'); $('#big').setAttribute('aria-pressed', false); draw(); $('#panel').scrollTop = 0; fit(); };
  const groups = {}; for (const [id, x] of Object.entries(play.screens)) (groups[x.group] = groups[x.group] || []).push([id, x.name]);
  $('#scr').innerHTML = Object.entries(groups).map(([g, o]) => `<optgroup label="${g}">${o.map(([id, n]) => `<option value="${id}">${n}</option>`).join('')}</optgroup>`).join('');
  $('#wait').hidden = true; show(); }
addEventListener('message', e => { if (e.source === $('#fr').contentWindow && e.data?.type === 'zg-ready') ready(); });

// state
const keep = () => { try { localStorage.setItem('zg-themer', JSON.stringify({ st, screen, phone })); } catch (e) {} };
let last = '', lastAt = 0;
function change(fn, key = '') { const now = Date.now(); if (!key || key !== last || now - lastAt > 900) { past.push(clone(st)); if (past.length > 200) past.shift(); } last = key; lastAt = now; next = []; fn(); compare = false; after(); }
function after() { push(); keep(); $('#un').disabled = !past.length; $('#re').disabled = !next.length; $('#cmp').setAttribute('aria-pressed', compare); badge(); }
const say = t => { const s = $('#say'); s.textContent = t; s.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => s.hidden = true, 2400); };
// WCAG (wcag.js): every row, with what stops the theme first
const rows = () => { const b = from(st.base); return judge(st.target, audit(st.base, n => colour(n), n => num(n)), audit(st.base, n => colour(n, b), n => num(n, b))); };
const stops = () => rows().filter(r => r.stops);
function badge() { const n = stops().length, b = $('#t-checks'); if (b) b.innerHTML = 'WCAG' + (n ? `<b>${n}<span class="vh"> to fix</span></b>` : ''); }
// moves the lightness of a text or mark until it reads on every ground it is checked on; null when no lightness does
function fixed(n) {
  const mine = rows().filter(r => r.must && r.pair && r.pair[0] === n), [L, C, H] = toLch(colour(n)), al = colour(n).slice(7); if (!mine.length) return null;
  const col = x => { const [t, share] = x.split('@'); return share ? colour(t).slice(0, 7) + Math.round(share * 2.55).toString(16).padStart(2, '0') : colour(t); };
  for (let d = 0; d <= 1; d += .005) for (const v of [L + d, L - d]) if (v >= 0 && v <= 1) { const h = toHex(v, C, H) + al; if (mine.every(r => ratio(h, r.pair.slice(1).map(col)) >= r.min + .03)) return h; }
  return null;
}
function fix(list) { const missed = new Set(); change(() => { for (let turn = 0; turn < 3; turn++) for (const r of list()) {
  if (r.token) { st.r[r.token] = Math.ceil(r.min / r.px * 20) / 20; continue; }
  const h = r.pair && fixed(r.pair[0]); if (h) st.s[r.pair[0]] = h; else missed.add(r.what); } }); draw(); const left = list(); say(left.length ? `${left.length} left. No lightness of the text works there: change the ground.` : 'Fixed.'); }

// rows
const LABELS = {"bg": "Page", "bg2": "Recessed", "panel": "Panel", "panel2": "Button fill", "line": "Lines", "scrim": "Behind dialogs", "ink": "Text", "dim": "Secondary text", "faint": "Faint text", "menu-sub": "Menu second line", "gold": "Gold", "gold-ink": "Gold as text", "on-gold": "Text on gold", "focus": "Focus ring", "good": "Success", "good-ink": "Success as text", "on-good": "Text on success", "danger": "Danger", "on-danger": "Text on danger", "water": "Water", "info-bg": "Hint background", "info-ink": "Hint text", "track": "Empty meter", "track-health": "Empty health bar", "tile": "Tile", "tile-ink": "Letter", "tile-line": "Tile border", "party-1": "First hero", "party-2": "Second hero", "party-3": "Third hero", "party-4": "Fourth hero", "tile-locked-a": "Locked stripe 1", "tile-locked-b": "Locked stripe 2", "tile-locked-ink": "Locked letter", "tile-flood-a": "Flooded stripe 1", "tile-flood-b": "Flooded stripe 2", "tile-flood-ink": "Flooded letter", "key": "Keycap", "key-side": "Keycap edge", "key-ink": "Keycap text", "paper": "Cell", "paper-ink": "Cell letter", "cell-active": "Current word", "cell-typed": "Typed cell", "cell-typed-ink": "Typed letter", "mark": "Current clue", "clue-tab": "Clue number", "clue-tab-line": "Clue number border", "clue-ok": "Solved number", "clue-ok-line": "Solved number border", "perun": "Perun", "svarog": "Svarog", "mokos": "Mokoš", "kresnik": "Kresnik", "veles": "Veles", "card-line": "Gilded border", "card-ink": "Text on night", "card-top": "Button top", "card-bottom": "Button bottom", "card-night": "Night", "focus-card": "Focus ring on cards", "tier-bronze": "Bronze", "tier-silver": "Silver", "tier-gold": "Gold tier"};
const title = n => LABELS[n] || n.replace(/-/g, ' ').replace(/\bbg\b/, 'fill').replace(/\bink\b/, 'text').replace(/\bline\b/, 'border').replace(/^./, c => c.toUpperCase());
function colourRow(n) { const v = colour(n), set = st.s[n] != null; return `<div class="row ${set ? 'set' : ''}" data-t="${n}"><span class="nm">${title(n)}<code>--${n}</code></span><span class="col"><button data-l="-1" aria-label="${title(n)}: darker">−</button><input type="color" id="c-${n}" value="${v.slice(0, 7)}" aria-label="${title(n)}: pick a colour"><button data-l="1" aria-label="${title(n)}: lighter">+</button><input type="text" id="h-${n}" value="${v}" maxlength="9" spellcheck="false" aria-label="${title(n)}: hex value"></span>${v.length > 7 ? `<input type="range" data-a id="a-${n}" min="0" max="100" value="${Math.round(parseInt(v.slice(7), 16) / 2.55)}" aria-label="${title(n)}: opacity">` : ''}<small>${esc(TK[n].usage)}</small>${set ? '<button class="undo1" data-x>Back to theme</button>' : ''}</div>`; }
function numRow(n) { const [t, note, min, max, step, unit] = NUMS[n], u = note, v = num(n), set = st.r[n] != null;
  return unit === '×' ? `<div class="row ${set ? 'set' : ''}" data-r="${n}"><label class="nm" for="n-${n}">${t}</label><output>${v.toFixed(2)} ×</output><input type="range" id="n-${n}" min="${min}" max="${max}" step="${step}" value="${v}">${u ? `<small>${u}</small>` : ''}</div>`
    : `<div class="row ${set ? 'set' : ''}" data-r="${n}"><span class="nm">${t}</span><span class="step"><button data-s="-1" aria-label="${t}: less">−</button><output>${+v.toFixed(1)}${unit ? ' ' + unit : ''}</output><button data-s="1" aria-label="${t}: more">+</button></span>${set ? '<button class="undo1" data-x>Back to theme</button>' : ''}</div>`; }
function knobRow(k) { const v = st.k[k.id] ?? k.def, off = v == null; const cur = k.id === 'gh' ? toLch(colour('panel'))[2] : k.id === 'ah' ? toLch(colour('gold'))[2] : v; const lab = k.hue ? (off ? 'as is' : Math.round(v) + '°') : k.unit ? v.toFixed(2) + ' ×' : (v > 0 ? '+' : '') + Math.round(v * 100);
  return `<div class="row ${st.k[k.id] != null ? 'set' : ''}" data-k="${k.id}"><label class="nm" for="k-${k.id}">${k.n}</label><output>${lab}</output><input type="range" class="${k.hue ? 'hue' : ''}" id="k-${k.id}" min="${k.min}" max="${k.max}" step="${k.step}" value="${cur}">${k.u ? `<small>${k.u}</small>` : ''}</div>`; }
const fontRow = n => `<div class="row ${st.f[n] ? 'set' : ''}" data-f1="${n}"><label class="nm" for="f-${n}">${FONTS[n]}</label><select id="f-${n}">${Object.entries(STACKS).map(([v, t]) => `<option value="${esc(v)}" ${(st.f[n] || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`;
const SL = { h: ['Hue', -180, 180, 1, 0, v => (v > 0 ? '+' : '') + v + '°'], c: ['Strength', 0, 2.5, .05, 1, v => (+v).toFixed(2) + ' ×'], l: ['Lightness', -.4, .4, .01, 0, v => (v > 0 ? '+' : '') + Math.round(v * 100)] };
const groupRows = g => Object.entries(SL).map(([k, [t, a, b, s, d, f]]) => { const v = st.g[g]?.[k] ?? d; return `<div class="row ${st.g[g]?.[k] != null ? 'set' : ''}" data-g="${esc(g)}" data-gk="${k}"><label class="nm" for="g-${k}-${GROUPS.indexOf(g)}">${t}, all of ${esc(g.toLowerCase())}</label><output>${f(v)}</output><input type="range" id="g-${k}-${GROUPS.indexOf(g)}" min="${a}" max="${b}" step="${s}" value="${v}"></div>`; }).join('');
const swatch = S => `<span class="sw">${['bg', 'panel', 'gold', 'ink', 'good'].map(n => `<i style="background:${colour(n, S)}"></i>`).join('')}</span>`;

const NAMES = [['tile', 'Letter tile'], ['cell', 'Crossword cell'], ['wl', 'Wheel letter'], ['vkey', 'Keyboard key'], ['primary', 'Main button'], ['send', 'Send button'], ['dk-btn', 'Card button'], ['btn', 'Button'], ['chip', 'Chip'], ['badge', 'Badge'], ['choice', 'Choice card'], ['itemrow', 'Item row'], ['tv-hero', 'Hero in the party'], ['pickcard', 'Hero to choose'], ['hpbar', 'Health bar'], ['meter', 'Meter'], ['timer', 'Timer'], ['wordbar', 'Word bar'], ['coach', 'Hint'], ['toast', 'Toast'], ['dialog', 'Dialog'], ['overlay', 'Dialog backdrop'], ['bossstrip', 'Boss strip'], ['clue', 'Clue'], ['mm-item', 'Menu item'], ['ach', 'Achievement'], ['tab', 'Tab'], ['dk-f', 'Card'], ['box', 'Panel'], ['puzzle', 'Puzzle panel'], ['scene', 'Painted scene'], ['page-h1', 'Page title'], ['toggle', 'Setting']];
const VIEWS = {
  themes: ['Themes', () => { const own = Object.keys(mine), ships = Object.keys(SHIPPED).filter(id => recipe(SHIPPED[id]));
    return `${ships.length ? `<h2>In the game</h2><div class="themes">${ships.map(id => `<button data-g1="${esc(id)}" aria-pressed="${st.preset === 'g:' + id}">${swatch(recipe(SHIPPED[id]))}${esc(recipe(SHIPPED[id]).name)}</button>`).join('')}</div>` : ''}<h2>Start from</h2><div class="themes">${Object.entries(PRESETS).map(([id, p]) => `<button data-p="${id}" aria-pressed="${st.preset === id}">${swatch(from(id))}${p.n}</button>`).join('')}</div><p>The first two are the game's own looks. The others are demos made only with these controls.</p>
    ${own.length ? `<h2>Yours</h2><div class="themes">${own.map(n => `<button data-m="${esc(n)}" aria-pressed="${st.preset === 'm:' + n}">${swatch(mine[n])}${esc(n)}</button>`).join('')}</div><p>Saved in this browser only.</p>` : ''}
    <h2>Colour</h2>${KNOBS.map(knobRow).join('')}<h2>Shape and size</h2>${['round', 'density', 'text', 'control'].map(numRow).join('')}<h2>Fonts</h2>${Object.keys(FONTS).map(fontRow).join('')}<div class="btns"><button data-reset ${touched() ? '' : 'disabled'}>Reset to ${st.base === 'svetlo' ? 'Svetli' : 'Temni'} prikaz</button></div>`; }],
  element: ['Element', () => { if (!pick) return `<h2>Tap anything in the game</h2><p>The tokens that draw it appear here, ready to change. A token is shared, so everything else that uses it changes too.</p>`;
    const nm = NAMES.find(([c]) => pick.cls.includes(c)) || NAMES.find(([c]) => pick.near.includes(c)), cs = pick.tokens.filter(n => TK[n]?.kind === 'color'), fs = pick.tokens.filter(n => FONTS[n]), ns = pick.tokens.filter(n => NUMS[n]).sort((a, b) => (NUMS[a][5] === '×') - (NUMS[b][5] === '×'));
    return `<h2>${esc(nm ? nm[1] : 'Element')}${pick.text ? `: “${esc(pick.text)}”` : ''}</h2>${cs.length || ns.length ? '' : '<p>This part is painted or has fixed colours, so no token reaches it.</p>'}${cs.map(colourRow).join('')}${ns.map(numRow).join('')}${fs.map(fontRow).join('')}`; }],
  colours: ['Tokens', () => `<input id="q" type="search" placeholder="Find a token" aria-label="Find a token" value="${esc(query)}"><div id="list">${list()}</div>`],
  shape: ['Shape', () => `<h2>All together</h2>${['round', 'density', 'text', 'control', 'motion'].map(numRow).join('')}<h2>Fonts</h2>${Object.keys(FONTS).map(fontRow).join('')}${Object.keys(NUMS).filter(n => n.startsWith('weight')).map(numRow).join('')}<h2>Corners</h2>${Object.keys(NUMS).filter(n => n.startsWith('radius')).map(numRow).join('')}<h2>Lines</h2>${['line-thin', 'line-strong'].map(numRow).join('')}<h2>Gaps</h2>${Object.keys(NUMS).filter(n => n.startsWith('space')).map(numRow).join('')}<h2>Figures in a fight</h2>${Object.keys(NUMS).filter(n => n.startsWith('figure') && n.endsWith('-phone') === phone).map(numRow).join('')}<p>These are for a ${phone ? 'phone' : 'computer'}. Switch above for the other.</p>`],
  checks: ['WCAG', () => { const R = rows(), must = R.filter(r => r.must), bad = R.filter(r => r.stops), kept = must.filter(r => !r.ok && !r.stops), tip = R.filter(r => !r.must && !r.ok), name = st.base === 'svetlo' ? 'Svetli' : 'Temni';
    const row = r => `<div class="chk">${r.pair ? `<span aria-hidden="true" style="background:${r.eyes !== undefined ? `linear-gradient(90deg, ${colour(r.pair[0])} 50%, ${colour(r.pair[1])} 50%)` : flat(r.pair.slice(1).map(x => { const [t, q] = x.split('@'); return q ? colour(t).slice(0, 7) + Math.round(q * 2.55).toString(16) : colour(t); }))};color:${colour(r.pair[0])}">${r.eyes !== undefined ? '' : /^(focus|marks|meters)$/.test(r.rule) ? '◯' : 'Aa'}</span>` : '<span aria-hidden="true">↕</span>'}<span><b>${esc(r.what)}</b><span class="${r.ok ? 'good' : r.must ? 'bad' : ''}">${shown(r)}</span>${r.ok ? '' : `, needs ${r.need}`}${r.eyes && !r.ok ? `, with ${r.eyes}` : ''}</span>${!r.ok && (r.token || (r.must && r.pair)) ? `<button data-fix="${esc(r.what)}|${r.rule}">Fix</button>` : ''}</div>`;
    const part = (title, list) => list.length ? `<h2>${title}</h2>${list.map(row).join('')}` : '';
    return `<h2>${bad.length ? `${bad.length} of ${must.length} required checks fail` : `Ready: ${must.length - kept.length} of ${must.length} required checks pass`}</h2><p>WCAG 2.2, levels A and AA, for everything a theme decides. The pull request runs the same checks. Fix moves only lightness, never the hue.</p>${bad.length ? '<div class="btns"><button class="go" data-fixall>Fix all</button></div>' : ''}${bad.map(row).join('')}
      ${part(`Already so in ${name} prikaz`, kept)}${kept.length ? '<p>An old fault may stay when you change a look, as long as it does not get worse.</p><div class="btns"><button data-fixkept>Fix these too</button></div>' : ''}
      <h2>Rules</h2>${WCAG.rules.map(q => { const l = R.filter(r => r.rule === q.id), ok = l.filter(r => r.ok).length; return `<details data-rule="${q.id}" ${openRules.has(q.id) ? 'open' : ''}><summary><span>${q.name} <small>${q.sc} · ${q.level}${q.must ? '' : ' · recommended'}</small></span><small class="${ok === l.length ? 'good' : q.must ? 'bad' : ''}">${ok} of ${l.length}</small></summary><p>${esc(q.why)}</p>${l.map(row).join('')}</details>`; }).join('')}
      <h2>What a theme cannot decide</h2><p>Keyboard use, screen readers, time limits, moving pictures and the rest of the 55 criteria of levels A and AA are in <a href="https://github.com/DKirbi/za-govor/blob/main/docs/accessibility.md" target="_blank" rel="noopener">docs/accessibility.md</a>, each with who has to check it. A theme that passes here does not make the whole game pass.</p>`; }],
  save: ['Publish', () => { const bad = stops().length, look = st.target === 'look', n = Object.keys(vars()).length, ready = n && !nameFault();
    return `<h2>What is it?</h2><div class="seg" role="group" aria-label="What is it?"><button data-target="theme" aria-pressed="${!look}">A new theme</button><button data-target="look" aria-pressed="${look}">Change ${LOOK()}</button></div>
    <p>${look ? `Every player who has ${LOOK()} gets these values. The tokens in the game's design system change.` : 'Players choose it in Nastavitve → Zaslon. The two looks stay as they are.'}</p>
    ${look ? '' : `<label for="nm" class="lb">Name</label><input id="nm" maxlength="40" value="${esc(st.name)}" aria-describedby="nmx"><p id="nmx">${nameNote()}</p>`}
    <h2>Send it to the game</h2><p>${n} ${n === 1 ? 'token' : 'tokens'} changed. ${bad ? `<span class="bad">${bad} WCAG ${bad === 1 ? 'check fails' : 'checks fail'}.</span> <button class="lnk" data-tab1="checks">See them</button> You can send a draft, but it cannot be merged like this.` : '<span class="good">WCAG AA passes.</span>'}</p>
    ${canSend ? `<label for="tok" class="lb">GitHub token</label><input id="tok" type="password" autocomplete="off" spellcheck="false" value="${esc(token)}" placeholder="github_pat_…"><p><a href="${esc(TOKEN_PAGE)}" target="_blank" rel="noopener">Make one on GitHub</a>. Under “Repository access” choose “Only select repositories” and za-govor. The rest is filled in.</p>
      <label class="tick"><input type="checkbox" id="rem" ${remember ? 'checked' : ''}> Remember it in this browser</label>
      <div class="btns"><button class="go" data-send ${ready && !sending ? '' : 'disabled'}>${sending ? 'Sending …' : bad ? 'Create a draft pull request' : 'Create pull request'}</button></div><div id="sent" role="status">${sent}</div>`
      : `<p>This page may not talk to GitHub. The same themer on GitHub Pages may: it opens with this theme, and there you press Create pull request.</p><div class="btns"><a class="btn go" href="${esc(REPO.page + '#t=' + pack(recipeOut()))}" target="_blank" rel="noopener">Go on in the GitHub themer</a></div>`}
    <h2>Keep it here</h2><div class="btns"><button data-save>Save in this browser</button>${st.preset?.startsWith('m:') ? '<button data-del>Delete</button>' : ''}</div>
    <h2>The file</h2><div class="seg" role="group" aria-label="Format"><button data-f="json" aria-pressed="${fmt === 'json'}">Tokens JSON</button><button data-f="css" aria-pressed="${fmt === 'css'}">CSS</button></div><div class="btns"><button data-copy>Copy</button><button data-dl ${dl || canSend ? '' : 'hidden'}>Download</button></div><textarea id="out" readonly aria-label="Exported theme">${esc(out())}</textarea>
    <h2>Open a theme</h2><p>Paste a JSON file made here.</p><textarea id="in" style="height:90px" aria-label="Theme JSON"></textarea><div class="btns"><button data-open>Open</button></div>`; }] };
let token = '', remember = false, sent = '';
try { token = sessionStorage.getItem('zg-themer-token') || localStorage.getItem('zg-themer-token') || ''; remember = !!localStorage.getItem('zg-themer-token'); } catch (e) { /* no storage */ }
const keepToken = () => { try { sessionStorage.setItem('zg-themer-token', token); if (remember && token) localStorage.setItem('zg-themer-token', token); else localStorage.removeItem('zg-themer-token'); } catch (e) { /* no storage */ } };
const nameFault = () => st.target === 'look' ? '' : !st.name.trim() || Object.values(PRESETS).slice(0, 2).some(p => p.n === st.name.trim()) || ['temno', 'svetlo'].includes(slug()) ? 'Give it a name of its own.' : /[<>&"]/.test(st.name) ? 'A name cannot have < > & or ".' : '';
const nameNote = () => nameFault() ? `<span class="bad">${esc(nameFault())}</span>` : `The file is themes/${slug()}.tokens.json.${SHIPPED[slug()] ? ' The game has it already, so this changes it.' : ''}`;
const openRules = new Set();
const open = new Set();
const body = g => groupRows(g) + COLOURS.filter(t => t.group === g).map(t => colourRow(t.n)).join('');
function list() { const q = query.trim().toLowerCase();
  if (q) { const r = COLOURS.filter(t => (t.n + ' ' + title(t.n) + ' ' + t.usage + ' ' + t.group + ' ' + colour(t.n)).toLowerCase().includes(q)); return r.length ? `<p style="margin-top:12px">${r.length} of ${COLOURS.length}</p>` + r.slice(0, 60).map(t => colourRow(t.n)).join('') + (r.length > 60 ? '<p>Type more to narrow it down.</p>' : '') : '<p style="margin-top:14px">No token matches.</p>'; }
  return GROUPS.map(g => { const r = COLOURS.filter(t => t.group === g); return `<details data-grp="${esc(g)}" ${open.has(g) ? 'open' : ''}><summary><span>${esc(g)} <small>${r.length}</small></span><span class="sw">${r.slice(0, 8).map(t => `<i style="background:${colour(t.n)}"></i>`).join('')}</span></summary><div>${open.has(g) ? body(g) : ''}</div></details>`; }).join(''); }
const slug = () => st.target === 'look' ? st.base : (st.name || 'theme').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'theme';
const recipeOut = () => ({ name: st.target === 'look' ? LOOK() : st.name.trim(), base: st.base, target: st.target, k: st.k, s: st.s, r: st.r, g: st.g, f: st.f });
const LOOK = () => (st.base === 'svetlo' ? 'Svetli' : 'Temni') + ' prikaz';
function out() { const v = vars();
  if (fmt === 'css') return `/* ${st.name.replace(/\*\//g, '')}: changes ${LOOK()} (data-videz="${st.base}") */\n:root[data-tema="${slug()}"] {\n${Object.entries(v).map(([k, x]) => `  --${k}: ${x};`).join('\n')}\n}\n`;
  const o = { $description: st.target === 'look' ? `New values for ${LOOK()}` : `${st.name.trim()}: a theme on top of ${LOOK()}`, $extensions: { 'si.zagovor.themer': recipeOut() } }, put = (g, n, x) => (o[g] = o[g] || {})[n] = x;
  for (const t of COLOURS) if (v[t.n]) { const c = v[t.n]; put('color', t.n, { $type: 'color', $value: { colorSpace: 'srgb', components: rgb(c).map(x => +x.toFixed(4)), alpha: c.length > 7 ? +(parseInt(c.slice(7), 16) / 255).toFixed(3) : 1, hex: c.slice(0, 7) }, $description: t.usage }); }
  for (const n in NUMS) if (v[n]) put('size', n, TK[n].kind === 'px' ? { $type: 'dimension', $value: { value: +num(n).toFixed(2), unit: 'px' } } : n.startsWith('weight') ? { $type: 'fontWeight', $value: num(n) } : { $type: 'number', $value: +num(n).toFixed(2) });
  for (const f in st.f) put('font', f, { $type: 'fontFamily', $value: st.f[f].split(',').map(x => x.trim().replace(/^"|"$/g, '')) });
  return JSON.stringify(o, null, 2) + '\n'; }
// a theme's recipe from a file or a link, with anything unknown left out; null when it is not one
function recipe(j) { const x = j?.$extensions?.['si.zagovor.themer'] || j; if (!x || !['temno', 'svetlo'].includes(x.base)) return null;
  const nums = (o, ok) => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => ok(k) && Number.isFinite(v)));
  return { preset: '', base: x.base, name: String(x.name || '').slice(0, 40), target: x.target === 'look' ? 'look' : 'theme', k: nums(x.k, k => KNOBS.some(q => q.id === k)), r: nums(x.r, k => NUMS[k]), s: Object.fromEntries(Object.entries(x.s || {}).filter(([k, v]) => TK[k]?.kind === 'color' && isHex(v))),
    g: Object.fromEntries(Object.entries(x.g || {}).filter(([k]) => GROUPS.includes(k)).map(([k, v]) => [k, nums(v, q => SL[q])])), f: Object.fromEntries(Object.entries(x.f || {}).filter(([k, v]) => FONTS[k] && STACKS[v])) }; }
function draw() { const f = document.activeElement?.id, p = $('#panel').scrollTop;
  $('#tabs').innerHTML = Object.entries(VIEWS).map(([id, [t]]) => `<button role="tab" id="t-${id}" aria-selected="${tab === id}" data-tab="${id}">${t}</button>`).join('');
  $('#panel').innerHTML = VIEWS[tab][1](); $('#panel').setAttribute('aria-labelledby', 't-' + tab); $('#panel').scrollTop = p; if (f) document.getElementById(f)?.focus({ preventScroll: true }); after(); }

// controls
const isHex = v => /^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(v);
const P = $('#panel');
P.addEventListener('input', e => { const t = e.target, row = t.closest('.row');
  if (t.id === 'q') { query = t.value; $('#list').innerHTML = list(); return; }
  if (t.id === 'nm') { st.name = t.value; $('#out').value = out(); $('#nmx').innerHTML = nameNote(); const b = $('[data-send]'); if (b) b.disabled = sending || !!nameFault() || !Object.keys(vars()).length; keep(); return; }
  if (t.id === 'tok') { token = t.value.trim(); keepToken(); return; }
  if (!row) return;
  if (row.dataset.k) { const k = KNOBS.find(x => x.id === row.dataset.k); change(() => st.k[k.id] = +t.value, k.id); row.outerHTML = knobRow(k); document.getElementById('k-' + k.id).focus({ preventScroll: true }); }
  else if (row.dataset.r) { const n = row.dataset.r; change(() => st.r[n] = +t.value, n); row.querySelector('output').textContent = (+t.value).toFixed(2) + ' ×'; row.classList.add('set'); }
  else if (row.dataset.g) { const g = row.dataset.g, k = row.dataset.gk; change(() => { st.g[g] = { ...st.g[g], [k]: +t.value }; }, g + k); row.querySelector('output').textContent = SL[k][5](t.value); row.classList.add('set'); for (const x of row.parentElement.querySelectorAll('[data-t]')) { const v = colour(x.dataset.t); x.querySelector('[type=color]').value = v.slice(0, 7); x.querySelector('[type=text]').value = v; } }
  else if (row.dataset.t && 'a' in t.dataset) { const n = row.dataset.t, v = colour(n).slice(0, 7) + Math.round(t.value * 2.55).toString(16).padStart(2, '0'); change(() => st.s[n] = v, 'a' + n); row.classList.add('set'); row.querySelector('[type=text]').value = v; }
  else if (row.dataset.t) { const n = row.dataset.t; let v = t.value.trim(); if (t.type === 'text') { if (v && v[0] !== '#') v = '#' + v; if (/^#[0-9a-f]{3}$/i.test(v)) return; if (!isHex(v)) return; } else v += colour(n).slice(7); change(() => st.s[n] = v.toLowerCase(), n); row.classList.add('set'); if (t.type === 'text') row.querySelector('[type=color]').value = v.slice(0, 7); else row.querySelector('[type=text]').value = v; } });
P.addEventListener('toggle', e => { const q = e.target.dataset?.rule; if (q) { if (e.target.open) openRules.add(q); else openRules.delete(q); return; } const d = e.target.closest?.('[data-grp]'); if (!d) return; const g = d.dataset.grp; if (d.open === open.has(g)) return; if (d.open) { open.add(g); d.lastElementChild.innerHTML = body(g); } else { open.delete(g); d.lastElementChild.innerHTML = ''; } }, true);
P.addEventListener('change', e => { if (e.target.id === 'rem') { remember = e.target.checked; keepToken(); return; } const t = e.target, fr = t.closest('.row')?.dataset.f1; if (fr) { change(() => { if (t.value) st.f[fr] = t.value; else delete st.f[fr]; }); draw(); return; } const n = t.closest('.row')?.dataset.t; if (n && t.type === 'text') { let v = t.value.trim().toLowerCase(); if (v[0] !== '#') v = '#' + v; if (/^#[0-9a-f]{3}$/.test(v)) { v = '#' + [...v.slice(1)].map(c => c + c).join(''); change(() => st.s[n] = v); } else if (!isHex(v)) say('Use a hex colour, such as #e8b74a.'); draw(); } });
P.addEventListener('keydown', e => { if (e.target.id?.startsWith('k-') && e.key.startsWith('Arrow')) e.stopPropagation(); });
P.addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, row = b.closest('.row');
  if (d.p) { change(() => st = from(d.p)); draw(); }
  else if (d.g1) { change(() => { st = recipe(SHIPPED[d.g1]); st.preset = 'g:' + d.g1; }); draw(); }
  else if (d.target) { change(() => st.target = d.target); draw(); }
  else if (d.tab1) { tab = d.tab1; draw(); P.scrollTop = 0; $('#t-' + tab).focus(); }
  else if ('send' in d) send();
  else if (d.m) { change(() => st = { g: {}, f: {}, target: 'theme', ...clone(mine[d.m]) }); draw(); }
  else if ('reset' in d) { change(() => st = from(st.base)); draw(); }
  else if (d.l && row) { const n = row.dataset.t, v = colour(n), [L, C, H] = toLch(v); change(() => st.s[n] = toHex(L + d.l * .02, C, H) + v.slice(7), n + d.l); row.outerHTML = colourRow(n); P.querySelector(`[data-t="${n}"] [data-l="${d.l}"]`)?.focus({ preventScroll: true }); }
  else if (d.s && row) { const n = row.dataset.r, [, , min, max, step] = NUMS[n]; change(() => st.r[n] = Math.min(max, Math.max(min, +(num(n) + d.s * step).toFixed(2))), n + d.s); row.outerHTML = numRow(n); P.querySelector(`[data-r="${n}"] [data-s="${d.s}"]`)?.focus({ preventScroll: true }); }
  else if ('x' in d && row) { change(() => { if (row.dataset.t) delete st.s[row.dataset.t]; else delete st.r[row.dataset.r]; }); draw(); }
  else if (d.fix) { const [what, rule] = d.fix.split('|'); fix(() => rows().filter(r => !r.ok && r.what === what && r.rule === rule)); }
  else if ('fixall' in d) fix(stops);
  else if ('fixkept' in d) fix(() => rows().filter(r => r.must && !r.ok));
  else if (d.f) { fmt = d.f; draw(); }
  else if ('copy' in d) { try { await navigator.clipboard.writeText(out()); say('Copied.'); } catch (_) { $('#out').select(); say('Select the text and copy it.'); } }
  else if ('dl' in d) { const filename = slug() + (fmt === 'css' ? '.css' : '.tokens.json'); try { if (dl) await dl.save({ filename, data: out() }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out()], { type: 'application/json' })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } } catch (_) { say('Not downloaded. You can copy it instead.'); } }
  else if ('save' in d) { const n = st.name.trim(); if (!n || Object.values(PRESETS).some(p => p.n === n)) { say('Give it a name of its own first.'); $('#nm').focus(); return; } st.name = n; st.preset = 'm:' + n; mine[n] = clone(st); try { localStorage.setItem('zg-themes', JSON.stringify(mine)); say('Saved.'); } catch (_) { say('This browser does not keep data. Copy the JSON instead.'); } draw(); }
  else if ('del' in d) { delete mine[st.preset.slice(2)]; st.preset = ''; try { localStorage.setItem('zg-themes', JSON.stringify(mine)); } catch (_) {} draw(); say('Deleted. The colours stay until you pick another theme.'); }
  else if ('open' in d) { let x = null; try { x = recipe(JSON.parse($('#in').value)); } catch (_) { /* not JSON */ } if (!x) { say('That is not a theme from this page.'); return; } change(() => st = x); draw(); say('Opened.'); } });

// to GitHub
async function send() {
  if (sending) return; if (!token) { say('Paste a GitHub token first.'); $('#tok').focus(); return; }
  const R = rows(), must = R.filter(r => r.must), bad = R.filter(r => r.stops), look = st.target === 'look', name = recipeOut().name, n = Object.keys(vars()).length, tell = t => { sent = t; const e = $('#sent'); if (e) e.innerHTML = t; };
  const body = [look ? `New values for **${LOOK()}**, made in the themer: ${n} tokens.` : `A theme on top of ${LOOK()}, made in the themer: ${n} tokens. Players find it in Nastavitve → Zaslon.`, '',
    `**[Open it in the themer](${REPO.page}#t=${pack(recipeOut())})** to see it on the real game and to change it. Sending it again updates this pull request.`, '',
    bad.length ? `**WCAG 2.2 AA: ${bad.length} of ${must.length} required checks fail**, so this is a draft.` : `WCAG 2.2 AA: ${must.filter(r => r.ok).length} of ${must.length} required checks pass.`, '',
    'The Theme workflow now checks the file, builds the game with it and writes the result here.'].join('\n');
  sending = true; sent = ''; fmt = 'json'; draw();
  try { const p = await sendTheme({ token, slug: slug(), name, json: out(), title: look ? `${LOOK()}: new values from the themer` : `Theme: ${name}`, body, draft: bad.length > 0, say: t => tell(`<p>${esc(t)}</p>`) }); sending = false; tell(`<p class="good">Pull request #${p.number} is ${p.updated ? 'updated' : 'open'}.</p><div class="btns"><a class="btn go" href="${esc(p.url)}" target="_blank" rel="noopener">See it on GitHub</a></div>`); }
  catch (e) { sending = false; tell(`<p class="bad">${esc(e.message)}</p>`); }
  if (tab === 'save') draw();
}
$('#tabs').addEventListener('click', e => { const t = e.target.closest('[data-tab]')?.dataset.tab; if (t) { tab = t; P.scrollTop = 0; draw(); P.scrollTop = 0; } });
$('#tabs').addEventListener('keydown', e => { const k = Object.keys(VIEWS), i = k.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0); if (/Arrow(Left|Right)/.test(e.key) && k[i]) { tab = k[i]; draw(); $('#t-' + tab).focus(); } });
$('#scr').onchange = e => { screen = e.target.value; show(); };
$('#dp').onclick = () => { phone = true; show(); }; $('#dc').onclick = () => { phone = false; show(); };
$('#un').onclick = () => { if (past.length) { next.push(clone(st)); st = past.pop(); last = ''; draw(); } };
$('#re').onclick = () => { if (next.length) { past.push(clone(st)); st = next.pop(); last = ''; draw(); } };
$('#go').onclick = () => mode(!playing);
$('#cmp').onclick = () => { compare = !compare; after(); };
$('#big').onclick = () => { const on = $('#app').classList.toggle('big'); $('#big').setAttribute('aria-pressed', on); fit(); };
addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !/^(text|search)$/.test(e.target.type) && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); $(e.shiftKey ? '#re' : '#un').click(); } });
const ro = new ResizeObserver(fit); ro.observe($('#view'));
let dl = null; window.claude?.use?.('downloads').then(d => { dl = d; if (tab === 'save') draw(); }).catch(() => {});
window.claude?.hot?.snapshot?.(() => ({ st, screen, phone, tab }));
const start = d => { let link = null; try { if (location.hash.startsWith('#t=')) link = recipe(unpack(location.hash.slice(3))); } catch (e) { /* a broken link opens the page as usual */ }
  if (link) { st = link; tab = 'save'; history.replaceState(null, '', location.pathname + location.search); }
  else if (d?.st) { st = { g: {}, f: {}, target: 'theme', ...d.st }; screen = d.screen; phone = d.phone; tab = d.tab; } draw(); show(); if (!play && $('#fr').contentWindow?.__PLAY) ready(); };
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
window.__themer = { get st() { return st; }, set(s) { st = s; draw(); }, from, rows, PRESETS, out, vars, recipe, get play() { return play; } };
}
