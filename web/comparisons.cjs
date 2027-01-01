'use strict';
// Check against the built browser archives, including precomputed articles.
// node web/comparisons.cjs PATH/TO/dist [PATH/TO/REPORT.md]
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=process.argv[2],read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const worker=vm.createContext({self:{},Response,DecompressionStream,setTimeout,console,
 fetch:async file=>new Response(await fs.promises.readFile(path.join(dir,file)))});
for(const f of ['roman','engine'])vm.runInContext(read(f+'.js'),worker);
const ui=vm.createContext({URL,URLSearchParams,history:{},location:{href:'http://localhost/',protocol:'file:',hash:''},
 window:{addEventListener(){}},Worker:class{},MutationObserver:class{observe(){} disconnect(){}},
 document:{addEventListener(){},documentElement:{},getElementById:()=>({setAttribute(){},addEventListener(){}}),
 querySelector:s=>({value:s==='#script'?'roman':'',addEventListener(){}})}});
for(const [,file] of read('index.html').matchAll(/<script defer src="([a-z]+\.js)/g))vm.runInContext(read(file),ui,{filename:file});
const use=s=>vm.runInContext(s,ui);
const metrics=rows=>[...([0,1,2].map(i=>new Set(rows.map(x=>i?x[i]:x[1]+'|'+x[2])).size))];
async function main(){
 const items=[];
 for(const ed of ['study','open']){
  const get=(name,o={})=>worker.api(name,o,ed);
  ui.get=get;ui.meta=await get('info');ui.edition=ed;
  const {direct,entries,patterns,axes}=use('api=get;ed=edition;info=meta;atlas=buildAtlas(info);atlas');
  // Audit both source separation and the actual first screen, independently
  // from the full article and the expanded analysis list.
  const {aliases,rows}=ui.meta.rootAudit;
  assert.equal(rows.length,2229);
  assert.equal(new Set(rows.map(r=>r[1])).size,2229);
  assert.equal(new Set(rows.map(r=>r[0])).size,1797);
  assert.equal(rows.filter(r=>r[3]&1).length,1093);
  assert.equal(rows.filter(r=>r[3]&2).length,ed==='open'?0:1926);
  assert.equal(rows.filter(r=>r[4].length).length,ed==='open'?0:85);
  assert.equal(Object.keys(aliases).length,ed==='open'?2:7);
  assert(!aliases.uch);
  for(const [key,h] of Object.entries(aliases)){
   for(const q of [key,'√'+key]){
    const result=await get('search',{lang:'sa',q,quick:true});
    assert.equal(result.hits[0][1],h,q);
   }
  }
  for(const grade of 'ABCDP'){
   assert.equal((ui.evidenceScale(grade).match(/class="filled"/g)||[]).length,'DCBA'.indexOf(grade)+1)
  }
  const choices=async q=>{
   ui.result=await get('search',{q,quick:true,lang:'auto'});
   return use("hits=result.hits;typed=result.q;lang='auto';headChoices()")
  };
  for(const q of ['εἰμί','εἶμι','ειμι','eimi']){
   const heads=(await choices(q)).map(x=>x.hit[1]);
   assert.equal(heads.length,2,q);assert(heads.includes('εἶμι')&&heads.includes('εἰμί'))
  }
  assert.equal((await choices('ἔλαβον')).length,1);
  const heard=await choices('zrU');
  assert(heard.some(x=>x.root?.[1]==='01.1092'));
  assert(heard.some(x=>x.hit[1]==='śru'&&x.all));
  const bhavati=await choices('bhavati');
  for(const c of ['01.0001','10.0382']){
   const item=bhavati.find(x=>x.root?.[1]===c);
   assert(item);
   assert.equal(ui.choiceParses(item.hit[4],item.root).join('/'),'現在 直說 主動 3 單')
  }
  const eimi=await choices('εἰμί');
  assert.equal(ui.choiceParses(eimi[0].hit[4]).length,1);
  assert.equal(ui.choiceParses(eimi[0].hit[4])[0],'現在 直說 主動 1 單');
  if(ed==='study'){
   assert((await choices('uch')).some(x=>x.via&&x.root[1]==='01.0244'));
   assert((await choices('andh')).some(x=>x.via&&x.root[1]==='10.0471'))
  }
  for(const h of ['pracch','mlecch']){
   const opts={lang:'sa',h},a=await get('article',{...opts,quick:true}),b=await get('article',opts);
   const extra=await get('supplement',opts);
   for(const k of ['d','f','verbs'])assert.deepEqual(a[k],b[k],h+' '+k);
   for(const k of ['x','count','families'])assert.deepEqual(extra[k],b[k],h+' '+k)
  }
  assert((await get('search',{q:'κἀγώ',quick:true})).parts.length);
  assert((await get('search',{q:'rāmo ’sti',quick:true})).parts.length);
  console.log(ed,'selection, root audit, grade bars, Vedic rows and deferred sources OK');
  const families=use('bilingualFamilies');
  assert.equal(families.length,816);
  for(const [p,g,s] of families)for(const side of [g,s]){
   assert(side.length);assert(side.every(([h,wp,refs])=>h&&(wp||refs.length)),p)
  }
  const selectable=families.filter(r=>r[1].some(x=>x[3])&&r[2].some(x=>x[3]));
  assert.equal(selectable.length,774);
  for(const [p,g,s] of selectable){
   const pair=ui.candidatePair(p,g.find(x=>x[3])[0],s.find(x=>x[3])[0]);
   assert(pair[10]==='D'&&pair[11].length>=2);
  }
  assert.equal(ui.candidatePair('*ph₂tḗr','πατήρ','pracch'),undefined);
  assert.equal(metrics(patterns)[0],247);assert.equal(metrics([...direct,...patterns])[0],331);
  const nums=Object.fromEntries(['A','B','C'].map(k=>[k,direct.filter(v=>v[10]===k).length]));
  assert.deepEqual(nums,{A:48,B:64,C:3});
  console.log(ed,nums,'pairs/gr/sa',metrics(direct),'with old parallels',metrics(entries),'patterns',axes.length,patterns.length,metrics(patterns));
  console.log('unique total with patterns',metrics([...direct,...patterns]),'shared combinations',metrics(patterns)[0]+direct.length-metrics([...direct,...patterns])[0]);
  assert.equal(direct.length,115);assert.equal(metrics(direct)[0],direct.length);
  assert.equal(direct.flatMap(x=>x[12]).length,47);
  assert.equal(axes.length,17);
  assert.equal(use("bookHead('mw','pracch')"),'prach');
  assert.equal(use("bookHead('dc','prach')"),'pracch');
  assert.match(use('atlasTotals()'),/115/);
  for(const q of ['prach','√prach','pracch','pṛcchati','pRcchati','पृच्छति','प्रछ्','aprākṣīt']){
   const hit=(await get('search',{q,lang:'sa'})).hits[0];assert.equal(hit[1],'pracch',q);
   const a=await ui.panel('sa',hit[1],hit[7]||q);
   assert.equal(a.groups[0].code,'06.0149',q);assert.equal(a.groups[0].cells['3-sg'][0][1],q==='aprākṣīt'?q:'pṛcchati',q);
   assert.equal(a.b[0][10],'P')
  }
  const orig=await ui.panel('sa','pā','pā');
  assert.equal(orig.groups[0].code,'01.1074');
  orig.i=orig.groups.findIndex(b=>b.code==='02.0051'&&b.type==='verb');ui.resolveHomonym(orig);assert.equal(orig.b.length,0);
  const ps=new Map(),warnings=[];
  async function article(l,h){
   if(!ps.has(h)){
    const a=await ui.panel(l,h,h);ui.resolveHomonym(a);
    assert(a.d.length||a.f.length,l+' '+h+' missing');
    const best=ui.compareSearch(await get('search',{q:h,lang:l}),h,l).hits[0];
    if(!best||best[1]!==h)warnings.push([h,best?.[1]]);
    ps.set(h,a)
   }
   return ps.get(h)
  }
  let forms=0;
  for(const r of [...entries,...patterns]){
   const [p,g,s,la,label,id,kind,note,url,t,grade,refs,raw,literature]=r;
   assert(!/[一-鿿]/.test(use('Languages').english(note)),note);
   assert(note&&grade&&refs.length&&refs.every(([u,v])=>v&&u.startsWith('https://')),g);
   assert.equal(grade==='P',!p);
   const gr=await article('gr',g),sa=await article('sa',s);
   if(p){
    assert(gr.b.includes(r)&&sa.b.includes(r),g+' / '+s+' missing reverse link');
    assert(ui.linksFor('pie',p).includes(r));
    const viaRoot=ui.compareSearch(await get('search',{q:p,lang:'pie'}),p,'pie');
    assert.equal(viaRoot.hits[0][1],p);
    if(gr.groups.length&&sa.groups.length)forms++;
    else assert(use('uninflected.gr').includes(g)||use('uninflected.sa').includes(s),g);
    if(ed==='study')items.push([g,s,grade,p,label,note,raw.map(([n,w])=>n+' '+w).join(' · '),refs.map(([u,t])=>'['+t+']('+u+')').join(' · '),literature.map(([id,b])=>id+' '+b).join(' / ')]);
   }
  }
  for(const a of ps.values()){
   const [zh,,en]=ui.entryGloss(a,a.groups[a.i]);
   assert.match(zh,/[一-鿿]/,a.h+' Chinese gloss');
   assert.doesNotMatch(en||use('Languages').english(zh),/[一-鿿]/,a.h+' English gloss')
  }
  console.log(ed,'bilingual default glosses',ps.size);
  assert.equal(forms,104);assert.equal(warnings.length,0,JSON.stringify(warnings));
  console.log('both have groups',forms,'top hit differs',JSON.stringify(warnings));
  console.log('family spellings',[1,2].map(i=>new Set(families.flatMap(r=>r[i].map(v=>v[0]))).size));
  const root=await ui.panel('pie','*yugóm','*yugóm');assert(root.b.some(([p,g])=>g==='ζυγόν'));
  assert.equal((await ui.panel('sa','div','div')).groups[0].type,'decl');
  const a=await ui.panel('gr','ἵππος','ἵππος');
  assert.equal(a.b[0][2],'aśva')
 }
 if(process.argv[3]){
  const lines=items.map(row=>'| '+row.map(x=>x.replaceAll('|','\\|')).join(' | ')+' |');
  fs.writeFileSync(process.argv[3],readReportHeader()+'\n'+lines.join('\n')+'\n')
 }
}
function readReportHeader(){return fs.readFileSync(path.join(__dirname,'comparison-intro.md'),'utf8').trimEnd()}
main().catch(e=>{console.error(e);process.exitCode=1});
