from __main__ import *
import core
def lex(k):
 with books.connect(books.bookpath(k)) as db:
  lang=books.BOOKS[k]
  def items():
   for i, in db.execute('select id from item order by id'):
    item=books.entry(db,k,i)
    gl,ct,body=books.parts(k,item['raw'])
    yield i,js([i,item,gl,ct,body])
  stream('b'+k,items(),240000)
  sets=[]
  for ed in [False,True]:
   with books.connect(books.home(ed)/'verbs.lex') as links:sets.append(set(a for a, in links.execute('select lemma from links where lang=?',(lang,))))
  save('i'+k,[[h,key,p or 0,m+2*t+4*f+8*(h in sets[0])+16*(h in sets[1])] for h,key,p,m,t,f in db.execute('select h,k,parent,meaningful,indexed,first from item order by id')])
def fts(k):
 with books.connect(books.bookpath(k)) as db:
  db.execute("create virtual table temp.words using fts5vocab(main,fts,'instance')")
  def posts():
   for term,group in itertools.groupby(db.execute("select term,doc,case col when 'fulltext' then 0 when 'meaning' then 1 else 2 end,offset from words"),lambda x:x[0]):
    # One posting per occurrence. Preserve token positions for phrase search.
    seq=[];last=0
    for _,d,c,pos in group:
     seq.extend([d-last,3*pos+c]);last=d
     if len(seq)>=150000:
      yield term,js([term,seq]);seq=[];last=0
    if seq:yield term,js([term,seq])
  stream('f'+k,posts(),310000)
def meta():
 for flag in [False,True]:
  tag='study' if flag else 'open'
  rd=Reader(flag)
  inf=rd.info()
  for key in ['coverage','checks','books']:inf[key]=json.loads((books.home(flag)/(key+'.json')).read_text())
  inf['studyAvailable']=True
  save('info'+tag,inf)
  with books.connect(books.home(flag)/'verbs.lex') as db:
   for lang in ['gr','sa']:
    a=list(db.execute('select id,k,rank,code,gn,mask,data from verb where lang=? order by '+('k,h' if lang=='gr' else 'code'),(lang,)))
    rev=collections.defaultdict(list); fast=[]
    for i,k,w in db.execute('select id,k,w from rev where lang=?',(lang,)):rev[i].append([k,w])
    save('verbs'+tag+lang,[[i,k,n,c,g,m,json.loads(d),rev[i]] for i,k,n,c,g,m,d in a])
    for i,k,n,c,g,m,d in a:
     h=json.loads(d)['h']
     if n or '1' in m:fast.extend([[key,h,c,w] for key,w in rev[i]])
    save('related'+tag+lang,fast)
   dcc={h:row for h,*row in db.execute('select h,rank,zh,en,line,pos from dcc')}
  rd.close()
 save('roots',[[s,*row] for s in ['ed','ie','wp'] for row in r.dbs[s].execute('select h,pos,gloss,k from head order by h')])
 save('kin',list(itertools.chain.from_iterable(r.dbs[s].execute('select p,g,s,l from kin') for s in ['wp','wg','ws'])))
 save('rules',dict(rules=RULES,cr=GR_CR,elide=ELIDE,ie=IE,raw=r.rawies,codes=CODES,dia=DIA,popular=sorted(r.popular),dcc=dcc,rc=core.RC,cc=core.CC,mc=core.MC,vc=core.VC,ac=core.AC,sub={chr(k):v for k,v in core.SUB.items()}))
def build(job):
 if job=='meta':meta()
 elif job=='sandhi':sandhi()
 elif job=='hot':hot()
 elif job=='finish':finish()
 elif job=='ui':presentation()
 elif job.startswith('dict'):lex(job[4:])
 elif job.startswith('fts'):fts(job[3:])

def hot():
 for flag in [False,True]:
  rd=Reader(flag);tag='study' if flag else 'open'
  def article(l,h):
   data=rd.article(l,h);data.update(books.hints(flag,l,h))
   return data
  base=books.enrich(rd,rd.search('δίδομεν'),'δίδομεν')
  save('start'+tag,[base,article('gr','δίδωμι'),article('sa','dā')])
  heads=set()
  for row in json.loads((books.home(flag)/'lookups.json').read_text()):
   if row[2]:heads.add((rd.search(row[0])['lang'],row[1]))
  for g,s,p,*_ in rd.info()['bridges']:
   for l,h in zip(['gr','sa','pie'],[g,s,p]):
    if h:heads.add((l,h))
  keys={}
  for i,(l,h) in enumerate(sorted(heads)):
   keys[l+h]=i
   save('pref'+tag+str(i),article(l,h))
  save('fast'+tag,keys)
  rd.close()
  with books.connect(books.home(flag)/'verbs.lex') as db:
   for l in ['gr','sa']:
    stream('v'+tag+l,db.execute("select h,json_array(h,json(data)) from verb where lang=? order by h,rank desc,code",(l,)),350000)
