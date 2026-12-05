"""Helyi magyar Wikipédia-kereső a válaszellenőrzéshez (offline, a Wikimedia multistream mentésből).

  python3 -I scripts/wp.py "Cikk címe"        a cikk wikiszövege (átirányítást követ), első 6000 karakter
  python3 -I scripts/wp.py "Cím" --full       teljes wikiszöveg
  python3 -I scripts/wp.py --titles "minta"   címek, amelyek tartalmazzák a mintát (kis/nagybetű-független)

Forrás: https://dumps.wikimedia.org/huwiki/latest/ (pages-articles-multistream). A hivatkozott
cikk URL-je: https://hu.wikipedia.org/wiki/<Cím>; a mentés dátuma a DUMP_DATE változóban.
"""
import bz2, sys, os, re, pickle, pathlib, html
D = pathlib.Path(os.environ.get('HUWIKI_DIR', '/home/claude/dumps'))
XML, IDX, PK = D / 'huwiki.xml.bz2', D / 'huwiki-index.txt.bz2', D / 'huwiki-index.pkl'


def index():
    if PK.exists():
        return pickle.loads(PK.read_bytes())
    m = {}
    with bz2.open(IDX, 'rt', encoding='utf-8') as f:
        for line in f:
            off, _, title = line.rstrip('\n').split(':', 2)
            m[title] = int(off)
    PK.write_bytes(pickle.dumps(m))
    return m


def read_stream(off):
    with open(XML, 'rb') as f:
        f.seek(off)
        dec, out = bz2.BZ2Decompressor(), []
        while not dec.eof:
            chunk = f.read(262144)
            if not chunk:
                break
            out.append(dec.decompress(chunk))
    return b''.join(out).decode('utf-8', 'replace')


def page(title, idx, depth=0):
    t = title.replace('_', ' ').strip()
    if t not in idx and t[:1].upper() + t[1:] in idx:
        t = t[:1].upper() + t[1:]
    if t not in idx:
        return None, None
    s = read_stream(idx[t])
    for p in re.findall(r'<page>.*?</page>', s, re.S):
        if f'<title>{html.escape(t, quote=False)}</title>' in p:
            txt = html.unescape(re.search(r'<text[^>]*>(.*?)</text>', p, re.S).group(1)) if '<text' in p and '</text>' in p else ''
            r = re.match(r'\s*#(?:ÁTIRÁNYÍTÁS|REDIRECT)\s*\[\[([^\]|#]+)', txt, re.I)
            if r and depth < 3:
                return page(r.group(1), idx, depth + 1)
            return t, txt
    return t, None


if __name__ == '__main__':
    idx = index()
    if sys.argv[1] == '--titles':
        pat = sys.argv[2].casefold()
        hits = [t for t in idx if pat in t.casefold()]
        print('\n'.join(sorted(hits)[:200]))
    else:
        t, txt = page(sys.argv[1], idx)
        if txt is None:
            print('NINCS ILYEN CIKK:', sys.argv[1]); sys.exit(1)
        print('CÍM:', t, '| URL: https://hu.wikipedia.org/wiki/' + t.replace(' ', '_'))
        print(txt if '--full' in sys.argv else txt[:6000])
