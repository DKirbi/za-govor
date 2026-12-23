#!/usr/bin/env python3
"""Export Codex's signature, opponent and item paintings for the single-file game build.

Reads the art manifests (never the game's text), writes one WebP per painting and the two indexes build.py inlines:
  art/manifests/signature-cards.json       -> art/exports/characters/signature-cards.json   ("krpan:2", 45 portraits, 2:3)
  the same manifest, key 0 (the covers)    -> art/exports/characters/hero-covers.json       ("krpan", 15 heroes, 3:2)
  art/source/ui/krpan-night.png            -> art/exports/ui/night.webp                     (the night behind the cards)
  art/manifests/opponents-and-items.json   -> art/exports/collection-cards.json             ("skrat", 13 opponents and 25 items, 3:2)
The masters are only read. The JPEGs beside them belong to Codex's preview and are not used by the game.

  python3 tools/art_collection_cards.py
  python3 tools/art_collection_cards.py --check
"""
import hashlib, json, pathlib, sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHECK = '--check' in sys.argv
def load(rel):
    return json.loads((ROOT / rel).read_text(encoding='utf-8')) if (ROOT / rel).is_file() else {}



def export(index_rel, rows, size, quality):
    """rows: [(key, manifest asset, alt, webp path)]; a painting is written again only when its master changed."""
    old, index, stale, total = load(index_rel), {}, [], 0
    for key, a, alt, card in rows:
        src, out = ROOT / a['file'], ROOT / card
        digest = hashlib.sha1(src.read_bytes()).hexdigest()
        if old.get(key, {}).get('sourceSha1') != digest or not out.is_file():
            stale.append(key)
            if not CHECK:
                im = Image.open(src).convert('RGB')
                if abs(im.width / im.height - size[0] / size[1]) > .01:
                    raise ValueError(f"{a['file']}: {im.size} does not have the proportions of {size}")
                out.parent.mkdir(parents=True, exist_ok=True)
                im.resize(size, Image.Resampling.LANCZOS).save(out, 'WEBP', quality=quality, method=6)
        index[key] = {'alt': alt, 'source': a['file'], 'sourceSha1': digest, 'card': card}
        total += out.stat().st_size if out.is_file() else 0
    if not CHECK:
        (ROOT / index_rel).write_text(json.dumps(index, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{index_rel}: {len(index)} paintings, {total // 1024} KB' + (f", {len(stale)} {'to export' if CHECK else 'written'}" if stale else ''))
    return stale


def signatures():
    for a in load('art/manifests/signature-cards.json')['assets']:
        hero, n = a['key'][:-1], a['key'][-1]
        if n == '0':   # a cover: covers() below
            continue
        yield f'{hero}:{n}', a, a['use'].split('·')[-1].strip(), str(pathlib.PurePosixPath(a['export']).with_suffix('.webp'))


def covers():
    """The hero's card (Game Director, 23 Dec 2026: Codex's cards as he designed them, with their covers)."""
    for a in load('art/manifests/signature-cards.json')['assets']:
        if a['key'].endswith('0'):
            yield a['key'][:-1], a, a['use'].split('·')[-1].strip(), str(pathlib.PurePosixPath(a['export']).with_name('cover.webp'))


def night():
    src, out = ROOT / 'art/source/ui/krpan-night.png', ROOT / 'art/exports/ui/night.webp'
    if out.is_file():
        return []
    if not CHECK:
        Image.open(src).convert('RGB').save(out, 'WEBP', quality=78, method=6)
    return ['night']


def collection():
    for a in load('art/manifests/opponents-and-items.json')['assets']:
        yield a['key'], a, a['use'].split('·')[-1].strip(), str(pathlib.PurePosixPath(a['export']).with_suffix('.webp'))


if __name__ == '__main__':
    late = export('art/exports/characters/signature-cards.json', signatures(), (640, 960), 80)
    late += export('art/exports/characters/hero-covers.json', covers(), (768, 512), 78)
    late += night()
    late += export('art/exports/collection-cards.json', collection(), (600, 400), 76)
    raise SystemExit(1 if CHECK and late else 0)
