#!/usr/bin/env python3
"""Themes: from a JSON file made in the themer to the game's styles, with the WCAG 2.2 checks on the way.

    python3 tools/theme.py check themes/lipa.tokens.json [--report out.md]   # is the file sound, and is it readable?
    python3 tools/theme.py check --looks                                     # the same for Temni and Svetli prikaz
    python3 tools/theme.py apply themes/svetlo.tokens.json                   # a new default for a look, into src/tokens.css
    python3 tools/theme.py site OUT GAME.html                                # the themer page, around a built game

build.py imports css() and names(). Standard library only. The guide is docs/theming.md, the rules are themes/wcag.json.
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LOOKS = {'temno': 'Temni prikaz', 'svetlo': 'Svetli prikaz'}
EXT = 'si.zagovor.themer'
SLUG = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')
GENERIC = {'serif', 'sans-serif', 'monospace', 'system-ui', 'ui-monospace', 'ui-rounded', '-apple-system'}


class Bad(Exception):
    """The file is not a theme this game can use. The message says what to change."""


# ------------------------------------------------------------------ the tokens the game has (src/tokens.css)
def tokens_text():
    return (ROOT / 'src/tokens.css').read_text(encoding='utf-8')


def _blocks(text):
    """Where the two blocks lie: (Temni prikaz, Svetli prikaz), as (start, end) between the braces."""
    out = []
    for sel in (':root {', ":root[data-videz='svetlo'] {"):
        a = text.index('\n' + sel) + 1 + len(sel)
        out.append((a, text.index('\n}', a)))
    return out


DECL = re.compile(r'--([\w-]+):\s*([^;]+);(?:[ \t]*/\*\s*(.*?)\s*\*/)?')


def half(v):
    """Rounds a half up, as the themer's JavaScript does."""
    return int(v + .5)


def hexa(v):
    """A CSS colour as #rrggbb or #rrggbbaa; None when it is not one."""
    v = v.strip().lower()
    m = re.fullmatch(r'#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})', v)
    if m:
        h = ''.join(c * 2 for c in m[1]) if len(m[1]) < 5 else m[1]
        return '#' + (h[:6] if h[6:] == 'ff' else h)
    m = re.fullmatch(r'rgba?\(([^)]*)\)', v)
    if m:
        p = [x for x in re.split(r'[\s,/]+', m[1]) if x]
        if len(p) not in (3, 4):
            return None
        a = p[3] if len(p) == 4 else '1'
        a = float(a[:-1]) / 100 if a.endswith('%') else float(a)
        return hexa('#' + ''.join(f'{int(x):02x}' for x in p[:3]) + f'{half(a * 255):02x}')
    return None


def tokens(text=None):
    """Every token: {name: {group, usage, kind, temno, svetlo, times}}. kind is color, px, number, weight or font."""
    text = text or tokens_text()
    (a, b), (c, d) = _blocks(text)
    raw, group = {}, ''
    for line in text[a:b].split('\n'):
        head = re.fullmatch(r'\s*/\*\s*([^*]+?)\s*\*/\s*', line)
        if head:
            group = head[1].split('. ')[0].rstrip('.')
        for m in DECL.finditer(line):
            raw[m[1]] = {'group': group, 'usage': m[3] or '', 'temno': m[2].strip()}
    light = {m[1]: m[2].strip() for m in DECL.finditer(re.sub(r'/\*.*?\*/', '', text[c:d], flags=re.S))}

    def value(name, look, seen=()):
        v = light.get(name, raw[name]['temno']) if look == 'svetlo' else raw[name]['temno']
        ref = re.fullmatch(r'var\(--([\w-]+)\)', v)
        return value(ref[1], look, seen + (name,)) if ref and name not in seen else v

    out = {}
    for n, t in raw.items():
        dark, bright = value(n, 'temno'), value(n, 'svetlo')
        t = {'group': t['group'], 'usage': t['usage']}
        times = re.fullmatch(r'calc\(([\d.]+)px \* var\(--(\w+)\)\)', dark)
        ref = re.fullmatch(r'var\(--([\w-]+)\)', raw[n]['temno'])
        if hexa(dark):
            t.update(kind='color', temno=hexa(dark), svetlo=hexa(bright), **({'same': ref[1]} if ref else {}))
        elif n.startswith('font-'):
            t.update(kind='font', temno=dark, svetlo=bright)
        elif times:
            t.update(kind='px', temno=float(times[1]), svetlo=float(times[1]), times=times[2])
        elif re.fullmatch(r'[\d.]+px', dark):
            t.update(kind='px', temno=float(dark[:-2]), svetlo=float(bright[:-2]))
        elif re.fullmatch(r'[\d.]+', dark):
            t.update(kind='weight' if n.startswith('weight-') else 'number', temno=float(dark), svetlo=float(bright))
        else:
            raise SystemExit(f'src/tokens.css: --{n}: {dark} is a kind of value tools/theme.py does not know')
        out[n] = t
    return out


