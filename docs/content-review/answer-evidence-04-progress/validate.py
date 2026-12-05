"""Validate package results against the current bank and the package input.

usage: python3 -I validate.py <package> [--quiet]
Later lines for the same ID supersede earlier ones.
"""
import json, sys, pathlib
from urllib.parse import urlparse

ROOT = pathlib.Path('/home/claude/work')
STATUSES = {'verified', 'corrected', 'open'}
KINDS = {'source', 'deterministic'}


def load_results(pkg):
    out = {}
    bad = []
    p = ROOT / 'packages' / pkg / 'results.jsonl'
    for n, line in enumerate(p.read_text(encoding='utf-8').splitlines(), 1):
        if not line.strip():
            continue
        try:
            r = json.loads(line)
        except Exception as e:
            bad.append((n, f'JSON hiba: {e}'))
            continue
        out[r.get('id')] = r
    return out, bad


def check(r, item):
    e = []
    if r.get('status') not in STATUSES: e.append('status')
    if r.get('kind') not in KINDS: e.append('kind')
    if r.get('text') != item['text']: e.append('text eltér az aktuális banktól')
    if r.get('choices') != item['choices']: e.append('choices eltér')
    if r.get('oldCorrect') != item['correctIndex']: e.append('oldCorrect eltér')
    nc = r.get('newCorrect')
    if not isinstance(nc, int) or not 0 <= nc <= 3: e.append('newCorrect')
    if not (r.get('reason') or '').strip(): e.append('reason hiányzik')
    if r.get('checkedOn') is None: e.append('checkedOn')
    src = r.get('sources')
    if not isinstance(src, list): e.append('sources nem lista'); src = []
    for u in src:
        if urlparse(u).scheme != 'https': e.append(f'nem https: {u}')
    ev = r.get('evidence') or []
    st = r.get('status')
    if st in ('verified', 'corrected'):
        if r.get('kind') == 'source':
            if not src: e.append('source tételnél nincs forrás')
            if not ev or any(not (x.get('url') and x.get('supports')) for x in ev): e.append('evidence hiányos')
            if ev and not {x.get('url') for x in ev} <= set(src): e.append('evidence url nincs a sources között')
        else:
            if src: e.append('deterministic tételnél sources legyen üres')
            if not (r.get('derivation') or '').strip(): e.append('derivation hiányzik')
    if st in ('verified', 'open') and nc != item['correctIndex'] and 'newText' not in r:
        e.append('verified/open esetén newCorrect = oldCorrect')
    if st == 'open' and not (r.get('missing') or '').strip(): e.append('open: missing hiányzik')
    if st == 'corrected':
        if nc == item['correctIndex'] and 'newText' not in r and 'newChoices' not in r:
            e.append('corrected, de nincs változás')
        if 'newChoices' in r:
            c = r['newChoices']
            if not (isinstance(c, list) and len(c) == 4 and len({x.strip().lower() for x in c}) == 4): e.append('newChoices')
        if 'newText' in r and not str(r['newText']).strip(): e.append('newText üres')
    if st != 'corrected' and ('newText' in r or 'newChoices' in r):
        e.append('newText/newChoices csak corrected státusszal')
    return e


def main():
    pkg = sys.argv[1]
    quiet = '--quiet' in sys.argv
    items = {x['id']: x for x in json.loads((ROOT / 'packages' / pkg / 'input.json').read_text(encoding='utf-8'))}
    res, bad = load_results(pkg)
    errs = list(bad)
    for i, r in res.items():
        if i not in items:
            errs.append((i, 'ID nincs a csomagban'))
            continue
        for x in check(r, items[i]):
            errs.append((i, x))
    done = [i for i in items if i in res]
    missing = [i for i in items if i not in res]
    counts = {s: sum(1 for i in done if res[i].get('status') == s) for s in STATUSES}
    print(json.dumps({'package': pkg, 'items': len(items), 'done': len(done), 'remaining': len(missing),
                      'counts': counts, 'errors': len(errs),
                      'firstRemaining': missing[0] if missing else None}, ensure_ascii=False))
    if not quiet:
        for x in errs[:50]:
            print('HIBA', x)
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
