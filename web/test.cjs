const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const base=process.argv[2],online=base.startsWith('https://');
const load=async file=>{
 if(online)return fetch(new URL(file,base));
 return new Response(await fs.promises.readFile(path.join(base,file)));
};
const test=async()=>{
 const ctx={self:{},fetch:load,Response,DecompressionStream,setTimeout,console};
 vm.createContext(ctx);
 const engine=fs.readFileSync(path.join(__dirname,'engine.js'),'utf8');
 assert.equal((await (await load('/engine.js')).text())===engine,true,'deployed query code must match local copy');
 vm.runInContext(engine,ctx);
 const get=(name,o={},ed='study')=>ctx.api(name,o,ed);
 const info=await get('info');
 assert.equal(Object.keys(info.sources).length,22);
 assert(!info.sources.mor);
 assert.equal(info.checks.length,190);
 for(const [field,n] of [['form',23333263],['ex',6171188]])assert.equal(Object.values(info.sources).reduce((n,s)=>n+s.at(-1)[field],0),n);
 assert.equal(Object.keys((await get('info',{},'open')).sources).length,19);
 await assert.rejects(get('book',{book:'mw',h:'dā'},'open'));
 console.log('22 layers, Base19 separation, total counts OK');
 const tests=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3])):[['δίδομεν','δίδωμι'],['ἔλαβον','λαμβάνω'],['ददाति','dā'],['*h₁es-','*h₁es-']];
 let failed=[];
 for(const [q,lemma] of tests){
  const a=await get('search',{q});if(a.hits[0]?.[1]!==lemma)failed.push([q,lemma,a.hits[0]?.[1]]);
 }
 console.log('Lookups:',tests.length,'mismatches:',failed);
 for(const [q,lang] of [['λύω','gr'],['καλός','gr'],['deva','sa'],['nara','sa'],['dā','sa'],['*h₁es-','pie']]){
  const a=await get('article',{lang,h:q});
  console.log('article',q,a.f.length,a.d.length,a.x.length,a.b.length);
  assert(a.f.length+a.d.length>0)
 }
 const ud=await get('examples',{lang:'gr',h:'λαμβάνω',source:'ud'});assert(ud.total>0);
 const dx=await get('examples',{lang:'sa',h:'bhū',source:'dx'});assert(dx.total>0);
 console.log('UD',ud.total,'DCS',dx.total);
 assert.equal((await get('verbs',{q:'ददाति',lang:'sa'})).rows[0].code,'03.0010');
 assert.equal((await get('verbs',{lang:'sa'})).n,2229);
 assert.equal((await get('verbs',{lang:'gr'})).n,24677);
 if(!online){
  for(const [q,mode,expected] of [['to give','meaning',[55,223,243]],['father','text',[168,520,760]],['Hdt','cite',[6708,0,0]],['δωρον','text',[40,0,0]]]){
   const x=await get('browse',{mode,q});
   assert.equal(x.books.map(b=>b.n).join(','),expected.join(','),q)
  }
  for(const ed of ['open','study']){
   const stats=await get('info',{},ed);
   for(const [book,counts] of Object.entries(stats.books.books)){
    for(const [flag,field] of [['text','indexed'],['link','link'],['distinct','distinct'],['body','body']]){
     const b=await get('browse',{book,flag},ed);
     assert.equal(b.books[0].n,counts[field],ed+' '+book+' '+flag)
    }
   }
  }
  console.log('phrase, citation, Greek text, directory flags OK')
 }
 const hits=await get('browse',{mode:'text',q:'give'});
 console.log('give',hits.books.map(b=>[b.book,b.n,b.rows[0]?.[1]]));
 assert.equal(hits.books.map(b=>b.rows[0]?.[1]).join(','),'δίδωμι,dā,dā');
 assert((await get('book',{book:'mw',h:'dā'})).items.some(i=>i.m.L==='91212'));
 assert((await get('book',{book:'lsj',h:'λαμβάνω'})).items.length>0);
 assert((await get('book',{book:'dc',h:'dā'})).items.length>0);
 assert((await get('roots')).length>1800);
 for(const q of ['κἀγώ','rāmo ’sti']){
  const parts=(await get('search',{q})).parts;console.log(q,parts.slice(0,3));assert(parts.length>0)
 }
 assert.equal(failed.length,0);
 console.log('PASS');
};
test().catch(e=>{console.error(e);process.exitCode=1});
