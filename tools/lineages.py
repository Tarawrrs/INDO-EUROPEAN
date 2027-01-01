"""Build the two-sided research index from Base19, without inferring word pairs.

Usage: python3 tools/lineages.py /path/to/data/open > site/families.js
The output is a derived selection of Wiktionary via Kaikki (CC BY-SA 4.0).
Keep page references for both kinds of assertion (PIE descendants / etymology).
"""
from pathlib import Path
import json
import sqlite3
import sys


def connect(root, name):
    return sqlite3.connect((root / (name + '.db')).resolve().as_uri() + '?mode=ro', uri=True)


def collect(root):
    families = {}
    for name in ('wp', 'wg', 'ws'):
        db = connect(root, name)
        for p, g, s, ref in db.execute('SELECT p,g,s,ref FROM kin'):
            if not p or not (g or s):
                continue
            assert not (g and s)
            side = families.setdefault(p, [{}, {}])[int(bool(s))]
            key = g or s
            item = side.setdefault(key, [0, set()])
            if name == 'wp':
                assert p == '*' + ref
                item[0] = 1
            else:
                item[1].add(ref)
        db.close()
    books = [[connect(root, name) for name in names] for names in
             [('wg', 'lsj', 'gi', 'gl', 'rg', 'uni'), ('ws', 'sh', 'vy', 'dc', 'dn', 'rs', 'rv', 'uni')]]

    def items(side, dbs):
        for h, (ancestor, direct) in sorted(side.items()):
            present = any(db.execute('SELECT 1 FROM head WHERE h=? LIMIT 1', (h,)).fetchone() or
                          db.execute('SELECT 1 FROM form WHERE h=? LIMIT 1', (h,)).fetchone()
                          for db in dbs)
            yield [h, ancestor, sorted(direct), int(bool(present))]
    return [[p, list(items(g, books[0])), list(items(s, books[1]))]
            for p, (g, s) in sorted(families.items()) if g and s]


if __name__ == '__main__':
    data = collect(Path(sys.argv[1]))
    print('// Wiktionary contributors via Kaikki · CC BY-SA 4.0 · see data/legal/NOTICE.md')
    print('// Generated with tools/lineages.py. Head, descendant flag, language pages, Base19 availability.')
    print('const bilingualFamilies=[')
    print(',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in data))
    print('];')
