"""A local, read-only query service. No outbound calls or saved queries."""
from sources import *
from reference import BR,CODES,CATS,IE
import csv,itertools,threading
from collections import defaultdict
from urllib.parse import quote
DIA='epic homeric aeolic ionic doric poetic arcadian boeotian koine medieval cypriot thessalian lesbian attic-ionic late byzantine ionic-attic laconic hellenistic'.split()
def era(id,z):
 if id=='gl':return '推算候選'
 if id in ('dn','dx','pc'):return {'dn':'推算候選','dx':'跨期原文','pc':'古典語料'}[id]
 if id in ('rv','ud'):return 'Vedic' if id=='rv' else 'corpus'
 if id in ('wg','mor','ws'):
  d=z.lower().split('·')[0].split()
  if 'attic' in d:return 'Attic'
  for k in DIA+['vedic']:
   if k in d:return k.title()
  return '未分期'
 return {'rg':'Attic','rs':'古典模型','gi':'課本範式','sh':'古典模型','vy':'文法生成','nom':'推算候選','uni':'未分期','ed':'文獻重建','wp':'重建候選'}.get(id,'')
def spelling(x,lang):
 x=nfc(x.strip())
 if lang=='sa':return sa_plain(fromdev(x).lower()).strip('√- ')
 if lang=='gr':return nfc(nfd(unlen(x.lower())).replace('\u0300','\u0301'))
 return x
def exact(x,lang):
 return spelling(x,lang).strip(' -*√').replace('ς','σ')
def auto(x):
 if x.startswith('*') or re.search('[₁₂₃ʰʷ]',x):return 'pie'
 if re.search('[\u0370-\u03ff\u1f00-\u1fff]',x):return 'gr'
 return 'sa'
GR_CR={'κἀγώ':['καί','ἐγώ'],'κἀμοί':['καί','ἐμοί'],'κἀμέ':['καί','ἐμέ'],'κἄν':['καί','ἄν'],'τοὔνομα':['τό','ὄνομα'],'τοὐναντίον':['τό','ἐναντίον'],'τἀγαθά':['τά','ἀγαθά'],'τἀληθῆ':['τά','ἀληθῆ'],'τἆλλα':['τά','ἄλλα'],'κἀκεῖνος':['καί','ἐκεῖνος'],'κἀκεῖ':['καί','ἐκεῖ'],'οὑμός':['ὁ','ἐμός'],'οὑμός':['ὁ','ἐμός'],'χὠ':['καί','ὁ'],'ἐγᾦδα':['ἐγώ','οἶδα']}
ELIDE={'δ':'δέ','ἀλλ':'ἀλλά','κατ':'κατά','ἀπ':'ἀπό','ἐπ':'ἐπί','οὐδ':'οὐδέ','μετ':'μετά','παρ':'παρά','δι':'διά','τ':'τε','οὔτ':'οὔτε','ὑπ':'ὑπό','ἀντ':'ἀντί'}
def boundary(x):
 return x[:-1]+'ḥ' if x.endswith(('s','r')) else x
with open(HOME/'data/sandhi.csv') as f:
 RULES=list(dict.fromkeys((slp(a),slp(b),slp(c)) for a,b,c,t in list(csv.reader(f))[1:] if t in ('common','external') and c))
def unique(a):return list(dict.fromkeys(a))
def langkey(s):return {'gr':1,'sa':2,'pie':0}[s]
def link(id,h,ref):
 if id in ('dc','dn'):return 'https://github.com/OliverHellwig/sanskrit/blob/8aeed5a1343d0e48b64eb32af8c00e8c6eb29359/dcs/data/conllu/lookup/dictionary.csv'
 if id=='ie':return 'https://iecor.clld.org/cognatesets/'+ref
 if id in ('wg','ws','wp'):
  if id=='wp':return 'https://en.wiktionary.org/wiki/Reconstruction:Proto-Indo-European/'+quote(h.strip('*'))
  return 'https://en.wiktionary.org/wiki/'+quote(ref)+'#'+('Ancient_Greek' if id=='wg' else 'Sanskrit')
 if id=='lsj':return 'https://logeion.uchicago.edu/'+quote(h)
 if id=='mw':return 'https://sanskrit-lexicon.uni-koeln.de/scans/MWScan/2020/web/webtc/getword.php?key='+quote(ref.split(' · ')[-1])+'&input=slp1&output=roman'
 if id=='ed':return ref
 return S[id][3]
def capsule(lang,w):
 return [w,deva(w) if lang=='sa' else unlen(w) if lang=='gr' else w]
