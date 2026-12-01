import hashlib, json, pathlib
root = pathlib.Path(__file__).resolve().parents[1]
manifest = json.loads((root / 'migration/source-manifest.json').read_text())
patches = {p['path']: p for p in json.loads((root / 'migration/patches.json').read_text())}
for entry in manifest['files']:
    file = root / entry['path']
    digest = hashlib.sha256(file.read_bytes()).hexdigest()
    patch = patches.get(entry['path'])
    if patch:
        assert patch['before'] == entry['sha256'], file
        assert digest == patch['after'], file
    else:
        assert digest == entry['sha256'], file
hp = root / 'backends/hp'
source = json.loads((hp / 'provenance.json').read_text())
for entry in source['files']:
    assert hashlib.sha256((hp / entry['path']).read_bytes()).hexdigest() == entry['sha256'], entry['path']
print(f'Átemelés: {len(manifest["files"])} főrepós + {len(source["files"])} HP-fájl, {len(patches)} dokumentált eltérés; sikeres.')
