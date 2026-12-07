"""Bring the word meanings players ask for (Kaj pomeni?) from the word-report Sheet into the game.

    python3 tools/meanings_sheet.py                    # the live Sheet: MEANINGS_SHEET_ID, GOOGLE_SERVICE_ACCOUNT
    python3 tools/meanings_sheet.py --dry-run          # the same, but write nothing (Sheet or file)
    python3 tools/meanings_sheet.py --fixture DIR      # offline: DIR/responses.csv and DIR/pomeni.csv stand in for the tabs

    --stamp           mark V igri (the workflow passes it, because it runs on main)
    --report FILE     write the Markdown report there too (pull request body, Actions summary)
    --meanings FILE   the meanings file (default data/meanings.json)
    --build-id ID     the build named in V igri (default v<package.json version>+<short commit>)

No AI or person runs this: .github/workflows/meanings.yml does, weekly, after every merge into
main, and from the Actions tab. Setup and the review steps: docs/meanings-sheet.md.

The Sheet holds the form's answers in "Form Responses 1" and the review tab "Pomeni", whose
columns are found by their header:

  Osnovna oblika, Oblike, Prijave, Kje   written by this script (Oblike on an "oblika" row only by hand)
  Pomen, Status, Ključ, Opomba           written by the Game Director; never by this script
  Znakov                                 a formula in its header cell (the length of Pomen)
  V igri                                 written by this script: the first build with the meaning

One run, in this order:
  1. requests  every "pomen" answer counts under its base form (data/lexicon.bin). A base form
               with no row gets one (Status "osnutek", Pomen empty); existing rows get Oblike,
               Prijave and Kje counted again from all answers. Answers re-sent with "ponovno"
               count once per word. A row with Ključ "oblika" owns exactly the forms in its Oblike.
  2. meanings  the meanings file becomes exactly the rows with Status "potrjeno", keyed by the
               base form, or with Ključ "oblika" by every form in Oblike. A row that breaks a
               rule is left out and reported: empty Pomen, more than one line, a key the game
               does not know, a key another row already has.
  3. V igri    with --stamp: a row whose meaning is in the meanings file as checked out keeps its
               build id or gets this one; every other row's V igri is emptied.
  4. report    what changed and what waits, in English, for the pull request and the summary.
Before writing, the Osnovna oblika column is read again; if it moved (the tab was sorted or
edited meanwhile) nothing is written and the run fails, to be run again.
"""
import argparse, csv, json, os, pathlib, subprocess, sys, urllib.parse

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from lexicon import Lexicon

ROOT = pathlib.Path(__file__).resolve().parent.parent
RESPONSES, REVIEW = 'Form Responses 1', 'Pomeni'
COLS = {'base': 'Osnovna oblika', 'forms': 'Oblike', 'count': 'Prijave', 'where': 'Kje', 'gloss': 'Pomen',
        'status': 'Status', 'key': 'Ključ', 'note': 'Opomba', 'shipped': 'V igri'}
NEW, CONFIRMED, DROP, SKIP = 'osnutek', 'potrjeno', 'izloči', 'preskoči'
KEY_BASE, KEY_FORM = 'osnovna oblika', 'oblika'
LETTERS = 'abcčdefghijklmnoprsštuvzž'
ORDER = {c: i for i, c in enumerate(LETTERS)}
MAX_LEN = 60          # about two lines in the result chip on a 360 px phone


def clean(w):
    w = (w or '').strip().lower()
    return w if w and set(w) <= set(LETTERS) else None

def slovene(w): return [ORDER.get(c, 99) for c in w]

def place(kje):
    """'mreža črk · Bled' -> 'Bled · mreža črk' (region first, as the Pomeni tab shows it)."""
    parts = [p.strip() for p in (kje or '').split('·') if p.strip()]
    return ' · '.join(parts[1:] + parts[:1]) if len(parts) > 1 else (parts[0] if parts else '')

def col_letter(i):
    s = ''
    i += 1
    while i: i, r = divmod(i - 1, 26); s = chr(65 + r) + s
    return s


