'use strict';
if(typeof importScripts==='function')importScripts('/roman.js'+self.location.search);
// All lookups run in a dedicated browser worker. Only numbered, same-origin
// archives are fetched. In-flight reads share a promise and the cache is bounded.
const cache=new Map(), unique=a=>[...new Set(a)], all=a=>Promise.all(a);
let R,I;
const editions=new Map();
async function read(name) {
 for(let attempt=0;attempt<3;attempt++){
  try{
   const r=await fetch('/'+name+'.bin',{cache:attempt?'reload':'default'});
   if(!r.ok) throw Error(String(r.status));
   return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
  }catch(e){if(attempt===2||/^(leaf|picks|map1)/.test(name))throw e;await new Promise(done=>setTimeout(done,250*(attempt+1)))}
 }
}
function get(name){
 if(!/^[a-z0-9]+$/i.test(name))throw Error('Invalid index');
 let p=cache.get(name);cache.delete(name);
 if(!p)p=read(name).catch(err=>{cache.delete(name);throw err});
 cache.set(name,p);
 if(cache.size>34)cache.delete(cache.keys().next().value);
 return p
}
let init;
async function ready(){
 if(!init)init=all([get('rules'),get('index')]).then(([r,i])=>{R=r;I=i}).catch(err=>{init=null;throw err});
 return init
}
function page(t,key){
 let lo=0,hi=I[t].length;
 while(lo<hi){let m=(lo+hi)>>1;if(I[t][m][0]<key)lo=m+1;else hi=m}
 return lo
}
async function rows(t,key,prefix=false){
 const list=I[t],ns=[];
 for(let n=page(t,key);n<list.length;n++){
  ns.push(n);if(list[n][0]>(prefix?key+'\u{10ffff}':key))break
 }
 // The blocks are sorted. Inspect only the matching slice and never
 // flatten an entire 650 KB block for each spelling in a Roman query.
 const out=[];
 for(const block of await all(ns.map(n=>get(t+n)))){
  let lo=0,hi=block.length;
  while(lo<hi){const m=(lo+hi)>>1;if(block[m][0]<key)lo=m+1;else hi=m}
  for(let i=lo;i<block.length;i++){
   const row=block[i];
   if(prefix?!row[0].startsWith(key):row[0]!==key)break;
   out.push(row)
  }
 }
 return out
}
const nfc=x=>x.normalize(),nfd=x=>x.normalize('NFD');
const plain=x=>nfc(nfd(x).replace(/s\u0301/g,'ś').replace(/[\u0300-\u0302]/g,'')).replaceAll('r̥̄','ṝ').replaceAll('r̥','ṛ').replaceAll('l̥','ḷ').replaceAll('ṁ','ṃ');
const short=x=>nfc(nfd(x).replace(/[\u0304\u0306]/g,''));
const fold=x=>nfc(nfd(Array.from(x.toLowerCase(),c=>R.sub[c]??c).join('')).replace(/[\u0300-\u036f]/g,'')).replace(/^[ √*.\-]+|[ √*.\-]+$/g,'');
function roman(x){
 let s='',v=false;
 for(let c of x){
  if('॒॑\u200c\u200d'.includes(c))continue;
  if(v&&!Object.values(R.mc).includes(c)&&c!=='्')s+='a';
  if(c!=='्')s+=R.rc[c]??c;
  v=Object.values(R.cc).includes(c)
 }
 return s+(v?'a':'')
}
function dev(x){
 let s='',v=false;
 for(const c of plain(x.toLowerCase()).match(/(?:[kgcjtḍṭdnpb]h|ai|au|m̐|.)/gu)||[]){
  if(v&&!(c in R.vc))s+='्';
  s+=R.cc[c]??(v?R.mc[c]:R.vc[c])??R.ac[c]??c;v=c in R.cc
 }
 return s+(v?'्':'')
}
const spell=(x,l)=>l==='sa'?plain(roman(x).toLowerCase()).replace(/^[√ -]+|[√ -]+$/g,''):l==='gr'?nfc(nfd(short(x.toLowerCase())).replace(/\u0300/g,'\u0301')):x;
const exact=(x,l)=>spell(x,l).replace(/^[ *√-]+|[ *√-]+$/g,'').replaceAll('ς','σ');
const col=l=>({pie:0,gr:1,sa:2})[l];
function era(id,z){
 if(['wg','ws','wp'].includes(id)){
  const d=String(z).toLowerCase().split('·')[0].trim().split(/\s+/);
  if(d.includes('attic'))return 'Attic';
  const a=R.dia.concat('vedic').find(c=>d.includes(c));return a?a[0].toUpperCase()+a.slice(1):'未分期'
 }
 return {gl:'推算候選',dn:'推算候選',dx:'跨期原文',pc:'古典語料',rv:'Vedic',ud:'corpus',rg:'Attic',rs:'古典模型',gi:'課本範式',sh:'古典模型',vy:'文法生成',nom:'推算候選',uni:'未分期',ed:'文獻重建',wp:'重建候選'}[id]||''
}
function link(id,h,ref,info){
 if(id==='ie')return 'https://iecor.clld.org/cognatesets/'+ref;
 if(id==='wp')return 'https://en.wiktionary.org/wiki/Reconstruction:Proto-Indo-European/'+encodeURIComponent(h.replace(/^\*/,''));
 if(id==='wg'||id==='ws')return 'https://en.wiktionary.org/wiki/'+encodeURIComponent(ref)+'#'+(id==='wg'?'Ancient_Greek':'Sanskrit');
 if(id==='lsj')return 'https://logeion.uchicago.edu/'+encodeURIComponent(h);
 if(id==='mw')return 'https://sanskrit-lexicon.uni-koeln.de/scans/MWScan/2020/web/webtc/getword.php?key='+encodeURIComponent(ref.split(' · ').at(-1))+'&input=slp1&output=roman';
 return id==='ed'?ref:info.sources[id][3]
}
async function passage(id){
 const [ps,cs]=await all([rows('pass',+id),get('chapters')]);
 let [,book,loc,text]=ps[0];return [cs[book][0],loc,text,cs[book][1]]
}
async function unpack([id,[,w,t,ref,ctx,z]],word='',lang=''){
 if(id==='dx'){let [title,loc,text,path]=await passage(ctx);ref=[title,loc,ref,path].join(' · ');ctx=text}
 if(word&&exact(w,lang)!==exact(word,lang))z='寬鬆匹配 · '+z;
 return [id,w,t,ref,ctx,z]
}
async function examples({lang:l,h,word='',source='',offset=0},info,preview=false){
 const ids=['att','rv','pc','dx','ud'].filter(s=>info.sources[s]?.[0]===l&&(!source||s===source));
 let sets=await all(ids.map(async id=>(await rows('x'+id,h)).filter(v=>!word||fold(v[1])===fold(word)).map(v=>[id,v])));
 const total=sets.reduce((n,a)=>n+a.length,0);
 if(!preview&&!total&&word.length>1&&ids.includes('att')){
  const records=[];
  for(let [ref,line] of await get('attic')){
   const w=short(word),i=line.indexOf(w);
   if(i>=0&&!/\p{L}/u.test((line[i-1]||'')+(line[i+w.length]||'')))records.push(['att',w,'',ref,line.slice(Math.max(i-56,0),i+w.length+70),'字面命中，待核詞元與格位']);
   if(records.length===8)break
  }
  return {total:records.length,rows:records}
 }
 const chosen=preview?sets.flatMap(v=>v.slice(0,5)):sets.flat().slice(+offset,+offset+30);
 const records=await all(chosen.map(x=>unpack(x,word,l)));
 return {total,rows:records,count:Object.fromEntries(ids.map((id,i)=>[id,sets[i].length])),rv:preview?sets[ids.indexOf('rv')]||[]:[]}
}
async function relations(l,h,info){
 const b=[],families=[],n=col(l);
 info.bridges.forEach(([g,s,p,gl,note,ref,stamp],i)=>{if([p,g,s][n]===h)b.push([p,g,s,'',gl,String(i),'ed',note,ref,stamp])});
 for(let [p,g,s,lat,gl,k] of info.ie){
  if([p,g,s][n]!==h)continue;
  b.push([p,g,s,lat,gl,k,'ie','IE-CoR 同組，早期吠陀語記作 '+R.raw[k]+'。右欄按 '+s+' 查詢，跨期變化與同形詞須另核。'+(k==='6163'?'此組有學術保留意見。':''),R.ie+k,0])
 }
 const kin=await get('kin'),keys=unique([...(l==='pie'?[h]:b.map(a=>a[0])),...kin.filter(x=>x[n]===h).map(x=>x[0])]).filter(Boolean);
 for(let root of keys.slice(0,16)){
  let same=kin.filter(x=>x[0]===root);
  if(same.length)families.push([root,...[1,2,3].map(j=>unique(same.map(x=>x[j]).filter(Boolean)))])
 }
 return {b,families}
}
async function article({lang:l,h,quick=false},ed,info){
 if(!['pie','gr','sa'].includes(l)||!h)throw Error('Invalid article');
 if(l==='gr'&&h==='δίδωμι'||l==='sa'&&h==='dā')return (await get('start'+ed))[l==='gr'?1:2];
 const k=(editions.get(ed)?.fast||await get('fast'+ed))[l+h];
 if(Number.isInteger(k))return get('pref'+ed+k);
 // Keep Vedic forms in the table even when quotations are deferred.
 const lite=quick&&l!=='pie';
 const file=lite&&editions.get(ed)?.map?.heads[l+h];
 const pack=file&&(await get(file).catch(()=>null))?.[l+h];
 const [data,ex,links,verbs]=pack?[
  pack[0].map(r=>[h,...r]),
  {rv:pack[1].map(([w,t,orig])=>['rv',[h,w,t,null,null,orig]]),rows:[],count:{}},
  {b:[],families:[],supplement:true},Array.from(pack[2],v=>[h,v])
 ]:await all([rows('a'+l,h),
  lite?(l==='sa'?rows('xrv',h):Promise.resolve([])).then(rv=>({rv:rv.map(r=>['rv',r]),rows:[],count:{}})):examples({lang:l,h},info,true),
  lite?{b:[],families:[],supplement:true}:relations(l,h,info),l==='pie'?[]:rows('v'+ed+l,h)]);
 const d=[],f=[],seen=new Set();
 for(const [,s,form,w,t,z,ref] of data){
  if(!info.sources[s])continue;
  if(!form){d.push([s,w,t,z,ref,link(s,h,ref,info)]);continue}
  const key=[s,w,t,z].join('\0');
  if(t.includes('sandhi')||seen.has(key))continue;
  seen.add(key);f.push([s,w,t,z,era(s,z),l==='sa'?dev(w):l==='gr'?short(w):w])
 }
 for(let [,[,w,t,,,orig]] of ex.rv){
  const key=[w,t,orig].join('\0');
  if(seen.has(key)||!/\b(sg|du|pl)\b/.test(t)||!/\b(1|2|3|nom|gen|voc|dat|acc|loc|abl|ins)\b/.test(t)||orig.startsWith('√')&&!/\b[123]\b/.test(t))continue;
  seen.add(key);f.push(['rv',w,t,orig,'Vedic',dev(w)])
 }
 return {h,l,dev:l==='sa'?dev(h):'',d,f,x:ex.rows,count:ex.count,preferred:R.codes[h]||'',...links,dcc:l==='gr'?R.dcc[h]:null,verbs:verbs.map(x=>x[1])}
}