# ------------------------------------------------------------------ a theme file
def read_theme(path, known=None):
    """A theme file, checked: {id, name, base, target, values: {token: css}, colours: {token: hex}}. Raises Bad."""
    path, known = pathlib.Path(path), known or tokens()
    slug = path.name[:-len('.tokens.json')] if path.name.endswith('.tokens.json') else ''
    if not SLUG.fullmatch(slug) or len(slug) > 40:
        raise Bad(f'{path.name}: name the file like `lipa.tokens.json`: small letters a–z, numbers and hyphens, up to 40')
    if path.stat().st_size > 400_000:
        raise Bad(f'{path.name}: larger than 400 KB')
    try:
        j = json.loads(path.read_text(encoding='utf-8'))
    except ValueError as e:
        raise Bad(f'{path.name}: not valid JSON ({e})')
    x = (j.get('$extensions') or {}).get(EXT) if isinstance(j, dict) else None
    if not isinstance(x, dict) or x.get('base') not in LOOKS:
        raise Bad(f'{path.name}: `$extensions.{EXT}.base` must say `temno` or `svetlo`. Export the file from the themer')
    name = str(x.get('name') or '').strip()
    if not name or len(name) > 40 or re.search(r'[<>&"\x00-\x1f]', name):
        raise Bad(f'{path.name}: the theme needs a name of up to 40 letters, without < > & "')
    if (slug in LOOKS) != (x.get('target') == 'look') or (slug in LOOKS and slug != x['base']):
        raise Bad(f'{path.name}: `temno` and `svetlo` are the names of the two looks. A new theme needs another name; a new default '
                  'for a look has `target: "look"` and the same `base`')
    values, colours = {}, {}
    for section in ('color', 'size', 'font'):
        for n, t in (j.get(section) or {}).items():
            if n.startswith('$'):
                continue
            if n not in known:
                raise Bad(f'{path.name}: the game has no token `{n}`')
            v = t.get('$value') if isinstance(t, dict) else None
            values[n] = _css(path.name, n, known[n]['kind'], v)
            if known[n]['kind'] == 'color':
                colours[n] = values[n]
    if not values:
        raise Bad(f'{path.name}: nothing is changed in it')
    return {'id': slug, 'name': name, 'base': x['base'], 'target': 'look' if slug in LOOKS else 'theme', 'values': values, 'colours': colours}


def _css(file, n, kind, v):
    """One value as CSS. Only shapes that cannot carry anything but the value get through."""
    bad = Bad(f'{file}: `{n}` has a value that does not fit ({kind})')
    num = lambda q, lo, hi: isinstance(q, (int, float)) and not isinstance(q, bool) and lo <= q <= hi
    if kind == 'color':
        if not isinstance(v, dict) or not re.fullmatch(r'#[0-9a-fA-F]{6}', str(v.get('hex'))) or not num(v.get('alpha', 1), 0, 1):
            raise bad
        return hexa(v['hex'] + f"{half(v.get('alpha', 1) * 255):02x}")
    if kind == 'px':
        if not isinstance(v, dict) or v.get('unit') != 'px' or not num(v.get('value'), 0, 400):
            raise bad
        return f"{v['value']:g}px"
    if kind == 'weight':
        if not num(v, 1, 1000):
            raise bad
        return f'{v:g}'
    if kind == 'number':
        if not num(v, 0, 10):
            raise bad
        return f'{v:g}'
    names = [v] if isinstance(v, str) else v
    if not isinstance(names, list) or not 0 < len(names) < 12 or not all(isinstance(f, str) and re.fullmatch(r'[\w -]{1,60}', f) for f in names):
        raise bad
    return ', '.join(f if f in GENERIC else f'"{f}"' for f in names)


