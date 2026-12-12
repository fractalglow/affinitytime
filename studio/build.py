#!/usr/bin/env python3
"""Build Affinity Time Studio's index.html from the kit's source files.

    python3 build.py            -> writes dist/index.html
    python3 build.py --check X  -> also compares the result with file X, byte for byte

The parts are joined in the order manifest.json gives; each {{font:NAME}} in the
CSS is replaced by fonts/NAME as base64, so the page needs no font server."""
import base64, hashlib, json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
order = json.load(open(os.path.join(here, 'manifest.json')))
html = ''.join(open(os.path.join(here, p), encoding='utf-8', newline='').read() for p in order)
html = re.sub(r'\{\{font:([\w.-]+)\}\}',
              lambda m: base64.b64encode(open(os.path.join(here, 'fonts', m.group(1)), 'rb').read()).decode(), html)
os.makedirs(os.path.join(here, 'dist'), exist_ok=True)
out = os.path.join(here, 'dist', 'index.html')
open(out, 'w', encoding='utf-8', newline='').write(html)
h = hashlib.sha256(html.encode('utf-8')).hexdigest()
print(f'dist/index.html  {len(html.encode())} bytes  sha256 {h}')
if '--check' in sys.argv:
    ref = open(sys.argv[sys.argv.index('--check') + 1], 'rb').read()
    print('identical to reference' if ref == html.encode('utf-8') else 'DIFFERS from reference'); sys.exit(ref != html.encode('utf-8'))
