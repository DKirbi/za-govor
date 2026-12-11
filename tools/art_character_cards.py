#!/usr/bin/env python3
"""Export folk character-card art for the single-file game build.

Source PNG masters are listed in art/manifests/folk-character-cards.json. This tool
creates one 768x512 WebP per character and updates the index that build.py inlines.
It never modifies source illustrations.

  python3 tools/art_character_cards.py
  python3 tools/art_character_cards.py --check
"""
import hashlib, json, pathlib, sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST = 'art/manifests/folk-character-cards.json'
INDEX = 'art/exports/characters/character-cards.json'
SIZE = (768, 512)
QUALITY = 80


def sha1(path):
    return hashlib.sha1(path.read_bytes()).hexdigest()


def main():
    manifest = json.loads((ROOT / MANIFEST).read_text(encoding='utf-8'))
    idx_path = ROOT / INDEX
    old = json.loads(idx_path.read_text(encoding='utf-8')) if idx_path.is_file() else {}
    index, stale, total = {}, [], 0
    for asset in manifest['assets']:
        hero, source = asset['hero'], ROOT / asset['file']
        export = asset['gameExport']
        card = ROOT / export['file']
        digest = sha1(source)
        fresh = old.get(hero, {}).get('sourceSha1') == digest and card.is_file()
        if '--check' in sys.argv:
            if not fresh:
                stale.append(hero)
        elif not fresh:
            image = Image.open(source).convert('RGB')
            if image.size != (SIZE[0] * 2, SIZE[1] * 2):
                raise ValueError(f"{asset['file']} must be 1536x1024; got {image.size}")
            image = image.resize(SIZE, Image.Resampling.LANCZOS)
            card.parent.mkdir(parents=True, exist_ok=True)
            image.save(card, 'WEBP', quality=QUALITY, method=6)
        index[hero] = {
            'hero': hero,
            'title': asset['title'],
            'alt': asset['alt'],
            'source': asset['file'],
            'sourceSha1': digest,
            'card': export['file'],
        }
        if card.is_file():
            total += card.stat().st_size
    if '--check' in sys.argv:
        print('ok' if not stale else f"{len(stale)} character cards to export: {', '.join(stale)} — python3 tools/art_character_cards.py")
        raise SystemExit(1 if stale else 0)
    idx_path.parent.mkdir(parents=True, exist_ok=True)
    idx_path.write_text(json.dumps(dict(sorted(index.items())), ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'{len(index)} character cards, {total / 1048576:.2f} MB WebP')


if __name__ == '__main__':
    main()
