'use strict';
// Compare actual worker outputs with and without optional files. Never
// compare warm results against another copy of the same precomputed data.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=process.argv[2];
function worker(drop=false){
 const requests=[];
 const ctx=vm.createContext({self:{},Response,DecompressionStream,setTimeout,console,
  fetch:async file=>{
   requests.push(file);
   if(drop&&/^\/(leaf|picks)/.test(file))return new Response(null,{status:404});
   return new Response(await fs.promises.readFile(path.join(dir,file)))
  }});
 for(const f of ['roman','engine'])vm.runInContext(fs.readFileSync(path.join(dir,f+'.js'),'utf8'),ctx);
 return {ctx,requests}
}
const same=(a,b,what)=>assert.ok(JSON.stringify(a)===JSON.stringify(b),what);
async function verify(ed){
 const {ctx,requests}=worker(),base=worker().ctx,failed=worker(true).ctx;
 const info=await ctx.api('info',{},ed);
 await Promise.all([base.api('info',{building:true},ed),failed.api('info',{},ed)]);
 const map=await ctx.get('map1'+ed),fast=await ctx.get('fast'+ed);
 await Promise.all([ctx.get('quick'+ed),failed.get('quick'+ed),failed.get('map1'+ed)]);
 for(const [h] of info.rootAudit.rows)assert.ok(map.heads['sa'+h]||Number.isInteger(fast['sa'+h]),h);
 for(const q of ['zrU','vRt','zru','kSipyati','śṛṇoti','ṛ','vṛt','vṛtā','didvmi','ἔλαβον','κλύω','prach','eimi']){
  for(const lang of ['auto',/[ἀ-῾α-ω]/.test(q)?'gr':'sa']){
   const opts={q,lang,quick:true};requests.length=0;
   const result=await ctx.api('search',opts,ed);
   if(q==='zrU'||q==='vRt')assert.equal(requests.length,0,q);
   const ordinary=await base.api('search',opts,ed);
   same(result,ordinary,ed+' '+lang+' '+q);
   if(q==='kSipyati')same(await failed.api('search',opts,ed),ordinary,'missing choices')
  }
 }
 const heads=[['sa','śru'],['gr','κλύω'],['sa','vṛt'],['sa','kṣip'],['gr','ζεύγνυμι'],['sa','pā'],['sa','dā']];
 for(const [lang,h] of heads){
  const opts={lang,h,quick:true};
  const ordinary=await base.api('article',opts,ed);
  requests.length=0;
  const warm=ctx.api('prepare',{heads:[[lang,h]]},ed);
  const table=await ctx.api('article',opts,ed);
  await warm;
  assert.ok(requests.length<=1,h+' requests '+requests);
  same(table,ordinary,h);
  same(await failed.api('article',opts,ed),ordinary,'missing table '+h);
  console.log(ed,h,table.f.length,'forms',requests.length,'request(s)')
 }
 const ids=new Set(Object.values(map.heads));
 for(const id of ids){
  const pack=await ctx.get(id);
  for(const [key,[rows]] of Object.entries(pack)){
   assert.equal(map.heads[key],id);
   for(const [s] of rows)if(!Object.hasOwn(info.sources,s))throw Error(ed+' '+key+' '+s)
  }
 }
 for(const id of [...map.files,null]){
  const pack=id?await ctx.get(id):map.hot;
  for(const [key,ref] of Object.entries(pack)){
   const result=typeof ref==='string'?pack[ref]:ref;
   assert.ok(result?.deferred&&result.hits.length,key);
   if(id)assert.equal(map.files[map.queries[key]],id,key);
   for(const hit of result.hits)for(const s of hit[5])assert.ok(Object.hasOwn(info.sources,s),key+' '+s)
  }
 }
 console.log(ed,'verified',ids.size,'table files and',map.files.length,'choice files')
}
(async()=>{for(const ed of ['study','open'])await verify(ed)})();
