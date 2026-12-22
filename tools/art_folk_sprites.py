#!/usr/bin/env python3
"""Codex's painted sprites for the game: heroes, gods, enemies, road objects, shrines, items and signs.

    python3 tools/art_folk_sprites.py           # -> src/art-folk.js (inlined by build.py after src/art-extra.js)
    python3 tools/art_folk_sprites.py --check   # exit 1 when src/art-folk.js is not what the exports would give

Draws nothing. It takes the WebP exports Codex delivered (art/manifests/*-folk-gameplay.json and folk-*-gameplay.json
name them) byte for byte, checks each against its manifest, and lays them over the pixel art of the same id: SPRITES,
ICONS and ART keep their keys and SPR_SIZE its logical sizes, so positions, tints and frames do not change. Only the
Lintvern is packed here (needs Pillow): his two large poses are put on one canvas, see lintvern().

The pixel art stays in src/game.js and src/art-extra.js; ?liki=piksel in the address shows it, for comparing.
"""
import base64, io, json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/art-folk.js'
MAN = ROOT / 'art/manifests'

# the game's id -> the character's manifest (art/manifests/<name>-folk-gameplay.json)
CAST = {'krpan': 'martin-krpan', 'jurij': 'zeleni-jurij', 'kurent': 'kurent', 'kresnik': 'kresnik', 'matjaz': 'kralj-matjaz',
        'erazem': 'erazem-predjamski', 'klepec': 'peter-klepec', 'vida': 'lepa-vida', 'ajda': 'ajdovska-deklica',
        'perun': 'perun', 'svarog': 'svarog', 'mokos': 'mokos', 'dazbog': 'dazbog', 'stribog': 'stribog', 'veles': 'veles'}
GODS = ('perun', 'svarog', 'mokos', 'dazbog', 'stribog', 'veles')
# the combat signs (src/effects.js): the export's name -> the token the game uses
SIGNS = {'atk-up': 'atk+', 'atk-down': 'atk-', 'def-up': 'def+', 'def-down': 'def-'}
SYMBOLS = ('heart', 'heal', 'bleed', 'poison', 'burn', 'delay', 'unlock', 'revive', 'dodge', 'stone', 'all', 'sword', 'shield', 'crown', 'banner')

LINT = ROOT / 'docs/art-benchmarks/lintvern-boss'
LINT_H = 640            # height of a packed frame, px: about two for each px he is drawn at on a desktop
LINT_ASPECT = 1.5       # a frame's width : height; the body stands at the right, the flame needs the rest


def webp_size(raw, rel):
    """Width and height of a WebP with alpha (the VP8X header), without Pillow."""
    assert raw[:4] == b'RIFF' and raw[8:12] == b'WEBP', f'{rel} is not a WebP'
    assert raw[12:16] == b'VP8X' and raw[20] & 0x10, f'{rel} has no transparency'
    return 1 + int.from_bytes(raw[24:27], 'little'), 1 + int.from_bytes(raw[27:30], 'little')


def uri(raw):
    return 'data:image/webp;base64,' + base64.b64encode(raw).decode('ascii')


def take(rel, want):
    raw = (ROOT / rel).read_bytes()
    size = webp_size(raw, rel)
    assert size == tuple(want), f'{rel} is {size[0]}×{size[1]}, its manifest says {want[0]}×{want[1]}'
    return uri(raw)


def lintvern():
    """The Lintvern of the last battle (docs/art-benchmarks/lintvern-boss): Codex's idle and fire paintings on one canvas,
    left | right like every sheet. Both stand at the right edge, where the body runs out of the picture. The fire painting
    is drawn at another scale; LINT_FIT is the scale and shift (in idle px, from the right edge and the soles) that lays
    its body over the idle one, measured on the chest, forelegs and wing, so he does not jump when he breathes."""
    from PIL import Image
    fit = json.loads((LINT / 'registration.json').read_text(encoding='utf-8'))
    idle, fire = (Image.open(LINT / f).convert('RGBA') for f in ('idle.png', 'fire.png'))
    H, W = LINT_H, round(LINT_H * LINT_ASPECT)
    out = Image.new('RGBA', (W * 2, H))
    k = H / idle.height
    for col, (im, s, dx, dy) in enumerate(((idle, 1, 0, 0), (fire, fit['scale'], fit['dx'], fit['dy']))):
        im = im.resize((round(im.width * s * k), round(im.height * s * k)), Image.LANCZOS)
        cell = Image.new('RGBA', (W, H))
        cell.paste(im, (round(W - im.width + dx * k), round(H - im.height + dy * k)))
        out.paste(cell, (W * col, 0))
    b = io.BytesIO(); out.save(b, 'WEBP', quality=86, method=6)
    return uri(b.getvalue())


def build():
    man = lambda name: json.loads((MAN / name).read_text(encoding='utf-8'))
    sprites, icons, art, signs = {}, {}, {}, {}
    for key, name in CAST.items():
        m = man(f'{name}-folk-gameplay.json')
        assert m['logicalFrame'] == [48, 48] and m['facing'] == 'right', f'{name}: expected a 48×48 frame facing right'
        sprites[key] = take(m['export'], m['exportDimensions'])
    for m in (man('folk-enemies-gameplay.json'), man('folk-knowledge-gameplay.json')):
        for key, a in m['assets'].items():
            if a.get('export') and not a.get('sharedArt'):
                sprites[key] = take(a['export'], a['exportDimensions'])
    items = {it['id'] for it in json.loads((ROOT / 'data/world.json').read_text(encoding='utf-8'))['items']}
    for key, a in man('folk-objects-gameplay.json')['assets'].items():
        if key.startswith('svetisce-'): continue   # the large monuments supersede these small shrines
        pic = take(a['export'], a['exportDimensions'])
        if key in items: icons[key] = pic
        elif key in ('skala', 'zlatnik') or key.startswith('znak-'): art[key] = pic
        elif key in SIGNS or key in SYMBOLS: signs[SIGNS.get(key, key)] = pic
        else: sprites[key] = pic
    assert set(icons) == items, f'items without a painting: {sorted(items - set(icons))}'
    for g in GODS:
        sprites['svetisce-' + g] = take(f'art/exports/objects/folk-monuments/svetisce-{g}.webp', (768, 384))
    sprites['lintvern-boss'] = lintvern()
    dump = lambda o: json.dumps(o, ensure_ascii=False)
    return ('// Generated by tools/art_folk_sprites.py — do not edit by hand.\n'
            f'const FOLK_ART = {{ sprites: {dump(sprites)},\n icons: {dump(icons)},\n art: {dump(art)},\n signs: {dump(signs)} }};\n'), \
           {'sprites': len(sprites), 'icons': len(icons), 'art': len(art), 'signs': len(signs)}


if __name__ == '__main__':
    js, n = build()
    if '--check' in sys.argv:
        ok = OUT.is_file() and OUT.read_text(encoding='utf-8') == js
        print('src/art-folk.js is up to date' if ok else 'src/art-folk.js is stale: run python3 tools/art_folk_sprites.py')
        sys.exit(0 if ok else 1)
    OUT.write_text(js, encoding='utf-8')
    print(f'wrote src/art-folk.js, {len(js) // 1024} KB:', ', '.join(f'{v} {k}' for k, v in n.items()))
