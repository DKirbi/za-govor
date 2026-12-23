"""Bundle the interactive preview as a self-contained HTML file."""
import base64
import json
import mimetypes
import re
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
art = here.parents[3]


def asset(path):
    encoded = base64.b64encode(path.read_bytes()).decode()
    return f'data:{mimetypes.guess_type(str(path))[0]};base64,{encoded}'


def build():
    images = {}
    for name in ['signature-cards', 'opponents-and-items']:
        manifest = json.loads((art / 'manifests' / (name+'.json')).read_text())
        for a in manifest['assets']:
            images[a['key']] = asset(art.parent / a['export'])
    root = art / 'exports/ui/cards'
    sprites = {str(p.relative_to(root).with_suffix('')): asset(p) for p in root.rglob('*.svg')}
    html = (here / 'index.html').read_text()
    css = re.sub(r'url\(([^#)]+)\)', lambda m: 'url('+asset(here / m[1])+')',
                 (here / 'cards.css').read_text())
    html = html.replace('<link rel="stylesheet" href="cards.css">', '<style>'+css+'</style>')
    script = r'<script defer src="(.+?\.js)"></script>'
    js = '\n'.join((here / file).read_text() for file in re.findall(script, html))
    js = js.replace('const pictures = {};', 'const pictures = '+json.dumps(images)+';')
    js = js.replace('const sprites = {};', 'const sprites = '+json.dumps(sprites)+';')
    return re.sub(script, '', html).replace('</body>', '<script>'+js+'</script></body>')


if __name__ == '__main__':
    html = build()
    Path(sys.argv[1]).write_text(html)
    if len(sys.argv) > 2:
        Path(sys.argv[2]).write_text(html.replace("location.hash.slice(1) || 'krpan'", "location.hash.slice(1) || 'roster'"))
