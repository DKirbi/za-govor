// tools/meanings_sheet.py, offline: the Pomeni tab and the form's answers as CSV files (tests/data/meanings-sheet,
// the Sheet as it was on 6 Dec 2026). New requests become rows under their base form, rows marked potrjeno
// become data/meanings.json, V igri is stamped and kept, rule breaks are left out, and the tab is never
// written in the Game Director's columns. Needs python3; no browser.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { runner } = require('./harness');
const { check, run } = runner('Word meanings from the Sheet (tools/meanings_sheet.py)');

const ROOT = path.resolve(__dirname, '..');
const FIX = path.join(__dirname, 'data', 'meanings-sheet');

// A small CSV reader and writer (quotes, commas and line breaks inside quotes).
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const toCsv = rows => rows.map(r => r.map(c => /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c).join(',')).join('\r\n') + '\r\n';

function workspace() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zg-meanings-'));
  for (const f of ['responses.csv', 'pomeni.csv']) fs.copyFileSync(path.join(FIX, f), path.join(dir, f));
  fs.writeFileSync(path.join(dir, 'meanings.json'), JSON.stringify({ note: 'test', words: {} }, null, 2) + '\n');
  const w = {
    dir,
    tab: () => parseCsv(fs.readFileSync(path.join(dir, 'pomeni.csv'), 'utf8')),
    setTab: rows => fs.writeFileSync(path.join(dir, 'pomeni.csv'), toCsv(rows)),
    words: () => JSON.parse(fs.readFileSync(path.join(dir, 'meanings.json'), 'utf8')).words,
    setWords: words => fs.writeFileSync(path.join(dir, 'meanings.json'), JSON.stringify({ note: 'test', words }, null, 2) + '\n'),
    answer: (word, kje, kind = 'pomen', meta = 'Malček · realni čas · Android · nova beseda · v0.31.0') =>
      fs.appendFileSync(path.join(dir, 'responses.csv'), toCsv([['12/7/2026 9:00:00', word, kje, kind, meta]])),
    run: (...extra) => {
      const r = spawnSync('python3', [path.join(ROOT, 'tools', 'meanings_sheet.py'), '--fixture', dir, '--meanings', path.join(dir, 'meanings.json'),
        '--report', path.join(dir, 'report.md'), ...extra], { encoding: 'utf8' });
      return { status: r.status, out: (r.stdout || '') + (r.stderr || ''), report: fs.existsSync(path.join(dir, 'report.md')) ? fs.readFileSync(path.join(dir, 'report.md'), 'utf8') : '' };
    },
  };
  return w;
}
const col = (tab, name) => tab[0].indexOf(name);
const rowOf = (tab, base, key) => tab.find((r, i) => i && r[col(tab, 'Osnovna oblika')] === base && (!key || r[col(tab, 'Ključ')] === key));
const owners = ['Pomen', 'Status', 'Ključ', 'Opomba', 'Znakov'];

