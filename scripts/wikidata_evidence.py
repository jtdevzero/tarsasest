"""Wikidata-alapú, újrafuttatható válaszellenőrző segédeszköz (02. csomag).

A kérdés alanyát és a négy opciót Wikidata-elemre oldja fel (pontos hu/en címke vagy
alias egyezés), majd SPARQL-lal megkeresi az alany és az egyes opciók közti közvetlen
(egylépéses, „truthy”) állításokat mindkét irányban. Egy tétel akkor jelölhető
igazoltnak, ha pontosan a kulcsolt opció kapcsolódik az alanyhoz, és a három rossz
opció egyike sem. Minden lekérdezés eredménye a cache-be kerül, így a döntés
reprodukálható és auditálható.

Használat könyvtárként: from wikidata_evidence import resolve, links
"""
import json, time, urllib.parse, hashlib, pathlib, os, subprocess

UA = 'tarsasest-content-review/0.2 (https://github.com/jtdevzero/tarsasest)'
API = 'https://www.wikidata.org/w/api.php'
SPARQL = 'https://query.wikidata.org/sparql'
CACHE = pathlib.Path(os.environ.get('WD_CACHE', '/home/claude/work/wdcache'))
CACHE.mkdir(parents=True, exist_ok=True)


def _get(url):
    key = hashlib.sha256(url.encode()).hexdigest()
    f = CACHE / key
    if f.exists():
        return json.loads(f.read_text())
    for attempt in range(6):
        r = subprocess.run(['curl', '-s', '-m', '60', '-A', UA, '-H', 'Accept: application/sparql-results+json, application/json',
                            '-w', '\n%{http_code}', url], capture_output=True, text=True)
        body, _, code = r.stdout.rpartition('\n')
        if code == '200':
            data = json.loads(body)
            f.write_text(json.dumps(data))
            return data
        time.sleep(3 + attempt * 5)
    raise RuntimeError(f'HTTP {code} for {url[:120]}')


def norm(s):
    return ' '.join(s.casefold().replace('’', "'").replace('–', '-').split())


def search(label, langs=('hu', 'en'), limit=7):
    """Exact (normalised) label/alias matches only."""
    out = []
    for lang in langs:
        q = urllib.parse.urlencode({'action': 'wbsearchentities', 'search': label, 'language': lang,
                                    'uselang': lang, 'type': 'item', 'limit': limit, 'format': 'json'})
        for x in _get(API + '?' + q).get('search', []):
            m = x.get('match', {})
            if norm(m.get('text', '')) == norm(label) and x['id'] not in out:
                out.append(x['id'])
    return out


def sparql(query):
    return _get(SPARQL + '?' + urllib.parse.urlencode({'query': query, 'format': 'json'}))['results']['bindings']


def links(subjects, objects):
    """Direct statements between any subject QID and any object QID (both directions)."""
    if not subjects or not objects:
        return []
    S = ' '.join('wd:' + q for q in subjects)
    O = ' '.join('wd:' + q for q in objects)
    q = f"""SELECT ?s ?o ?p ?dir WHERE {{
      VALUES ?s {{ {S} }} VALUES ?o {{ {O} }}
      {{ ?s ?p ?o . BIND("s->o" AS ?dir) }} UNION {{ ?o ?p ?s . BIND("o->s" AS ?dir) }}
      FILTER(STRSTARTS(STR(?p), "http://www.wikidata.org/prop/direct/"))
    }}"""
    return [{'s': b['s']['value'].rsplit('/', 1)[1], 'o': b['o']['value'].rsplit('/', 1)[1],
             'p': b['p']['value'].rsplit('/', 1)[1], 'dir': b['dir']['value']} for b in sparql(q)]


def labels(qids, langs=('hu', 'en')):
    if not qids:
        return {}
    V = ' '.join('wd:' + q for q in qids)
    q = f"""SELECT ?x ?l WHERE {{ VALUES ?x {{ {V} }} ?x rdfs:label ?l . FILTER(LANG(?l) IN ({','.join('"%s"' % l for l in langs)})) }}"""
    out = {}
    for b in sparql(q):
        out.setdefault(b['x']['value'].rsplit('/', 1)[1], []).append(b['l']['value'])
    return out


def _lit(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'


def resolve_batch(names, langs=('hu', 'en')):
    """Exact rdfs:label / skos:altLabel match in the given languages, via SPARQL (batched)."""
    names = sorted(set(n for n in names if n))
    out = {n: [] for n in names}
    for i in range(0, len(names), 40):
        chunk = names[i:i + 40]
        V = ' '.join(_lit(n) + '@' + l for n in chunk for l in langs)
        q = f"""SELECT ?l ?x WHERE {{ VALUES ?l {{ {V} }} {{ ?x rdfs:label ?l }} UNION {{ ?x skos:altLabel ?l }} }}"""
        for b in sparql(q):
            n = b['l']['value']
            x = b['x']['value'].rsplit('/', 1)[1]
            if x.startswith('Q') and n in out and x not in out[n]:
                out[n].append(x)
    return out


def describe(qids):
    if not qids:
        return {}
    V = ' '.join('wd:' + q for q in qids)
    q = f"""SELECT ?x ?l ?d WHERE {{ VALUES ?x {{ {V} }}
      OPTIONAL {{ ?x rdfs:label ?l FILTER(LANG(?l)="en") }} OPTIONAL {{ ?x schema:description ?d FILTER(LANG(?d)="en") }} }}"""
    return {b['x']['value'].rsplit('/', 1)[1]: (b.get('l', {}).get('value'), b.get('d', {}).get('value')) for b in sparql(q)}
