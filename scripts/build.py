"""Függőségmentes, külön base pathon is használható statikus többbelépős build."""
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
roots = ['index.html', 'app.mjs', 'shared', 'tarsas', 'paros', 'assets', 'parliamo/fonts', 'fonts', 'licenses', 'docs/tarsas-development']
try:
    for name in roots:
        source = ROOT / name
        for file in sorted(source.rglob('*') if source.is_dir() else [source]):
            if not file.is_file() or file.suffix not in extensions:
                continue
            relative = file.relative_to(ROOT)
            if any(p in ['tests', 'test', 'node_modules', '.git', 'managed'] for p in relative.parts) or '.test.' in file.name or 'browser' in file.name or file.name in ['worker.js', 'test.mjs']:
                continue
            target = stage / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            data = file.read_bytes()
            if file.suffix == '.html':
                back = posixpath.relpath('tarsas', str(relative.parent)).rstrip('/') + '/'
                data = data.replace(b'https://jtdevzero.github.io/onismeret/tarsas/', back.encode())
            target.write_bytes(data)
    info = {'generator': 'tarsasest-static-v1', 'base': args.base, 'files': {}}
    for file in sorted(stage.rglob('*')):
        if file.is_file():
            info['files'][str(file.relative_to(stage))] = hashlib.sha256(file.read_bytes()).hexdigest()
    (stage / '.tarsasest-build.json').write_text(json.dumps(info, ensure_ascii=False, indent=2) + '\n')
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