def themes(known=None):
    """The themes the game ships: every themes/*.tokens.json that is not a new default for a look."""
    known = known or tokens()
    out = [read_theme(p, known) for p in sorted((ROOT / 'themes').glob('*.tokens.json'))]
    return [t for t in out if t['target'] == 'theme']


def css():
    """The themes as styles, for build.py: after src/tokens.css, so they win over both looks."""
    return ''.join(f"\n/* {t['name'].replace('*/', '')} (themes/{t['id']}.tokens.json) */\n:root[data-tema='{t['id']}'] {{ "
                   + ' '.join(f'--{n}: {v};' for n, v in t['values'].items()) + ' }\n' for t in themes())


def names():
    """What Nastavitve → Zaslon offers beside the two looks."""
    return [{'id': t['id'], 'name': t['name'], 'base': t['base']} for t in themes()]


# ------------------------------------------------------------------ WCAG 2.2 (themes/wcag.json)
def rules():
    return json.loads((ROOT / 'themes/wcag.json').read_text(encoding='utf-8'))


def _rgb(h):
    return [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], (int(h[7:9], 16) / 255 if len(h) > 7 else 1)


def _over(top, ground):
    (c, a), (g, _) = _rgb(top), _rgb(ground)
    return '#' + ''.join(f'{half((x * a + y * (1 - a)) * 255):02x}' for x, y in zip(c, g))


def _lin(v):
    return v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4


def contrast(fg, *grounds):
    """The WCAG contrast ratio of a colour on its ground. See-through colours are laid over what is behind them first."""
    base = grounds[-1][:7]
    for g in reversed(grounds[:-1]):
        base = _over(g, base)
    lum = [sum(k * _lin(v) for k, v in zip((.2126, .7152, .0722), _rgb(c)[0])) for c in (_over(fg, base), base)]
    return (max(lum) + .05) / (min(lum) + .05)


# how a colour looks with full protanopia, deuteranopia and tritanopia (Machado, Oliveira and Fernandes, 2009)
CVD = {'protanopia': ((.152286, 1.052583, -.204868), (.114503, .786281, .099216), (-.003882, -.048116, 1.051998)),
       'deuteranopia': ((.367322, .860646, -.227968), (.280085, .672501, .047413), (-.01182, .04294, .968881)),
       'tritanopia': ((1.255528, -.076749, -.178779), (-.078411, .930809, .147602), (.004733, .691367, .3039))}


def _lab(lin):
    r, g, b = (min(1, max(0, v)) for v in lin)
    q = [v ** (1 / 3) for v in (.4122214708 * r + .5363325363 * g + .0514459929 * b, .2119034982 * r + .6806995451 * g + .1073969566 * b,
                                .0883024619 * r + .2817188376 * g + .6299787005 * b)]
    return [sum(k * v for k, v in zip(row, q)) for row in ((.2104542553, .793617785, -.0040720468), (1.9779984951, -2.428592205, .4505937099),
                                                          (.0259040371, .7827717662, -.808675766))]


def apart(a, b, kind=None):
    """How far apart two colours look (OKLab distance × 100), as seen with one kind of colour blindness or none."""
    out = []
    for c in (a, b):
        lin = [_lin(v) for v in _rgb(c)[0]]
        out.append(_lab([sum(k * v for k, v in zip(row, lin)) for row in CVD[kind]] if kind else lin))
    return 100 * sum((x - y) ** 2 for x, y in zip(*out)) ** .5


