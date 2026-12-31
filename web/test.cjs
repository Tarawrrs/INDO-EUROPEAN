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
 const roman=fs.readFileSync(path.join(__dirname,'../site/roman.js'),'utf8');
 assert.equal((await (await load('/roman.js')).text())===roman,true,'deployed transcription rules');
 vm.runInContext(roman,ctx);
 vm.runInContext(engine,ctx);
 const get=(name,o={},ed='study')=>ctx.api(name,o,ed);
 const info=await get('info');
 assert.equal(Object.keys(info.sources).length,22);
 assert(!info.sources.mor);
 assert(info.glossPairs.some(([zh,en])=>zh.includes('給予')&&en.includes('give')),'DCC English glosses');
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
 const keyboard=vm.runInContext('Roman',ctx);
 assert.equal(keyboard.mac('wertyuiopasdfghjklzxcvbnm'),'ςερτυθιοπασδφγηξκλζχψωβνμ');
 assert.equal(keyboard.mac('UVJCX'),'ΘΩΞΨΧ');
 for(const [keys,spelling] of [['AIURRR','āīūṝṛ'],['lRlRR','ḷḹ'],['MH','ṃḥ'],['GJTDN','ṅñṭḍṇ'],['ThDh','ṭhḍh'],['zSs','śṣs'],['bhU','bhū'],['kRSNa','kṛṣṇa']])assert.equal(keyboard.hk(keys),spelling,keys);
 const romanCases=[
  ['u','θ'],['v','ω'],['ueow','θεός'],['anurvpow','ἄνθρωπος'],['didvmi','δίδωμι'],
  ['dadAti','dā','dadāti'],['kRSNa','kṛṣṇa'],['ziva','śiva'],['rAmaH','rāma','rāmaḥ'],
  ['didomi','δίδωμι'],['elabon','λαμβάνω','ἔλαβον'],['dadati','dā','dadati'],
  ['dadaati','dā','dadāti'],['krishna','kṛṣṇa'],['bhavati','bhū','bhavati'],
  ...(online?[]:[
   ['j','ξ'],['w','ς'],['x','χ'],['c','ψ'],['h','η'],['y','υ'],['cyxh','ψυχή'],
   ['jenow','ξένος'],['xairv','χαίρω'],['tiuhmi','τίθημι'],['exv','ἔχω'],
   ['logow','λόγος'],['pathr','πατήρ'],['pater','πατήρ','πάτερ'],['e-imi','εἶμι'],
   ["e'im;i",'εἰμί'],['/elabon','λαμβάνω','ἔλαβον'],['d;idvmi','δίδωμι'],
   ['A','ā'],['U','ū'],['R','ṛ'],['S','ṣ'],['dA','dā'],['bhU','bhū'],
   ['jJAna','jñāna'],['rAmaM','rāma','rāmaṃ'],['kR','kṛ'],['saMskRtam','saṃskṛta','saṃskṛtam'],
   ['zAnti','śānti'],['zrI','śrī'],['paThati','paṭh','paṭhati'],['aSTa','aṣṭa'],
   ['DIDOMEN','δίδωμι','δίδομεν'],['didōmi','δίδωμι'],['anthropos','ἄνθρωπος'],
   ['patros','πατήρ','πατρός'],['logos','λόγος'],['ferv','φέρω'],['kai','καί'],
   ['agathos','ἀγαθός'],['lyv','λύω'],['luo','λύω'],['angelos','ἄγγελος'],
   ['hippos','ἵππος'],['grapho','γράφω'],['psyche','ψυχή'],['shiva','śiva'],
   ['shanti','śānti'],['ashva','aśva'],['raama','rāma'],['gacchati','gam','gacchati'],
   ['bharati','bhṛ','bharati'],['agniH','agni','agniḥ'],['pitR','pitṛ'],['rigveda','ṛgveda']
  ])
 ];
 for(const [q,head,form=head] of romanCases){
  const a=await get('search',{q,lang:'auto'});
  assert.equal(a.hits[0]?.[1],head,q);
  assert.equal(a.hits[0]?.[7],form,q+' spelling');
  assert.equal(a.q,form,q+' selected form');
 }
 for(const [q,method] of [['didvmi','mac'],['dadAti','hk'],['didomi','fallback'],['krishna','fallback']]){
  assert.equal((await get('search',{q})).hits[0][8],method,q);
 }
 if(!online){
  for(const [q,lang,h] of [['phero','gr','φέρω'],['lyo','gr','λύω'],['pitr','sa','pitṛ'],['agnih','sa','agni'],['U','gr','Θ'],['u','sa','u']]){
   const a=await get('search',{q,lang});
   assert(a.hits.some(x=>x[1]===h),q+' alternative');
  }
  assert.equal((await get('search',{q:'√dA'})).hits[0][1],'dā');
  assert((await get('search',{q:'rAmo ’sti'})).parts.some(p=>p[0]==='rāmaḥ'&&p[1]==='asti'));
 }
 const eimi=await get('search',{q:'eimi'});
 assert(['εἰμί','εἶμι'].every(h=>eimi.hits.some(x=>x[1]===h)));
 const both=await get('search',{q:'esti'});
 assert(['gr','sa'].every(l=>both.hits.some(x=>x[0]===l)));
 for(const lang of ['sa','gr']){
  const a=await get('search',{q:'esti',lang});
  assert(a.hits.length&&a.hits.every(h=>h[0]===lang));
 }
 for(const [q,h] of [['didvmi','δίδωμι'],['dadAti','dā']]){
  const a=await get('search',{q},'open');
  assert.equal(a.hits[0][1],h);
  assert(!a.hits.some(x=>x[5].some(id=>['mw','nom','ud','mor'].includes(id))));
 }
 assert.equal((await get('verbs',{lang:'gr',q:'elabon'})).rows[0].h,'λαμβάνω');
 assert.equal((await get('verbs',{lang:'sa',q:'dadati'})).rows[0].code,'03.0010');
 assert.equal((await get('verbs',{lang:'gr',q:'lambanv'})).rows[0].h,'λαμβάνω');
 assert.equal((await get('verbs',{lang:'sa',q:'dadAti'})).rows[0].code,'03.0010');
 for(const [q,book,h] of [['didvmi','lsj','δίδωμι'],['kRSNa','mw','kṛṣṇa'],['ziva','dc','śiva'],['logos','lsj','λόγος'],['krishna','mw','kṛṣṇa'],['shanti','dc','śānti']]){
  const a=await get('browse',{q,book,mode:'head'});
  assert.equal(a.books[0].rows[0][1],h);
 }
 console.log('Keyboard searches:',romanCases.length,'forms, ambiguous readings, language filters, both editions, verb & headword indices OK');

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
