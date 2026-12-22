"""Bundle the evolution, rescue or guard client as a network-independent HTML file."""
import base64
import json
import re
from pathlib import Path
from argparse import ArgumentParser

WEB = Path(__file__).resolve().parents[1] / 'web'


def pack(guard=False, evolution=False, orbit=False):
    entry = "guard.html" if guard else "evolution.html" if evolution else "index.html" if orbit else "rescue.html"
    html = (WEB / entry).read_text(encoding='utf-8')
    if guard:
        css = (WEB / 'style.css').read_text(encoding='utf-8')
        html = html.replace('<link rel="stylesheet" href="style.css?v=__BUILD__">',
                            '<style>\n' + css + '\n</style>')
        html = re.sub(r'<a class="garden-link"[^>]+>.*?</a>', '', html)
    html = html.replace('<meta charset="UTF-8">', '''<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'">''')
    sprites = {
        f.stem: 'data:image/webp;base64,' + base64.b64encode(f.read_bytes()).decode('ascii')
        for f in sorted((WEB / 'img').glob('*.webp'))
        if guard or f.stem in {'tree', 'tree_fruit', 'flowerbed', 'bush', 'fence', 'grass', 'stones'}
        or '_run_' in f.stem or f.stem.endswith('_front') or f.stem.startswith('m_')
    }

    def embed(match):
        src = match[1]
        if src == 'version.js':
            code = 'window.CAT_BUILD = { version: "离线试玩", offline: true };\n'
            code += 'window.CAT_SPRITES = ' + json.dumps(sprites, separators=(',', ':')) + ';'
        else:
            code = (WEB / src).read_text(encoding='utf-8')
            if src == "guard.js":
                code = re.sub(r'var SUPABASE_(URL|ANON_KEY) = [^\n]+', r'var SUPABASE_\1 = "";', code)
        if '</script' in code.lower():
            raise ValueError('Unsafe inline script terminator in ' + src)
        return '<script>\n' + code + '\n</script>'

    html = re.sub(r'<script src="((?:src/)?[a-z]+\.js)\?v=__BUILD__"></script>', embed, html)
    if '__BUILD__' in html or '<script src=' in html or 'window.CAT_SPRITES = ' not in html:
        raise ValueError('Could not inline all assets')
    return html


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--orbit",action="store_true")
    parser.add_argument("--evolution", action="store_true")
    parser.add_argument('--guard', action='store_true', help='Build the survival + relay version')
    parser.add_argument('output', type=Path, nargs='?')
    args = parser.parse_args()
    target = args.output or Path("cat-jump-orbit.html" if args.orbit else 'cat-jump-guard.html' if args.guard else "cat-jump-evolution.html" if args.evolution else "cat-jump-rescue.html")
    target.write_text(pack(args.guard, args.evolution, args.orbit), encoding='utf-8')
    print(target.resolve())