# ------------------------------------------------------------------ the two ways to reach the Sheet
class LiveSheet:
    """Google Sheets API v4 with a service account (the Sheet is shared with its e-mail as Editor)."""
    API = 'https://sheets.googleapis.com/v4/spreadsheets/'

    def __init__(self, sheet_id, key_json):
        from google.oauth2 import service_account
        from google.auth.transport.requests import AuthorizedSession
        try:
            info = json.loads(key_json)
            creds = service_account.Credentials.from_service_account_info(info, scopes=['https://www.googleapis.com/auth/spreadsheets'])
        except (ValueError, KeyError) as e:
            sys.exit('The GOOGLE_SERVICE_ACCOUNT secret is not a service-account key: paste the whole .json key file, '
                     f'from the first {{ to the last }} ({type(e).__name__}).')
        self.s, self.url, self.who = AuthorizedSession(creds), self.API + sheet_id, info.get('client_email', '?')

    def _call(self, method, url, what, **kw):
        from google.auth.exceptions import RefreshError, TransportError
        try: r = getattr(self.s, method)(url, **kw)
        except RefreshError as e:
            sys.exit(f'Google turned the key down ({str(e)[:120]}). The key may be deleted or disabled: create a new JSON key '
                     'for the service account and paste it into the GOOGLE_SERVICE_ACCOUNT secret again.')
        except TransportError as e: sys.exit(f'Could not reach Google to {what}: {str(e)[:200]}')
        if r.status_code == 403 and ('SERVICE_DISABLED' in r.text or 'has not been used' in r.text):
            sys.exit('The Google Sheets API is not enabled in the service account\'s Google Cloud project: '
                     'APIs & Services → Library → Google Sheets API → Enable, wait a few minutes, run again.')
        if r.status_code == 403: sys.exit(f'Google Sheets refused to {what} (403). Share the Sheet with {self.who} as Editor.')
        if r.status_code == 404: sys.exit('Google Sheets: no such spreadsheet (404). Check the MEANINGS_SHEET_ID variable.')
        if r.status_code == 429: sys.exit('Google Sheets: too many requests (429). Run it again in a minute.')
        if r.status_code >= 400: sys.exit(f'Google Sheets could not {what}: HTTP {r.status_code} {r.text[:300]}')
        return r.json()

    def read(self, tab):
        rng = urllib.parse.quote(f"'{tab}'!A:Z", safe='')
        return self._call('get', f'{self.url}/values/{rng}', f'read {tab}').get('values', [])

    def rows(self, tab):
        meta = self._call('get', self.url, 'read the tabs', params={'fields': 'sheets.properties(sheetId,title,gridProperties.rowCount)'})
        p = next((x['properties'] for x in meta.get('sheets', []) if x['properties']['title'] == tab), None)
        if not p: sys.exit(f'the Sheet has no tab "{tab}"')
        return p['sheetId'], p['gridProperties']['rowCount']

    def write(self, tab, cells, need_rows):
        sid, have = self.rows(tab)
        if need_rows > have:
            self._call('post', f'{self.url}:batchUpdate', 'add rows', json={'requests': [{'appendDimension': {
                'sheetId': sid, 'dimension': 'ROWS', 'length': need_rows - have + 50}}]})
        data = [{'range': f"'{tab}'!{col_letter(c)}{r + 1}", 'values': [[v]]} for (r, c), v in sorted(cells.items())]
        for i in range(0, len(data), 500):
            self._call('post', f'{self.url}/values:batchUpdate', 'write', json={'valueInputOption': 'RAW', 'data': data[i:i + 500]})


class FixtureSheet:
    """Two CSV files instead of the two tabs, for tests and trying things out offline."""
    def __init__(self, folder):
        self.files = {RESPONSES: pathlib.Path(folder) / 'responses.csv', REVIEW: pathlib.Path(folder) / 'pomeni.csv'}

    def read(self, tab):
        with self.files[tab].open(encoding='utf-8', newline='') as f: grid = [list(r) for r in csv.reader(f)]
        while grid and not any(x.strip() for x in grid[-1]): grid.pop()
        return grid

    def write(self, tab, cells, need_rows):
        grid = self.read(tab)
        for (r, c), v in cells.items():
            while len(grid) <= r: grid.append([])
            while len(grid[r]) <= c: grid[r].append('')
            grid[r][c] = str(v)
        with self.files[tab].open('w', encoding='utf-8', newline='') as f: csv.writer(f).writerows(grid)


