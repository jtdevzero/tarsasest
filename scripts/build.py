"""Függőségmentes, külön base pathon is használható statikus többbelépős build."""
import re
import argparse, hashlib, json, os, pathlib, posixpath, shutil, tempfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--base', default='/tarsasest/')
parser.add_argument('--out', default='dist')
args = parser.parse_args()
if not args.base.startswith('/') or not args.base.endswith('/') or any(x in args.base for x in ['..', '?', '#', '\\', '"', '<']):
    raise SystemExit('Érvénytelen telepítési alapútvonal.')
out = pathlib.Path(args.out).resolve()
if out == ROOT or out in ROOT.parents or (out.exists() and not (out / '.tarsasest-build.json').is_file()):
    raise SystemExit('A cél nem írható felül biztonságosan.')
out.parent.mkdir(parents=True, exist_ok=True)
stage = pathlib.Path(tempfile.mkdtemp(prefix='.tarsasest-build-', dir=out.parent))
extensions = {'.html', '.css', '.js', '.mjs', '.json', '.svg', '.webp', '.png', '.jpg', '.woff2', '.webmanifest', '.md', '.txt'}
roots = ['index.html', 'manifest.webmanifest', 'bootstrap.js', 'app.mjs', 'offline.mjs', 'shared', 'tarsas', 'paros', 'assets', 'parliamo/fonts', 'fonts', 'licenses', 'docs/tarsas-development']
try:
    for name in roots:
        source = ROOT / name
        for file in sorted(source.rglob('*') if source.is_dir() else [source]):
            if not file.is_file() or file.suffix not in extensions:
                continue
            relative = file.relative_to(ROOT)
            if any(p in ['tests', 'test', 'node_modules', '.git', 'managed'] for p in relative.parts) or '.test.' in file.name or ('browser' in file.name and file.name != 'bank-browser.mjs') or file.name in ['worker.js', 'test.mjs']:
                continue
            target = stage / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            data = file.read_bytes()
            if args.base == '/club/' and relative.parent == pathlib.Path('shared/ui') and file.name.startswith('world-') and file.suffix == '.webp':
                data = (ROOT / 'scripts' / 'compact' / file.name).read_bytes()
            # Az önálló játékok saját offline scope-ja is megkapja a klub stílusait.
            if relative.as_posix() in ('tarsas/activity18/sw.js', 'tarsas/homlok/service-worker.js'):
                files = ['../../shared/runtime/display58.js', '../../shared/ui/legacy.css', '../../shared/ui/palette.css',
                         '../../parliamo/fonts/fonts.css', '../../parliamo/fonts/figtree-latin.woff2',
                         '../../parliamo/fonts/figtree-latin-ext.woff2']
                marker = b"'../theme.js?v=66'"
                assert marker in data
                data = data.replace(marker, (json.dumps(files)[1:-1] + ', ').encode() + marker, 1)
                data = data.replace(b'homlok-v9', b'homlok-v11').replace(b'nexus-activity-5', b'nexus-activity-70')
            if relative.as_posix() == 'assets/party-premium.css':
                data = data.replace(b"@import url('../tarsas/family-theme.css?v=1');", b'')
            if file.suffix == '.html':
                back = posixpath.relpath('tarsas', relative.parent.as_posix()).rstrip('/') + '/'
                data = data.replace(b'https://jtdevzero.github.io/onismeret/tarsas/', back.encode())
                if relative.parts[0] in ('tarsas', 'paros'):
                    prefix = posixpath.relpath('shared', relative.parent.as_posix())
                    family = 'pair' if relative.parts[0] == 'paros' else 'club'
                    if relative.as_posix() == 'tarsas/atkozott/index.html':
                        data = data.replace(b'<head>', b'<head><link rel="stylesheet" href="../family-theme.css?v=1">')
                    if relative.as_posix() == 'tarsas/party18/index.html':
                        family = 'party18'
                        data = data.replace(b'</head>', b'<script src="../theme.js?v=86"></script></head>')
                    data = data.replace(b'<html ', f'<html data-nexus="{family}" '.encode(), 1)
                    bridge = f'<script src="{prefix}/runtime/display58.js"></script><link rel="stylesheet" href="{prefix}/../parliamo/fonts/fonts.css"><link rel="stylesheet" href="{prefix}/ui/palette.css"><link rel="stylesheet" href="{prefix}/ui/legacy.css">'
                    if relative.as_posix() in ('tarsas/index.html', 'paros/index.html'):
                        bridge += f'<script type="module" src="{prefix}/runtime/legacy-navigation.mjs"></script>'
                    data = data.replace(b'</head>', bridge.encode() + b'</head>')
            target.write_bytes(data)
    # A natív játékalap zárt statikus függőséghalmaza. Nincs API, token vagy személyes adat.
    assets = {'manifest.webmanifest','tarsas/icons/icon-192.png','tarsas/icons/icon-512.png','tarsas/icons/icon-maskable-512.png','index.html', 'bootstrap.js', 'app.mjs', 'offline.mjs'}
    assets.update(['tarsas/kozos-kviz/festival.mjs', 'tarsas/kozos-kviz/film-pool.mjs'])
    assets.update(f.relative_to(stage).as_posix() for f in (stage / 'shared').rglob('*') if f.is_file())
    assets.update(f.relative_to(stage).as_posix() for f in (stage / 'parliamo/fonts').glob('*') if f.is_file())
    # A Nexus-borítók és avatarok a shared/ alatt vannak, a korábbi képeket csak a régi játékoldalak kérik.
    assets.update('tarsas/kozos-kviz/' + f for f in ['local-logic.mjs', 'scoring.mjs', 'questions.js', 'bank.mjs?v=73', 'question-copy.mjs?v=73', 'bank/questions.mjs', 'pictures.mjs'])
    # A szobák semleges nevű portrémásolatai (worker.js: PICTURE_ALIASES) csak online kellenek, az offline csomagba nem.
    portraits = set(re.findall(r'images/(person-[a-z]+\.webp)', (stage / 'tarsas/kozos-kviz/pictures.mjs').read_text(encoding="utf-8")))
    assets.update(f.relative_to(stage).as_posix() for f in (stage / 'tarsas/kozos-kviz/images').glob('person-*.webp') if f.name in portraits)
    assets = sorted(assets)
    payload = ''.join(path + hashlib.sha256((stage / path.split('?')[0]).read_bytes()).hexdigest() for path in assets)
    version = hashlib.sha256(payload.encode()).hexdigest()[:16]
    template = (ROOT / 'scripts/shell-sw.js').read_text(encoding="utf-8")
    (stage / 'sw.js').write_text(template.replace('__ASSETS__', json.dumps(assets, ensure_ascii=False)).replace('__VERSION__', json.dumps(version)), encoding='utf-8', newline='\n')
    info = {'generator': 'tarsasest-static-v1', 'base': args.base, 'files': {}}
    for file in sorted(stage.rglob('*')):
        if file.is_file():
            info['files'][file.relative_to(stage).as_posix()] = hashlib.sha256(file.read_bytes()).hexdigest()
    (stage / '.tarsasest-build.json').write_text(json.dumps(info, ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    if out.exists():
        backup = out.with_name(out.name + '.previous-generated')
        if backup.exists():
            raise RuntimeError('Korábbi build-mentés van a cél mellett; kézi ellenőrzés szükséges.')
        out.rename(backup)
        try:
            stage.rename(out)
        except Exception:
            backup.rename(out)
            raise
        shutil.rmtree(backup)
    else:
        stage.rename(out)
    print(f'Build: {len(info["files"])} fájl, base={args.base}, cél={out}')
finally:
    if stage.exists():
        shutil.rmtree(stage)
