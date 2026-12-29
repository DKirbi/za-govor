// Themes: a file from the themer becomes styles, a bad file is refused, the WCAG checks count right and the same way in
// tools/theme.py and in the themer, and the game wears a theme (docs/theming.md, themes/wcag.json).
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), { spawnSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const { runner, chromePath, sleep } = require('./harness');
const { check, run } = runner('Themes and their WCAG checks');
const ROOT = path.resolve(__dirname, '..'), PY = process.env.PYTHON || 'python3', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zg-themes-'));
const py = (code, root = ROOT) => { const r = spawnSync(PY, ['-c', `import sys, json; sys.path.insert(0, ${JSON.stringify(path.join(root, 'tools'))})\nimport theme\n${code}`], { encoding: 'utf8', maxBuffer: 1 << 26 }); if (r.status) throw new Error(r.stderr.slice(-1500)); return r.stdout; };

const colour = (hex, alpha = 1) => ({ $type: 'color', $value: { colorSpace: 'srgb', components: [0, 0, 0], alpha, hex } });
const file = (o = {}, x = {}) => ({ $extensions: { 'si.zagovor.themer': { name: 'Poskus', base: 'temno', target: 'theme', ...x } }, color: { bg: colour('#101820'), ink: colour('#ffffff') }, ...o });
const put = (name, j) => { const f = path.join(tmp, name); fs.writeFileSync(f, typeof j === 'string' ? j : JSON.stringify(j)); return f; };
const read = f => { try { return JSON.parse(py(`try:\n  print(json.dumps(theme.read_theme(${JSON.stringify(f)})))\nexcept theme.Bad as e:\n  print(json.dumps({'bad': str(e)}))`)); } catch (e) { return { crash: e.message }; } };

run(async () => {
  // the file
  const good = read(put('poskus.tokens.json', file({ size: { 'radius-md': { $value: { value: 14, unit: 'px' } }, round: { $value: 1.5 }, 'weight-700': { $value: 600 } }, font: { 'font-head': { $value: ['Georgia', 'serif'] } }, color: { bg: colour('#101820'), scrim: colour('#000000', .5) } })));
  check(good.id === 'poskus' && good.values.bg === '#101820' && good.values.scrim === '#00000080' && good.values['radius-md'] === '14px' && good.values.round === '1.5' && good.values['font-head'] === '"Georgia", serif', 'a file from the themer is read', JSON.stringify(good.values || good));
  const bad = {
    'a name with a path': put('..zlo.tokens.json', file()), 'capital letters in the name': put('Poskus.tokens.json', file()), 'not JSON': put('zlom.tokens.json', '{'), 'no base look': put('brez.tokens.json', { color: {} }),
    'a token the game does not have': put('neznan.tokens.json', file({ color: { neznano: colour('#ffffff') } })), 'a colour that carries CSS': put('vbod.tokens.json', file({ color: { bg: colour('#fff;}body{') } })),
    'a font that carries CSS': put('pisava.tokens.json', file({ font: { 'font-ui': { $value: ['x"; } body { color: red'] } } })), 'a size that is text': put('mera.tokens.json', file({ size: { round: { $value: '1;' } } })),
    'a name that carries HTML': put('ime.tokens.json', file({}, { name: '<img src=x>' })), 'nothing changed': put('prazno.tokens.json', file({ color: {} })), 'a look that calls itself a theme': put('temno.tokens.json', file()), 'a theme that calls itself a look': put('videz.tokens.json', file({}, { target: 'look' })),
  };
  const through = Object.entries(bad).filter(([, f]) => !read(f).bad); check(!through.length, `${Object.keys(bad).length} kinds of bad file are refused with a reason`, through.map(x => x[0]).join(', '));

  // WCAG: known values from the standard, then the same rows in Python and in the page
  const [bw, grey, mix] = JSON.parse(py("print(json.dumps([theme.contrast('#000000','#ffffff'), theme.contrast('#767676','#ffffff'), theme.contrast('#ffffff','#00000080','#ffffff')]))"));
  check(Math.abs(bw - 21) < 1e-9 && grey > 4.5 && grey < 4.6 && mix > 3.9 && mix < 4.1, 'contrast is counted as WCAG defines it: 21:1 for black on white, 4.54:1 for #767676', [bw, grey, mix].map(v => v.toFixed(2)).join(' '));
  const page = vm.createContext({ console }); for (const f of ['colour.js', 'wcag.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'themer', f), 'utf8'), page);
  const known = JSON.parse(py('print(json.dumps(theme.tokens()))')); vm.runInContext('WCAG = ' + fs.readFileSync(path.join(ROOT, 'themes/wcag.json'), 'utf8'), page); page.known = known;
  for (const look of ['temno', 'svetlo']) {
    const a = JSON.parse(py(`print(json.dumps(theme.audit('${look}')))`)), b = vm.runInContext(`audit('${look}', n => known[n]['${look}'], n => known[n]['${look}'])`, page);
    const off = a.filter((r, i) => !b[i] || r.what !== b[i].what || r.rule !== b[i].rule || r.ok !== b[i].ok || Math.abs(r.value - b[i].value) > .01 || (r.eyes || null) !== (b[i].eyes || null));
    check(a.length === b.length && a.length > 70 && !off.length, `the themer and the pipeline count the same ${a.length} checks for ${look === 'temno' ? 'Temni' : 'Svetli'} prikaz`, off.slice(0, 3).map(r => r.what).join(', '));
  }
  const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'themes/wcag.json'), 'utf8')).rules, gone = rules.flatMap(r => [...(r.pairs || []).flatMap(p => p.slice(0, -1)), ...(r.tokens || []).map(t => t[0])]).filter(n => !known[n.split('@')[0]]);
  check(!gone.length && rules.every(r => r.must ? /^A{1,2}$/.test(r.level) : true), 'every rule names tokens that exist, and only levels A and AA are required', gone.join(' '));

  const code = f => spawnSync(PY, ['tools/theme.py', 'check', f], { cwd: ROOT, encoding: 'utf8' });
  const dim = code(put('bleda.tokens.json', file({ color: { ink: colour('#3a3f4c') } }))); check(dim.status === 1 && /does not pass/.test(dim.stdout) && /Text on the page/.test(dim.stdout), 'a theme with text that cannot be read does not pass, and the report says which');
  // a look with a fault made for this test (the real looks may have none left): its focus ring is the colour of the page
  const lookFile = put('svetlo.tokens.json', file({ color: { water: colour('#2b84a9') } }, { base: 'svetlo', target: 'look', name: 'Svetli prikaz' })), ring = hex => `
known = theme.tokens(); known['focus'].pop('same', None); known['focus']['svetlo'] = known['bg']['svetlo']
t = theme.read_theme(${JSON.stringify(lookFile)}); t['colours'] = ${hex ? `{'focus': '${hex}'}` : "{'water': '#2b84a9'}"}
print(json.dumps([[r['what'], r['stops'], r['value']] for r in theme.judge(t, known) if r['rule'] == 'focus' and 'card' not in r['what']]))`;
  const kept = JSON.parse(py(ring())), worse = JSON.parse(py(ring(known.panel.svetlo))), fixed = JSON.parse(py(ring('#5a3a00')));
  check(kept.length === 4 && kept.some(r => r[2] < 3) && kept.every(r => !r[1]), 'an old fault of a look may stay while something else in it changes', kept.map(r => r[2].toFixed(1)).join(' '));
  check(worse.some(r => r[1]) && fixed.every(r => !r[1] && r[2] >= 3), 'but it may not get worse, and it can be repaired', worse.filter(r => r[1]).map(r => r[0]).join(', '));

  // new values for a look go into src/tokens.css (a copy of it here)
  const copy = path.join(tmp, 'repo'); for (const f of ['tools/theme.py', 'src/tokens.css', 'themes/wcag.json']) { fs.mkdirSync(path.dirname(path.join(copy, f)), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), path.join(copy, f)); }
  for (const [look, other, change] of [['svetlo', 'temno', { color: { gold: colour('#b9770e'), 'info-bg': colour('#cfd8e6'), 'wheel-drop': colour('#112233') } }], ['temno', 'svetlo', { color: { ink: colour('#fafafa'), light: colour('#fefefe') }, size: { 'space-8': { $value: { value: 12, unit: 'px' } }, round: { $value: 1.5 }, radius: { $value: { value: 15, unit: 'px' } } } }]]) {
    const f = path.join(copy, 'themes', look + '.tokens.json'); fs.writeFileSync(f, JSON.stringify(file(change, { base: look, target: 'look', name: look })));
    const was = JSON.parse(py('print(json.dumps(theme.tokens()))', copy)); spawnSync(PY, ['tools/theme.py', 'apply', f], { cwd: copy }); fs.unlinkSync(f);
    const now = JSON.parse(py('print(json.dumps(theme.tokens()))', copy)), wrote = Object.entries(change.color).every(([n, v]) => now[n][look] === v.$value.hex);
    const strays = Object.keys(was).filter(n => was[n].kind === 'color' && ((was[n][other] !== now[n][other]) || (!change.color[n] && !(was[n].same && change.color[was[n].same]) && was[n][look] !== now[n][look])));
    check(wrote && !strays.length && Object.keys(now).length === Object.keys(was).length, `new values for ${look} are written into src/tokens.css and the other look keeps its own`, strays.join(' '));
    if (look === 'temno') check(now['space-8'].temno === 12 && now['space-8'].times === 'density' && now.radius.temno === 10 && now.radius.times === 'round' && now.round.temno === 1.5, 'a size keeps its multiplier', JSON.stringify([now['space-8'], now.radius]));
  }

  // the game: what it ships, and one more put into a copy of the built page
  const dist = fs.readFileSync(path.join(ROOT, 'dist/index.html'), 'utf8'), ships = JSON.parse(py('print(json.dumps([[t["id"], t["name"], any(r["stops"] for r in theme.judge(t))] for t in theme.themes()]))'));
  check(ships.every(([id]) => dist.includes(`:root[data-tema='${id}']`) && dist.includes(`"id": "${id}"`)), `the built game has every theme of themes/`, ships.map(s => s[1]).join(', ') || 'none yet');
  check(ships.every(s => !s[2]), 'and each of them passes WCAG AA', ships.filter(s => s[2]).map(s => s[1]).join(', '));
  const js = /const THEMES = (\[.*?\]);/.exec(dist); fs.writeFileSync(path.join(tmp, 'game.html'), dist.replace(js[0], `const THEMES = ${JSON.stringify([...JSON.parse(js[1]), { id: 'poskus', name: 'Poskus', base: 'svetlo' }])};`).replace('</style>', () => "\n:root[data-tema='poskus'] { --bg: #123456; --round: 2; }\n</style>"));
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--no-sandbox'] }), g = await browser.newPage(); const errors = []; g.on('pageerror', e => errors.push(e.message));
  try {
    await g.goto('file://' + path.join(tmp, 'game.html')); await g.waitForFunction(() => !!window.__ZG); await g.evaluate(() => window.__ZG.go('settings')); await sleep(300);
    const wear = v => g.evaluate(v => { document.querySelector(`.set-videz[value="${v}"]`).click(); const d = document.documentElement, c = getComputedStyle(d); return [d.dataset.videz || '', d.dataset.tema || '', c.getPropertyValue('--bg').trim(), c.getPropertyValue('--ink').trim(), document.querySelector('meta[name=theme-color]').content, localStorage.getItem('zg-tema') || '']; }, v);
    const worn = await wear('poskus'); check(worn[0] === 'svetlo' && worn[1] === 'poskus' && worn[2] === '#123456' && worn[3] === known.ink.svetlo && worn[4] === '#123456', 'Nastavitve → Zaslon: a theme goes on, on top of its look, and the phone bar takes its colour', worn.join(' '));
    await g.reload(); await g.waitForFunction(() => !!window.__ZG); check(await g.evaluate(() => document.documentElement.dataset.tema) === 'poskus', 'it stays after a reload');
    await g.evaluate(() => window.__ZG.go('settings')); await sleep(200); check(await g.evaluate(() => document.querySelector('.set-videz:checked').value) === 'poskus', 'and Nastavitve shows it as chosen');
    const back = await wear('temno'); check(back[0] === '' && back[1] === '' && back[2] === known.bg.temno && back[5] === '', 'Temni prikaz takes it off', back.join(' '));
    await g.evaluate(() => { localStorage.setItem('zg-tema', 'nekoc'); localStorage.setItem('zg-videz', 'svetlo'); }); await g.reload(); await g.waitForFunction(() => !!window.__ZG);
    check(await g.evaluate(() => [document.documentElement.dataset.tema || '', document.documentElement.dataset.videz].join()) === ',svetlo', 'a theme the game no longer has falls back to its look');
    check(!errors.length, 'no page errors', errors.join(' | '));
  } finally { await browser.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
});
