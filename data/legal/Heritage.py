"""Each source is independently rebuildable. This module uses the standard library."""
from slp_core import *
from collections import Counter, defaultdict
import csv,itertools
def grab(p,s,d=''):
 r=re.search(p,s,re.S)
 return r[1] if r else d
SH={'nom':'nom','gen':'gen','ins':'ins','dat':'dat','abl':'abl','acc':'acc','loc':'loc','voc':'voc','mas':'m','neu':'n','fem':'f','dei':'c','sg':'sg','du':'du','pl':'pl','fst':'1','snd':'2','trd':'3','pr':'prs ind','ip':'prs imp','op':'prs opt','im':'ipf ind','pas':'pass','para':'act','atma':'mid','pass':'pass','fut':'fut ind','pef':'fut2 ind','prf':'prf ind','aor':'aor ind','inj':'aor inj','ben':'ben','cnd':'cond','subj':'sub','ca':'caus','des':'des','int':'intens','ppp':'past pass part','ppa':'past act part','ppr':'prs part','pprp':'prs pass part','ppft':'prf part','pfut':'fut part','pfutp':'fut pass part','inf':'inf','abs':'abs','per':'pperf','gya':'ya','iya':'īya','tav':'tavya'}
@lru_cache(50000)
def sh_tags(a):
 arr=re.findall(r'<([a-z]+)\b',a); tags=[SH[k] for k in arr if k in SH]
 if arr[0] in ('iic','iiv','iip','uf','avy','avya'):tags=[arr[0]]+tags
 if not tags:tags=[arr[0]]
 gn=grab('gn="(.+?)"',a) or grab(r'<(?:aor|inj)>(\d+)',a)
 if gn:tags.append(('aor' if '<aor' in a or '<inj' in a else 'cl')+gn)
 return ' '.join(tags)
def sh():
 db=create('sh')
 lem=defaultdict(set); pending=[]
 # Lexicon uses a final -s before external sandhi. Retain the complete original SLP1 spelling.
 with gzip.open(Path(__file__).with_name('SL_morph.xml.gz'),'rt') as f:
  for line in f:
   if not line.startswith('<f form='):continue
   a=line.split('"'); origin=a[1];stem=a[-2]
   if not stem or ' ' in stem:continue
   h=slp(stem.split('#')[0]); raw=slp(origin)
   w=raw[:-1]+'ḥ' if raw.endswith(('s','r')) and not ('<iic' in line or '<iip' in line) else raw
   k=fold(w)
   for tag in re.finditer(r'<(na|pa|v|iic|iiv|iip|uf|vu|avya)(?:/>|>.*?</\1>)',line):
    t=sh_tags(tag[0]);lem[h].add((stem,tag[1]))
    pending.append((h,k,w,t,stem+' · '+origin))
    if w!=raw: pending.append((h,fold(raw),raw,t+' sandhi',stem+' · '+origin))
   if len(pending)>10000:
    db.executemany('insert into form values(?,?,?,?,?)',pending);pending=[]
 db.executemany('insert into form values(?,?,?,?,?)',pending)
 for h,p in lem.items():
  kinds=sorted(set(x[1] for x in p));names=sorted(set(x[0] for x in p))
  desc=' · '.join(x for x,c in [('動詞詞根','v'),('名詞性詞幹','na'),('分詞詞幹','pa'),('非限定式','vu'),('不變詞','uf'),('複合詞成分','iic')] if c in kinds)
  head(db,h,'/'.join(kinds),desc or 'Sanskrit Heritage',deva(h),' / '.join(names))
 finish(db)
