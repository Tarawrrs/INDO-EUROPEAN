"""Read-only lexica. All raw snippets are data, never rendered as markup."""
from sources import *
import contextlib,zlib
BOOKS={'lsj':'gr','dc':'sa','mw':'sa'}
LIMIT=18
def bookpath(k):return dbfile(k,k=='mw').with_suffix('.lex')
def home(study):return HOME/'data'/('study' if study else 'open')
def available(study):return list(BOOKS) if study else ['lsj','dc']
def connect(path):
 return contextlib.closing(sqlite3.connect(path.as_uri()+'?mode=ro&immutable=1',uri=True))
def field(x,n):
 m=re.search('<'+n+'(?: [^>]*)?>(.*?)</'+n+'>',x,re.S)
 return m[1] if m else ''
def marked_slp(s):
 return nfc(slp(s).replace('/','\u0301').replace('\\','\u0300').replace('^','\u0302'))
def mw_text(s):return re.sub(r'<s>(.*?)</s>',lambda m:marked_slp(slim(m[1])),s)
def keytext(s):return fold(s.replace('ϕ','φ').replace('ϑ','θ').replace('ϐ','β'))
def pieces(s):
 return re.findall(r'[\w]+',keytext(s))[:16]
def parts(k,raw):
 if k=='dc':return raw,'',raw
 if k=='lsj':
  cite=' '.join(slim(m[0]) for m in re.finditer(r'<(cit|quote|bibl)(?: [^>]*)?>.*?</\1>',raw,re.S))
  gloss=' '.join(slim(x) for x in re.findall('<i>(.*?)</i>',re.sub(r'<(bibl|quote|title)\b[^>]*>.*?</\1>',' ',raw,flags=re.S),re.S))
  return gloss,cite,slim(raw)
 s=mw_text(field(raw,'body'))
 gloss=slim(re.sub(r'<(ls|s|ab|lang|lex|etym|gk|s1|hom)\b[^>]*>.*?</\1>',' ',field(raw,'body')))
 return gloss,' '.join(slim(m) for m in re.findall(r'<ls>(.*?)</ls>',s)),slim(s)
def entry(db,k,i):
 row=db.execute('select h,ref,meta,body,parent from item where id=?',(i,)).fetchone()
 if not row:return None
 h,ref,meta,blob,parent=row
 raw=zlib.decompress(blob).decode()
 data=dict(i=i,h=h,dev=deva(h) if k!='lsj' else '',ref=ref,m=json.loads(meta),raw=raw)
 if parent:data['parent']=db.execute('select id,h,ref from item where id=?',(parent,)).fetchone()
 data['children']=db.execute('select id,h,ref from item where parent=? order by id limit 15',(i,)).fetchall()
 if len(data['children'])==15:data['childCount']=db.execute('select count(*) from item where parent=?',(i,)).fetchone()[0]
 if k=='mw':
  data['body']=re.sub('<s>(.*?)</s>',lambda m:'<s>'+marked_slp(slim(m[1]))+'</s>',field(raw,'body'))
 return data
def article(study,a):
 k=a.get('book','lsj')
 if k not in available(study):raise ValueError('book')
 with connect(bookpath(k)) as db:
  h=a.get('h','');i=int(a.get('id',0))
  if i:
   row=db.execute('select h from item where id=?',(i,)).fetchone()
   if not row:raise ValueError('id')
   h=row[0]
  ids=[v for v, in db.execute('select id from item where h=? order by id',(h,))]
  if not ids and h:
   vs=list(db.execute('select h from item where k=? order by id limit 1',(fold(h),)))
   if vs:return {'h':h,'items':[],'near':vs[0][0]}
  if not ids:return {'h':h,'items':[]}
  start=ids.index(i)//40*40 if i else 0
  near=[db.execute('select id,h from item where id '+op+' ? and h!=? order by id '+order+' limit 1',(v,h)).fetchone() for op,order,v in [('<','desc',i or ids[0]),('>','asc',i or ids[0])]]
  return {'h':h,'book':k,'n':len(ids),'start':start,'prev':ids[start-40] if start else None,'next':ids[start+40] if len(ids)>start+40 else None,'nearby':near,'items':[entry(db,k,r) for r in ids[start:start+40]]}
def snippet(s,terms):
 if not terms:return [s[:125],'','']
 # Keep original accents and exact offsets even when the index strips marks.
 s=s.strip(' √*.-');t=keytext(s);m=re.search(r'(?<!\w)'+r'\W+'.join(map(re.escape,terms))+r'(?!\w)',t)
 if not m:return [s[:132],'','']
 pos=m.start();end=m.end()
 return [('…' if pos>47 else '')+s[max(0,pos-47):pos],s[pos:end],s[end:end+74]+('…' if end+74<len(s) else '')]
