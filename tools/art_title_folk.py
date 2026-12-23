"""Export the painted title scene (Codex's menu redesign, PR #83) for the game.

    python3 tools/art_title_folk.py          # masters in docs/art-benchmarks/folk-title-menu -> art/exports/title/
    python3 tools/art_title_folk.py --font   # also the fallback font (needs fonttools, brotli and Gelasio[wght].ttf: --font PATH)

- landscape.webp is used as delivered.
- fire.webp: the four flame poses at a quarter of the master. A flame is at most about 80 CSS px tall on screen, so
  181 px is sharp on a 2x phone and saves 200 KB of the single-file build.
- gelasio-bold.woff2: Georgia (the wordmark's face) is not on Android, ChromeOS or Linux. Gelasio (SIL OFL 1.1) has
  Georgia's exact metrics; this is its bold, cut to Latin letters with the Slovene ones.
Needs Pillow. build.py inlines the results.
"""
import pathlib, shutil, sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'docs/art-benchmarks/folk-title-menu', ROOT / 'art/exports/title'
OUT.mkdir(parents=True, exist_ok=True)

shutil.copyfile(SRC / 'landscape.webp', OUT / 'landscape.webp')
fire = Image.open(SRC / 'fire-frames.webp').convert('RGBA')
# premultiplied, so the transparent pixels do not darken the edge of the flame
small = fire.convert('RGBa').resize((fire.width // 4, fire.height // 4), Image.LANCZOS).convert('RGBA')
small.save(OUT / 'fire.webp', quality=88, method=6)

if '--font' in sys.argv:
    from fontTools import subset
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    font = instancer.instantiateVariableFont(TTFont(sys.argv[sys.argv.index('--font') + 1]), {'wght': 700})
    opt = subset.Options(); opt.layout_features = ['kern', 'liga']; opt.name_IDs = ['*']
    s = subset.Subsetter(opt)
    s.populate(text=''.join(map(chr, range(0x20, 0x7f))) + 'ČŠŽĆĐčšžćđ–—·»«’')
    s.subset(font)
    font.flavor = 'woff2'
    font.save(OUT / 'gelasio-bold.woff2')

for p in sorted(OUT.iterdir()):
    print(p.relative_to(ROOT), p.stat().st_size // 1024, 'KB')