def normie(x):return sa_plain(x.replace('r̥','ṛ').replace('ā́','ā').strip('-').split(',')[0])
def normpie(x):return x.replace('u̯','w').replace('i̯','y').replace('k̑','ḱ').replace('g̑','ǵ')
# Only link early inflected items to a compatible head, without changing the source string.
IE_EQ={'hastaḥ':'hasta','nābhiḥ':'nābhi','hārdi':'hṛd','vam(i)':'vam','jighra':'ghrā','pañca':'pañcan','catvāraḥ':'catur','trayaḥ':'tri','dva':'dvi','sūryaḥ':'sūrya','himaḥ':'hima','śvā':'śvan','ahiḥ':'ahi','śṛṅgam':'śṛṅga','vamraḥ':'vamra','saṃvatsaraḥ':'saṃvatsara','nar':'nṛ','hyaḥ':'hyas'}
def unpack(db,key,row):
 w,t,ref,ctx,orig=row
 if key=='dx':
  title,path,loc,text=db.execute('select c.ref,c.path,p.loc,p.body from passage p join chapter c on c.id=p.book where p.id=?',(ctx,)).fetchone()
  ref=title+' · '+loc+' · '+ref+' · '+path;ctx=text
 return [key,w,t,ref,ctx,orig]
class Reader:
 def __init__(self,research):
  self.dbs={k:access(k) for k in source_ids(research)}
  self.ids={l:[k for k in self.dbs if S[k][0]==l] for l in ('gr','sa','pie')}
  self.counts={k:dict(db.execute('select * from metrics')) for k,db in self.dbs.items()}
  self.private=research
  self.ies=[list(a) for a in self.dbs['ie'].execute('select * from kin')]
  self.rawies={}
  for x in self.ies:
   self.rawies[x[5]]=x[2];s=normie(x[2]);x[2]=IE_EQ.get(s,s);x[0]=normpie(x[0])
  self.fixed=[[p,g,s,'',gl,str(i)] for i,(g,s,p,gl,*_) in enumerate(BR)]
  self.popular={x for g,s,*_ in BR for x in (g,s)}|set('λύω ὁ λόγος πατήρ γίγνομαι ἀνήρ ναῦς θεός ἀγαθός γυνή ἀποδίδωμι γραφή ῥήτωρ πόλις'.split())
 def close(self):
  for c in self.dbs.values():c.close()
 def info(self):
  return {'private':self.private,'sources':{k:[*S[k],self.counts[k]] for k in self.dbs},'chapters':CATS,'bridges':BR,'ie':self.ies}
 def exists(self,x):
  k=fold(x)
  if not k:return False
  for id in ('sh','vy','ws'):
   if id not in self.dbs:continue
   db=self.dbs[id]
   if any(e[0]==x for e in db.execute('select w from form where k=? limit 50',(k,))):return True
  return False
 def split(self,q,l):
  q=q.replace('’',"'").replace('᾽',"'").replace('ʼ',"'").strip('.,;·। ')
  words=q.split()
  ans=[]
  if l=='gr':
   for w in words:
    for k,r in GR_CR.items():
     if fold(k)==fold(w):ans.append([*r,'融合 crasis'])
   if len(words)>1:ans.append([*[ELIDE.get(w[:-1],w) if w.endswith("'") else w for w in words],'逐詞 · 省音候選'])
   return ans
  if l!='sa' or len(q)>60:return []
  x=spelling(q,l).replace('’',"'")
  if not x:return []
  if len(words)>1:ans.append([*words,'逐詞'])
  if x.endswith('ṃ') and self.exists(x[:-1]+'m'):ans.append([x[:-1]+'m','詞末 anusvāra 可能對應 -m'])
  if 'dx' in self.dbs:
   db=self.dbs['dx']
   for v,p,loc in db.execute('select w,parts,passage from split where k=? limit 25',(fold(x),)):
    if p.split() in [a[:-1] for a in ans]:continue
    ref=db.execute('select c.ref,p.loc from passage p join chapter c on c.id=p.book where p.id=?',(loc,)).fetchone()
    ans.append([*p.split(),'DCS · '+v+' · '+' · '.join(ref)])
    if len(ans)>=5:break
  seen=set();check=lru_cache(maxsize=350)(self.exists)
  for a,b,c in RULES:
   for surface in unique([c,c.replace(' ','')]):
    if not surface or surface not in x:continue
    start=0
    while (point:=x.find(surface,start))>=0:
     start=point+1;left=boundary((x[:point]+a).strip());right=(b+x[point+len(surface):]).strip()
     if min(len(left),len(right))<1 or ' ' in left+right or (left,right) in seen:continue
     if (' ' not in x and "'" not in x and (min(len(left),len(right))<2 or point==0)):continue
     if check(left) and check(right):
      ans.append([left,right,a+' + '+b+' → '+c]);seen.add((left,right))
      if len(ans)>7:return ans
  if len(words)==1 and 5<len(x)<24 and not ans:
   for i in range(2,len(x)-1):
    a,b=x[:i],x[i:]
    if any(y[0]==a for y in self.dbs['sh'].execute('select h from catalog where k=?',(fold(a),))) and check(b):
     ans.append([a,b,'可能的複合詞界線'])
  return ans[:8]
 def search(self,q,l='auto',parts=True):
  q=nfc(q.strip());l=l if l in self.ids else auto(q);raw=spelling(q,l)
  key=fold(raw);hits={};allhits=[]
  if raw in ('√',''):return {'hits':[],'parts':[]}
  if not key:return {'hits':[],'parts':[]}
  def add(h,w,t,id,score,z=''):
   if not h:return
   y=hits.setdefault(h,[l,h,-1000,'',[],[],deva(h) if l=='sa' else ''])
   y[2]=max(y[2],score)
   if id not in y[5]:y[5].append(id)
   if t:
    pair=[w,t,id,era(id,z)]
    if pair not in y[4] and len(y[4])<28:y[4].append(pair)
  for id in self.ids[l]:
   db=self.dbs[id];c=self.counts[id]
   for h, in db.execute('select h from catalog where k=? limit 95',(key,)):
    add(h,'','',id,118 if exact(h,l)==exact(raw,l) else 49)
   for tb in ('form','ex'):
    if not c[tb]:continue
    for h,w,t,z in db.execute('select h,w,t,'+('z' if tb=='form' else 'original')+' from '+tb+' where k=? limit 450',(key,)):
     pr=100 if exact(w,l)==exact(raw,l) else 40
     if 'sandhi' in t:pr-=3
     if id=='uni' and not set(t.split()).intersection({'nom','gen','dat','acc','voc'}):continue
     if not t and tb=='ex':t='text'
     if id in ('rv','ud','pc','dx'):pr-=7
     if id in ('nom','dn','gl'):pr-=10
     if era(id,z).lower() in DIA:pr-=18
     if set(t.split()).intersection(['1','2','3']):pr+=6
     if 'caus' in t or 'intens' in t or 'des' in t:pr-=3
     if l=='sa' and id in ('sh','vy') and 'part' not in t and 'iic' not in t and 'sandhi' not in t and exact(w,l)==exact(raw,l):pr+=17
     if id=='vy' and CODES.get(h)==z.split(' ')[0]:pr+=2
     if id in ('rg','rs') and pr>=100:pr+=32
     if l=='gr' and id in ('gi','wg') and set(t.split()).intersection({'1','2','3'}) and pr>=100:pr+=9
     if id=='sh' and 'nom' in t.split() and pr>=100:pr+=5
     add(h,w,t,id,pr,z)
  if l=='sa' and raw.endswith('ṃ') and parts:
   alt=self.search(raw[:-1]+'m','sa',False)
   for y in alt['hits']:
    if y[2]<100:continue
    h=y[1]
    if not y[4]:continue
    for w,t,id,period in y[4]:
     if w==raw[:-1]+'m':
      add(h,w,t,id,y[2]-3)
  if len(hits)<5:
   for id in self.ids[l]:
    for h, in self.dbs[id].execute('select h from catalog where k>=? and k<? limit 7',(key,key+'\U0010ffff')):
     add(h,'','',id,2-min(len(h),30))
  for y in hits.values():
   h=y[1]
   if l=='sa' and q.startswith('√') and h==raw and 'vy' in y[5]:y[2]+=38
   if h==raw and h in CODES:y[2]+=15
   y[2]+= (6 if h in self.popular else 0)+min(4,len(y[5]))
   y[4].sort(key=lambda a:(exact(a[0],l)!=exact(raw,l),a[3].lower() in DIA,'part' in a[1],a[2] in ('ud','rv')))
   y[4]=y[4][:10]
  ranked=sorted(hits.values(),key=lambda y:-y[2])[:44]
  for y in ranked:
   h=y[1];base=next((x[3] for x in BR if h==x[{'gr':0,'sa':1,'pie':2}[l]]),'')
   for id in (['wg','lsj'] if l=='gr' else ['ws','dc','mw','vy','sh'] if l=='sa' else ['ed','ie','wp']):
    if id not in self.dbs:continue
    row=self.dbs[id].execute("select gloss from head where h=? and gloss!='' limit 1",(h,)).fetchone()
    if row:
     y[3]=row[0][:103];break
   if base:y[3]=base+'　'+y[3]
  # The segmented pieces below are suggestions, never silently merged into a lemma.
  return dict(hits=ranked,parts=self.split(q,l) if parts else [],lang=l,q=raw)
 def relations(self,l,h):
  col=langkey(l);entries=[];targets=[]
  for typ,rs in [('ed',self.fixed),('ie',self.ies)]:
   for p,g,s,lat,gl,n in rs:
    if [p,g,s][col]!=h:continue
    if typ=='ed':
     a=BR[int(n)]; note,ref,stamp=a[4:]
    else:
     note='IE-CoR 同組，早期吠陀語記作 '+self.rawies[n]+'。右欄按 '+s+' 查詢，跨期變化與同形詞須另核。'
     if n=='6163':note+=' 此組有學術保留意見。'
     ref=IE+n;stamp=0
    entries.append([p,g,s,lat,gl,n,typ,note,ref,stamp])
  # Only join by identical explicit etymons. Descendant trees can include indirect derivations.
  roots=[h] if l=='pie' else [x[0] for x in entries if x[0]]
  for id in ['wp','wg','ws']:
   if id not in self.dbs:continue
   db=self.dbs[id]
   for p, in db.execute('select distinct p from kin where '+['p','g','s'][col]+'=? limit 20',(h,)):roots.append(p)
  for root in unique(roots)[:16]:
   sets=[[],[],[]]
   for id in ['wp','wg','ws']:
    if id not in self.dbs:continue
    for r in self.dbs[id].execute('select g,s,l from kin where p=? limit 160',(root,)):
     for i,x in enumerate(r):
      if x and x not in sets[i]:sets[i].append(x)
   if any(sets):targets.append([root,*sets])
  return entries,targets
 def article(self,l,h):
  if l not in self.ids:raise ValueError('language')
  out={'h':h,'l':l,'dev':deva(h) if l=='sa' else '','d':[],'f':[],'x':[],'count':{},'preferred':CODES.get(h,'')}
  out['b'],out['families']=self.relations(l,h)
  for id in self.ids[l]:
   db=self.dbs[id];c=self.counts[id]
   if c['head']:
    for p,g,b,r in db.execute('select pos,gloss,body,ref from head where h=?',(h,)):
     out['d'].append([id,p,g,b,r,link(id,h,r)])
   if c['form']:
    records=db.execute('select distinct w,t,z from form where h=?',(h,))
    for w,t,z in records:
     if 'sandhi' in t:continue
     out['f'].append([id,w,t,z,era(id,z),capsule(l,w)[1]])
   if c['ex']:
    out['count'][id]=db.execute('select count(*) from ex where h=?',(h,)).fetchone()[0]
    for row in db.execute('select w,t,ref,passage,original from ex where h=? limit 5',(h,)):
     out['x'].append(unpack(db,id,row))
    if id=='rv':
     for w,t,orig in db.execute('select distinct w,t,original from ex where h=?',(h,)):
      ft=set(t.split())
      if not ft.intersection(('sg','du','pl')):continue
      if not ft.intersection(('1','2','3','nom','gen','voc','dat','acc','loc','abl','ins')):continue
      if orig.startswith('√') and not ft.intersection(('1','2','3')):continue
      out['f'].append([id,w,t,orig,era(id,orig),deva(w)])
  out['x'].sort(key=lambda r:0 if r[0] in ('att','rv') else 1 if r[0]=='pc' else 2)
  return out
 def examples(self,l,h,w,offset,only=''):
  rows=[];total=0
  for key in sorted(self.ids.get(l,[]),key=lambda k:0 if k in ('att','rv') else 1 if k=='pc' else 2):
   if only and key!=only:continue
   if not self.counts[key]['ex']:continue
   db=self.dbs[key];where='h=?';args=[h]
   if w:where+=' and k=?';args.append(fold(w))
   n=db.execute('select count(*) from ex where '+where,args).fetchone()[0];total+=n
   if offset<n and len(rows)<30:
    for word,t,ref,ctx,orig in db.execute('select w,t,ref,passage,original from ex where '+where+' limit ? offset ?',(*args,30-len(rows),max(0,offset))):
     if w and exact(word,l)!=exact(w,l):orig='寬鬆匹配 · '+orig
     rows.append(unpack(db,key,(word,t,ref,ctx,orig)))
   offset-=n
  if only in ('','att') and w and l=='gr' and not rows and total==0 and len(w)>1 and 'att' in self.dbs:
   pat=r'(?<!\w)'+re.escape(unlen(w))+r'(?!\w)'
   for ref,line in self.dbs['att'].execute('select ref,body from passage where instr(body,?)>0',(unlen(w),)):
    m=re.search(pat,line)
    if m:rows.append(['att',unlen(w),'',ref,line[max(0,m.start()-56):m.end()+70],'字面命中，待核詞元與格位'])
    if len(rows)>=8:break
   total=len(rows)
  return dict(rows=rows,total=total)