def keyboard_keys(a,lang,key):
 # Client proposes normalized alternatives. Always bind them as SQL data.
 keys=[fold(k) for k in a.get('keys_'+lang,'').split('|')[:24] if 0<len(k)<=80]
 return list(dict.fromkeys(k for k in keys if k)) or [key]
def prefix_match(keys):
 return '('+' or '.join('(k>=? and k<?)' for k in keys)+')',[v for k in keys for v in (k,k+'\U0010ffff')]
def placeholders(keys):return '('+','.join('?' for _ in keys)+')'
def browse(study,a):
 query=a.get('q','').strip();src=a.get('book','all');mode=a.get('mode','head')
 if src not in ['all']+available(study):raise ValueError('book')
 offset=max(0,int(a.get('offset',0)));result=[]
 for k in available(study):
  if src not in ('all',k) or a.get('lang','auto') not in ('auto',BOOKS[k]):continue
  lang=BOOKS[k];q=fromdev(query) if lang=='sa' else query
  with connect(bookpath(k)) as db:
   cond,args='1',[];order='id';join='';terms=[];orderargs=[]
   if mode in ['text','meaning','cite'] and query:
    terms=pieces(q)
    if not terms:continue
    phrase='"'+' '.join(terms)+'"'
    args=[({'text':'fulltext','meaning':'meaning','cite':'citations'}[mode])+':'+phrase]
    cond='fts match ?';join='fts join item on id=fts.rowid';order='rank, id'
   elif mode=='parent':
    cond='parent=?';args=[int(q)]
   elif q:
    key=fold(q);keys=keyboard_keys(a,lang,key)
    cond,args=prefix_match(keys);order='k,id'
    first=a.get('first_'+lang,'')
    if first or len(keys)>1:
     cases='case '
     if first:
      cases+='when h=? then 0 ';orderargs.append(first)
      if lang=='gr':
       cases+='when k=? then 1 when substr(k,1,length(?))=? then 2 ';orderargs.extend([fold(first)]*3)
      else:
       cases+='when substr(h,1,length(?))=? then 1 ';orderargs.extend([first]*2)
     order=cases+'when k in '+placeholders(keys)+' then 3 else 4 end,k,id';orderargs.extend(keys)
    if lang=='sa' and keys==[key] and key!=q.lower().strip('√- '):
     cond+=' and substr(h,1,length(?))=?';args.extend([q.strip('√- ')]*2)
   flags={'empty':'meaningful=0','text':'indexed=1','body':'meaningful=1','miss':'linked=0','link':'linked=1','distinct':'first=1'}
   flag=a.get('flag','')
   if flag in ('miss','link'):
    links=home(study)/'verbs.lex'
    db.execute('attach database ? as verbs',(links.as_uri()+'?mode=ro&immutable=1',))
    cond+=' and first=1 and h '+('not ' if flag=='miss' else '')+'in (select lemma from verbs.links where lang=?)'
    args.append(lang)
   elif flag in flags:cond+=' and '+flags[flag]
   if not join:join='item'
   n=db.execute('select count(*) from '+join+' where '+cond,args).fetchone()[0]
   # Promote matching learner headwords without inserting non-matches into the hit count.
   if terms and mode!='cite':
    if lang=='gr':
     with connect(home(study)/'verbs.lex') as lex:
      prefer=[h for h,g in lex.execute('select h,en from dcc') if any(v.strip().removeprefix('to ')==q.lower() for v in re.split('[,;(]',g.lower()))]
    else:
     prefer={'give':['dā'],'be':['as','bhū'],'become':['bhū'],'carry':['bhṛ'],'bear':['bhṛ'],'take':['grah'],'see':['dṛś'],'say':['vac'],'go':['i','gam'],'hear':['śru'],'know':['vid'],'do':['kṛ'],'stand':['sthā'],'father':['pitṛ'],'mother':['mātṛ'],'brother':['bhrātṛ'],'daughter':['duhitṛ'],'horse':['aśva'],'fire':['agni'],'god':['deva'],'water':['udaka'],'name':['nāman'],'king':['rājan']}.get(q.lower(),[])
    if prefer:
     order='case when h in ('+','.join('?' for _ in prefer)+') then 0 else 1 end,rank,id'
     args.extend(prefer)
   rows=[]
   for i,h,r,b in db.execute('select id,h,ref,body from '+join+' where '+cond+' order by '+order+' limit ? offset ?',args+orderargs+[LIMIT,offset]):
    gl,ct,body=parts(k,zlib.decompress(b).decode());kind=''
    if terms:
     def hit(v):return re.search(r'(?<!\w)'+r'\W+'.join(map(re.escape,terms))+r'(?!\w)',keytext(v))
     if mode=='cite' or (not hit(gl) and hit(ct)):kind='引文／書證';body=ct
     elif hit(gl):kind='釋義線索';body=gl
     else:kind='正文'
    else:body=gl or body
    rows.append([i,h,r,kind,*snippet(body,terms),deva(h) if k!='lsj' else ''])
   result.append(dict(book=k,n=n,rows=rows))
 return dict(books=result,offset=offset,limit=LIMIT)