def audit(base, colours=None, sizes=None, known=None):
    """Every rule of themes/wcag.json for a look with changes on top: a list of {rule, what, value, need, ok, must}."""
    known, colours, sizes = known or tokens(), colours or {}, sizes or {}

    def col(n):
        n, _, share = n.partition('@')
        if share:   # party-1@30: laid on at 30 %
            return col(n)[:7] + f'{half(int(share) * 2.55):02x}'
        if n in colours:
            return colours[n]
        same = known[n].get('same')
        return colours[same] if same in colours and known[n][base] == known[same][base] else known[n][base]

    out, book = [], rules()
    for r in book['rules']:
        add = lambda what, v, ok, need, **kw: out.append({'rule': r['id'], 'sc': r['sc'], 'level': r['level'], 'what': what, 'value': v, 'need': need, 'ok': ok, 'must': r['must'], **kw})
        if r['kind'] == 'contrast':
            for p in r['pairs']:
                if any(book['only'].get(n, base) != base for n in p[:-1]):
                    continue
                v = contrast(*(col(n) for n in p[:-1]))
                add(p[-1], v, v >= r['min'], f"{r['min']:g}:1", pair=p[:-1])
        elif r['kind'] == 'apart':
            for p in r['pairs']:
                worst = min((apart(col(p[0]), col(p[1]), k), k) for k in (None, *CVD))
                add(p[-1], worst[0], worst[0] >= r['min'], f"{r['min']:g}", pair=p[:-1], eyes=worst[1])
        elif r['kind'] == 'size':
            for n, unit, what in r['tokens']:
                v = float(str(sizes.get(n, known[n][base])).replace('px', '')) * unit
                add(what, v, v >= r['min'], f"{r['min']:g} px", token=n)
    return out


def judge(theme, known=None):
    """The rows of a theme, each with `was`: whether the look it starts from fails it too. A new default for a look may keep an
    old fault, so a small fix need not fix everything; a new theme may not."""
    known = known or tokens()
    rows, before = audit(theme['base'], theme['colours'], theme['values'], known), audit(theme['base'], known=known)
    for a, b in zip(rows, before):
        a['was'] = not b['ok']
        a['stops'] = a['must'] and not a['ok'] and not (theme['target'] == 'look' and a['was'] and a['value'] >= b['value'] - .005)
    return rows


def shown(r):
    return f"{int(r['value'] * 10) / 10:.1f}:1" if r['need'].endswith(':1') else f"{r['value']:.0f}" + (' px' if r['need'].endswith('px') else '')


def report(theme, rows):
    """What the pull request says about the theme."""
    stops, must = [r for r in rows if r['stops']], [r for r in rows if r['must']]
    kept, advice = [r for r in must if not r['ok'] and not r['stops']], [r for r in rows if not r['must'] and not r['ok']]
    what = f"a new default for {LOOKS[theme['base']]}" if theme['target'] == 'look' else f"a new theme on top of {LOOKS[theme['base']]}"
    verdict = 'does not pass WCAG 2.2 AA for colours and sizes' if stops else 'no new WCAG faults' if kept else 'passes WCAG 2.2 AA for colours and sizes'
    out = [f"### {theme['name']}: {verdict}", '',
           f"{what[0].upper() + what[1:]}. {len(theme['values'])} tokens changed. {sum(r['ok'] for r in must)} of {len(must)} required checks pass.", '']

    def table(title, items):
        return [f'**{title}**', '', '| Check | Value | Needs | WCAG |', '| --- | --- | --- | --- |'] + [
            f"| {r['what']}{(' (' + r['eyes'] + ')') if r.get('eyes') else ''} | {shown(r)} | {r['need']} | {r['sc']} {r['level']} |" for r in items] + ['']
    if stops:
        out += table('Must be fixed before the merge', stops)
    if kept:
        out += table('Was already so in this look, not made worse', kept)
    if advice:
        out += ['<details><summary>' + f"{len(advice)} recommendations (AAA and colour blindness), they do not stop the merge</summary>", '', *table('Recommendations', advice), '</details>', '']
    out += ['What a theme cannot decide (keyboard, screen readers, timing …) is listed in `docs/accessibility.md`.', '']
    return '\n'.join(out)


# ------------------------------------------------------------------ a new default for a look
def apply(theme):
    """Writes a look's new values into src/tokens.css, each where it already stands, or adds it to Svetli prikaz."""
    text, known = tokens_text(), tokens()
    (a, b), (c, d) = _blocks(text)
    dark, light = text[a:b], text[c:d]
    for n, v in theme['values'].items():
        k = known[n]
        if k.get('times'):   # keep the multiplier: calc(8px * var(--round))
            m = float(theme['values'].get(k['times'], known[k['times']][theme['base']])) or 1
            v = f"calc({float(v[:-2]) / m:g}px * var(--{k['times']}))"
        one = re.compile(r'(--' + re.escape(n) + r':\s*)[^;]+;')
        if theme['base'] == 'temno':
            if n not in {m[1] for m in DECL.finditer(re.sub(r'/\*.*?\*/', '', light, flags=re.S))} and k['svetlo'] == k['temno'] and k['kind'] == 'color' and not k.get('same'):
                light = _add(light, k['group'], n, k['svetlo'])   # Svetli prikaz keeps what it had
            dark = one.sub(lambda m: m[1] + v + ';', dark, count=1)
        elif one.search(light):
            light = one.sub(lambda m: m[1] + v + ';', light, count=1)
        else:
            light = _add(light, k['group'], n, v)
    (ROOT / 'src/tokens.css').write_text(text[:a] + dark + text[b:c] + light + text[d:], encoding='utf-8')