async function isForm(w){
 const p=page('forms',w);
 return p<I.forms.length&&(await get('forms'+p)).includes(w)
}
async function split(q,l,raw){
 q=q.replace(/[’᾽ʼ]/g,"'").replace(/^[.,;·। ]+|[.,;·। ]+$/g,'');
 const words=q.split(/\s+/),out=[];
 if(l==='gr'){
  for(const w of words)for(const [key,pair] of Object.entries(R.cr))if(fold(key)===fold(w))out.push([...pair,'融合 crasis']);
  if(words.length>1)out.push([...words.map(w=>w.endsWith("'")?R.elide[w.slice(0,-1)]||w:w),'逐詞 · 省音候選']);
  return out
 }
 if(l!=='sa'||q.length>60)return [];
 const x=spell(q,l).replaceAll('’',"'");
 if(words.length>1)out.push([...words,'逐詞']);
 if(x.endsWith('ṃ')&&await isForm(x.slice(0,-1)+'m'))out.push([x.slice(0,-1)+'m','詞末 anusvāra 可能對應 -m']);
 const found=await rows('split',fold(x)),uniqueParts=new Set(out.map(a=>a.slice(0,-1).join(' ')));
 for(const [,w,parts,loc] of found.slice(0,25)){
  if(uniqueParts.has(parts))continue;
  uniqueParts.add(parts);
  const [ref,where]=await passage(loc);
  out.push([...parts.split(' '),'DCS · '+[w,ref,where].join(' · ')]);
  if(out.length>=5)break
 }
 const pairs=new Map(),bound=s=>s.trim().replace(/[sr]$/,'ḥ');
 for(const [a,b,c] of R.rules)for(const mid of unique([c,c.replaceAll(' ','')])){
  if(!mid)continue;
  for(let i=x.indexOf(mid);i>=0;i=x.indexOf(mid,i+1)){
   const left=bound(x.slice(0,i)+a),right=(b+x.slice(i+mid.length)).trim();
   if(!left||!right||(left+right).includes(' ')||(!/[ ']/.test(x)&&(i===0||Math.min(left.length,right.length)<2)))continue;
   const k=left+' '+right;if(!pairs.has(k))pairs.set(k,[left,right,a+' + '+b+' → '+c])
  }
 }
 const candidates=[...pairs.values()];
 const ok=await all(candidates.map(async ([a,b])=>await isForm(a)&&await isForm(b)));
 out.push(...candidates.filter((_,i)=>ok[i]));
 if(!out.length&&words.length===1&&x.length>5&&x.length<24){
  const stems=await get('stems');
  for(let i=2;i<x.length-1;i++)if(stems.includes(x.slice(0,i))&&await isForm(x.slice(i)))out.push([x.slice(0,i),x.slice(i),'可能的複合詞界線'])
 }
 return out.slice(0,8)
}
async function search({q='',lang='auto',probe=false,quick=false},ed,info,parts=true){
 q=nfc(q.trim()).slice(0,160);
 const l=['sa','gr','pie'].includes(lang)?lang:/^\*|[₁₂₃ʰʷ]/.test(q)?'pie':/[\u0370-\u03ff\u1f00-\u1fff]/.test(q)?'gr':'sa';
 if(l==='gr'&&q==='δίδομεν')return (await get('start'+ed))[0];
 if(l==='gr'&&/^μεν[\s.…·,–—]+δε$/.test(fold(q)))return {...await search({q:'μέν'},ed,info),parts:[['μέν','δέ','呼應詞組 · 一方面…另一方面…']]};
 const raw=spell(q,l),key=fold(raw),hits=new Map(),needle=exact(raw,l);
 if(!key)return {hits:[],parts:[],lang:l,q:raw};
 const [cats,records,related,segments]=await all([rows('c'+l,key,!probe&&!quick&&key.length>=3),rows('q'+l,key),l==='pie'||probe||quick?[]:get('related'+ed+l),parts&&!probe&&!quick?split(q,l,raw):[]]);
 function add(h,w,t,id,score,z){
  if(!h||!info.sources[id])return;
  if(!hits.has(h))hits.set(h,[l,h,-1000,'',[],[],l==='sa'?dev(h):'']);
  const y=hits.get(h);y[2]=Math.max(y[2],score);if(!y[5].includes(id))y[5].push(id);
  const period=era(id,z);
  if(t&&y[4].length<28&&!y[4].some(x=>x[0]===w&&x[1]===t&&x[2]===id&&x[3]===period))y[4].push([w,t,id,period])
 }
 for(const [k,id,h] of cats)if(k===key)add(h,'','',id,exact(h,l)===needle?118:49);
 const counts={};
 for(let [,id,h,w,t,z] of records){
  const bucket=id+String(z===1);
  if((counts[bucket]=(counts[bucket]||0)+1)>450)continue;
  if(id==='uni'&&!/\b(nom|gen|dat|acc|voc)\b/.test(t))continue;
  if(!t&&z===1)t='text';
  const same=exact(w,l)===needle,person=/\b[123]\b/.test(t);
  let score=same?100:40;
  if(t.includes('sandhi'))score-=3;
  if(['rv','ud','pc','dx'].includes(id))score-=7;
  if(['nom','dn','gl'].includes(id))score-=10;
  if(R.dia.includes(era(id,z).toLowerCase()))score-=18;
  if(person)score+=6;
  if(/caus|intens|des/.test(t))score-=3;
  if(same&&['sh','vy'].includes(id)&&!/part|iic|sandhi/.test(t))score+=17;
  if(id==='vy'&&R.codes[h]===String(z).split(' ')[0])score+=2;
  if(['rg','rs'].includes(id)&&score>=100)score+=32;
  if(['gi','wg'].includes(id)&&person&&score>=100)score+=9;
  if(id==='sh'&&/\bnom\b/.test(t)&&score>=100)score+=5;
  add(h,w,t,id,score,z)
 }
 if(l==='sa'&&raw.endsWith('ṃ')&&parts){
  const alt=raw.slice(0,-1)+'m';
  for(const [,h,score,,forms] of (await search({q:alt,lang:l,quick},ed,info,false)).hits)if(score>=100)for(const [w,t,id] of forms)if(w===alt)add(h,w,t,id,score-3)
 }
 if(!quick&&!probe&&hits.size<5){
  const n={};
  // A one-letter prefix can have tens of thousands of descendants.
  // Keep suggestions local to the first matching directory block.
  let suggestions=cats;
  if(key.length<3){
   const p=page('c'+l,key);
   if(p<I['c'+l].length)suggestions=(await get('c'+l+p)).filter(a=>a[0].startsWith(key))
  }
  for(const [,id,h] of suggestions)if((n[id]=(n[id]||0)+1)<=7)add(h,'','',id,2-Math.min(h.length,30))
 }
 for(const y of hits.values()){
  const h=y[1];if(q.startsWith('√')&&h===raw&&y[5].includes('vy'))y[2]+=38;
  y[2]+=(h===raw&&R.codes[h]?15:0)+(R.popular.includes(h)?6:0)+Math.min(4,y[5].length);
  const order=([w,t,id,period])=>8*(exact(w,l)!==needle)+4*R.dia.includes(period.toLowerCase())+2*t.includes('part')+['ud','rv'].includes(id);
  y[4].sort((a,b)=>order(a)-order(b));y[4]=y[4].slice(0,10)
 }
 const ranked=[...hits.values()].sort((a,b)=>b[2]-a[2]).slice(0,44);
 await all(ranked.map(async y=>{
  const h=y[1],keyH=fold(h),g=(keyH===key||(!probe&&!quick&&key.length>=3&&keyH.startsWith(key)))?cats:probe||quick?[]:await rows('c'+l,keyH);
  const prio=l==='gr'?['wg','lsj']:l==='sa'?['ws','dc','mw','vy','sh']:['ed','ie','wp'];
  for(let id of prio){const v=info.sources[id]&&g.find(a=>a[1]===id&&a[2]===h&&a[3]);if(v){y[3]=v[3];break}}
  const base=info.bridges.find(a=>a[{gr:0,sa:1,pie:2}[l]]===h)?.[3];if(base)y[3]=base+'　'+y[3];
  if(l==='gr'&&R.dcc[h])y[3]=R.dcc[h][1]
 }));
 if(l==='gr'&&R.dcc[raw]&&!hits.has(raw)){ranked.push([l,raw,98,R.dcc[raw][1],[],[],'']);ranked.sort((a,b)=>b[2]-a[2])}
 if(probe)return {hits:ranked,common:l==='gr'?ranked.filter(y=>R.dcc[y[1]]).map(y=>y[1]):[]};
 return {hits:ranked,parts:segments,lang:l,q:raw,related:relatedFor(related,key,raw,l)}
}

// Books use contiguous source IDs. The compact per-volume directory contains
// spelling, normalized search key, parent ID and separate Base19/NC22 flags.
const offsetOf=o=>Math.max(0,Number.parseInt(o.offset,10)||0);
async function item(k,i){return (await rows('b'+k,i))[0]}
async function book(o){
 const k=o.book,dir=await get('i'+k),id=+o.id||0,h=id?dir[id-1]?.[0]:o.h;
 if(!h)return {h:'',items:[]};
 const ids=[],target=fold(h);let near;
 dir.forEach(([head,key],i)=>{if(head===h)ids.push(i+1);else if(!near&&key===target)near=head});
 if(!ids.length)return {h,items:[],near};
 const start=id?Math.floor(ids.indexOf(id)/40)*40:0;
 const neighbor=(i,step)=>{for(i+=step;i>0&&i<=dir.length;i+=step)if(dir[i-1][0]!==h)return [i,dir[i-1][0]];return null};
 return {h,book:k,n:ids.length,start,prev:ids[start-40],next:ids[start+40],nearby:[neighbor(id||ids[0],-1),neighbor(id||ids.at(-1),1)],items:await all(ids.slice(start,start+40).map(async i=>(await item(k,i))[1]))}
}
const keytext=s=>fold(s.replaceAll('ϕ','φ').replaceAll('ϑ','θ').replaceAll('ϐ','β'));
async function matches(k,tokens,mode){
 const field={text:0,meaning:1,cite:2}[mode];
 const postings=await all(tokens.map(async word=>{
  const groups=await rows('f'+k,word),m=new Map();
  for(const [,pairs] of groups){
   let id=0;
   for(let i=0;i<pairs.length;i+=2){
    id+=pairs[i];const p=pairs[i+1];
    if(p%3===field){if(!m.has(id))m.set(id,[]);m.get(id).push((p-field)/3)}
   }
  }
  return m
 }));
 if(!postings.length)return [];
 const ids=[];
 for(let [id,starts] of postings[0]){
  if(postings.length===1||starts.some(p=>postings.every((m,i)=>m.get(id)?.includes(p+i))))ids.push(id)
 }
 return ids
}
const preferSA={give:'dā',be:'as bhū',become:'bhū',carry:'bhṛ',bear:'bhṛ',take:'grah',see:'dṛś',say:'vac',go:'i gam',hear:'śru',know:'vid',do:'kṛ',stand:'sthā',father:'pitṛ',mother:'mātṛ',brother:'bhrātṛ',daughter:'duhitṛ',horse:'aśva',fire:'agni',water:'udaka',god:'deva',name:'nāman',king:'rājan'};
async function browseOne(k,o,ed){
 const q=(k==='lsj'?nfc(o.q||''):roman(o.q||'')).trim(),mode=o.mode,key=fold(q),off=offsetOf(o);
 const terms=q&&['text','meaning','cite'].includes(mode)?(keytext(q).match(/[\p{L}\p{N}]+/gu)||[]).slice(0,16):[];
 const [dir,candidates]=await all([get('i'+k),terms.length?matches(k,terms,mode):null]);
 const ids=[],head=i=>dir[i-1][0],ck=i=>dir[i-1][1];
 const l=k==='lsj'?'gr':'sa',prefixes=mode==='head'||!mode?Roman.keys(q,l):[];
 const primary=prefixes.length&&Roman.primary(q,l),first=primary&&fold(primary);
 function accept(i){
  const [h,s,parent,bits]=dir[i-1];
  if(mode==='parent'){if(parent!==+q)return}
  else if(!candidates&&prefixes.length){if(!prefixes.some(x=>s.startsWith(x)))return}
  else if(!candidates&&q&&(!s.startsWith(key)||(k!=='lsj'&&key!==q.toLowerCase().replace(/^[ √-]+|[ √-]+$/g,'')&&!h.startsWith(q.replace(/^[ √-]+|[ √-]+$/g,'')))))return;
  const flags={empty:!(bits&1),text:bits&2,body:bits&1,distinct:bits&4,link:(bits&4)&&(bits&(ed==='study'?16:8)),miss:(bits&4)&&!(bits&(ed==='study'?16:8))};
  if(Object.hasOwn(flags,o.flag)&&!flags[o.flag])return;
  ids.push(i)
 }
 if(candidates){
  const english=q.toLowerCase();
  const prefer=new Set(mode==='cite'?[]:k==='lsj'?Object.keys(R.dcc).filter(h=>R.dcc[h][2].split(/[,;(]/).some(t=>t.trim().replace(/^to /,'')===english)):(Object.hasOwn(preferSA,english)?preferSA[english].split(' '):[]));
  candidates.forEach(accept);
  ids.sort((a,b)=>Number(prefer.has(head(b)))-Number(prefer.has(head(a)))||a-b)
 }else{
  for(let i=1;i<=dir.length;i++)accept(i);
  if(q&&mode!=='parent'){
   const priority=i=>{
    if(primary){
     if(head(i)===primary)return 0;
     if(l==='gr'?ck(i)===first:head(i).startsWith(primary))return 1;
     if(l==='gr'&&ck(i).startsWith(first))return 2
    }
    return prefixes.includes(ck(i))?3:4
   };
   ids.sort((a,b)=>priority(a)-priority(b)||(ck(a)<ck(b)?-1:ck(a)>ck(b)?1:a-b))
  }
 }
 const pat=terms.length?new RegExp('(?<![\\p{L}\\p{N}])'+terms.join('[^\\p{L}\\p{N}]+')+'(?![\\p{L}\\p{N}])','u'):null;
 const results=await all(ids.slice(off,off+18).map(async i=>{
  let [,entry,gl,ct,text]=await item(k,i),kind='';
  if(pat){
   if(mode==='cite'||!pat.test(keytext(gl))&&pat.test(keytext(ct))){kind='引文／書證';text=ct}
   else if(pat.test(keytext(gl))){kind='釋義線索';text=gl}
   else kind='正文'
  }else text=gl||text;
  text=text.replace(/^[ √*.-]+|[ √*.-]+$/g,'');
  const hit=pat&&pat.exec(keytext(text)),at=hit?.index,end=at+hit?.[0].length;
  const snip=hit?[(at>47?'…':'')+text.slice(Math.max(0,at-47),at),text.slice(at,end),text.slice(end,end+74)+(text.length>end+74?'…':'')]:[text.slice(0,132),'',''];
  return [i,entry.h,entry.ref,kind,...snip,entry.dev]
 }));
 return {book:k,n:ids.length,rows:results}
}
async function verbs(o,ed){
 const l=o.lang==='sa'?'sa':'gr',s=o.scope||'all',offset=offsetOf(o);
 const q=nfc(l==='sa'?roman(o.q||''):o.q||'').trim(),key=fold(q),data=await get('verbs'+ed+l);
 const num=l==='sa'&&/^\d/.test(key),prefixes=Roman.keys(q,l);
 const primary=Roman.primary(q,l),first=primary&&fold(primary);
 if(!prefixes.length)prefixes.push(key);
 const last=q.toLowerCase().replace(/[%_]/g,'');
 let list=[];
 for(const [,k,rank,code,gn,mask,v,rev] of data){
  if(s==='core'&&!rank||s==='teach'&&!mask.includes('1')||s==='six'&&mask!=='111111')continue;
  if(l==='sa'&&/^\d+$/.test(s)&&gn!==+s||l==='gr'&&/^[1-6][0-3]$/.test(s)&&mask[+s[0]-1]!==s[1])continue;
  const reverse=key&&rev.some(x=>prefixes.includes(x[0]));
  if(key&&(num?!code.startsWith(key):!prefixes.some(x=>k.startsWith(x))&&!reverse&&!String(v.gloss).toLowerCase().includes(last)))continue;
  const head=primary||q.replace(/^√/,'');
  const direct=primary&&(l==='gr'?k===first||rev.some(x=>x[0]===first):rev.some(x=>x[1]===primary));
  const priority=!key||v.h===head?0:direct?1:prefixes.includes(k)?2:reverse?3:4;
  list.push([priority,s==='core'&&l==='gr'?rank:0,v])
 }
 list.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 return {n:list.length,offset,limit:18,rows:list.slice(offset,offset+18).map(x=>x[2])}
}
function relatedFor(related,key,raw,l){
 return related.filter(([k,h,,w])=>k===key&&h!==raw&&(l==='gr'?short(w)===short(raw):plain(w)===plain(raw))).slice(0,30).map(x=>x.slice(1))
}
async function api(name,o,ed){
 if(!editions.has(ed)){
  const readyTask=ready();
  // Optional accelerators run in parallel with the required directories.
  // A missing bundle must never block a normal search.
  const state={quick:null};
  if(!o.building){
   get('quick'+ed).then(data=>{state.quick=data}).catch(()=>{});
   get('map1'+ed).then(data=>{state.map=data}).catch(()=>{});
  }
  const [info,rootAudit,fast]=await all([get('info'+ed),get('guide'+ed),get('fast'+ed),readyTask]);
  editions.set(ed,Object.assign(state,{info,rootAudit,fast}))
 }
 const {info,rootAudit,quick:starter,map}=editions.get(ed);
 if(name==='info')return {...info,rootAudit,glossPairs:Object.values(R.dcc).map(v=>v.slice(1,3))};
 if(name==='supplement'){
  const {lang:l,h}=o;
  const [ex,kin]=await all([examples(o,info,true),relations(l,h,info)]);
  return {count:ex.count,x:ex.rows,families:kin.families}
 }
 if(name==='related'){
  const {lang:l,q}=o,raw=spell(q,l);
  return l==='pie'?[]:relatedFor(await get('related'+ed+l),fold(raw),raw,l)
 }
 if(name==='split')return split(o.q,o.lang);

 if(name==='roots')return get('roots');
 if(name==='prepare'){
  // Only warm small, known tables. A fresh selection consumes the very
  // same in-flight promise. No bulk fallback or UI mutation on a miss.
  if(map)await all(o.heads.slice(0,2).map(([l,h])=>{
   const file=map.heads[l+h];
   return file?get(file).catch(()=>null):null
  }));
  return true
 }
 if(name==='article')return article(o,ed,info);
 if(name==='examples')return examples(o,info);
 if(name==='search'){
  const quick=o.quick&&!/[\s’'᾽ʼ]/.test(o.q.trim())&&!/^\*/.test(o.q);
  const key=(o.lang||'auto')+':'+o.q.trim().normalize();
  if(quick&&starter&&Object.hasOwn(starter,key)){
   const value=starter[key];
   return typeof value==='string'?starter[value]:value
  }
  if(quick&&map){
   const file=map.files[map.queries[key]];
   const bundle=file?await get(file).catch(()=>null):map.hot;
   const item=bundle?.[key];
   const value=typeof item==='string'?bundle[item]:item;
   if(value)return value
  }
  const result=await Roman.lookup({...o,quick},x=>search({...x,quick},ed,info),rootAudit.aliases);
  if(!quick)return result;
  if(!result.hits.length||result.hits[0][2]<14)return o.building?null:api(name,{...o,quick:false},ed);
  if(result.lang==='gr')result.parts=await split(result.q,'gr');
  // Fill glosses for non-headword hits on the choice screen. DCC
  // already handles the core Greek verbs without a dictionary fetch.
  const keys=new Map();
  for(const y of result.hits.slice(0,12)){
   if(y[3]||y[2]<14||y[2]<90&&y[5].every(id=>['dx','att','rv','pc','ud'].includes(id)))continue;
   const [l,h]=y,k=fold(h);
   if(!keys.has(l+k))keys.set(l+k,rows('c'+l,k));
  }
  await all(result.hits.slice(0,12).map(async y=>{
   const [l,h]=y,block=keys.get(l+fold(h));
   if(y[3]||!block)return;
   const rows=await block;
   for(const id of l==='gr'?['wg','lsj']:['ws','dc','mw','vy','sh']){
    const hit=info.sources[id]&&rows.find(x=>x[1]===id&&x[2]===h&&x[3]);
    if(hit){y[3]=hit[3];break}
   }
  }));
  result.deferred=result.lang!=='pie';
  return result
 }
 if(name==='verbs')return verbs(o,ed);
 const allowed=Object.keys(info.books.books);
 if(o.book&&o.book!=='all'&&!allowed.includes(o.book))throw Error('Book unavailable');
 if(name==='book'&&allowed.includes(o.book))return book(o);
 if(name==='browse'){
  const keys=allowed.filter(k=>(!o.book||o.book==='all'||o.book===k)&&(!o.lang||o.lang==='auto'||o.lang===(k==='lsj'?'gr':'sa')));
  return {offset:offsetOf(o),limit:18,books:await all(keys.map(k=>browseOne(k,o,ed)))}
 }
 throw Error('Unknown index')
}
self.onmessage=async({data:{id,name,params,ed}})=>{
 try{self.postMessage({id,value:await api(name,params,ed==='open'?'open':'study')})}
 catch(e){self.postMessage({id,error:'無法讀取查詢資料，請確認網路連線後重試。'})}
};