def verbs(study,a):
 q=nfc(a.get('q','').strip());l=a.get('lang','gr')
 if l not in ('gr','sa'):raise ValueError('lang')
 if l=='sa':q=fromdev(q)
 key=fold(q);scope=a.get('scope','all');args=[l];tests=['lang=?']
 o=max(0,int(a.get('offset',0)))
 with connect(home(study)/'verbs.lex') as db:
  keys=keyboard_keys(a,l,key);slots=placeholders(keys)
  reverse='id in (select id from rev where lang=? and k in '+slots+')'
  if key:
   if l=='sa' and key[:1].isdigit():tests.append('code like ?');args.append(key+'%')
   else:
    prefix,values=prefix_match(keys)
    tests.append('('+prefix+' or '+reverse+" or json_extract(data,'$.gloss') like ?)")
    args.extend(values+[l]+keys+['%'+q.replace('%','').replace('_','')+'%'])
  if scope=='core':tests.append('rank>0')
  if l=='gr':
   if scope=='teach':tests.append("instr(mask,'1')>0")
   if scope=='six':tests.append("mask='111111'")
   if re.fullmatch('[1-6][0-3]',scope):tests.append('substr(mask,?,1)=?');args.extend([int(scope[0]),scope[1]])
  elif scope.isdigit():tests.append('gn=?');args.append(int(scope))
  where=' and '.join(tests);n=db.execute('select count(*) from verb where '+where,args).fetchone()[0]
  order='';first=a.get('first_'+l,'')
  if key:
   order='case when h=? then 0 ';args.append(first or q.strip('√'))
   if first:
    if l=='gr':
     order+='when k=? or id in (select id from rev where lang=? and k=?) then 1 ';args.extend([fold(first),l,fold(first)])
    else:
     order+='when id in (select id from rev where lang=? and w=?) then 1 ';args.extend([l,first])
   order+='when k in '+slots+' then 2 when '+reverse+' then 3 else 4 end,';args.extend(keys+[l]+keys)
  order+=('rank,k' if scope=='core' else 'k,h') if l=='gr' else 'code'
  return dict(n=n,offset=o,limit=LIMIT,rows=[json.loads(s) for s, in db.execute('select data from verb where '+where+' order by '+order+' limit ? offset ?',args+[LIMIT,o])])
def hints(study,l,h):
 if l not in ('gr','sa'):return {}
 with connect(home(study)/'verbs.lex') as db:
  guide=db.execute('select rank,zh,en,line,pos from dcc where h=?',(h,)).fetchone() if l=='gr' else None
  return dict(dcc=guide,verbs=[json.loads(x) for x, in db.execute('select data from verb where h=? and lang=? order by rank desc,code',(h,l))])
def enrich(reader,v,q):
 l=v.get('lang');study=reader.private
 if l not in ('gr','sa'):return v
 with connect(home(study)/'verbs.lex') as db:
  for hit in v['hits']:
   if l=='gr':
    gloss=db.execute('select zh from dcc where h=?',(hit[1],)).fetchone()
    if gloss:
     hit[3]=gloss[0];v.setdefault('common',[]).append(hit[1])
  raw=v['q']
  if l=='gr' and re.fullmatch(r'μεν[\s.…·,–—]+δε',fold(q)):
   v['hits']=reader.search('μέν','gr',False)['hits'];v['parts']=[['μέν','δέ','呼應詞組 · 一方面…另一方面…']]
   v['q']='μέν';raw='μέν'
  if l=='gr':
   dcc=db.execute('select zh from dcc where h=?',(raw,)).fetchone()
   if dcc and not any(row[1]==raw for row in v['hits']):
    v['hits'].append([l,raw,98,dcc[0],[],[],''])
    v['hits'].sort(key=lambda x:-x[2])
  related=db.execute("select distinct h,code,w from rev join verb using(id) where rev.lang=? and rev.k=? and (rank>0 or instr(mask,'1')>0) limit 30",(l,fold(raw))).fetchall()
  v['related']=[a for a in related if (unlen(a[2])==unlen(raw) if l=='gr' else sa_plain(a[2])==sa_plain(raw)) and a[0]!=raw]
 return v
def stats(study):return json.loads((home(study)/'books.json').read_text())
