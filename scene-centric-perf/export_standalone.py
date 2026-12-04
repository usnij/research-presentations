#!/usr/bin/env python3
"""Export the currently edited HTML and assets into one self-contained HTML."""
import argparse
import base64
import json
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parent


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    if args.output.resolve() == (ROOT / 'index.html').resolve():
        parser.error('Choose a different output file; index.html is the editable source.')
    prefix = 'window.PRESENTATION = '
    raw = (ROOT / 'data.js').read_text()
    assert raw.startswith(prefix) and raw.endswith(';\n')
    bundle = json.loads(raw[len(prefix):-2])
    page = (ROOT / 'index.html').read_text()
    mime = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp'}
    for key, relative in bundle['assets'].items():
        path = PurePosixPath(relative)
        assert not path.is_absolute() and '..' not in path.parts
        image = ROOT / relative
        uri = 'data:' + mime[image.suffix] + ';base64,' + base64.b64encode(image.read_bytes()).decode()
        bundle['assets'][key] = uri
        page = page.replace('src="' + relative + '"', 'src="' + uri + '"')
    stylesheet = '<link rel="stylesheet" href="styles.css">'
    assert page.count(stylesheet) == 1
    page = page.replace(stylesheet, '<style>' + (ROOT / 'styles.css').read_text() + '</style>')
    scripts = {
        'data.js': prefix + json.dumps(bundle, ensure_ascii=False, separators=(',', ':')) + ';\n',
        'presentation.js': (ROOT / 'presentation.js').read_text(),
    }
    for name, script in scripts.items():
        tag = '<script src="' + name + '"></script>'
        assert page.count(tag) == 1, name
        page = page.replace(tag, '<script>' + script.replace('</script', '<\\/script') + '</script>')
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(page)
    print(f'{args.output.resolve()} ({args.output.stat().st_size / 2**20:.2f} MiB)')


if __name__ == '__main__':
    main()
