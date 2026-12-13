"""Build engine.js, the studio's media engine as one file, from the kit two folders up (studio/js/media, in manifest order)."""
import json, os
here = os.path.dirname(os.path.abspath(__file__)); kit = os.path.abspath(os.path.join(here, '..', '..', '..'))
parts = [p for p in json.load(open(os.path.join(kit, 'manifest.json'))) if p.startswith('js/media/')]
open(os.path.join(here, 'engine.js'), 'w', encoding='utf-8').write(''.join(open(os.path.join(kit, p), encoding='utf-8').read() for p in parts))
print('engine.js from', len(parts), 'files')
