"""Build the browser edition only from the approved NC22 release."""
import sys,json,gzip,heapq,shutil,collections,itertools
from pathlib import Path
repo=Path(__file__).resolve().parents[1]
root=Path(sys.argv[1]).resolve()
src=root/'INDO-EUROPEAN-NC22'
out=root/'dist'
out.mkdir(exist_ok=True)
sys.path.insert(0,str(src/'tools'))
from service import Reader,RULES,GR_CR,ELIDE,IE,CODES,DIA
from sources import S
import books
r=Reader(True)
assert len(r.dbs)==22 and set(r.dbs)==set(S) and 'mor' not in S
assert sum(x['form'] for x in r.counts.values())==23333263 and sum(x['ex'] for x in r.counts.values())==6171188
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def put(name,data):
 b=gzip.compress(data,compresslevel=5,mtime=0)
 assert len(b)<25*1024**2,name
 (out/(name+'.bin')).write_bytes(b)
 return len(b)
def save(n,v):return put(n,js(v).encode())
def stream(name,it,size=620000):
 index=[];part=[];total=n=0;prev=None;raw=0
 def flush():
  nonlocal total,part,raw
  if not part:return
  total+=put(name+str(len(index)),('['+','.join(part)+']').encode())
  index.append([prev,len(part)]);part=[];raw=0
 for k,row in it:
  if raw>=size and (k!=prev or raw>size*2):flush()
  prev=k;part.append(row);raw+=len(row);n+=1
 flush()
 (root/(name+'.idx')).write_text(js(index))
 print(name,n,len(index),total,flush=True)
def tables(kind,l):
 for s in r.ids[l]:
  db=r.dbs[s]
  if kind=='a':
   if r.counts[s]['head']:yield db.execute(f"select h,json_array(h,'{s}',0,pos,gloss,body,ref) from head order by h")
   if r.counts[s]['form']:yield db.execute(f"select h,json_array(h,'{s}',1,w,t,z) from form order by h")
  if kind=='q':
   if r.counts[s]['form']:yield db.execute(f"select k,json_array(k,'{s}',h,w,t,{('z' if s in ['vy','wg','ws'] else '0')}) from form order by k")
   if r.counts[s]['ex']:yield db.execute(f"select k,json_array(k,'{s}',h,w,t,1) from ex order by k")
  if kind=='c':
   yield db.execute(f"""select k,json_array(k,'{s}',h,{("(select substr(gloss,1,103) from head where head.h=catalog.h and gloss!='' limit 1)" if r.counts[s]['head'] else 'null')}) from catalog order by k""")
def merged(kind):
 for l in ['gr','pie','sa']:
  stream(kind+l,heapq.merge(*tables(kind,l),key=lambda x:x[0]),380000 if kind=='c' else 650000)
def examples():
 for s,db in r.dbs.items():
  if not r.counts[s]['ex']:continue
  stream('x'+s,db.execute("select h,json_array(h,w,t,ref,passage,original) from ex order by h"))
 db=r.dbs['dx']
 stream('pass',db.execute('select id,json_array(id,book,loc,body) from passage order by id'),300000)
 stream('split',db.execute('select k,json_array(k,w,parts,passage) from split order by k'))
 save('chapters',dict((i,[ref,path]) for i,ref,path in db.execute('select id,ref,path from chapter')))
 save('attic',list(r.dbs['att'].execute('select ref,body from passage')))
if __name__=='__main__':
 job=sys.argv[2]
 if job in ['a','c','q']:merged(job)
 elif job=='examples':examples()
 else:
  from lex import build
  build(job)
