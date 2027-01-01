'use strict';
// Optional, reproducible shortcuts. All candidate rankings come from the
// actual lookup worker. The ordinary ordered shards remain authoritative.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),z=require('node:zlib'),crypto=require('node:crypto');
const dir=process.argv[2];
const raw=file=>fs.readFileSync(path.join(dir,file));
const bin=name=>JSON.parse(z.gunzipSync(raw(name+'.bin')));
const ctx=vm.createContext({self:{},Languages:{register(){}},Response,DecompressionStream,setTimeout,console,
 fetch:async file=>new Response(await fs.promises.readFile(path.join(dir,file)))});
for(const f of ['roman','engine','atlas','compare'])vm.runInContext(raw(f+'.js').toString(),ctx);
const run=code=>vm.runInContext(code,ctx);
const gzip=data=>z.gzipSync(JSON.stringify(data),{level:6});
function save(prefix,data){
 const bytes=gzip(data);
 const id=prefix+crypto.createHash('sha256').update(bytes).digest('hex').slice(0,16);
 fs.writeFileSync(path.join(dir,id+'.bin'),bytes);
 return id
}
const editions=['study','open'];
const inverse=table=>Object.fromEntries(Object.entries(table).map(([k,v])=>[v,k]));
const hk=inverse(run('Object.fromEntries([..."AIURMHGJTDNzS"].map(x=>[x,Roman.hk(x)]))'));
Object.assign(hk,{'ṝ':'RR','ḷ':'lR','ḹ':'lRR'});
const mac=inverse(run('Object.fromEntries([..."wertyuiopasdfghjklzxcvbnm"].map(x=>[x,Roman.mac(x)]))'));
const roman=(w,map)=>Array.from(w,c=>map[c]||c).join('');
const plans={};
async function plan(ed){
 const info=await ctx.api('info',{building:true},ed);
 const {entries,patterns}=ctx.buildAtlas(info);
 const roots=info.rootAudit.rows, dcc=Object.keys(bin('rules').dcc);
 const heads={gr:new Set(dcc),sa:new Set(roots.map(x=>x[0]))};
 const priority=new Set();
 for(const [,g,s] of [...entries,...patterns]){
  if(g)heads.gr.add(g);
  if(s){heads.sa.add(s);priority.add(s)}
 }
 const repeats=new Map();
 for(const [h] of roots)repeats.set(h,(repeats.get(h)||0)+1);
 for(const [h,n] of repeats)if(n>=3)priority.add(h);
 const queries=new Map();
 function add(q,l,hot=false){
  if(!q||q.length>32||/[\s’']/.test(q))return;
  const key=q.normalize();
  const slot=queries.get(key)||{langs:new Set(['auto']),hot:false};
  slot.langs.add(l);slot.hot||=hot;queries.set(key,slot)
 }
 for(const h of heads.gr){
  add(h,'gr');add(roman(h.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),mac),'gr')
 }
 function sanskrit(w,hot){
  add(w,'sa',hot);add(roman(w,hk),'sa',hot)
 }
 for(const h of heads.sa){
  const hot=priority.has(h);
  sanskrit(h,hot);
  // Also index long/short final vowel input without treating it as equivalent.
  if(/[iīuū]$/.test(h))sanskrit(h.slice(0,-1)+({i:'ī',ī:'i',u:'ū',ū:'u'})[h.at(-1)],hot)
 }
 for(const [,,form] of roots)if(form)sanskrit(form,false);
 const starter=bin('quick'+ed);
 return {info,heads,queries,starter,fast:bin('fast'+ed),map:{heads:{},queries:{},files:[],hot:{}}}
}
async function tables(){
 const blocks={};
 for(const l of ['sa','gr']){
  const heads=[...new Set(editions.flatMap(ed=>[...plans[ed].heads[l]]))].sort();
  let count=0;
  for(const h of heads){
   const key=l+h;
   if(editions.every(ed=>Object.hasOwn(plans[ed].fast,key)))continue;
   const [data,rv,...verbs]=await Promise.all([ctx.rows('a'+l,h),l==='sa'?ctx.rows('xrv',h):[],...editions.map(ed=>ctx.rows('v'+ed+l,h))]);
   // Keep form order, metadata and Vedic morphology. Quotations stay in
   // the original archives, read on demand after the first table.
   const vedic=rv.map(r=>[r[1],r[2],r[5]]);
   const packs=editions.map((ed,i)=>{
    const sources=plans[ed].info.sources;
    return [data.filter(r=>sources[r[1]]).map(r=>r.slice(1)),vedic,verbs[i].map(r=>r[1])]
   });
   const shared=JSON.stringify(packs[0])===JSON.stringify(packs[1]);
   for(let i=0;i<(shared?1:2);i++){
    const tag=shared?'both':editions[i];
    const b=blocks[tag]||={items:{},size:0};
    const size=Buffer.byteLength(JSON.stringify(packs[i]));
    if(b.size&&b.size+size>195000)flush(tag);
    b.items[key]=packs[i];b.size+=size;
    if(b.size>=195000)flush(tag)
   }
   if(++count%600===0)console.log(l,count)
  }
  for(const tag of Object.keys(blocks))flush(tag)
 }
 function flush(tag){
  const b=blocks[tag];
  if(!b.size)return;
  const id=save('leaf',b.items);
  for(const ed of tag==='both'?editions:[tag])for(const k of Object.keys(b.items))plans[ed].map.heads[k]=id;
  b.items={};b.size=0
 }
}
async function answers(){
 // Cache only exact slices across editions during the offline build.
 const original=ctx.rows, slices=new Map();
 ctx.rows=(t,k,prefix)=>{
  if(prefix||!/^([qc])(sa|gr)$/.test(t))return original(t,k,prefix);
  const key=t+'|'+k;
  if(!slices.has(key))slices.set(key,original(t,k,prefix));
  return slices.get(key)
 };
 const fold=run('fold'), keys=[...new Set(editions.flatMap(ed=>[...plans[ed].queries.keys()]))];
 const sortKey=q=>fold(runHK(q)||q);
 const runHK=run('Roman.hk');
 keys.sort((a,b)=>sortKey(a).localeCompare(sortKey(b),'en'));
 const batch={study:{},open:{}};
 function flush(ed){
  const b=batch[ed],map=plans[ed].map;
  if(!Object.keys(b).length)return;
  const index=map.files.push(save('picks',b))-1;
  for(const k of Object.keys(b))map.queries[k]=index;
  batch[ed]={}
 }
 let n=0;
 for(const q of keys){
  for(const ed of editions){
   const {queries,starter,map}=plans[ed],spec=queries.get(q);
   if(!spec)continue;
   const target=spec.hot?map.hot:batch[ed];
   let auto;
   for(const lang of spec.langs){
    const key=lang+':'+q;
    if(Object.hasOwn(starter,key))continue;
    const result=await ctx.api('search',{q,lang,quick:true,building:true},ed);
    if(!result?.deferred||!result.hits.length)continue;
    const json=JSON.stringify(result);
    target[key]=json===auto?'auto:'+q:result;
    if(lang==='auto')auto=json
   }
   if(Object.keys(batch[ed]).length>=110)flush(ed)
  }
  if(++n%1000===0)console.log('answers',n,keys.length)
 }
 for(const ed of editions)flush(ed);
 ctx.rows=original
}
(async()=>{
 for(const ed of editions)plans[ed]=await plan(ed);
 await tables();
 console.log('tables ready');
 await answers();
 for(const ed of editions){
  const m=plans[ed].map,bytes=gzip(m);
  console.log(ed,'tables',Object.keys(m.heads).length,'preloaded',Object.keys(m.hot).length,'indexed',Object.keys(m.queries).length,'bundles',m.files.length,'directory bytes',bytes.length);
  fs.writeFileSync(path.join(dir,'map1'+ed+'.bin'),bytes)
 }
})();