def finish():
 # Ship only the evidence permitted by the selected edition.
 sys.path.insert(0, str(repo/'tools'))
 from rootaudit import audit
 for tag in ['open','study']:
  guide=audit(src/'data',tag=='study')
  assert len(guide['rows'])==2229
  save('guide'+tag,guide)
 ix={f.stem:json.loads(f.read_text()) for f in root.glob('*.idx')}
 count=lambda *names:sum(sum(n for k,n in ix[name]) for name in names)
 assert count('agr','asa','apie')==23333263+657147
 assert count('qgr','qsa','qpie')==23333263+6171188
 assert count('xatt','xdx','xud','xrv','xpc')==6171188
 for k,n in [('lsj',117214),('dc',180279),('mw',286525)]:
  assert count('b'+k)==n and count('f'+k)>0 and (out/('i'+k+'.bin')).exists()
 assert all(n in ix for n in ['forms','cgr','csa','cpie','pass','split','vstudygr','vstudysa','vopengr','vopensa'])
 save('index',ix)
 presentation()
 import subprocess
 subprocess.run(['node',repo/'web/quick.cjs',out],check=True)
 subprocess.run(['node',repo/'web/packs.cjs',out],check=True)
 files=[f for f in out.rglob('*') if f.is_file()]
 print('assets',len(files),'bytes',sum(f.stat().st_size for f in files))
 assert len(files)<20000 and max(f.stat().st_size for f in files)<25*1024**2

def presentation():
 # Re-emit code, mark, styles and versioned URLs without touching data.
 shutil.copytree(src/'data/legal',out/'licences',dirs_exist_ok=True)
 # Include attribution for editorial links and the derived family index.
 shutil.copyfile(repo/'data/legal/NOTICE.md',out/'licences/NOTICE.md')
 for file in (repo/'site').iterdir():
  if not file.is_file() or file.name.startswith('.'):continue
  if file.suffix not in ['.js','.html']:shutil.copyfile(file,out/file.name);continue
  body=file.read_text().replace('本機索引','線上索引').replace('本機辭典','辭典').replace('MW 本機全文','MW 全文')
  if file.name=='catalog.js':
   body=body.replace('說明：LSJ 斜體','線上版的全文檢索先列符合的常用詞，再依原書記錄順序排列。LSJ 斜體')
  if file.name=='ui.js':
   body=body[:body.index('async function api(')]+(repo/'web/client.js').read_text()+'\n'+body[body.index('function src('):]
  if file.name=='index.html':
   import re
   mark=re.search(r'<svg.*?</svg>',body,re.S).group().replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('currentColor','#1d5da0')
   (out/'mark.svg').write_text(mark)
   body=body.replace('<title>','<link rel="icon" href="/mark.svg" type="image/svg+xml">\n<title>')
   body=body.replace('非商業版</option>', '非商業版 · 22 層</option>').replace('公開候選版</option>', '基礎版 · 19 層</option>').replace('INDO-EUROPEAN　·　古希臘語・梵語比較形態學資料室','INDO-EUROPEAN　·　<a href="/licences/NOTICE.md">資料署名</a>　·　<a href="https://github.com/Tarawrrs/INDO-EUROPEAN">原始碼與下載</a>')
  (out/file.name).write_text(body)
 # Keep cached scripts and styles in sync with the page across UI releases.
 import hashlib
 # The worker imports roman.js. Change both URLs when either file changes.
 worker=(repo/'web/engine.js').read_bytes()+(out/'roman.js').read_bytes()
 client=out/'ui.js'
 client.write_text(client.read_text().replace('__WORKER_VERSION__',hashlib.sha256(worker).hexdigest()[:12]))
 def version(match):
  asset=match[2].lstrip('/')
  digest=hashlib.sha256((out/asset).read_bytes()).hexdigest()[:12]
  return match[1]+match[2]+'?v='+digest+'"'
 page=out/'index.html'
 page.write_text(re.sub(r'((?:href|src)=")([a-z]+\.(?:css|js)|/mark\.svg)"',version,page.read_text()))
 shutil.copyfile(repo/'web/engine.js',out/'engine.js')
 shutil.copyfile(repo/'web/_headers',out/'_headers')

def sandhi():
 def forms():
  # Re-sort by the accented surface spelling for exact boundary checks.
  streams=[r.dbs[id].execute('select distinct w from form order by w') for id in ('sh','vy','ws')]
  for key,group in itertools.groupby(heapq.merge(*streams)):
   yield key[0],js(key[0])
 stream('forms',forms(),390000)
 save('stems',[x[0] for x in r.dbs['sh'].execute('select h from catalog')])
