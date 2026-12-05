"""04. válaszellenőrzési csomag összevezetése.

Használat:
  python3 -I scripts/merge-answer-evidence.py <csomagkönyvtár> [--apply]

A <csomagkönyvtár> alkönyvtárai egy-egy átfedésmentes csomagot tartalmaznak
(input.json + results.jsonl; azonos ID-ra a későbbi sor az érvényes). A szkript
- ellenőrzi, hogy egy ID csak egy csomagban szerepel, és minden rekord a jelenlegi
  kérdésszöveghez, a négy opcióhoz és a kulcshoz kötött;
- kihagyja a közben a 02. és 03. csomagban lezárt ID-kat;
- megírja a docs/content-review/answer-evidence-04.json naplót;
- --apply esetén a "corrected" tételeket átvezeti a kérdésbankba (ID, sorrend,
  kategória, típus változatlan), és ezután a napló a javított állapothoz köt.
"""
import json, sys, pathlib, hashlib, datetime
from urllib.parse import urlparse

ROOT = pathlib.Path(__file__).resolve().parents[1]
BANK = ROOT / 'tarsas/kozos-kviz/bank/questions.mjs'
OUT = ROOT / 'docs/content-review/answer-evidence-04.json'
PREFIX = 'export const BANK='


def read_bank():
    raw = BANK.read_text(encoding='utf-8')
    assert raw.startswith(PREFIX)
    body = raw[len(PREFIX):].rstrip()
    assert body.endswith(';')
    return json.loads(body[:-1]), raw


def write_bank(rows, raw):
    tail = raw[len(raw.rstrip()):]
    BANK.write_text(PREFIX + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + ';' + tail, encoding='utf-8')


def main():
    pkgdir = pathlib.Path(sys.argv[1])
    apply = '--apply' in sys.argv
    rows, raw = read_bank()
    closed = set()
    for n in ('02', '03'):
        closed |= {x['id'] for x in json.loads((ROOT / f'docs/content-review/answer-evidence-{n}.json').read_text(encoding='utf-8'))['evidence']}
    by = {q['id']: q for q in rows}
    owner, records, inputs, problems = {}, {}, {}, []
    for pkg in sorted(p for p in pkgdir.iterdir() if (p / 'input.json').exists()):
        for it in json.loads((pkg / 'input.json').read_text(encoding='utf-8')):
            if it['id'] in closed:
                continue
            if it['id'] in owner:
                problems.append((it['id'], f'két csomagban: {owner[it["id"]]}, {pkg.name}'))
            owner[it['id']] = pkg.name
            inputs[it['id']] = it
        for line in (pkg / 'results.jsonl').read_text(encoding='utf-8').splitlines():
            if line.strip():
                r = json.loads(line)
                if r['id'] in closed:
                    continue
                if owner.get(r['id']) != pkg.name:
                    problems.append((r['id'], f'idegen ID a {pkg.name} csomagban'))
                    continue
                records[r['id']] = r
    out, changes = [], []
    for i in [q['id'] for q in rows if q['id'] in inputs]:
        q, it, r = by[i], inputs[i], records.get(i)
        if q['kind'] != 'quiz':
            problems.append((i, 'nem tudáskérdés'))
        if r is None:
            out.append({'id': i, 'category': q['category'], 'status': 'open', 'kind': None, 'text': q['text'],
                        'choices': q['answers'], 'oldCorrect': q['correct'], 'newCorrect': q['correct'],
                        'reason': 'Még nem ellenőrzött.', 'sources': [], 'evidence': [],
                        'missing': 'Ellenőrzés még nem történt meg.', 'checkedOn': None})
            continue
        before = {'text': it['text'], 'choices': it['choices'], 'correct': it['correctIndex']}
        current = {'text': q['text'], 'choices': q['answers'], 'correct': q['correct']}
        after = {'text': r.get('newText', r['text']), 'choices': r.get('newChoices', r['choices']), 'correct': r['newCorrect']}
        if r['text'] != before['text'] or r['choices'] != before['choices'] or r['oldCorrect'] != before['correct']:
            problems.append((i, 'a rekord nem a kiinduló kérdéshez kötött'))
        if current not in (before, after):
            problems.append((i, 'a bank sem a kiinduló, sem a javított állapotot nem tartalmazza'))
        for u in r.get('sources', []):
            if urlparse(u).scheme != 'https':
                problems.append((i, 'nem https forrás'))
        if r['status'] in ('verified', 'corrected') and r['kind'] == 'source' and not r.get('sources'):
            problems.append((i, 'forrás nélküli igazolás'))
        if r['status'] == 'corrected':
            if len({c.strip().casefold() for c in after['choices']}) != 4:
                problems.append((i, 'nem különböző opciók'))
            changes.append({'id': i, 'before': before, 'after': after})
            if apply and current == before:
                q['text'], q['answers'], q['correct'] = after['text'], after['choices'], after['correct']
        elif after != before:
            problems.append((i, 'változás csak corrected státusszal'))
        rec = {'id': i, 'category': q['category'], 'status': r['status'], 'kind': r['kind'],
               'text': after['text'], 'choices': after['choices'], 'oldCorrect': before['correct'],
               'newCorrect': after['correct'], 'reason': r['reason'], 'sources': r.get('sources', []),
               'evidence': r.get('evidence', []), 'checkedOn': r.get('checkedOn')}
        for k in ('derivation', 'referenceDate', 'missing'):
            if r.get(k):
                rec[k] = r[k]
        out.append(rec)
    if problems:
        for p in problems[:80]:
            print('HIBA', p)
        sys.exit(1)
    if apply and changes:
        write_bank(rows, raw)
    counts = {s: sum(1 for x in out if x['status'] == s) for s in ('verified', 'corrected', 'open')}
    kinds = {k: sum(1 for x in out if x['status'] != 'open' and x['kind'] == k) for k in ('deterministic', 'source')}
    prev = json.loads((ROOT / 'docs/content-review/answer-evidence-03.json').read_text(encoding='utf-8'))
    assert len(out) == prev['remainingAfter'], (len(out), prev['remainingAfter'])
    doc = {
        'base': 'e7cd45b',
        'upstreamLedgerSha256': prev['upstreamLedgerSha256'],
        'scope': 'Az upstream ledger pending-fact-check tételei, levonva a repóban már lezárt 330-at (RC2 130 visszaszámolás, 7 forrásolt kiadási javítás, 60 kicserélt ismétlés, 8 forrásolt pontosítás, 01. csomag 92, 02. csomag 21, 03. csomag 12). Szavazás nincs benne.',
        'remainingBefore': len(out),
        'counts': counts,
        'closedByKind': kinds,
        'remainingAfter': counts['open'],
        'changes': changes,
        'records': out,
    }
    OUT.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(json.dumps({'records': len(out), 'counts': counts, 'closedByKind': kinds, 'changes': len(changes),
                      'applied': apply, 'bankSha256': hashlib.sha256(BANK.read_bytes()).hexdigest()}, ensure_ascii=False))


if __name__ == '__main__':
    main()
