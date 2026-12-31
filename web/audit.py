"""Check every generated data file and reconcile it with the NC22 metrics."""
import collections
import gzip
import json
from pathlib import Path
import sys

directory = Path(sys.argv[1])
seen = set()


def data(key):
    path = directory / (key + '.bin')
    seen.add(path)
    with gzip.open(path, 'rb') as stream:
        return json.load(stream)


info = data('infostudy')
index = data('index')
sources = info['sources']
assert len(sources) == 22 and 'mor' not in sources
counts = collections.Counter()
reverse = collections.Counter()
for group, pages in index.items():
    previous = None
    n = 0
    for i, (last, size) in enumerate(pages):
        rows = data(group + str(i))
        assert len(rows) == size, (group, i)
        keys = rows if group == 'forms' else [r[0] for r in rows]
        assert keys[-1] == last and keys == sorted(keys), (group, i)
        assert previous is None or previous <= keys[0], (group, i)
        previous = last
        n += size
        if group in ['agr', 'asa', 'apie']:
            counts.update((r[1], 'form' if r[2] else 'head') for r in rows)
        elif group in ['qgr', 'qsa', 'qpie']:
            reverse.update(r[1] for r in rows)
        elif group.startswith('x'):
            counts[group[1:], 'ex'] += size
        elif group in ('blsj', 'bdc', 'bmw'):
            assert keys == list(range(n-size+1, n+1))
            assert all(r[1]['i'] == r[0] for r in rows)
    if group.startswith('b'):
        assert n == info['books']['books'][group[1:]]['records']
    print(group, n, flush=True)
for key, source in sources.items():
    stats = source[-1]
    for table in ('head', 'form', 'ex'):
        assert stats[table] == counts[key, table], (key, table)
    assert reverse[key] == stats['form'] + stats['ex'], key
assert set(reverse) <= set(sources) and all(k in sources for k, _ in counts)
for path in directory.glob('*.bin'):
    if path not in seen:
        data(path.stem)
print('Validated', len(seen), 'compressed files and all', len(sources), 'source totals')
