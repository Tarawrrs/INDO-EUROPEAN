"""Cross-index Vidyut root numbers against edition-local dictionary headwords.

A spelling hit is not a judgement about sense, class or historic origin.
Never join a loose accent-folded key or import MW into the open index.
"""
import collections
import contextlib
import functools
import json
from pathlib import Path
import re
import sqlite3
import unicodedata


@contextlib.contextmanager
def connect(path):
    with contextlib.closing(sqlite3.connect(path.as_uri() + '?mode=ro&immutable=1', uri=True)) as db:
        yield db


def heads(data, name):
    with connect(data / name) as db:
        return {row[0] for row in db.execute('select h from head')}


def scan_mw(data, targets):
    spellings = set()
    evidence = collections.defaultdict(list)
    # Require a standalone, unabbreviated representative in the class clause.
    # Stop before a definition, a cross-reference or another class.
    with connect(data / 'study/mw.db') as db:
        for head, body, ref in db.execute('select h, body, ref from head order by rowid'):
            spellings.add(head)
            if 'cl.' not in body[:150]:
                continue
            text = unicodedata.normalize('NFC', re.sub(r'[/\\^]', '', body[:300]))
            if '-√' in text[:text.index('cl.')]:
                continue
            for clause in text.split('cl.')[1:]:
                m = re.match(r'\s*(10|[1-9])\.', clause)
                if not m:
                    continue
                gn = int(m[1])
                forms = re.split(r'\bto |cf\. √|= √|v\.l\.|;|:\s', clause[:160])[0]
                for word in dict.fromkeys(re.findall('[a-zāīūṃṛṝḷṅñṭḍṇśṣḥ]+', forms)):
                    for code in targets.get((gn, word), ()):
                        evidence[code].append([head, ref.split(' ')[0], word])
    return spellings, evidence


@functools.lru_cache(maxsize=4)
def audit(data, study):
    data = Path(data).resolve()
    with connect(data / ('study' if study else 'open') / 'verbs.lex') as db:
        verbs = [json.loads(d) for d, in db.execute(
            "select data from verb where lang='sa' order by code")]
    targets = collections.defaultdict(set)
    roots = collections.Counter(v['h'] for v in verbs)
    for v in verbs:
        for word, *_ in v['forms'][0]:
            targets[int(v['code'][:2]), word].add(v['code'])
    dc = heads(data, 'open/dc.db')
    ws = heads(data, 'open/ws.db')
    mw, evidence = scan_mw(data, targets) if study else (set(), {})
    # Rows are keyed by root number, even for multiple roots spelled alike.
    rows, aliases = [], {}
    for v in verbs:
        h, code = v['h'], v['code']
        representative = next((f[0] for f in v['forms'][0]), '')
        exact = (1 if h in dc else 0) + (2 if h in mw else 0)
        alt = h[:-3] + 'ch' if h.endswith('cch') else ''
        matches = evidence.get(code, [])
        # Avoid cross-linking another citation if this entry already matches.
        direct = any(t[0] == h for t in matches)
        possible = [] if direct else [t for t in matches if t[0] != h and (
            t[0] == alt or code.startswith('10.') and t[0] + 'i' == h)]
        # The open sources give both shorter citation spellings independently.
        # In the study edition also require matching MW class and present form.
        if alt and roots[h] == 1 and alt not in roots and (
                any(t[0] == alt for t in possible) if study else alt in ws):
            aliases[alt] = h
        rows.append([h, code, representative, exact, possible, bool(alt and alt in dc)])
    assert len({r[1] for r in rows}) == len(verbs)
    return dict(rows=rows, aliases=aliases)


if __name__ == '__main__':
    import sys
    for study in (False, True):
        data = audit(sys.argv[1], study)
        rows = data['rows']
        print('study' if study else 'open', len(rows), len({r[0] for r in rows}),
              'DCS', sum(bool(r[3] & 1) for r in rows), 'MW', sum(bool(r[3] & 2) for r in rows),
              'cross-spellings', sum(bool(r[4]) for r in rows), 'aliases', data['aliases'])