# ------------------------------------------------------------------ 1. requests
def read_requests(grid, lex):
    """{form: {'n', 'where': [...]}} for every 'pomen' answer, and words the game does not know."""
    h = [x.strip().lower() for x in (grid[0] if grid else [])]
    col = lambda name: next((i for i, x in enumerate(h) if x.startswith(name)), None)
    cw, ck, co, cp = (col(n) for n in ('beseda', 'kje', 'opomba', 'podatki'))
    if cw is None or co is None: sys.exit(f'{RESPONSES}: no "Beseda" or "Opomba" column (headers: {grid[0] if grid else []})')
    get = lambda r, i: (r[i] if i is not None and i < len(r) else '').strip()
    out, resent, unknown = {}, set(), []
    for r in grid[1:]:
        if get(r, co).lower() != 'pomen': continue
        w = clean(get(r, cw))
        if not w: continue
        if w not in lex:
            if w not in unknown: unknown.append(w)
            continue
        if 'ponovno' in get(r, cp):                # a one-off re-send of reports Google had turned away
            if w in resent: continue
            resent.add(w)
        e = out.setdefault(w, {'n': 0, 'where': []})
        e['n'] += 1
        p = place(get(r, ck))
        if p and p not in e['where']: e['where'].append(p)
    return out, unknown


def plan_requests(rows, ci, reqs, lex, first_new):
    """Cells to write for Oblike, Prijave and Kje, and the new rows (as dicts) to add."""
    v = lambda row, k: row['cells'][ci[k]].strip()
    owner = {}                                    # form -> row, for the forms of "oblika" rows
    for row in rows:
        if v(row, 'key').lower() == KEY_FORM:
            for f in [clean(x) for x in v(row, 'forms').split(',')]:
                if f: owner.setdefault(f, row)
    by_base = {}
    for row in rows:
        b = clean(v(row, 'base'))
        if b and v(row, 'key').lower() != KEY_FORM: by_base.setdefault(b, row)
    tally, new = {}, {}
    for form in sorted(reqs, key=slovene):
        base = lex.lemma(form) or form
        row = owner.get(form) or by_base.get(base)
        if row is None:
            row = new.get(base) or new.setdefault(base, {'base': base, 'forms': [], 'n': 0, 'where': []})
            tgt = row
        else:
            tgt = tally.setdefault(id(row), {'row': row, 'forms': [], 'n': 0, 'where': []})
        tgt['forms'].append(form); tgt['n'] += reqs[form]['n']
        for p in reqs[form]['where']:
            if p not in tgt['where']: tgt['where'].append(p)
    cells, changed = {}, []
    for t in tally.values():
        row = t['row']
        want = {'count': t['n'], 'where': ', '.join(t['where'])}
        if v(row, 'key').lower() != KEY_FORM: want['forms'] = ', '.join(t['forms'])
        diff = {k: x for k, x in want.items() if str(x) != v(row, k)}
        for k, x in diff.items(): cells[(row['r'], ci[k])] = x
        if diff: changed.append((v(row, 'base'), diff))
    added = []
    for i, (base, t) in enumerate(sorted(new.items(), key=lambda kv: (-kv[1]['n'], slovene(kv[0])))):
        r = first_new + i
        for k, x in (('base', base), ('forms', ', '.join(t['forms'])), ('count', t['n']), ('where', ', '.join(t['where'])),
                     ('status', NEW), ('key', KEY_BASE)):
            cells[(r, ci[k])] = x
        added.append(t)
    return cells, changed, added


# ------------------------------------------------------------------ 2. meanings
def row_keys(row, ci, lex):
    """The keys a row's meaning goes under, or (None, why)."""
    v = lambda k: row['cells'][ci[k]].strip()
    if v('key').lower() == KEY_FORM:
        keys = [clean(x) for x in v('forms').split(',') if x.strip()]
        if not keys or None in keys: return None, 'Ključ is "oblika" but Oblike lists no clean forms'
    else:
        keys = [clean(v('base'))]
        if keys[0] is None: return None, 'Osnovna oblika is empty or not one word'
    bad = [k for k in keys if k not in lex]
    if bad: return None, f'the game does not know {", ".join(bad)}'
    return keys, ''


