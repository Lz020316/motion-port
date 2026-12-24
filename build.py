"""Build a single offline HTML file from a pinned Rive distribution."""
from base64 import b64encode
from pathlib import Path
import json
import re
import sys

root = Path(__file__).resolve().parent
vendor = Path(sys.argv[1])
output = Path(sys.argv[2])
metadata = json.loads((vendor / 'package.json').read_text())
if (metadata['name'], metadata['version'], metadata['license']) != ('@rive-app/canvas-single','2.61.0','MIT'):
    raise ValueError('Expected @rive-app/canvas-single 2.61.0 under MIT')
library = re.sub(r'^//# sourceMappingURL=.*$', '', (vendor / 'rive.js').read_text(), flags=re.M)
license_text = (root / 'RIVE-LICENSE').read_text()
library = '/* ' + license_text + ' */\n' + library
app = '\n'.join((root / f).read_text() for f in ['runtime.js','extension.js','studio.js'])
app = '/* ' + (root / 'LICENSE').read_text() + ' */\n' + app
app = app.replace('/*SAMPLE*/', b64encode((root / 'SignalSwitch.riv').read_bytes()).decode('ascii'))
html = (root / 'studio.html').read_text().replace('/*STYLE*/', (root / 'studio.css').read_text())
if '</script' in (library + app).lower():
    raise ValueError('Unexpected script terminator')
output.write_text(html.replace('/*APP*/', app).replace('/*RIVE*/', library), encoding='utf-8')
