"""Pixel art for the loading screen: a dusk road the party walks along while the page downloads.

    python3 tools/art_loader.py            # -> src/art-loader.json (inlined by build.py into the page's first bytes)
    python3 tools/art_loader.py --preview  # also writes test-output/loader-preview.png (with the party and kažipot)

Needs Pillow. Same rules as tools/art_title.py: hard-edged pixels, no anti-aliasing, dithered sky bands, the dusk
palette of the title scene. The scene is 192 x 80 art pixels, shown at a whole-number scale (src/loader.css), in
layers that tile horizontally so they can scroll at different speeds (parallax):

  sky    sky bands, the sunset glow at the horizon, a moon and faint stars    192 wide, still
  far    distant mountains with snow on the peaks                             256 wide, slow
  near   a forest ridge of spruces                                            160 wide, medium
  road   grass verge, the dirt road with ruts and stones, the meadow          96 wide, walking speed

The heroes (src/game.js SPRITES), the kažipot (src/art-extra.js) and the wordmark (tools/title_wordmark.js) are not drawn
here: build.py takes them from the game's own art, so the loading screen always shows the current sprites.
"""
import base64, io, json, math, pathlib, random, sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
H = 80
ROAD_TOP, ROAD_BOT = 60, 73          # the road's rows (the party's feet stand on about row 70)
VERGE = 56                           # grass verge from here down to the road


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def png_uri(im):
    buf = io.BytesIO()
    im.save(buf, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()


def sky(w=192):
    """Dusk bands from the night blue down to the sunset at the horizon, dithered where two bands meet."""
    im = Image.new('RGBA', (w, H), (0, 0, 0, 0)); px = im.load()
    bands = [(0, '#111430'), (14, '#161a3c'), (26, '#1f1f48'), (36, '#2e2552'), (44, '#462c5c'), (50, '#673862'),
             (55, '#8a4760'), (59, '#a85a5c')]
    for y in range(H):
        i = max(k for k, (y0, _) in enumerate(bands) if y >= bands[k][0])
        for x in range(w):
            c = bands[i][1]
            # one dithered row above each band edge: the lower colour on every other pixel
            if i + 1 < len(bands) and y == bands[i + 1][0] - 1 and (x + y) % 2 == 0: c = bands[i + 1][1]
            px[x, y] = rgb(c)
    rnd = random.Random(20261208)
    for _ in range(16):
        x, y = rnd.randrange(w), rnd.randrange(1, 30)
        px[x, y] = rgb(rnd.choice(['#e9e4ff', '#bfb8e8', '#8f89c4']))
    # a waxing moon high on the right
    mx, my = 152, 9
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            if dx * dx + dy * dy <= 10 and (dx + 1.6) ** 2 + (dy + .6) ** 2 > 7: px[mx + dx, my + dy] = rgb('#f3e9c4')
    return im


def ridge(w, base, amp, waves, seed):
    """Heights (top row) of a horizontally tiling ridge: a sum of whole-period sines, so x = 0 meets x = w."""
    rnd = random.Random(seed)
    parts = [(k, rnd.uniform(0, 2 * math.pi), a) for k, a in waves]
    return [round(base - amp * sum(a * math.sin(2 * math.pi * k * x / w + p) for k, p, a in parts)) for x in range(w)]


def far(w=256):
    """Distant mountains: a lit and a shaded side, snow on the highest peaks, filled down to the verge."""
    im = Image.new('RGBA', (w, H), (0, 0, 0, 0)); px = im.load()
    top = ridge(w, 37, 14, [(1, .35), (2, .25), (3, .2), (7, .12), (13, .05)], 1)
    for x in range(w):
        slope = top[(x + 1) % w] - top[x - 1]
        for y in range(top[x], VERGE + 3):
            c = '#3a3268' if slope > 0 else '#2f2a5a'                     # light from the sunset on the left
            if y == top[x]: c = '#4a4078'
            if top[x] < 30 and y - top[x] < 3 + (x % 3 == 0): c = '#c9c2e2' if slope > 0 else '#9f97c6'   # snow
            px[x, y] = rgb(c)
    return im


def near(w=160):
    """A forest ridge of spruces: a rolling ridge with stepped triangular tips, darker than the mountains."""
    im = Image.new('RGBA', (w, H), (0, 0, 0, 0)); px = im.load()
    top = ridge(w, 50, 3, [(1, .6), (3, .4)], 2)
    rnd = random.Random(3)
    tips = []
    x = 0
    while x < w - 4:
        tips.append((x, rnd.randint(7, 13))); x += rnd.randint(5, 9)
    for x in range(w):
        t = top[x]
        for cx, hgt in tips:                                              # a spruce: a stepped triangle
            d = abs(x - cx) if abs(x - cx) < w / 2 else w - abs(x - cx)
            if d <= hgt // 3: t = min(t, top[cx] - hgt + d * 3 - (d % 2))
        for y in range(t, VERGE + 3):
            px[x, y] = rgb('#262445' if y == t else '#1b1a33')
    return im


def road(w=96):
    """The grass verge, the dirt road with darker edges, two ruts and stones, and the meadow below."""
    im = Image.new('RGBA', (w, H), (0, 0, 0, 0)); px = im.load()
    rnd = random.Random(4)
    for x in range(w):
        for y in range(VERGE, H):
            if y < ROAD_TOP: c = '#456b3a' if y == VERGE else '#355a30'
            elif y <= ROAD_BOT:
                c = '#6b5237'
                if y in (ROAD_TOP, ROAD_BOT): c = '#4c3a27'
                elif y in (ROAD_TOP + 1, ROAD_BOT - 1): c = '#5c4630'
                elif y in (64, 69) and (x * 7 + y) % 5: c = '#7b6142'        # the ruts
            else: c = '#2a4326' if y < 76 else '#22381f'
            px[x, y] = rgb(c)
        if rnd.random() < .22: px[x, VERGE - 1] = rgb('#456b3a')         # tufts over the verge
        if rnd.random() < .18: px[x, ROAD_BOT + 1] = rgb('#355a30')
    for _ in range(9):                                                    # stones, each with a dark lower edge
        x, y = rnd.randrange(w), rnd.randrange(ROAD_TOP + 2, ROAD_BOT - 1)
        px[x, y] = rgb('#a08660'); px[(x + 1) % w, y] = rgb('#8d7552'); px[x, y + 1] = rgb('#4c3a27'); px[(x + 1) % w, y + 1] = rgb('#4c3a27')
    for _ in range(14):                                                   # flowers and tufts in the meadow
        x, y = rnd.randrange(w), rnd.randrange(ROAD_BOT + 2, H)
        px[x, y] = rgb(rnd.choice(['#3f6436', '#3f6436', '#e8b74a', '#d8d2f0']))
    return im


def main():
    layers = {'sky': sky(), 'far': far(), 'near': near(), 'road': road()}
    out = {k: png_uri(v) for k, v in layers.items()}
    out['meta'] = {'w': 192, 'h': H, 'tiles': {k: v.width for k, v in layers.items()}, 'roadTop': ROAD_TOP, 'roadBot': ROAD_BOT}
    (ROOT / 'src/art-loader.json').write_text(json.dumps(out, indent=1) + '\n', encoding='utf-8')
    print('src/art-loader.json:', ', '.join(f'{k} {len(v)} B' for k, v in out.items() if k != 'meta'))
    if '--preview' in sys.argv:
        prev = Image.new('RGBA', (192, H))
        for k in ('sky', 'far', 'near', 'road'):
            t = layers[k]
            for x0 in range(0, 192, t.width): prev.alpha_composite(t, (x0, 0))
        src = (ROOT / 'src/game.js').read_text(encoding='utf-8').split('\n')
        line = next(l for l in src if l.startswith('const SPRITES = '))
        spr = json.loads(line[line.index('{'):line.rindex('}') + 1])
        extra = (ROOT / 'src/art-extra.js').read_text(encoding='utf-8').split('\n')[1]
        spr.update(json.loads(extra[extra.index('{'):extra.rindex('}') + 1]))
        sheet = lambda k: Image.open(io.BytesIO(base64.b64decode(spr[k].split(',')[1]))).convert('RGBA')
        sign = sheet('kazipot').crop((0, 0, 32, 32)); prev.alpha_composite(sign, (24, VERGE + 3 - 32))
        for k, x in (('matjaz', 44), ('krpan', 78), ('kurent', 112)):
            prev.alpha_composite(sheet(k).crop((0, 0, 48, 48)), (x, 71 - 47))
        d = ROOT / 'test-output'; d.mkdir(exist_ok=True)
        prev.resize((192 * 4, H * 4), Image.NEAREST).save(d / 'loader-preview.png')
        print('test-output/loader-preview.png')


if __name__ == '__main__':
    main()