def plan_meanings(rows, ci, lex):
    want, problems, warnings, owned = {}, [], [], {}
    for row in rows:
        v = lambda k: row['cells'][ci[k]]
        name = f"row {row['r'] + 1} ({v('base').strip() or '?'})"
        if v('status').strip().lower() != CONFIRMED: continue
        gloss = v('gloss').strip()
        if not gloss: problems.append(f'{name}: potrjeno, but Pomen is empty'); continue
        if '\n' in gloss: problems.append(f'{name}: Pomen has more than one line'); continue
        keys, why = row_keys(row, ci, lex)
        if keys is None: problems.append(f'{name}: {why}'); continue
        taken = [k for k in keys if k in want]
        if taken: problems.append(f'{name}: {", ".join(taken)} already has a meaning from {owned[taken[0]]}'); continue
        if len(gloss) > MAX_LEN: warnings.append(f'{name}: Pomen has {len(gloss)} characters (aim for {MAX_LEN} or fewer)')
        if gloss.endswith('.'): warnings.append(f'{name}: Pomen ends with a full stop')
        for k in keys: want[k], owned[k] = gloss, name
    return want, problems, warnings


def plan_stamps(rows, ci, lex, current, build_id):
    cells, stamped, cleared = {}, [], []
    for row in rows:
        v = lambda k: row['cells'][ci[k]].strip()
        gloss, has = v('gloss'), v('shipped')
        keys, _ = row_keys(row, ci, lex) if gloss else (None, '')
        in_game = bool(keys) and all(current.get(k) == gloss for k in keys)
        target = (has or build_id) if in_game else ''
        if target != has:
            cells[(row['r'], ci['shipped'])] = target
            (stamped if target else cleared).append(v('base'))
    return cells, stamped, cleared


# ------------------------------------------------------------------ report
def table(pairs):
    return ['| Word | Meaning |', '| --- | --- |'] + [f'| {k} | {m.replace("|", "/")} |' for k, m in pairs]


def report(ctx):
    c = ctx
    L = [f"## Word meanings from the Pomeni sheet", '',
         f"Build `{c['build_id']}` · {c['n_requests']} words asked about · {c['n_rows']} rows in Pomeni" + (' · **dry run, nothing written**' if c['dry'] else ''), '']
    if c['added_m']: L += [f"### Into the game with this pull request ({len(c['added_m'])})", ''] + table(c['added_m']) + ['']
    if c['changed_m']: L += [f"### Meaning changed ({len(c['changed_m'])})", ''] + table(c['changed_m']) + ['']
    if c['removed_m']: L += [f"### Taken out of the game ({len(c['removed_m'])})", '', 'No longer *potrjeno* in the Sheet:', ''] + table(c['removed_m']) + ['']
    if not (c['added_m'] or c['changed_m'] or c['removed_m']): L += ['Nothing new to put into the game: the meanings file already matches the rows marked *potrjeno*.', '']
    if c['stamped']: L += [f"### Now in the game (V igri marked)", '', ', '.join(c['stamped']), '']
    if c['new_rows']:
        L += [f"### New in Pomeni, waiting for a meaning ({len(c['new_rows'])})", '']
        L += [f"- **{t['base']}** ({', '.join(t['forms'])}) · {t['n']}× · {', '.join(t['where']) or '?'}" for t in c['new_rows']] + ['']
    if c['waiting']:
        L += [f"### Waiting for you: {len(c['waiting'])} rows still *osnutek*", '',
              ', '.join(f"{b} ({n}×)" for b, n in c['waiting'][:15]) + (' …' if len(c['waiting']) > 15 else ''), '']
    if c['problems']: L += ['### Left out: fix these rows in the Sheet', ''] + [f'- {p}' for p in c['problems']] + ['']
    if c['warnings']: L += ['### Exported, but check', ''] + [f'- {w}' for w in c['warnings']] + ['']
    if c['drop']:
        L += ['### Marked izloči', '', 'Not done automatically: add these base forms to `data/deny.json` and rebuild the word list on the Mac (`tools/build_lexicon.py`, it needs the Sloleks zips). ' +
              ', '.join(c['drop']), '']
    if c['unknown']: L += ['### Asked about, but not in the game\'s word list', '', ', '.join(c['unknown']), '']
    return '\n'.join(L).rstrip() + '\n'


