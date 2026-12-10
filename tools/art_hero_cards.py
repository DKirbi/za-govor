#!/usr/bin/env python3
"""Game exports of Codex's painted hero cards (PR #78; docs/art-workflow/FOLK_HERO_CARDS_SPEC.md).

The masters are art/source/characters/<character>/folk-art/hero-card/hero-card-concept.png (1536x1024, listed by hero id
in art/manifests/folk-hero-cards.json). They are never changed. This tool only resizes each into one lossy WebP,
art/exports/characters/<character>/folk-art/hero-card/card.webp, 768x512 (as the skill cards, tools/art_skill_cards.py),
and writes art/exports/characters/hero-cards.json, which build.py inlines: one entry per hero id. A hero without an
entry keeps the prototype board.

  python3 tools/art_hero_cards.py           write missing or stale exports
  python3 tools/art_hero_cards.py --check   report missing or stale ones, exit 1 if any
"""
import hashlib, io, json, pathlib, sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST = 'art/manifests/folk-hero-cards.json'
INDEX = 'art/exports/characters/hero-cards.json'
SIZE, QUALITY = (768, 512), 80


def main():
    check = '--check' in sys.argv
    idx_p = ROOT / INDEX
    old = json.loads(idx_p.read_text(encoding='utf-8')) if idx_p.is_file() else {}
    index, bad = {}, []
    for a in json.loads((ROOT / MANIFEST).read_text(encoding='utf-8'))['assets']:
        hero = a['hero']
        assert hero not in index, f'two hero cards for {hero}'
        parts = pathlib.PurePosixPath(a['file']).parts   # art/source/characters/<character>/folk-art/hero-card/...
        src = ROOT / a['file']
        h = hashlib.sha1(src.read_bytes()).hexdigest()
        e = {'source': a['file'], 'sourceSha1': h, 'card': f'art/exports/characters/{parts[3]}/folk-art/hero-card/card.webp'}
        fresh = old.get(hero, {}).get('sourceSha1') == h and (ROOT / e['card']).is_file()
        if check:
            if not fresh: bad.append(hero)
        elif not fresh:
            buf = io.BytesIO()
            Image.open(src).convert('RGB').resize(SIZE, Image.LANCZOS).save(buf, 'WEBP', quality=QUALITY, method=6)
            (ROOT / e['card']).parent.mkdir(parents=True, exist_ok=True)
            (ROOT / e['card']).write_bytes(buf.getvalue())
        index[hero] = e
    if check:
        print('ok' if not bad else f"{len(bad)} hero cards to export: {', '.join(bad)} — python3 tools/art_hero_cards.py")
        sys.exit(1 if bad else 0)
    idx_p.parent.mkdir(parents=True, exist_ok=True)
    idx_p.write_text(json.dumps(dict(sorted(index.items())), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    size = sum((ROOT / e['card']).stat().st_size for e in index.values())
    print(f'{len(index)} hero cards, {size // 1024} KB WebP')


if __name__ == '__main__':
    main()
