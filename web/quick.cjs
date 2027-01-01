'use strict';
// Materialize high-use query results with the same worker, normalization,
// edition filters and ranking as a cache miss. No personal query logs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),z=require('node:zlib');
const dir=process.argv[2];
const bin=k=>JSON.parse(z.gunzipSync(fs.readFileSync(path.join(dir,k+'.bin'))));
const ctx=vm.createContext({self:{},Response,DecompressionStream,setTimeout,console,
 fetch:async file=>new Response(await fs.promises.readFile(path.join(dir,file)))});
for(const f of ['roman','engine'])vm.runInContext(fs.readFileSync(path.join(dir,f+'.js'),'utf8'),ctx);
async function build(ed){
 const info=await ctx.api('info',{building:true},ed);
 const {dcc,popular}=bin('rules');
 const pool=new Set();
 const include=q=>{if(q&&q.length<=32&&!/[\s’']/.test(q))pool.add(q)};
 for(const q of Object.keys(dcc))include(q);
 for(const q of popular)include(q);
 for(const [q,,valid] of JSON.parse(fs.readFileSync(path.join(dir,'../INDO-EUROPEAN-NC22/data',ed,'lookups.json'),'utf8')))if(valid)include(q);
 for(const [,,rank,,,,v] of bin('verbs'+ed+'gr')){
  if(rank)include(v.forms[2]?.[0]?.[0])
 }
 for(const [,,rank,,,,v] of bin('verbs'+ed+'sa')){
  if(!rank&&!Object.values(info.rootAudit.aliases).includes(v.h))continue;
  include(v.h);
  for(const [w] of v.forms[0])include(w)
 }
 for(const q of Object.keys(info.rootAudit.aliases))include(q);
 const data=Object.create(null);
 for(const q of [...pool].sort()){
  const l=/[Ͱ-Ͽἀ-῿]/.test(q)?'gr':q.startsWith('*')?'pie':'sa';
  const result=await ctx.api('search',{q,lang:'auto',quick:true},ed);
  if(!result.deferred||result.hits.length>14||result.hits[0]?.[2]<14)continue;
  data['auto:'+q]=result;
  // Greek script unambiguously selects the Greek index. For Latin input,
  // verify the language-filtered path separately before sharing records.
  if(l==='gr')data['gr:'+q]='auto:'+q;
  else if(l==='sa'){
   const single=await ctx.api('search',{q,lang:l,quick:true},ed);
   data['sa:'+q]=JSON.stringify(single)===JSON.stringify(result)?'auto:'+q:single
  }
 }
 const bytes=z.gzipSync(JSON.stringify(data),{level:8});
 if(bytes.length>160*1024)throw Error('Reduce starter index size before publishing');
 fs.writeFileSync(path.join(dir,'quick'+ed+'.bin'),bytes);
 console.log(ed, Object.keys(data).filter(x=>x.startsWith('auto:')).length,'queries',bytes.length,'bytes')
}
(async()=>{for(const ed of ['open','study'])await build(ed)})();