# ------------------------------------------------------------------ run
def build_id():
    pkg = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))
    try: commit = subprocess.run(['git', 'rev-parse', '--short=7', 'HEAD'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    except Exception: commit = ''
    return f"v{pkg['version']}" + (f'+{commit}' if commit else '')


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    ap.add_argument('--fixture'); ap.add_argument('--dry-run', action='store_true'); ap.add_argument('--stamp', action='store_true')
    ap.add_argument('--report'); ap.add_argument('--meanings', default=str(ROOT / 'data' / 'meanings.json')); ap.add_argument('--build-id')
    a = ap.parse_args(argv)
    if a.fixture: sheet = FixtureSheet(a.fixture)
    else:
        sid, key = os.environ.get('MEANINGS_SHEET_ID', '').strip(), os.environ.get('GOOGLE_SERVICE_ACCOUNT', '').strip()
        if not sid or not key: sys.exit('set MEANINGS_SHEET_ID and GOOGLE_SERVICE_ACCOUNT (docs/meanings-sheet.md), or use --fixture DIR')
        sheet = LiveSheet(sid, key)
    lex = Lexicon.load(ROOT / 'data' / 'lexicon.bin')
    bid = a.build_id or build_id()

    review = sheet.read(REVIEW)
    head = [x.strip() for x in (review[0] if review else [])]
    missing = [n for n in COLS.values() if n not in head]
    if missing: sys.exit(f'{REVIEW}: missing column(s) {", ".join(missing)} (headers: {head})')
    ci = {k: head.index(n) for k, n in COLS.items()}
    width = max(len(head), max(ci.values()) + 1)
    rows = [{'r': i, 'cells': (r + [''] * width)[:max(width, len(r))]} for i, r in enumerate(review) if i and any(x.strip() for x in r)]

    reqs, unknown = read_requests(sheet.read(RESPONSES), lex)
    cells, changed_rows, new_rows = plan_requests(rows, ci, reqs, lex, first_new=len(review))

    mfile = pathlib.Path(a.meanings)
    data = json.loads(mfile.read_text(encoding='utf-8'))
    current = data.get('words', {})
    want, problems, warnings = plan_meanings(rows, ci, lex)
    stamped = []
    if a.stamp:
        sc, stamped, _ = plan_stamps(rows, ci, lex, current, bid)
        cells.update(sc)

    added_m = sorted(((k, m) for k, m in want.items() if k not in current), key=lambda kv: slovene(kv[0]))
    changed_m = sorted(((k, m) for k, m in want.items() if k in current and current[k] != m), key=lambda kv: slovene(kv[0]))
    removed_m = sorted(((k, m) for k, m in current.items() if k not in want), key=lambda kv: slovene(kv[0]))
    status = lambda row: row['cells'][ci['status']].strip().lower()
    count = lambda row: int(row['cells'][ci['count']]) if row['cells'][ci['count']].strip().isdigit() else 0
    waiting = sorted(((row['cells'][ci['base']].strip(), count(row)) for row in rows if status(row) in ('', NEW)), key=lambda x: (-x[1], slovene(x[0])))
    waiting += [(t['base'], t['n']) for t in new_rows]
    drop = [row['cells'][ci['base']].strip() for row in rows if status(row) == DROP]

    if not a.dry_run:
        if cells:
            again = sheet.read(REVIEW)
            col = lambda g: [(r[ci['base']] if len(r) > ci['base'] else '').strip() for r in g]
            if col(again) != col(review):
                sys.exit(f'{REVIEW} changed while this ran (sorted, or a row added or removed?); nothing was written. Run it again.')
            sheet.write(REVIEW, cells, need_rows=len(review) + len(new_rows))
        if added_m or changed_m or removed_m:
            data['words'] = {k: want[k] for k in sorted(want, key=slovene)}
            mfile.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    text = report({'build_id': bid, 'n_requests': len(reqs), 'n_rows': len(rows) + len(new_rows), 'dry': a.dry_run,
                   'added_m': added_m, 'changed_m': changed_m, 'removed_m': removed_m, 'stamped': stamped,
                   'new_rows': new_rows, 'waiting': waiting, 'problems': problems, 'warnings': warnings,
                   'drop': drop, 'unknown': unknown})
    if a.report: pathlib.Path(a.report).write_text(text, encoding='utf-8')
    print(text)
    if changed_rows: print('recounted:', '; '.join(f'{b}: {d}' for b, d in changed_rows))
    return 0


if __name__ == '__main__':
    sys.exit(main())
