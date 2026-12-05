"""Wikidata-alapú tömeges ellenőrzési menet a még nyitott tételekre.

Használat: python3 -I scripts/wikidata-pass.py <remaining.json> <kimenet.jsonl> <audit.json>

Döntési szabály (szigorú):
- az alany (idézett név vagy a kérdés végi név) és mind a négy opció legalább egy
  Wikidata-elemre feloldódik pontos hu/en címke- vagy aliasegyezéssel;
- a kulcsolt opció legalább egy feloldott eleme közvetlen állítással kapcsolódik az
  alany valamelyik eleméhez;
- a három rossz opció egyetlen feloldott eleme sem kapcsolódik az alanyhoz.
Ekkor "verified". Ha egy rossz opció is kapcsolódik, "open" (kétértelműség, a
kapcsolat megnevezésével). Minden más esetben a tétel érintetlen marad (nincs sor).
"""
import json, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from wikidata_evidence import resolve_batch, links, sparql, describe

TODAY = '2026-12-04'


def subject_of(text):
    m = re.search(r'„([^”]+)”', text) or re.search(r'"([^"]+)"', text)
    if m:
        return m.group(1).strip()
    m = re.search(r':\s*([^:?]+)\?\s*$', text)
    if m:
        return m.group(1).strip()
    m = re.search(r'\?\s*([^?]+)$', text)
    if m and m.group(1).strip():
        return m.group(1).strip()
    return None


def prop_labels(pids):
    if not pids:
        return {}
    V = ' '.join('wdt:' + p for p in pids)
    q = f"""SELECT ?d ?l WHERE {{ VALUES ?d {{ {V} }} ?p wikibase:directClaim ?d ; rdfs:label ?l FILTER(LANG(?l)="en") }}"""
    return {b['d']['value'].rsplit('/', 1)[1]: b['l']['value'] for b in sparql(q)}


def main():
    items = json.load(open(sys.argv[1]))
    out, audit = open(sys.argv[2], 'a', encoding='utf-8'), {}
    review = open(sys.argv[2] + '.review', 'a', encoding='utf-8')
    subj = {it['id']: subject_of(it['text']) for it in items}
    names = [s for s in subj.values() if s] + [c for it in items for c in it['choices']]
    R = resolve_batch(names)
    stats = {'verified': 0, 'open': 0, 'skipped': 0}
    for it in items:
        s = subj[it['id']]
        sq = R.get(s, []) if s else []
        oq = [R.get(c, []) for c in it['choices']]
        if not sq or not all(oq) or norm_eq(s, it['choices']):
            stats['skipped'] += 1
            continue
        L = links(sq, [q for qs in oq for q in qs])
        hit = [sorted({(l['s'], l['p'], l['o'], l['dir']) for l in L if l['o'] in qs}) for qs in oq]
        k = it['correctIndex']
        audit[it['id']] = {'subject': s, 'subjectQ': sq, 'optionQ': oq, 'links': hit}
        if hit[k] and not any(hit[i] for i in range(4) if i != k):
            status = 'verified'
        elif any(hit[i] for i in range(4) if i != k):
            status = 'open'
        else:
            stats['skipped'] += 1
            continue
        used = [h for hs in hit for h in hs]
        P = prop_labels(sorted({h[1] for h in used}))
        D = describe(sorted({h[0] for h in used} | {h[2] for h in used}))
        def fmt(h):
            a, b = (h[0], h[2]) if h[3] == 's->o' else (h[2], h[0])
            return f"{D.get(a, (a,))[0]} ({a}) –{P.get(h[1], h[1])} ({h[1]})→ {D.get(b, (b,))[0]} ({b})"
        src = sorted({f'https://www.wikidata.org/wiki/{h[0]}' for h in used} | {f'https://www.wikidata.org/wiki/{h[2]}' for h in used})
        ev = []
        for i, hs in enumerate(hit):
            for h in hs:
                ev.append({'url': f'https://www.wikidata.org/wiki/{h[0]}', 'supports': f'„{it["choices"][i]}”: ' + fmt(h)})
        wrong = [it['choices'][i] for i in range(4) if i != k]
        rec = {'id': it['id'], 'status': status, 'kind': 'source', 'text': it['text'], 'choices': it['choices'],
               'oldCorrect': k, 'newCorrect': k, 'sources': src, 'evidence': ev, 'checkedOn': TODAY,
               'method': 'wikidata-sparql'}
        if status == 'verified':
            rec['reason'] = (f'Wikidata (lekérdezve {TODAY}, közösségi strukturált adatbázis): „{s}” közvetlen állítással csak a kulcsolt '
                             f'„{it["choices"][k]}” opcióhoz kapcsolódik. A rossz opciók ({", ".join(wrong)}) feloldott elemei és az alany '
                             'között nincs közvetlen állítás. Reprodukálható: scripts/wikidata-pass.py, nyers kapcsolatok: '
                             'answer-evidence-02-wikidata.json.')
        else:
            bad = [it['choices'][i] for i in range(4) if i != k and hit[i]]
            rec['reason'] = f'Wikidata szerint „{s}” a kulcson kívül ehhez/ezekhez is közvetlenül kapcsolódik: {", ".join(bad)}.'
            rec['missing'] = 'Több opció is kapcsolódik az alanyhoz (lásd evidence); a disztraktort igazoltan nem kapcsolódóra kell cserélni, vagy a kérdést pontosítani.'
        (out if status == 'verified' else review).write(json.dumps(rec, ensure_ascii=False) + '\n')
        stats[status] += 1
    json.dump(audit, open(sys.argv[3], 'w'), ensure_ascii=False, indent=0)
    print(stats)


def norm_eq(s, choices):
    return any(s.casefold() == c.casefold() for c in choices)


if __name__ == '__main__':
    main()
