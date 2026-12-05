"""Parancssori Wikidata-segéd a válaszellenőrzéshez (cache-elt, keret nélküli SPARQL).

  python3 -I scripts/wd.py find "név" ["név2" ...]   pontos hu/en címke/alias → QID-k leírással
  python3 -I scripts/wd.py links Q1,Q2 Q3,Q4          közvetlen állítások a két halmaz között
  python3 -I scripts/wd.py claims Q123 [P57 P161 ...] az elem állításai (hu/en címkével)
  python3 -I scripts/wd.py sparql "SELECT ..."        tetszőleges lekérdezés
"""
import sys, json, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from wikidata_evidence import resolve_batch, links, sparql, describe

cmd, args = sys.argv[1], sys.argv[2:]
if cmd == 'find':
    R = resolve_batch(args)
    D = describe(sorted({q for v in R.values() for q in v}))
    for n, qs in R.items():
        print(n, '→', [(q,) + tuple(D.get(q, ())) for q in qs])
elif cmd == 'links':
    a, b = args[0].split(','), args[1].split(',')
    for l in links(a, b): print(l)
elif cmd == 'claims':
    q, props = args[0], args[1:]
    flt = ('VALUES ?d { ' + ' '.join('wdt:' + p for p in props) + ' }') if props else ''
    rows = sparql(f"""SELECT ?d ?pl ?v ?vl WHERE {{ {flt} wd:{q} ?d ?v . ?p wikibase:directClaim ?d ; rdfs:label ?pl FILTER(LANG(?pl)="en")
      OPTIONAL {{ ?v rdfs:label ?vl FILTER(LANG(?vl) IN ("hu","en")) }} }} LIMIT 600""")
    for r in rows:
        print(r['d']['value'].rsplit('/', 1)[1], r['pl']['value'], '=', r['v']['value'].rsplit('/', 1)[-1], r.get('vl', {}).get('value', ''))
elif cmd == 'sparql':
    print(json.dumps(sparql(args[0]), ensure_ascii=False, indent=0))