def _add(block, group, n, v):
    line = re.compile(r'(?m)^(  /\* ' + re.escape(group) + r' \*/.*)$')
    return line.sub(lambda m: f'{m[1]} --{n}: {v};', block, count=1) if line.search(block) else block + f'\n  /* {group} */ --{n}: {v};'


# ------------------------------------------------------------------ the themer page
def data():
    known = tokens()
    files = {p.name[:-len('.tokens.json')]: json.loads(p.read_text(encoding='utf-8')) for p in sorted((ROOT / 'themes').glob('*.tokens.json'))}
    put = lambda k, v: f"const {k} = {json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace('</', '<' + chr(92) + '/')};\n"
    return '// Made by tools/theme.py data from src/tokens.css and themes/. Do not edit.\n' + put('TOKENS', [{'n': n, **t} for n, t in known.items()]) + put('WCAG', rules()) + put('SHIPPED', files)


def site(out, game):
    """The themer as a folder of files: the page, its data, and a copy of a built game that saves and sends nothing."""
    out, html = pathlib.Path(out), pathlib.Path(game).read_text(encoding='utf-8')
    out.mkdir(parents=True, exist_ok=True)
    for f in (ROOT / 'themer').iterdir():
        (out / f.name).write_bytes(f.read_bytes())
    # the page holds a token, so it runs no script but its own and talks only to GitHub
    csp = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https://api.github.com; base-uri 'none'; form-action 'none'"
    page = (out / 'index.html').read_text(encoding='utf-8')
    assert page.count('<!--CSP-->') == 1, 'themer/index.html must have <!--CSP--> once'
    (out / 'index.html').write_text(page.replace('<!--CSP-->', f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n<meta name="robots" content="noindex">'), encoding='utf-8')
    (out / 'data.js').write_text(data(), encoding='utf-8')
    a, b = html.lower().index('<head>') + 6, html.rindex('</body>')
    (out / 'game.html').write_text(html[:a] + '<script src="boot.js"></script>' + html[a:b] + '<style>#zgload { display: none !important; }</style><script src="play.js"></script>' + html[b:], encoding='utf-8')


def main(args):
    if args[:1] == ['site'] and len(args) == 3:
        site(args[1], args[2])
        return 0
    if args[:1] == ['check'] and '--looks' in args:
        for look, name in LOOKS.items():
            rows = audit(look)
            print(f"{name}: {sum(r['ok'] for r in rows if r['must'])} of {sum(r['must'] for r in rows)} required checks pass")
            for r in rows:
                if not r['ok'] and (r['must'] or '--all' in args):
                    print(f"  {'✗' if r['must'] else '·'} {r['what']}{' (' + str(r.get('eyes')) + ')' if r.get('eyes') else ''}: {shown(r)}, needs {r['need']} ({r['sc']} {r['level']})")
        return 0
    if args[:1] in (['check'], ['apply']) and len(args) > 1:
        out = pathlib.Path(args[args.index('--report') + 1]) if '--report' in args else None
        files = [a for i, a in enumerate(args[1:], 1) if not a.startswith('--') and args[i - 1] != '--report']
        text, fine = [], True
        for f in files:
            try:
                t = read_theme(f)
            except Bad as e:
                fine = False
                text.append(f'### The file cannot be used\n\n{e}.\n')
                continue
            rows = judge(t)
            fine = fine and not any(r['stops'] for r in rows)
            text.append(report(t, rows))
            if args[0] == 'apply':
                if t['target'] != 'look':
                    raise SystemExit(f"{f}: only a new default for a look is applied to src/tokens.css; build.py takes a theme from its file")
                apply(t)
        text = '\n'.join(text)
        if out:
            out.write_text(text, encoding='utf-8')
        print(text)
        return 0 if fine else 1
    print(__doc__)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
