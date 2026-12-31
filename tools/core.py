"""Orthographic keys and local database format. All surface strings are retained."""
import unicodedata as U, re, sqlite3, html, json, os, sys, time, hashlib, zipfile, gzip
from pathlib import Path
from functools import lru_cache
HOME=Path(__file__).resolve().parent.parent
RAW=Path(os.environ.get('IE_RAW',HOME/'raw'/'primary'))
OLD=Path(os.environ.get('IE_INPUT',HOME/'raw'/'early'))
V=list('aāiīuūṛṝḷḹeo')+['ai','au']
M=['','ा','ि','ी','ु','ू','ृ','ॄ','ॢ','ॣ','े','ो','ै','ौ']
C='k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v ś ṣ s h ḻ'.split()
VC=dict(zip(V,'अआइईउऊऋॠऌॡएओऐऔ'))
MC=dict(zip(V,M))
CC=dict(zip(C,'कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहळ'))
AC={'ṃ':'ं','ḥ':'ः','’':'ऽ',"'":'ऽ','ṁ':'ं','m̐':'ँ'}
RC={v:k for k,v in [*VC.items(),*MC.items(),*CC.items(),*AC.items()] if v}
RC.update({'ं':'ṃ','ऽ':'’'})
SLP=str.maketrans(dict(zip('aAiIuUfFxXeoEOkKgGNcCjJYwWqQRtTdDnpPbBmyrlvSzshLMH',V+C+['ṃ','ḥ'])))
def slp(x):return x.translate(SLP)
def nfc(x):return U.normalize('NFC',x)
def nfd(x):return U.normalize('NFD',x)
def sa_plain(x):return nfc(nfd(x).replace('s\u0301','ś').replace('S\u0301','Ś').replace('\u0301','').replace('\u0300','').replace('\u0302','')).replace('r̥̄','ṝ').replace('r̥','ṛ').replace('l̥','ḷ').replace('ṁ','ṃ')
def fromdev(x):
 out='';v=False
 for c in x:
  if c in '\u0951\u0952\u200d\u200c':continue
  if v and c not in M and c!='्': out+='a'
  if c!='्':out+=RC.get(c,c)
  v=c in CC.values()
 return out+('a' if v else '')
token=re.compile('|'.join(re.escape(c) for c in sorted([*CC,*VC,*AC],key=len,reverse=True))+'|.')
@lru_cache(20000)
def deva(x):
 out='';cons=False
 for c in token.findall(sa_plain(x.lower())):
  if cons and c not in VC:out+='्'
  out+=CC.get(c) or (MC[c] if cons and c in VC else VC.get(c,AC.get(c,c)))
  cons=c in CC
 return out+('्' if cons else '')
def unlen(x):
 return nfc(nfd(x.replace('ΐ','ΐ')).replace('\u0304','').replace('\u0306',''))
SUB=str.maketrans({'ʰ':'h','ʷ':'w','₁':'1','₂':'2','₃':'3','ς':'σ','ϲ':'σ','ϝ':'w','⁽':'','⁾':'','’':"'",'–':'-','ṝ':'r'})
def fold(x):
 return nfc(re.sub('[\u0300-\u036f]','',nfd(x.lower().translate(SUB))).strip(' √*.-'))
def slim(t):return re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]*>','',t))).strip()
def dbfile(id,priv=False):return HOME/'data'/('study' if priv else 'open')/(id+'.db')
def create(id,priv=False):
 path=dbfile(id,priv);path.parent.mkdir(parents=True,exist_ok=True)
 temp=path.with_suffix('.building')
 db=sqlite3.connect(temp)
 db.executescript('''PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; PRAGMA cache_size=-88000; PRAGMA temp_store=FILE;
 DROP TABLE IF EXISTS head; DROP TABLE IF EXISTS form; DROP TABLE IF EXISTS ex; DROP TABLE IF EXISTS kin;
 CREATE TABLE head(h TEXT,k TEXT,pos TEXT,gloss TEXT,body TEXT,ref TEXT);
 CREATE TABLE form(h TEXT,k TEXT,w TEXT,t TEXT,z TEXT);
 CREATE TABLE ex(h TEXT,k TEXT,w TEXT,t TEXT,ref TEXT,passage TEXT,original TEXT);
 CREATE TABLE kin(p TEXT,g TEXT,s TEXT,l TEXT,gloss TEXT,ref TEXT);
 ''')
 return db
def finish(db):
 path=Path(db.execute('pragma database_list').fetchone()[2])
 for table,fields in [('form','hk'),('head','kh'),('ex','hk'),('kin','pgs')]:
  for key in fields:db.execute(f'CREATE INDEX {table}_{key} ON {table}({key})')
  print(path.stem,table,db.execute('select count(*) from '+table).fetchone()[0],flush=True)
 db.execute('ANALYZE');db.commit();db.close();os.replace(path,path.with_suffix('.db'))
def head(db,h,pos,gloss,body,ref):
 if h:db.execute('insert into head values(?,?,?,?,?,?)',(h,fold(h),pos,gloss,body,ref))
def form(db,h,w,t,z=''):
 if h and w and w not in {'—','-','–','?','…'}:db.execute('insert into form values(?,?,?,?,?)',(h,fold(w),w,t,z))
def ex(db,h,w,t,ref,line,orig=''):
 db.execute('insert into ex values(?,?,?,?,?,?,?)',(h,fold(w),w,t,ref,line,orig))
def kin(db,p,g,s,l,gl,ref):
 db.execute('insert into kin values(?,?,?,?,?,?)',(p,g,s,l,gl,ref))

