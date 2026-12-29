// The themer (themer/, docs/theming.md): it opens every screen of the real game, dresses it, says which tokens draw what you
// tap, repairs contrast, and sends the theme to GitHub. GitHub is played by this test. Needs dist/index.html.
const fs = require('fs'), os = require('os'), path = require('path'), http = require('http'), { spawnSync } = require('child_process');
const puppeteer = require('puppeteer-core');
const { runner, chromePath, sleep, OUT_DIR } = require('./harness');
const { check, run } = runner('The themer');
const ROOT = path.resolve(__dirname, '..'), PY = process.env.PYTHON || 'python3', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'zg-themer-')), site = path.join(tmp, 'site');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };

run(async () => {
  const made = spawnSync(PY, ['tools/theme.py', 'site', site, 'dist/index.html'], { cwd: ROOT, encoding: 'utf8' }); check(made.status === 0, 'tools/theme.py puts the page together', made.stderr.slice(-300));
  const server = http.createServer((q, r) => { const f = path.join(site, q.url.split(/[?#]/)[0].replace(/\/$/, '/index.html')); if (!f.startsWith(site) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => server.listen(0, '127.0.0.1', ok)); const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--no-sandbox'] }), g = await browser.newPage(), errors = []; g.on('pageerror', e => errors.push(e.message.slice(0, 200)));
  try {
    // GitHub, as far as the page needs it
    let mode = 'ok', prs = []; const files = {}, log = []; await g.setRequestInterception(true);
    g.on('request', r => {
      if (!r.url().startsWith('https://')) return r.continue();
      const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type, x-github-api-version', 'access-control-allow-methods': '*' }; if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: cors });
      const p = r.url().replace('https://api.github.com/repos/DKirbi/za-govor', ''), d = r.postData() ? JSON.parse(r.postData()) : null, say = (status, o) => r.respond({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(o) }); log.push({ m: r.method(), p, d, auth: r.headers().authorization });
      if (mode === 'old') return say(401, { message: 'Bad credentials' }); if (mode === 'weak' && r.method() !== 'GET') return say(403, { message: 'Resource not accessible' });
      if (p.startsWith('/pulls?')) return say(200, prs); if (p === '/git/ref/heads/main') return say(200, { object: { sha: 'abc' } }); if (p === '/git/refs') return say(201, {});
      if (p.startsWith('/contents/')) { const n = p.split('?')[0]; if (r.method() === 'GET') return files[n] ? say(200, { sha: 'old' }) : say(404, {}); files[n] = Buffer.from(d.content, 'base64').toString(); return say(200, {}); }
      if (p === '/pulls') { prs = [{ number: 7, html_url: 'https://github.com/DKirbi/za-govor/pull/7', head: { ref: d.head, repo: { full_name: 'DKirbi/za-govor' } } }]; return say(201, prs[0]); }
      if (p === '/pulls/7') return say(200, {}); return say(500, { message: p });
    });
    await g.setViewport({ width: 1440, height: 900 }); await g.goto(url); await g.waitForFunction(() => !!window.__themer?.play, { timeout: 60000 }); await sleep(1500);
    const T = f => g.evaluate(f), game = f => g.evaluate(`(${f})(document.querySelector('#fr').contentWindow)`), sent = () => T(() => document.querySelector('#sent').innerText.replace(/\n+/g, ' ')), press = async s => { await g.click(s); await sleep(120); };

    const broken = await T(async () => { const p = __themer.play, out = [], frame = document.querySelector('#fr'), nap = ms => new Promise(r => setTimeout(r, ms));
      for (const phone of [true, false]) { document.querySelector(phone ? '#dp' : '#dc').click(); for (const n in p.screens) { if (!p.show(n, phone)) out.push(n + ' does not open'); await nap(60); const d = frame.contentDocument, card = d.querySelector('.cardview'), want = { shop: '.dialog', bag: '.dialog', pause: '.dialog' }[n];
        if (/card$/.test(n) !== !!card) out.push(n + (card ? ' lies under a card' : ' shows no card')); if (want && !d.querySelector(want)) out.push(n + ' shows no window'); } } return { out, n: Object.keys(p.screens).length }; });
    check(!broken.out.length && broken.n >= 28, `all ${broken.n} screens of the game open one after another, on a phone and on a computer`, broken.out.join(', '));

    await T(() => { document.querySelector('#scr').value = 'battle'; document.querySelector('#scr').onchange({ target: document.querySelector('#scr') }); }); await sleep(1500);
    await press('#t-themes'); await press('[data-p="kres"]'); await sleep(200);
    const worn = await game(w => [w.document.documentElement.dataset.tema, w.getComputedStyle(w.document.documentElement).getPropertyValue('--bg').trim()]); check(worn[0] === 'nova' && worn[1] === await T(() => __themer.vars().bg), 'a theme goes on the running game', worn.join(' '));
    const still = await game(w => { const a = w.performance.now(); return new Promise(r => setTimeout(() => r(w.performance.now() - a), 300)); }); await press('#go'); const runs = await game(w => { const a = w.performance.now(); return new Promise(r => setTimeout(() => r(w.performance.now() - a), 300)); }); await press('#go');
    check(still === 0 && runs > 200, 'the game stands still while you pick and runs when you press Play', `${still} ${Math.round(runs)}`);
    const at = await g.evaluate(() => { const f = document.querySelector('#fr'), r = f.getBoundingClientRect(), z = r.width / f.offsetWidth, t = f.contentDocument.querySelector('.mesh .tile').getBoundingClientRect(); return [r.left + (t.left + t.width / 2) * z, r.top + (t.top + t.height / 2) * z]; });
    await g.mouse.click(...at); await sleep(300); const el = await T(() => [document.querySelector('#panel h2').textContent, [...document.querySelectorAll('#panel [data-t]')].map(e => e.dataset.t)]); check(/Letter tile/.test(el[0]) && el[1].includes('tile') && el[1].includes('tile-ink'), 'a tap on a letter tile brings its tokens', el[1].join(' '));

    // WCAG: every demo, then both looks with everything repaired
    const demos = await T(() => Object.keys(__themer.PRESETS).slice(2).map(id => { __themer.set(__themer.from(id)); return [id, __themer.rows().filter(r => r.stops).length]; })); check(demos.every(d => !d[1]), 'every demo theme passes WCAG AA', demos.filter(d => d[1]).join(' '));
    for (const look of ['temno', 'svetlo']) { await T(`__themer.set({ ...__themer.from('${look}'), name: 'Berljiv' })`); const was = await T(() => __themer.rows().filter(r => r.stops).length); await press('#t-checks'); if (was) await press('[data-fixall]'); const left = await T(() => __themer.rows().filter(r => r.stops).map(r => r.what)); check(!left.length, `Fix all makes a theme on ${look} pass (${was} faults before)`, left.join(', ')); }
    await g.screenshot({ path: path.join(OUT_DIR, 'themer-wcag.png') });

    // sending
    await T(() => { __themer.set(__themer.from('kres')); }); await press('#t-save'); await T(() => { const n = document.querySelector('#nm'); n.value = 'Žareči kres'; n.dispatchEvent(new Event('input', { bubbles: true })); }); await g.type('#tok', 'github_pat_test');
    await press('[data-send]'); await sleep(900); const did = log.map(l => l.m + ' ' + l.p.split('?')[0]).join(', '), pr = log.find(l => l.p === '/pulls')?.d, name = '/contents/themes/zareci-kres.tokens.json';
    check(/#7 is open/.test(await sent()) && did === `GET /pulls, GET /git/ref/heads/main, POST /git/refs, GET ${name}, PUT ${name}, POST /pulls`, 'Create pull request makes a branch, one file and the pull request', did);
    check(pr && /^theme\/zareci-kres-\d{6}-\d{4}$/.test(pr.head) && pr.base === 'main' && !pr.draft && pr.title === 'Theme: Žareči kres' && log.every(l => l.auth === 'Bearer github_pat_test') && !JSON.stringify([pr, files]).includes('github_pat'), 'it is not a draft, goes to main, and the token is only in the header', JSON.stringify({ ...pr, body: undefined }));
    const f = path.join(tmp, 'zareci-kres.tokens.json'); fs.writeFileSync(f, files[name] || ''); const verdict = spawnSync(PY, ['tools/theme.py', 'check', f], { cwd: ROOT, encoding: 'utf8' }); check(verdict.status === 0 && /passes WCAG 2.2 AA/.test(verdict.stdout), 'the pipeline accepts the file', verdict.stdout.split('\n')[0]);
    log.length = 0; await press('[data-send]'); await sleep(700); check(/#7 is updated/.test(await sent()) && !log.some(l => l.p === '/git/refs' || l.m === 'POST'), 'sending again updates the same pull request', await sent());
    mode = 'old'; await press('[data-send]'); await sleep(400); check(/may have expired/.test(await sent()), 'an old token is explained'); mode = 'weak'; prs = []; await press('[data-send]'); await sleep(500); check(/Read and write/.test(await sent()), 'a token that may do too little is explained'); mode = 'ok';
    await T(() => { __themer.set({ ...__themer.from('temno'), name: 'Megla', s: { ink: '#4a4a4a' } }); }); check(await T(() => document.querySelector('[data-send]').textContent) === 'Create a draft pull request', 'a theme that does not pass can only be sent as a draft');
    log.length = 0; await press('[data-send]'); await sleep(800); check(log.find(l => l.p === '/pulls')?.d.draft === true, 'and it is one');
    await T(() => { __themer.set({ ...__themer.from('temno'), name: 'Temni prikaz', s: { bg: '#101010' } }); }); check(await T(() => document.querySelector('[data-send]').disabled), 'a theme needs a name of its own');

    const link = /#t=[\w-]+/.exec(pr.body)[0]; await g.goto('about:blank'); await g.goto(url + link); await g.waitForFunction(() => !!window.__themer?.play, { timeout: 60000 });
    check(await T(() => __themer.st.name === 'Žareči kres' && __themer.st.base === 'temno' && Object.keys(__themer.vars()).length > 30 && !location.hash), 'the link in the pull request opens the same theme');
    check(await game(w => w.localStorage.getItem('zg-videz') === null || typeof w.localStorage.getItem('zg-videz') === 'string') && await T(() => !Object.keys(localStorage).some(k => /^zg-(profile|tema|videz|run)/.test(k))), "the themer's game leaves the player's own saves alone");
    check(!errors.length, 'no page errors', errors.join(' | '));
  } finally { await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
});
