"""Package the same offline editor and original GIFs for WebKit and a browser."""
from pathlib import Path
from base64 import b64encode
import json
root=Path(__file__).resolve().parent
text=(root/'F98.html').read_text()
for tag,name in [('<!-- Studio.css -->','Studio.css'),('<!-- SmallScreen.css -->','SmallScreen.css'),
                 ('<!-- Refresh.css -->','Refresh.css'),('// Home.js','Home.js'),('// Board.js','Board.js'),('// Spectrum.js','Spectrum.js'),('// Visual.js','Visual.js'),('// Locale.js','Locale.js'),
                 ('// TFT.bundle.js','TFT.bundle.js'),('// Panels.js','Panels.js'),
                 ('// Patterns.js','Patterns.js'),('// SmallScreen.js','SmallScreen.js')]:
    assert text.count(tag)==1, tag
    text=text.replace(tag,(root/name).read_text())
indices=(root/'Matrix.h').read_text().split('{')[1].split('}')[0]
assert len(indices.split(','))==95
text=text.replace('/* hardware indices */','['+indices+']')
text=text.replace('/* traditional letters */',(root/'hant.json').read_text())
library=json.loads((root/'gallery.json').read_text())
# The gallery is optional. Only bundle files in the local GIF directory.
gallery_root=(root.parent/'GIF').resolve()
assert len(library)==len(set(item['file'] for item in library))
library=[clip for clip in library if (gallery_root/clip['file']).is_file()]
for clip in library:
    path=(gallery_root/clip['file']).resolve()
    if path.parent!=gallery_root or path.suffix.lower()!='.gif':
        raise ValueError('Unexpected gallery path')
    data=path.read_bytes()
    assert data[:6] in (b'GIF87a',b'GIF89a') and data[6:10]==bytes([240,0,135,0]),clip
    clip['url']='data:image/gif;base64,'+b64encode(data).decode('ascii')
assert text.count('/* bundled GIFs */')==1
(root.parent/'Offline.html').write_text(text.replace('/* bundled GIFs */', json.dumps(library,ensure_ascii=False).replace('<','\\u003c')))