run(async () => {
  // 1. The Sheet as it was: three rows potrjeno, every request already has its row.
  const w = workspace();
  const before = w.tab();
  let r = w.run('--build-id', 'v0.31.0+aaaaaaa');
  check(r.status === 0, 'runs on the Sheet as it was on 6 Dec', r.status === 0 ? '' : r.out.slice(-300));
  check(JSON.stringify(w.tab()) === JSON.stringify(before), 'no new requests: the tab is not touched (counts and places agree with the rows written by hand)');
  const m = w.words();
  check(Object.keys(m).join() === 'brati,dvor,love' && m.dvor.startsWith('vladarjevo'), 'the three rows marked potrjeno become meanings', Object.keys(m).join());
  check(!('loviti' in m) && m.love, 'Ključ "oblika" keys the meaning by the form (love), not the base form (loviti)');
  check(/Into the game with this pull request \(3\)/.test(r.report) && /Waiting for you: 7 rows/.test(r.report), 'the report lists the three meanings and the seven drafts');
  check(before.slice(1).every(x => !x[col(before, 'V igri')]), 'without --stamp V igri stays empty');

  // 2. After the pull request is merged: the next run on main stamps V igri, and keeps the first stamp.
  r = w.run('--stamp', '--build-id', 'v0.31.0+bbbbbbb');
  let tab = w.tab();
  const stamp = b => rowOf(tab, b)[col(tab, 'V igri')];
  check(stamp('brati') === 'v0.31.0+bbbbbbb' && stamp('dvor') === 'v0.31.0+bbbbbbb' && stamp('loviti') === 'v0.31.0+bbbbbbb', 'meanings in the game get V igri = the build');
  check(stamp('romar') === '' && /Now in the game/.test(r.report), 'rows not in the game stay empty; the report says what was marked');
  r = w.run('--stamp', '--build-id', 'v0.32.0+ccccccc');
  tab = w.tab();
  check(stamp('dvor') === 'v0.31.0+bbbbbbb', 'a later build keeps the first stamp');
  check(!/Into the game/.test(r.report) && /Nothing new to put into the game/.test(r.report), 'nothing new: the report says so');

  // 3. New requests: a new word, another form of a word with a row, a form of a word whose row is "oblika", a re-send.
  w.answer('kozolca', 'mreža črk · Bled');
  w.answer('dvora', 'skrinja · Ptuj');
  w.answer('dvora', 'mreža črk · Triglav');
  w.answer('lovi', 'mreža črk · Peca');
  w.answer('romar', 'mreža črk · Ptuj', 'pomen', 'Malček · nova beseda · v0.31.0 · ponovno');
  w.answer('svaljen', 'mreža črk · Bled', 'manjka');
  r = w.run('--stamp', '--build-id', 'v0.32.0+ccccccc');
  tab = w.tab();
  const koz = rowOf(tab, 'kozolec');
  check(koz && koz[col(tab, 'Oblike')] === 'kozolca' && koz[col(tab, 'Prijave')] === '1' && koz[col(tab, 'Kje')] === 'Bled · mreža črk', 'a new word gets a row under its base form', JSON.stringify(koz));
  check(koz && koz[col(tab, 'Status')] === 'osnutek' && koz[col(tab, 'Ključ')] === 'osnovna oblika' && koz[col(tab, 'Pomen')] === '', 'a new row starts as osnutek, keyed by the base form, with no meaning');
  const dv = rowOf(tab, 'dvor');
  check(dv[col(tab, 'Oblike')] === 'dvora, dvori' && dv[col(tab, 'Prijave')] === '3' && dv[col(tab, 'Kje')] === 'Ptuj · skrinja, Triglav · mreža črk', 'another form adds to its word\'s row (forms, count, places)', JSON.stringify(dv.slice(0, 4)));
  const lovBase = rowOf(tab, 'loviti', 'osnovna oblika'), lovForm = rowOf(tab, 'loviti', 'oblika');
  check(lovBase && lovBase[col(tab, 'Oblike')] === 'lovi' && lovForm[col(tab, 'Oblike')] === 'love', 'a form outside an "oblika" row gets its own base-form row; the oblika row keeps its forms');
  check(rowOf(tab, 'romar')[col(tab, 'Prijave')] === '1', 'reports re-sent with "ponovno" count once per word');
  check(!rowOf(tab, 'svaljen') && !rowOf(tab, 'zvaljen'), 'missing-word reports (manjka) are not meaning requests');
  check(/New in Pomeni, waiting for a meaning \(2\)/.test(r.report), 'the report lists the new rows', (r.report.match(/New in Pomeni.*/) || [''])[0]);
  const same = (a, b, name) => a.slice(1).every((x, i) => !b[i + 1] || x[col(a, name)] === b[i + 1][col(b, name)]);
  check(owners.every(n => same(before, tab, n)), 'the Game Director\'s columns (Pomen, Status, Ključ, Opomba) and Znakov are never written');

  // 4. Rule breaks are left out and reported; the rest still goes in.
  tab = w.tab();
  const set = (base, name, v, key) => { rowOf(tab, base, key)[col(tab, name)] = v; };
  set('tapa', 'Status', 'potrjeno');                                    // no meaning written
  set('salo', 'Status', 'potrjeno'); set('salo', 'Pomen', 'prva vrstica\ndruga vrstica');
  set('romar', 'Status', 'potrjeno'); set('romar', 'Pomen', 'kdor iz verskih razlogov potuje na božjo pot, peš in dolgo, včasih več tednov.');
  set('kozolec', 'Status', 'potrjeno'); set('kozolec', 'Pomen', 'lesena stavba za sušenje sena in žita');
  set('kozolec', 'Ključ', 'oblika'); set('kozolec', 'Oblike', 'kozolca, xyz');
  w.setTab(tab);
  r = w.run('--build-id', 'v0.32.0+ccccccc');
  const m2 = w.words();
  check(!('tapa' in m2) && /potrjeno, but Pomen is empty/.test(r.report), 'potrjeno with no meaning is left out and reported');
  check(!('salo' in m2) && /more than one line/.test(r.report), 'a meaning on two lines is left out');
  check(!('kozolca' in m2) && /no clean forms/.test(r.report), 'an "oblika" row with a form that is not a word is left out');
  check(m2.romar && /romar\): Pomen has \d+ characters/.test(r.report) && /ends with a full stop/.test(r.report), 'too long or a full stop: exported, with a warning');

  // 5. Taking a meaning back out: un-confirm a row. Until main has lost it, V igri stays.
  tab = w.tab(); rowOf(tab, 'dvor')[col(tab, 'Status')] = 'osnutek'; w.setTab(tab);
  w.setWords({ brati: m.brati, dvor: m.dvor, love: m.love });
  r = w.run('--stamp', '--build-id', 'v0.32.0+ddddddd');
  check(!('dvor' in w.words()) && /Taken out of the game \(1\)/.test(r.report), 'a row no longer potrjeno leaves the meanings file, and the report says so');
  check(rowOf(w.tab(), 'dvor')[col(tab, 'V igri')] === 'v0.31.0+bbbbbbb', 'V igri stays until main no longer has the meaning');
  r = w.run('--stamp', '--build-id', 'v0.32.0+eeeeeee');
  check(rowOf(w.tab(), 'dvor')[col(tab, 'V igri')] === '', 'once the meaning is gone from main, V igri is emptied');

  // 6. Dry run and a broken tab.
  const snapTab = fs.readFileSync(path.join(w.dir, 'pomeni.csv'), 'utf8'), snapM = fs.readFileSync(path.join(w.dir, 'meanings.json'), 'utf8');
  w.answer('kmetija', 'mreža črk · Bled');
  r = w.run('--dry-run', '--stamp');
  check(r.status === 0 && /dry run, nothing written/.test(r.report) && fs.readFileSync(path.join(w.dir, 'pomeni.csv'), 'utf8') === snapTab &&
    fs.readFileSync(path.join(w.dir, 'meanings.json'), 'utf8') === snapM, '--dry-run reports but writes nothing');
  tab = w.tab(); tab[0][col(tab, 'Status')] = 'Stanje'; w.setTab(tab);
  r = w.run();
  check(r.status !== 0 && /missing column\(s\) Status/.test(r.out), 'a renamed column stops the run before anything is written');
  fs.rmSync(w.dir, { recursive: true, force: true });

  // 7. The real meanings file stays valid for the game: an object of one-line strings keyed by known words.
  const real = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'meanings.json'), 'utf8'));
  check(real && typeof real.words === 'object' && Object.values(real.words).every(s => typeof s === 'string' && s.trim() && !s.includes('\n')), 'data/meanings.json: one-line meanings');
});
