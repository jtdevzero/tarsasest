"""Tételenkénti bizonyíték-dosszié a még nyitott kérdésekhez (offline huwiki + Wikidata).

Használat: python3 -I scripts/dossier.py <remaining.json> <dossier.jsonl>

Minden tételhez rögzíti:
- az alany-jelölteket (idézett név / kérdés végi név / nagybetűs kifejezések, toldalék nélkül is),
- a magyar Wikipédia-mentésben talált alany-cikk(ek)et, és hogy melyik opciót említi a cikk,
- az opciók saját cikkeit, és hogy megemlítik-e az alanyt,
- a Wikidata közvetlen kapcsolatait alany és opciók között.
A döntést nem ez a szkript hozza; ez csak a bizonyítékot gyűjti össze reprodukálhatóan.
"""
import json, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import wp
from wikidata_evidence import resolve_batch, links

SUFFIX = re.compile(r'(nak|nek|ban|ben|ból|ből|ról|ről|tól|től|hoz|hez|höz|val|vel|ért|ra|re|ba|be|on|en|ön|ot|et|öt|at|t|nál|nél|ig|ként|ja|je|a|e|i)$')


def candidates(text):
    c = []
    for m in re.findall(r'„([^”]+)”', text) + re.findall(r'"([^"]+)"', text):
        c.append(m.strip())
    m = re.search(r':\s*([^:?„]+)\?\s*$', text)
    if m: c.append(m.group(1).strip())
    body = re.sub(r'^\S+\s+', '', re.sub(r'\(\d+\. retrókör\)', '', text))
    for m in re.finditer(r"(?:[A-ZÁÉÍÓÖŐÚÜŰ][\w’'.\-]*)(?:\s+(?:[A-ZÁÉÍÓÖŐÚÜŰ0-9][\w’'.\-]*|és|a|of|the|and|de|von|van))*", body):
        s = m.group(0).strip(' .,')
        if len(s) > 2: c.append(s)
    out = []
    for s in c:
        for v in (s, SUFFIX.sub('', s), re.sub(r'-(?:ban|ben|ot|et|t|nak|nek|ról|ről|hoz|hez|ből|ból|ra|re)$', '', s)):
            v = v.strip()
            if v and v not in out: out.append(v)
    return out


def mentions(txt, s):
    if not txt or not s: return False
    s2 = re.sub(r'\s*\(.*?\)\s*', ' ', s).strip()
    return any(x and re.search(r'(?<!\w)' + re.escape(x), txt, re.I) for x in {s, s2})


def main():
    items = json.load(open(sys.argv[1]))
    idx = wp.index()
    cache = {}
    def art(t):
        if t not in cache: cache[t] = wp.page(t, idx)
        return cache[t]
    allnames = set()
    cands = {}
    for it in items:
        cands[it['id']] = candidates(it['text'])
        allnames.update(cands[it['id']]); allnames.update(it['choices'])
    R = resolve_batch(sorted(allnames))
    with open(sys.argv[2], 'w', encoding='utf-8') as out:
        for it in items:
            d = {'id': it['id'], 'pkg': it['pkg'], 'text': it['text'], 'choices': it['choices'], 'key': it['correctIndex'], 'subj': []}
            for s in cands[it['id']]:
                t, txt = art(s)
                if txt:
                    d['subj'].append({'s': s, 'article': t, 'mentions': [mentions(txt, c) for c in it['choices']]})
            d['optArticles'] = []
            for c in it['choices']:
                t, txt = art(c)
                d['optArticles'].append({'article': t, 'mentionsSubj': [s for s in cands[it['id']] if txt and mentions(txt, s)][:3]} if txt else None)
            sq = sorted({q for s in cands[it['id']] for q in R.get(s, [])})
            oq = [R.get(c, []) for c in it['choices']]
            try:
                L = links(sq[:60], [q for qs in oq for q in qs]) if sq and any(oq) else []
            except Exception as e:
                L = []; d['wdError'] = str(e)[:100]
            d['wd'] = [sorted({f"{l['s']}-{l['p']}-{l['o']}" for l in L if l['o'] in qs}) for qs in oq]
            d['wdResolved'] = [bool(x) for x in oq]
            out.write(json.dumps(d, ensure_ascii=False) + '\n')
            out.flush()


if __name__ == '__main__':
    main()
