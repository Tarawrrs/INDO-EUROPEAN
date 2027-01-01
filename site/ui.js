'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const E=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const ext=(u,t)=>`<a href="${E(u)}" target="_blank" rel="noopener noreferrer" style="overflow-wrap:anywhere">${E(t)}\u00A0↗</a>`;
const jump=(q,txt=q,l='auto')=>`<button type="button" class="linkword" data-q="${E(q)}" data-l="${l}">${E(txt)}</button>`;
const opt=(v,t,a=false)=>`<option value="${E(v)}" ${a?'selected':''}>${E(t)}</option>`;
const uniq=a=>[...new Set(a)],fmt=n=>Number(n).toLocaleString('en-US');
const names={gr:'古希臘語',sa:'梵語',pie:'原始印歐語'};

let info,ed='study',route='read',query='δίδομεν',lang='auto',hits=[],parts=[],panels=[],picked='',focus=0,queryID=0,rootRows=[],pinned=false,rel=null,rootFilter='',rootMode='',rootPage=0;
let modalOpener=null,scrollTimer=null,delayedLookup=false;
// Reuse the last query when following a choice or navigating back. Do
// not keep a history of the user's input or share results across editions.
let recentSearch=null,lookupStart=0;
function timeResult(token,name){
 if(!lookupStart)return;
 const t=lookupStart;
 lookupStart=0;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(token!==queryID)return;
  let label=$('#lookup-time');
  if(!label){label=document.createElement('span');label.id='lookup-time';$('#foot').after(label)}
  label.textContent=name+' · '+Math.round(performance.now()-t)+' ms';
 }))
}

function lookupWord(q,l){
 const k=JSON.stringify([ed,l,q]);
 if(recentSearch?.k!==k){
  const task=api('search',{q,lang:l,quick:true});
  recentSearch={k,task};
  task.catch(()=>{if(recentSearch?.task===task)recentSearch=null})
 }
 return recentSearch.task.then(v=>({...v,hits:v.hits.slice()}))
}

const modal=$('#modal');
if('scrollRestoration' in history)history.scrollRestoration='manual';

async function api(name,params={}){
 if(name==='search')return Roman.lookup(params,p=>api('nativeSearch',p),info?.rootAudit?.aliases);
 if(name==='nativeSearch')name='search';
 if(name==='verbs'||name==='browse'&&(!params.mode||params.mode==='head')){
  for(const l of name==='verbs'?[params.lang]:['gr','sa']){
   const spellings=Roman.keys((params.q||'').trim(),l);
   if(spellings.length)params={...params,['keys_'+l]:spellings.join('|'),['first_'+l]:Roman.primary(params.q.trim(),l)};
  }
 }
 let r=await fetch('/api/'+name+'?'+new URLSearchParams({edition:ed,...params}));
 if(!r.ok)throw Error('查詢未完成，請核對本機資料版本。');
 return await r.json()
}
function src(id){return info.sources[id]?.[1]||id}
function source(id,name){return ext(info.sources[id][3],name||src(id))}
function script(l,rom,dev){
 let x=$('#script').value;
 if(l==='sa'){
  if(!dev||x==='roman')return E(rom);
  const nagari=`<span class="dev" lang="sa">${E(dev)}</span>`;
  return x==='both'?`<span lang="sa-Latn">${E(rom)}</span>`+nagari:nagari
 }
 if(l==='gr')return E($('#length').checked?rom:ulen(rom));
 return E(rom)
}
const word=(a,row)=>script(a.l,row[1],row[5]);
const widget=(label,cls,html)=>`<span class="folio-select"><select aria-label="${label}" class="${cls}">${html}</select></span>`;
function current(){
 const a=location.hash.slice(1).split('?'),s=new URLSearchParams(a[1]);return {key:a[0],s}
}

/* ===== Stable History State Persistence (G2 / D1 / D2 / S2 / C4 / E1) ===== */
function buildHistoryState(){
 const base={
  ieState:true,
  hash:location.hash,
  route,
  ed,
  scrollY:Math.round(window.scrollY)
 };
 if(route==='read'&&panels.length){
  if(sheet!=='morph')saveCurrentBookScroll();
  Object.assign(base,{
   query,typed,lang,sheet,originalSide,bookSide,focus,picked,pinned,rel,
   panelSpecs:panels.map(p=>({l:p.l,h:p.h,q:p.q,other:p.alternates?.length===0,groupKey:p.groups[p.i]?.key||''})),
   bookState:{...bookState}
  });
 }else if(route==='roots'){
  Object.assign(base,{rootFilter,rootMode,rootPage});
 }
 return base
}
function saveHistoryState(){
 try{history.replaceState(buildHistoryState(),'')}catch{}
}
window.addEventListener('scroll',()=>{
 clearTimeout(scrollTimer);
 scrollTimer=setTimeout(()=>{
  if(route==='read'&&sheet!=='morph')saveCurrentBookScroll();
  saveHistoryState();
 },140);
},{passive:true});

function go(q,l='auto'){
 saveHistoryState();
 const hash=ed+'?'+new URLSearchParams({q,l});
 if(location.hash.slice(1)===hash)load().catch(fail);else location.hash=hash
}

async function restoreReadState(st,token){
 const restored=await Promise.all(st.panelSpecs.map(p=>panel(p.l,p.h,p.q||'')));
 for(const [idxSpec,spec] of st.panelSpecs.entries()){
  const a=restored[idxSpec];
  if(token!==queryID)return false;
  if(spec.other&&a.alternates?.length){a.groups=a.alternates;a.alternates=[];a.versions=uniq(a.groups.map(g=>g.layer));a.b=[]}
  const idx=a.groups.findIndex(g=>g.key===spec.groupKey);
  if(idx>=0)a.i=idx;
 }
 panels=restored;
 originalSide=Math.min(st.originalSide||0,panels.length-1);
 focus=Math.min(st.focus||0,panels.length-1);
 picked=st.picked||'';
 pinned=Boolean(st.pinned);
 typed=st.typed||typed;
 rel=st.rel?.[10]?st.rel:pinned?null:panels[originalSide]?.b?.[0]??null;
 bookState=st.bookState?{...st.bookState}:{};
 const wantedSheet=st.sheet==='mw'&&!info.private?'dc':(st.sheet||'morph');
 bookSide=panels[st.bookSide]?st.bookSide:originalSide;
 sheet=wantedSheet;
 lastBook=null;
 trail();
 $('#live').textContent='';
 $('#view').removeAttribute('aria-busy');
 draw();
 document.title=(panels[originalSide]?.h||query)+' · 古希臘語・梵語比較形態學';
 if(sheet==='morph'&&typeof st.scrollY==='number'){
  requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo(0,st.scrollY)));
 }
 saveHistoryState();
 return true
}

async function load(){
 const token=++queryID;
 let {key,s}=current();
 if(!['study','open','read'].includes(key))lookupStart=0;
 $('#lookup-time')?.remove();
 route=['roots','classes','evidence','dictionary','verbs','terms'].includes(key)?key:'read';
 if(['study','open'].includes(s.get('ed')))ed=s.get('ed');
 if(key==='study'||key==='open')ed=key;
 if(!info||info.private!==(ed==='study')){
  const fresh=await api('info');if(token!==queryID)return;
  info=fresh;atlas=buildAtlas(info);
  for(const [zh,en] of info.glossPairs||[])Languages.register(zh,en);
  ed=info.private?'study':'open';
  $('#edition').value=ed;
  $('#edition option[value="study"]').disabled=!info.studyAvailable;
  $('#foot').textContent=(ed==='study'?'非商業版':'公開候選版')+'　·　'+Object.keys(info.sources).length+' 份來源';
 }
 $('nav a.on')?.removeAttribute('aria-current');
 $('nav a.on')?.classList.remove('on');
 $('nav a[href="#'+route+'"]')?.classList.add('on');
 $('nav a.on')?.setAttribute('aria-current','page');
 document.body.dataset.route=route;
 $('#controls').hidden=route!=='read';
 $('#live').textContent='';
 document.title='古希臘語・梵語比較形態學';

 const st=history.state;
 const canRestore=Boolean(st&&st.ieState&&st.hash===location.hash&&st.route===route&&st.ed===ed);

 if(route!=='read')$('#view').removeAttribute('aria-busy');
 if(route==='terms'){
  termPage(s);
  window.scrollTo(0,canRestore?(st.scrollY||0):0);
  saveHistoryState();
  return
 }
 if(route==='verbs'){
  await verbPage(s,token);
  if(token!==queryID)return;
  window.scrollTo(0,canRestore?(st.scrollY||0):0);
  saveHistoryState();
  return
 }
 if(route==='dictionary'){
  await dictionaryPage(s,token);
  if(token!==queryID)return;
  if(canRestore&&typeof st.scrollY==='number')requestAnimationFrame(()=>window.scrollTo(0,st.scrollY));
  else if(!s.get('id')&&!s.get('h'))window.scrollTo(0,0);
  saveHistoryState();
  return
 }
 if(route==='classes'){
  classes();
  window.scrollTo(0,canRestore?(st.scrollY||0):0);
  saveHistoryState();
  return
 }
 if(route==='evidence'){
  evidence();
  window.scrollTo(0,canRestore?(st.scrollY||0):0);
  saveHistoryState();
  return
 }
 if(route==='roots'){
  if(canRestore){rootFilter=st.rootFilter||'';rootMode=st.rootMode||'';rootPage=st.rootPage||0}
  if(s.get('view')==='pairs')pairsPage(s);else await roots(token);
  if(token!==queryID)return;
  window.scrollTo(0,canRestore?(st.scrollY||0):0);
  saveHistoryState();
  return
 }

 // Read route
 $('#mode').value='word';
 const nextQ=s.get('q')||query;
 const nextL=s.get('l')||(s.has('q')?'auto':lang);
 query=nextQ;lang=nextL;
 $('#q').value=query;$('#lang').value=lang;
 $('#keyPreview').hidden=true;
 $('#mode').onchange=$('#lang').onchange=keyPreview;
 $('#q').oninput=()=>{
  const v=$('#q').value.trim(),chosen=$('#lang').value;
  if(chosen===lang&&v!==query&&(chosen==='pie'&&!v.startsWith('*')||chosen==='gr'&&/[ऀ-ॿ]/.test(v)||chosen==='sa'&&/[Ͱ-Ͽἀ-῿]/.test(v)))$('#lang').value='auto'
  keyPreview()
 };

 // Visually mark busy so reader never mistakes old word's table for new query (R1)
 $('#view').setAttribute('aria-busy','true');
 // Do not move the page for an answer already in memory.
 setTimeout(()=>{
  if(token!==queryID||!$('#view').hasAttribute('aria-busy'))return;
  $('#live').textContent=s.get('h')?`正在開啟變化表「${s.get('h')}」…`:`正在查詢「${query}」…`;
 },140);

 const response=await lookupWord(query,lang);
 if(token!==queryID)return;
 const data=compareSearch(response,query,lang);
 delayedLookup=!!data.deferred;
 hits=data.hits;parts=data.parts;typed=data.q||query;backLinks=data.related||[];
 let forced=s.get('h');
 if(forced&&!hits.some(x=>x[1]===forced)&&['sa','gr'].includes(lang))hits.unshift([lang,forced,100,'',[],[],'']);

 if(canRestore&&Array.isArray(st.panelSpecs)&&st.panelSpecs.length){
  const ok=await restoreReadState(st,token);
  if(ok)return;
 }

 if(!hits.length||hits[0][2]<14){
  $('#live').textContent='';
  $('#view').removeAttribute('aria-busy');
  panels=[];bookState={};lastBook=null;
  trail();
  const qPlain=fold(query);
  const recovery=`<section class="empty-recovery">
   <h2>${parts.length?'「'+E(query)+'」可拆成下列詞形':'未找到精確詞形「'+E(query)+'」'}</h2>
   ${parts.length?partList()+'<p class="fine spacer">拆詞依規則反推或語料切分，請點任一成分查閱，按瀏覽器返回即可回到此處。</p>':''}
   ${hits.length?'<p class="fine spacer">上方「候選詞頭」列有拼寫相近項目，可直接點選。</p>':''}
   <div class="tags">
    ${localLink('dictionary',{mode:'text',book:'all',q:query},'改查辭典全文「'+query+'」','mini')}
    ${localLink('dictionary',{mode:'head',book:'all',q:query},'查詞頭起首','mini')}
    ${localLink('terms',{q:query},'查文法術語','mini')}
    ${qPlain&&qPlain!==query.toLowerCase()?jump(qPlain,'去除重音再查 '+qPlain,'auto'):''}
   </div>
   <div class="tags spacer"><small>常用示例：</small>${['ἔλαβον','δίδομεν','dadāti','πατρός','*h₁es-'].map(x=>jump(x)).join('')}</div>
   <p class="fine spacer">提示：梵語詞根可加 √（如 √dā），PIE 祖根請加 *（如 *h₁es-），或切換上方輸入語言。</p>
  </section>`;
  $('#view').innerHTML=recovery;
  window.scrollTo(0,0);
  saveHistoryState();
  return
 }

 if(!forced&&s.has('q')&&!s.has('code')&&!s.has('pair')&&showHeadChoices(s)){timeResult(token,'候選詞條');return}
 const found=hits.find(x=>x[1]===forced&&(!s.get('hl')||x[0]===s.get('hl')))||hits[0];
 await choose(found,found[7]||data.q,'',token,s.get('code')||'',s.get('show')||'');
 timeResult(token,'詞形對讀');
 if(token===queryID){
  window.scrollTo(0,0);
  saveHistoryState();
 }
}

// Only different lexical candidates ask for a choice. Prefix suggestions,
// variant source labels, and multiple parses within one paradigm do not.
function headChoices(){
 const possible=hits.filter(x=>x[2]>=14);
 const ids=new Set(possible.map(x=>x[0]+'|'+x[1]));
 const rows=[];
 for(const hit of possible){
  const [l,h,n,g,forms,sources]=hit;
  const alias=l==='sa'&&Object.hasOwn(info.rootAudit?.aliases||{},h)&&info.rootAudit.aliases[h];
  if(alias&&ids.has('sa|'+alias))continue;
  const recordOnly=sources.length&&sources.every(id=>['att','pc','dx','rv','ud'].includes(id));
  if(recordOnly&&!forms.length&&!g&&n<100)continue;
  const surface=hit[7]||typed;
  const citation=fold(h)===fold(surface);
  const roots=l==='sa'&&sources.includes('vy')?info.rootAudit?.rows.filter(r=>
   r[0]===h&&(citation||r[2]===surface)):[];
  // A long vowel may match a nominal form alongside a short-vowel
  // verb root (śrū / √śru). Let readers open the root explicitly.
  const nominal=roots?.length===1&&citation&&surface!==h&&
   forms.some(([w,t])=>w===surface&&t.split(' ').some(x=>cases.includes(x)));
  if(roots?.length>1||nominal){
   for(const root of roots)rows.push({hit,root});
   if(nominal||citation&&sources.some(id=>['dn','nom','sh'].includes(id)))rows.push({hit,all:true});
  }else rows.push({hit,hint:roots?.[0]?.[1]})
 }
 // A shared form is a useful clue, not a licence to merge entries.
 if(info.private&&info.rootAudit&&lang!=='gr'&&lang!=='pie'){
  for(const root of info.rootAudit.rows){
   if(!root[4].length||ids.has('sa|'+root[0]))continue;
   const via=root[4].find(x=>x[0]===typed&&ids.has('sa|'+x[0]));
   if(via)rows.push({hit:['sa',root[0],80,'',[],['vy'],'',via[0]],root,via})
  }
 }
 return rows
}
function briefGloss(text){
 const t=text.trim();
 if(t.length<93)return t;
 const lead=t.slice(0,92),end=Math.max(lead.lastIndexOf(';'),lead.lastIndexOf('；'),lead.lastIndexOf(' · '));
 return lead.slice(0,end>28?end:lead.lastIndexOf(' ')>28?lead.lastIndexOf(' '):92)+'…'
}
// Different sources encode the same reading with different ordering,
// redundant "fin" tags, or fewer features. Keep the most informative
// labels in the synopsis and leave every source row in All analyses.
function choiceParses(forms,root){
 const order=[...derived,...keys,...moods,...voices,...kinds,...cases,...gener,...pers,...nums];
 const options=[];
 for(const [w,t,id] of forms){
  if(!t)continue;
  // Unnumbered corpus parses cannot establish a particular root class.
  if(root&&(id!=='vy'||w!==root[2]))continue;
  const fields=t.split(/\s+/),tokens=order.filter(k=>fields.includes(k));
  if(root&&(!fields.includes('cl'+parseInt(root[1]))||!fields.includes('prs')||!fields.includes('ind')||!fields.includes('3')||!fields.includes('sg')))continue;
  if(!tokens.length||!tokens.some(k=>pers.includes(k)||cases.includes(k)||kinds.includes(k)))continue;
  if(tokens.filter(k=>pers.includes(k)).length>1||tokens.filter(k=>nums.includes(k)).length>1)continue;
  if(options.some(other=>tokens.every(k=>other.includes(k))))continue;
  const less=options.findIndex(other=>other.every(k=>tokens.includes(k)));
  if(less>=0)options[less]=tokens;else options.push(tokens)
 }
 return options.slice(0,2).map(x=>lab(x.join(' ')))
}
function showHeadChoices(s){
 const list=headChoices();
 if(list.length<2)return false;
 if(typeof prepareChoice==='function')prepareChoice(list);
 panels=[];pinned=false;rel=null;sheet='morph';bookState={};lastBook=null;
 const destination=s.get('show');
 const row=({hit,root,hint,all,via})=>{
  const [l,h,n,g,forms,sources,dev,word,method]=hit;
  const code=root?.[1]||'';
  const target={q:via?h:query,l:via?l:lang,h,hl:l,...(code?{code}:{}),...(destination?{show:destination}:{})};
  const book=l==='gr'?'lsj':l==='sa'?getbook(l):'';
  const wordCode=code||hint;
  let brief;
  if(l==='gr')brief=greekBrief[h];
  else if(l==='sa'){
   if(all)brief=['合看各根號與其他詞性','All roots and other parts of speech'];
   else if(wordCode)brief=numberedBrief[wordCode];
   else brief=sanskritBrief[h]||(/^to /.test(g)&&numberedBrief[verbalSense[h]])
  }
  const rawGloss=/[\uFFF0-\uFFFF]/u.test(g)?'':g;
  const gloss=brief?.[0]||sideGloss[wordCode]||(code?'':rawGloss);
  const original=gloss&&!brief&&!/[一-鿿]/.test(gloss);
  const analyses=choiceParses(forms,root);
  const alternative=word||forms[0]?.[0]||h;
  const spelling=l==='sa'&&method==='alias'?query.replace(/^√/,''):alternative;
  const alias=spelling!==h&&fold(spelling)!==fold(h)?'<span class="lex">'+E(spelling)+' → </span>':'';
  const heading=localLink(ed,target,(code?'√':'')+h,'head-link');
  const sourceBook=book&&sources.includes(book)?book:l==='sa'&&sources.includes('dc')?'dc':'';
  const books=via?localLink('dictionary',{book:'mw',h:via[0]},'MW · L '+via[1],'result-book'):sourceBook?localLink('dictionary',{book:sourceBook,h},bookShort[sourceBook],'result-book'):'';
  return `<article class="head-result">
   <div class="between"><div>${alias}${heading} ${code?'<small>'+E(code)+' · '+E(root[2])+'</small>':all?'<small>全部分析</small>':''}
   ${l==='sa'&&dev&&$('#script').value!=='roman'?'<span class="dev" lang="sa">'+E(dev)+'</span>':''}</div>
   <div class="head-source">${names[l]} ${books}</div></div>
   ${gloss?'<p>'+(original?'<small class="fine">原文 · </small>':'')+glossHTML(briefGloss(gloss),brief?.[1])+'</p>':''}
   <div class="fine">${via?'異拼線索 · ':''}${E(root?[analyses.join(' ／ '),src('vy')].filter(Boolean).join(' · '):analyses.join(' ／ ')||sources.slice(0,3).map(src).join(' · '))}</div></article>`
 };
 $('#view').innerHTML=`<section class="head-choices"><h1>選擇詞條 <span class="lex">${E(query)}</span></h1>
 <p class="fine">${fmt(list.length)} 個候選詞條 · ${destination?'選擇詞頭開啟辭典。':'選擇詞頭查看變化表與對照。'}</p>
 ${list.map(row).join('')}</section>`;
 $('#view').removeAttribute('aria-busy');
 $('#live').textContent='';
 $('#trail').innerHTML='<button type="button" class="smtxt" data-act="analyses">全部分析</button>'+
 (parts.length||delayedLookup&&hits.some(h=>h[0]==='sa')?'<button type="button" class="smtxt" data-act="parts">連音拆詞</button>':'');
 document.title=query+' · 選擇詞條';
 window.scrollTo(0,history.state?.hash===location.hash?history.state.scrollY||0:0);
 saveHistoryState();
 return true
}

async function panel(l,h,q,t=''){
 let a=await api('article',{lang:l,h,quick:true});if(a.dcc)Languages.register(a.dcc[1],a.dcc[2]);a.b=linksFor(l,h);a.groups=rankedSeries(a,q,t);a.i=0;a.q=q;
 if(q)for(const b of a.groups)for(const rows of Object.values(b.cells))if(rows.length>1)rows.sort((x,y)=>Number(plain(y[1],l)===plain(q,l))-Number(plain(x[1],l)===plain(q,l)));
 a.versions=uniq(a.groups.map(g=>g.layer));return a
}
function fromRel(a){
 let link=a.b[0];
 if(!link)return null;
 let [p,g,s]=link;if(a.l==='pie')return [g&&['gr',g],s&&['sa',s]].filter(Boolean);
 return a.l==='gr'?[['sa',s]]:[['gr',g]]
}
async function choose(hit,q,t='',token=++queryID,code='',show=''){
 // Resolve both independent dictionaries in parallel. Recheck the
 // relationship after selecting the actual root, since homonyms can change it.
 const preview={l:hit[0],h:hit[1],b:linksFor(hit[0],hit[1]),groups:[]};
 resolvePair(preview,current().s);
 const ahead=new Map((fromRel(preview)||[]).filter(x=>x[1]).map(([l,h])=>[l+h,panel(l,h,'').catch(()=>null)]));
 let a=await panel(hit[0],hit[1],q,t);if(token!==queryID)return;
 if(hit[7]&&typed!==q){parts=[];backLinks=[]}
 typed=q||typed;
 resolvePair(a,current().s);
 panels=[a];pinned=false;rel=a.b[0];focus=0;bookState={};
 if(code&&a.groups.some(x=>x.code===code&&x.src==='vy')){
  const v=a.groups.findIndex(x=>x.code===code&&x.src==='vy'&&x.type==='verb'&&!x.d&&(x.hit>=135||x.ten==='prs'&&x.mood==='ind'&&x.voice!=='pass'));
  if(v>=0)a.i=v;
 }
 resolveHomonym(a);rel=a.b[0];
 const targets=fromRel(a)||[];
 const add=await Promise.all(targets.filter(x=>x[1]).map(async ([l,h])=>(await ahead.get(l+h))||panel(l,h,'')));
 if(token!==queryID)return;
 panels=[a,...add];
 // Desktop keeps Greek left, Sanskrit right; mobile puts queried folio first via CSS order: -1
 if(a.l==='sa'&&panels.length===2){panels.reverse();focus=1}
 bookSide=originalSide=focus;lastBook=null;
 sheet=a.l==='pie'?'morph':show==='auto'?getbook(a.l):info.books.books[show]?show:'morph';
 const b=a.groups[a.i];picked=b?.sel||'';
 if(code&&b&&b.type==='verb'&&b.code===code&&!picked)picked=b.cells['3-sg']?'3-sg':'';
 if(!picked&&b){picked=(a.l==='sa'?['nom-sg','3-sg','1-sg','nom-du','nom-pl']:['1-sg','nom-sg','3-sg','nom-du','nom-pl']).find(k=>b.cells[k])||Object.keys(b.cells)[0]}
 sync();trail();
 $('#live').textContent='';
 $('#view').removeAttribute('aria-busy');
 draw();
 document.title=a.h+' · 古希臘語・梵語比較形態學';
 saveHistoryState();
}

function sync(){
 const g=panels[focus]?.groups[panels[focus]?.i];
 let changed=false;
 for(const [i,b] of panels.entries())if(i!==focus){
  if(panels[focus]?.l==='pie')continue;
  const best=matchGroup(g,b);
  if(best>=0&&b.i!==best){b.i=best;changed=true}
 }
 return changed
}
function partList(){
 return parts.map(row=>`<div class="tags">${row.slice(0,-1).map(q=>jump(q)).join(' + ')} <span class="badge">${E(row.at(-1))}</span></div>`).join('')
}
function trail(){
 const roman=hits.some(h=>h[7]),languages=uniq(hits.map(h=>h[0]));
 const separator='<span class="trail-divider" aria-hidden="true">·</span>';
 function candidate(hit){
  const [l,h,n]=hit,selected=panels[originalSide];
  return `<button type="button" data-hit="${hits.indexOf(hit)}" class="${selected?.h===h&&selected.l===l?'chosen':''}">${E(h)}${n<14?'…':''}</button>`
 }
 function group(label,items){
  const current=panels[originalSide],chosen=items.find(x=>x[0]===current?.l&&x[1]===current.h);
  const limit=roman&&languages.length>1?3:6;
  const preferred=roman?items.filter(h=>!h[5].length||h[5].some(id=>!['ud','dx','pc','rv'].includes(id))):items;
  const visible=(preferred.length?preferred:items).slice(0,limit);
  if(chosen&&!visible.includes(chosen)){
   if(visible.length>=limit)visible.pop();
   visible.push(chosen)
  }
  return `<span class="trail-label">${label}</span>`+visible.map(candidate).join('')
 }
 const options=!hits.length?'<span class="trail-label">示例</span>'+['ἔλαβον','didvmi','dadAti','πατρός','*h₁es-'].map(x=>jump(x)).join(''):
  roman?languages.map(l=>group(names[l],hits.filter(h=>h[0]===l))).join(separator):group('候選',hits);
 const action=(act,title)=>`<button type="button" class="smtxt" data-act="${act}">${title}</button>`;
 const exact=hits.filter(x=>x[2]>=100);
 const related=exact.length>1?exact.slice(0,4).map(candidate).join(''):'';
 const analyses=hits.length?action('analyses','全部分析'):'';
 $('#trail').innerHTML=[!panels.length?options:related,analyses,(parts.length||delayedLookup&&panels[originalSide]?.l==='sa')&&action('parts','連音拆詞')].filter(Boolean).join(separator)
}
function keyPreview(){
 const box=$('#keyPreview'),q=$('#q').value.trim(),l=$('#lang').value;
 const list=[];
 if(['word','head'].includes($('#mode').value)&&q){
  for(const [id,title] of [['gr','Mac 希臘文'],['sa','梵文 HK']]){
   if(l!=='auto'&&l!==id)continue;
   const spelling=Roman.primary(q,id);
   if(spelling)list.push(`<span>${title}　<b class="lex" lang="${id==='gr'?'grc':'sa-Latn'}">${E(spelling)}</b></span>`)
  }
 }
 box.hidden=!list.length;
 box.innerHTML=list.length?'<span>按鍵預覽</span>'+list.join(''):''
}
const inputNames={alias:'詞頭異拼',mac:'Mac 希臘文',hk:'Harvard–Kyoto',fallback:'備用拼音'};
function romanGuide(opener){
 popup('打字提示',`<p>選「詞形／詞頭」和「自動辨識」即可同時查兩語。先按以下兩套鍵位比對，其他拼音排在後面。點例詞就能試查。</p>
 <section class="entry"><h3>古希臘語 · Mac Greek Polytonic</h3>
 <p><span class="key-example">${jump('ueow')} → θεός</span>　<span class="key-example">${jump('didvmi')} → δίδωμι</span>　<span class="key-example">${jump('anurvpow')} → ἄνθρωπος</span>　<span class="key-example">${jump('cyxh')} → ψυχή</span></p>
 <div class="keymap">${['wertyuiop','asdfghjkl','zxcvbnm'].map(row=>'<div>'+[...row].map(k=>`<span><kbd>${k}</kbd>${Roman.mac(k)}</span>`).join('')+'</div>').join('')}</div>
 <p>可略去重音和氣號，詞尾 ς 可打 w 或 s。想區分 ${jump('eimi')} 的兩種讀法，可在母音前輸入符號，試試 ${jump("e'im;i")} → εἰμί「是」和 ${jump('e-imi')} → εἶμι「去」。</p></section>
 <section class="entry"><h3>梵語 · Harvard–Kyoto（HK）</h3>
 <p><span class="key-example">${jump('kRSNa')} → kṛṣṇa</span>　<span class="key-example">${jump('ziva')} → śiva</span>　<span class="key-example">${jump('rAmaH')} → rāmaḥ</span>　<span class="key-example">${jump('bhU')} → bhū</span></p>
 <div class="keymap">${['A I U R RR lR lRR','G J T Th D Dh N','z S s M H'].map(row=>'<div>'+row.split(' ').map(k=>`<span><kbd>${k}</kbd>${Roman.hk(k)}</span>`).join('')+'</div>').join('')}</div>
 <p>大小寫有別。${jump('dadati')} 是「他們給」，${jump('dadAti')} 是「他給」。兩者同屬 √dā，可在「相近拼法」直接切換。</p></section>
 <section class="entry"><h3>備用拼音</h3><p>也可以打 ${jump('didomi')}、${jump('anthropos')}、${jump('krishna')} 或 ${jump('shiva')}。希臘語可用 th、ph、ch 或 kh、ps，梵語可用 aa、ii、uu、sh、ri。</p>
 <p>遇到多個候選，可指定語言，或貼上原文查詢。兩語拼法接近本身不代表同源。查 give 這類英文意思請改選「英文釋義」。</p></section>`,opener)
}
function readings(rows){
 return rows.map(([id,w,t,ref,ctx,note])=>{
  let url=info.sources[id][3],refname=ref.split(' · ')[0];
  if(id==='dx'){const ps=ref.split(' · ');url='https://github.com/OliverHellwig/sanskrit/blob/8aeed5a1343d0e48b64eb32af8c00e8c6eb29359/dcs/data/conllu/files/'+ps.at(-1).split('/').map(encodeURIComponent).join('/');refname+=' · '+ps[1]+' · DCS '+ps[2]}
  if(id==='rv'){url+='/rv_book_'+ref.split('.')[0].padStart(2,'0')+'.tei';refname='RV '+refname}
  if(id==='att'){url+='/blob/master/data/'+(ref.startsWith('X')?'tlg0032/tlg006/tlg0032.tlg006.perseus-grc1.xml':'tlg0059/tlg002/tlg0059.tlg002.perseus-grc2.xml')+(ref.includes(' · L')?'#'+ref.split(' · ')[1]:'');refname=refname.replace(/^X /,'Xen. An. ').replace(/^P /,'Pl. Ap. ')}
  return `<div class="example"><div class="tags"><span class="lex">${E(w)}</span><span class="fine">${E(lab(t))}　${ext(url,refname)}</span></div><p class="lex">${E(ctx)}</p><div class="fine">${E(note)}　${E(id==='rv'?ref.split(' · ')[1]:'')}</div></div>`
 }).join('')
}
function family(a){
 let s=a.families.map(([p,g,sa,la])=>`<div class="entry"><div>${jump(p,p,'pie')}</div>${g.length?'<div><small>Greek</small> '+g.map(x=>jump(x,x,'gr')).join(' ')+'</div>':''}${sa.length?'<div><small>Sanskrit</small> '+sa.map(x=>jump(x,x,'sa')).join(' ')+'</div>':''}${la.length?'<div class="lex"><small>Latin</small> '+E(la.join(' · '))+'</div>':''}</div>`).join('');
 return s?`<details class="info"><summary>詞族與派生候選（${a.families.length} 組）</summary><p class="fine">出自 Wiktionary 詞源與後裔記錄，屬待核候選，每項須獨立比對。${source('wp')} · D · ${atlasTab('D',a.h,'待核詞族',true)}</p>${s}</details>`:''
}
function entry(a){
 return `<details class="info" ${!a.groups.length?'open':''}><summary>收錄辭典摘要（${a.d.length}）</summary>${a.d.map(([id,pos,g,text,ref,u])=>`<div class="entry"><div class="tags"><span class="badge">${E(pos||'詞條')}</span> ${ext(u,src(id))}</div><div class="fine">${E(ref)}</div><p class="definition">${E(text||g)}</p></div>`).join('')||'<p class="fine">收有形態資料，尚無同拼詞頭釋義。</p>'}${a.l==='sa'?'<p class="spacer">'+ext('https://www.sanskrit-lexicon.uni-koeln.de/scans/MWScan/2020/web/index.php','查 Cologne MW 原站')+'</p>':''}</details>`
}

function groupSelector(a){
 const b=a.groups[a.i];if(!b)return'';
 const layers=a.versions.map(x=>{let [s,era,code]=x.split('|');return opt(x,[src(s),era,code].filter(Boolean).join(' · '),b.layer===x)}).join('');
 const available=a.groups.map((g,i)=>[g,i]).filter(([g])=>g.layer===b.layer);
 const type=category(b);
 const select2=widget('格位表與語態語氣','groupsel',available.filter(([g])=>category(g)===type).map(([g,i])=>opt(i,g.title+' · '+Object.keys(g.cells).length+' 格',i===a.i)).join(''));
 return `<div class="tools">${widget('來源、時期或詞根編號','layer',layers)}${select2}</div>`
}

function cellMatchState(a,i,b,k){
 const decl=b.type==='decl';
 const first=panels[focus]?.groups[panels[focus]?.i];
 const match=i===focus||matchGroup(first,a)===a.i||(first&&first.type===b.type&&first.ten===b.ten&&first.kind===b.kind&&first.mood===b.mood&&first.d===b.d&&(first.voice===b.voice||[first.voice,b.voice].includes('mp')));
 let current=match?picked:'';
 if(match&&i!==focus&&a.l==='gr'&&decl&&current){
  let [y,n]=current.split('-');current=({ins:'dat',loc:'dat',abl:'gen'}[y]||y)+'-'+n
 }
 const [y,n]=k.split('-');
 const isPicked=k===current&&i===focus;
 const isRelated=k===current&&i!==focus&&!(decl&&current!==picked);
 const isFuncDirect=k===current&&i!==focus&&decl&&current!==picked;
 const isFuncSide=match&&i!==focus&&a.l==='sa'&&panels[focus]?.l==='gr'&&decl&&picked.split('-')[1]===n&&((picked.startsWith('dat-')&&['ins','loc'].includes(y))||(picked.startsWith('gen-')&&y==='abl'));
 return {match,current,isPicked,isRelated,isFunctional:isFuncDirect||isFuncSide,funcText:isFuncDirect?'功能對應':isFuncSide?(picked.startsWith('dat-')?'對應與格':'對應屬格'):''}
}

function drawMatrix(a,i,b){
 let decl=b.type==='decl',other=!['verb','decl'].includes(b.type);
 let rr=decl?(a.l==='gr'?['nom','acc','gen','dat','voc']:cases):['1','2','3'],nn=['sg','du','pl'];
 if(other){rr=uniq(Object.keys(b.cells).map(v=>v.split('-')[0]));nn=['all']}
 const st0=cellMatchState(a,i,b,rr[0]+'-'+nn[0]);
 const cap=[a.h,b.title,src(b.src),b.period,b.code].filter(Boolean).join(' · ');

 const mat=`<div class="matrix-wrap"><table class="matrix"><caption class="sr-only">${E(cap)}</caption><thead><tr><th scope="col">${decl?'格':other?'類型':'人稱'}</th>${nn.map(n=>'<th scope="col">'+(n==='all'?'形式':C[n]+'數')+'</th>').join('')}</tr></thead>
 <tbody>${rr.map(y=>`<tr><th scope="row">${decl?C[y]+'格':other?(C[y]||'詞形'):'第 '+y+' 人稱'}</th>${nn.map(n=>{
  const k=y+'-'+n,rows=b.cells[k];
  if(!rows){
   const missing=statusOf(a,b,y,n);
   return `<td><span class="nil ${missing!=='—'?'nil-na':''}">${E(missing)}</span></td>`
  }
  const st=cellMatchState(a,i,b,k);
  const cls=st.isPicked?'picked':st.isRelated?'related':st.isFunctional?'functional':'';
  const cue=st.isPicked?'<span class="cell-cue">已選</span>':st.isRelated?'<span class="cell-cue">對應</span>':st.isFunctional?`<span class="cell-cue">${E(st.funcText)}</span>`:'';
  const forms=uniq(rows.map(r=>word(a,r)));
  const ariaForm=uniq(rows.map(r=>r[1])).slice(0,2).join('／');
  const ariaPos=decl?(C[y]+'格 '+C[n]+'數'):other?(C[y]||'詞形'):('第 '+y+' 人稱 '+C[n]+'數');
  const dagger=rows[0][3].includes('跨來源補形')||rows[0][3].includes('規則推導')?'<small> †</small>':'';
  const formHtml=`<span class="cell-primary">${forms[0]}${dagger}</span>${forms[1]?`<span class="cell-alt">${forms[1]}</span>`:''}`;
  return `<td class="${cls}" data-td="${E(k)}"><button type="button" data-cell="${E(k)}" aria-pressed="${st.isPicked}" aria-label="${E(ariaForm+'，'+b.title+' '+ariaPos+(st.isFunctional?'（'+st.funcText+'）':''))}" title="${E(forms.length+' 種拼寫 · 查看分析')}">${formHtml}${forms.length>2?'<span class="more">+'+(forms.length-2)+'</span>':''}${cue}</button></td>`
 }).join('')}</tr>`).join('')}</tbody></table></div>`;

 const warning=['rg','rs'].includes(b.src)?'依文法列形（其他時態與異形可切換上方來源）。':b.src==='gl'?'按 LSJ 詞頭規則推算；時期、缺格與重音仍待核。':b.src==='rv'?'限《梨俱吠陀》原文記錄。':b.src==='dx'?'跨期語料實例，請另查出處與上下文。':['dn','nom'].includes(b.src)?'由詞幹與性別推算，專名與缺格待核。':b.src==='wp'?'社群重建候選，未逐格作學術核對。':b.src==='vy'?'Vidyut 文法引擎生成，不等同文獻用例。':b.src==='sh'?'Heritage 3.84 生成；† 為補形，見分析。':b.src==='mor'?'解析器候選，未標方言者須判讀。':b.src==='wg'&&b.period==='未分期'?'未單標 Attic，可能兼含 Koine。':'';
 const legend=`<div class="matrix-legend"><span>${E(warning)}</span>${panels.length>1?`<span class="legend-chip"><span class="legend-swatch swatch-picked"></span>已選</span><span class="legend-chip"><span class="legend-swatch swatch-related"></span>直接對應</span>${decl?'<span class="legend-chip"><span class="legend-swatch swatch-fn"></span>虛框：部分用法對應</span>':''}`:''}${!st0.match?'<span>兩表構造不同，未自動配對</span>':''}<span>— 資料未收</span></div>`;

 const explainHtml=st0.current&&b.cells[st0.current]?cellNote(a,b,st0.current,i):'';
 return mat+quickMenu(a,i)+legend+`<div class="explain-slot" data-explain-for="${i}">${explainHtml}</div>`
}

function cellNote(a,b,k,i){
 const rows=b.cells[k],first=rows[0],ws=uniq(rows.map(x=>word(a,x)));
 let {cut,hints}=extraRule(a,b,k,first[1]);
 let seg=first[3].split(' · ').at(-1);
 if(!cut&&['vy','gi','gl'].includes(b.src)&&seg.includes(' + ')&&!seg.startsWith(' + '))cut=seg;
 const term=E(lab(b.title))+' · '+E(lab(k.replace('-',' ').replace(/form|all/g,'')));
 const act=b.type==='stem'&&b.kind==='part'?jump(ulen(first[1]),'查分詞變格',a.l):'';
 return `<div class="explain"><div class="explain-head"><strong class="lex">${ws.join(' ／ ')}</strong><span class="fine">${term}</span></div><div class="fine">${E(englishLabel(b,k))}</div>${a.l==='sa'?tagLinks(b,k,first[1]):''}${onPhone(i,k,b)}${cut?'<div class="seg">'+E(cut)+'</div>':''}${hints.concat(grammar(a,b,k)).map(t=>'<p>'+E(t)+'</p>').join('')}
 <div class="explain-actions">${a.l==='pie'?'':'<button type="button" class="text-action" data-witness="'+E(first[1])+'">查此形原文</button>'}<button type="button" class="text-action" data-proof="${E(k)}">分析及依據</button>${act}${a.b[0]?.[0]&&a.l!=='pie'?jump(a.b[0][0],'祖根 '+a.b[0][0],'pie'):''}</div></div>`
}

function onPhone(i,k,b){
 if(i!==focus||panels.length<2)return '';
 const out=[];
 panels.forEach((a,j)=>{
  if(i===j||matchGroup(b,a)!==a.i)return;
  let [r,n]=k.split('-');
  if(a.l==='gr'&&b.type==='decl')r=({ins:'dat',loc:'dat',abl:'gen'}[r]||r);
  const rows=a.groups[a.i]?.cells[r+'-'+n];
  if(rows){
   const fnNote=r+'-'+n!==k?'（功能對應）':'';
   out.push(`<div class="phonepair"><div class="phonepair-left"><span class="fine">${E(names[a.l]+' · '+lab(r+' '+n)+fnNote)}</span><strong class="lex">${uniq(rows.map(x=>word(a,x))).join(' ／ ')}</strong></div><button type="button" class="mini" data-scroll-panel="${j}">看${E(names[a.l])}全表</button></div>`)
  }
 });
 return out.join('')
}

function supplementHTML(a){
 if(a.supplement)return '<button type="button" class="mini gap" data-act="supplement">查詞族與原文用例</button>';
 return `${family(a)}
 ${a.l!=='pie'?`<details class="info"><summary>原文詞位（${fmt(Object.values(a.count).reduce((v,x)=>v+x,0))}）</summary><div class="tags spacer">${Object.entries(a.count).filter(([,n])=>n).map(([id,n])=>'<button type="button" class="mini" data-only="'+id+'" data-witness="">'+E(src(id))+' · '+fmt(n)+'</button>').join('')}</div>${readings(a.x.slice(0,5))}<div class="spacer"><button type="button" class="mini" data-witness="">瀏覽全部用例</button></div></details>`:''}`
}
async function fetchSupplement(i,button){
 const a=panels[i],container=button.closest('.supplement');
 if(!a?.supplement||!container)return;
 button.disabled=true;button.textContent='正在讀取用例…';
 try{
  const extra=await api('supplement',{lang:a.l,h:a.h});
  if(a!==panels[i])return;
  Object.assign(a,extra,{supplement:false});
  const slot=$('article[data-panel="'+i+'"] .supplement');
  if(!slot)return;
  slot.innerHTML=supplementHTML(a);
  const details=slot.querySelectorAll('details');
  if(details.length)details[details.length-1].open=true;
  slot.querySelector('summary')?.focus({preventScroll:true})
 }catch{
  button.disabled=false;button.textContent='讀取失敗，重試'
 }
}
function drawPanel(a,i){
 const b=a.groups[a.i],isQueried=i===originalSide;
 const lemma=(a.l==='sa'&&b?.type==='verb'?'√':'')+script(a.l,a.h,a.dev);
 return `<article class="folio ${a.l}" data-panel="${i}" data-queried="${isQueried}">
 <div class="folio-top">
  <h2>${names[a.l]}<span class="lemma">${lemma}</span></h2>
  <div class="folio-links">
   ${!isQueried&&panels.length>1?`<button type="button" class="back-to-queried" data-scroll-panel="${originalSide}">回到${E(names[panels[originalSide].l])}</button>`:''}
   <button type="button" data-act="switch">換詞</button>
   ${a.alternates?.length?`<button data-act="other-senses" data-side="${i}">同拼其他形式</button>`:''}
   ${b?`<button data-list="${i}">全部 ${fmt(a.groups.length)}</button>`:''}
  </div>
 </div>
 ${!b&&uninflected[a.l]?.includes(a.h)?'<p class="fine gap">此義為不變詞。</p>':b?groupSelector(a)+drawMatrix(a,i,b):'<p class="fine gap">此拼寫收有詞條或原文，尚無獨立範式表；請查看下方辭典或切換資料版本。</p>'}
 ${entry(a)}<div class="supplement">${supplementHTML(a)}</div>
 </article>`
}

function draw(){
 if(!panels.length)return;
 panels.forEach(resolveHomonym);
 const mismatched=rel?.[10]!=='P'&&panels.some(a=>a.differentRoot)&&!pinned;
 const [p,g,s,la,gl,id,typ,note,ref,stamp]=(mismatched?null:rel)||[];
 const badgeCls=mismatched?'badge-warn':pinned&&typ==='pattern'?'badge-parallel':pinned?'badge-pinned':!rel?'':!p?'badge-parallel':'badge-cognate';
 const grade=rel?.[10];
 const title=grade==='D'?'自選詞族候選':mismatched?'同拼異根（暫停原詞族）':grade==='P'?'構詞平行':pinned?'自選對照（不表同源）':!rel?'單語詞條':'詞源對照';
 const barNoteText=mismatched?'目前所選根號或動詞類別不同，已暫停原先詞族判定；保留並排供核對。':note?note:pinned?'自選並排僅供格位比讀，不代表具有共同詞源。':'尚未指定可靠同源配對；可展開詞族候選、開構詞對照，或點「換詞」自選第二個詞。';
 const origin=panels[originalSide],related=linksFor(origin.l,origin.h).filter(x=>x[0]);
 const path=!pinned&&grade!=='D'&&typ!=='pattern'?comparisonPath(g):'';
 const candidates=familyMatches(origin.l,origin.h);
 const indexLink=candidates.length?atlasTab('D',origin.h,'待核詞族',true):'';
 const relatedLink=related.length>1?atlasTab('',origin.h,'其他詞源對照',true):'';
 const showGrade=grade&&!mismatched?evidenceScale(grade):'';
 const gradeInfo=grade&&!mismatched?citeRow(rel)+evidenceKey():'<p>'+E(barNoteText)+'</p>';
 const relationLabel=gl==='鼻音中綴'?'現在詞幹的鼻音中綴':gl;
 const actions=`${panels.some(a=>a.l!=='pie')?'<button data-act="parallel">構詞對照</button>':''}${pinned?'<button data-act="restore">恢復自動對照</button>':'<button data-act="compare">自選並排</button>'}`;
 let bar=(panels[0].l==='pie'?`<h1 class="proto-head">${E(panels[0].h)}</h1>`:'')+`<section class="relation">
  <div class="relation-line">
   <strong class="${badgeCls}">${title}</strong>${showGrade}${p?(grade==='D'?atlasTab('D',p,p,true):jump(p,p,'pie')):''}${relationLabel?'<span>'+E(relationLabel)+'</span>':''}
   <div>${path}${relatedLink}${indexLink}${actions}</div>
  </div>
  <button type="button" class="evidence-toggle" data-act="evidence" aria-controls="pair-evidence" aria-expanded="false">對照說明與依據</button>
  <div id="pair-evidence" hidden>
   ${gradeInfo}<div class="tags">${la?'<span class="lex">Lat. '+E(la)+'</span>':''}${atlasTab()}</div>
  </div>
 </section>`;
 if(panels.length===3)bar+=`<div class="columns single">${drawPanel(panels[0],0)}</div><h2 class="gap">希臘語與梵語反映</h2>`;
 const spreadCls=panels.length===1?'single':'bilingual-spread';
 const render=bar+`<div class="columns ${spreadCls}">${panels.map((a,i)=>panels.length===3&&!i?'':drawPanel(a,i)).join('')}</div>`;
 if(originalSide>=panels.length)originalSide=0;
 $('#view').innerHTML=summaryBox()+'<div id="morphZone">'+render+'</div><div id="bookZone" hidden></div>';
 lastBook=null;
 switchSheet(sheet,true);
 if(delayedLookup&&origin?.l!=='pie'){
  const slot=$('#related-heads');
  if(slot)api('related',{lang:origin.l,q:typed}).then(rows=>{
   if(slot.isConnected&&panels[originalSide]===origin){
    backLinks=rows;slot.innerHTML=relatedHeads(origin)
   }
  }).catch(()=>{})
 }
}

/* ===== In-Place Cell Selection (Preserves Keyboard Focus & Zero Scroll Jump — K1 / C1 / C2) ===== */
function selectCellInPlace(i,k){
 const a=panels[i];if(!a?.groups[a.i]?.cells[k])return;
 focus=i;picked=k;
 const groupChanged=sync();
 if(groupChanged){
  draw();
  const btn=$(`article[data-panel="${i}"] button[data-cell="${CSS.escape(k)}"]`);
  btn?.focus({preventScroll:true});
  saveHistoryState();
  return
 }
 // Update every matrix cell class, aria-pressed, and micro-cue in place
 panels.forEach((pa,pi)=>{
  const b=pa.groups[pa.i];if(!b)return;
  const art=$(`article[data-panel="${pi}"]`);if(!art)return;
  art.querySelectorAll('td[data-td]').forEach(td=>{
   const ck=td.dataset.td;
   const st=cellMatchState(pa,pi,b,ck);
   td.className=st.isPicked?'picked':st.isRelated?'related':st.isFunctional?'functional':'';
   const btn=td.querySelector('button[data-cell]');
   if(btn){
    btn.setAttribute('aria-pressed',String(st.isPicked));
    let cueEl=btn.querySelector('.cell-cue');
    const cueTxt=st.isPicked?'已選':st.isRelated?'對應':st.isFunctional?st.funcText:'';
    if(cueTxt){
     if(!cueEl){cueEl=document.createElement('span');cueEl.className='cell-cue';btn.appendChild(cueEl)}
     cueEl.textContent=cueTxt;
    }else if(cueEl){cueEl.remove()}
   }
  });
  const slot=art.querySelector('.explain-slot');
  if(slot){
   const cur=cellMatchState(pa,pi,b,Object.keys(b.cells)[0]||'1-sg').current;
   slot.innerHTML=cur&&b.cells[cur]?cellNote(pa,b,cur,pi):'';
  }
 });
 const parseSlot=$('#summaryParse');
 if(parseSlot){
  const open=[...parseSlot.querySelectorAll('details')].map(d=>d.open);
  parseSlot.innerHTML=parseZoneHTML();
  parseSlot.querySelectorAll('details').forEach((d,j)=>{d.open=open[j]});
 }
 updateBookReturnLabel();
 saveHistoryState();
}

const grid=(header,values)=>'<div class="scroller"><table class="widegrid"><thead><tr>'+header.map(v=>'<th scope="col">'+E(v)+'</th>').join('')+'</tr></thead><tbody>'+values.map(row=>'<tr>'+row.map((v,i)=>'<td>'+(route==='evidence'?'<span aria-hidden="true" class="grid-label">'+E(header[i])+'</span>':'')+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const heading=(cn,txt)=>`<div class="heading"><h1>${cn}</h1><p>${txt}</p></div>`;

/* ===== Tab 5: Paradigm Index (Classes — C3) ===== */
function classes(){
 let content=info.chapters.map(([title,groups])=>`<section class="index-section"><h2>${E(title)}</h2>${groups.split('|').map(row=>{
  const [cat,...words]=row.split(' ');
  return `<div class="classrow"><b>${E(cat)}</b><div class="tags">${words.map(x=>jump(x)).join('')}</div></div>`
 }).join('')}</section>`).join('');
 $('#view').innerHTML=heading('構詞索引','從典型詞形進入完整變化表，再切換來源、時期、詞幹系統與語態。')+
 `<div class="tags">${atlasTab()} ${atlasTab('P','','構詞平行')}</div><section class="notesIndex"><h2>從詞形追到詞幹（12 篇專題對讀）</h2><div class="notes-grid">${notes.map((v,j)=>`<button type="button" data-path="${j}"><span>${E(v.short)}</span><span class="note-g">${E(v.g)}</span></button>`).join('')}</div></section>
 ${formationsPage()}<div class="columns">${content}<section class="index-section"><h2>從原文與語境出發</h2>${[['重音與多解','εἰμί','εἶμι','ἔλυον','τίς','τις','πότε','ποτε'],['前綴與增音','ἀπέδωκα','κατέλιπον','ἔστην','ἔστησα'],['融合與省音','κἀγώ','τἀγαθά','δ᾽ ἐγώ'],['連音 sandhi','rāmo ’sti','रामो ऽस्ति','devendra'],['吠陀重音','dádāti','bhárati','ásti'],['影片 15′55″','φαίνω','φανῶ','ἔφηνα']].map(([t,...qs])=>`<div class="classrow"><b>${t}</b><div class="tags">${qs.map(x=>jump(x)).join('')}</div></div>`).join('')}</section></div>
 <section class="section-block"><h2>沿著詞幹重建</h2><p>先在單語內部排出不同系統並辨認交替，再引入他語對讀；同源詞族與構詞平行分開標示。</p><div class="bridge-list">`+
 info.bridges.map(([g,s,p,gl,n,ref,sec])=>`<article class="bridge-item"><div class="tags"><strong>${E(gl)}</strong>${jump(g)}${jump(s,'√'.repeat(!['pitṛ','mātṛ','duhitṛ','phala','deva'].includes(s))+s)}${p?jump(p,p,'pie'):'<span class="badge badge-parallel">構詞平行</span>'}${comparisonPath(g)}${ext(ref,'依據')}${sec?ext('https://www.youtube.com/watch?v=m-qr4a-m8CM&t='+sec+'s','影片 '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')):''}</div><p>${E(n)}</p></article>`).join('')+'</div></section>'
}

/* ===== Tab 6: PIE Roots (C4) ===== */
async function roots(token){
 let data=rootRows.length?rootRows:await api('roots');if(token!==queryID)return;rootRows=data.slice();
 for(const r of atlas.direct)if(!rootRows.some(x=>x[1]===r[0]))rootRows.push(['guide',r[0],'詞源對照',r[4],r[0]]);
 $('#view').innerHTML=heading('PIE 詞族與重建','星號表示構擬形式；詞根、詞幹與完整屈折形各有證據層次，編者對讀、IE-CoR 與社群候選分層標示。')+
 `<div class="pair-nav">${atlasTab()} ${atlasTab('P','','構詞平行')} ${atlasTab('D','','待核詞族')}</div>
 <section class="section-block"><div class="shelfForm"><input class="filter" id="rootInput" type="search" aria-label="搜尋重建詞與英文義項" placeholder="*deh₃-、bher、father、父親" value="${E(rootFilter)}"><select id="rootMode" aria-label="重建資料層">${opt('','全部來源',rootMode==='')}${opt('ed','專題對讀',rootMode==='ed')}${opt('ie','IE-CoR',rootMode==='ie')}${opt('wp','社群候選（待核）',rootMode==='wp')}${opt('root','只看 root',rootMode==='root')}</select></div><div id="rootList"></div></section>
 <section class="section-block"><h2>Attic × 早期吠陀語（IE-CoR 交集）</h2><p>共 ${info.ie.length} 筆同源組交集；點組號可核對原始記錄。梵語欄保留吠陀字形，點選開啟對應詞頭。</p>${grid(['祖形','Greek','Sanskrit','Latin','概念','組號'],info.ie.map(([p,g,s,l,t,n])=>[jump(n==='5015'?'*ǵʰés-':p,p,'pie'),readWord(n==='5058'?'σκιά':g,'gr',n==='5058'?'σκιά':g,'',g),readWord(ieIndex.get(String(n))?.[1]||s,'sa',ieIndex.get(String(n))?.[1]||s,'',ieSources[n][0]),E(l),E(t),ext('https://iecor.clld.org/cognatesets/'+n,n)]))}</section>`;
 $('#rootInput').oninput=()=>{rootFilter=$('#rootInput').value;rootPage=0;drawRoots(0);saveHistoryState()};
 $('#rootMode').onchange=()=>{rootMode=$('#rootMode').value;rootPage=0;drawRoots(0);saveHistoryState()};
 drawRoots(rootPage)
}
function drawRoots(n=0){
 rootPage=n;
 const q=fold(rootFilter),f=rootMode;
 let list=rootRows.filter(([id,h,t,g,k])=>(!f||f===id||f==='root'&&t.includes('root'))&&(!q||fold(h+' '+g).includes(q)));
 const pager=`<div class="between spacer"><span class="fine">${fmt(list.length)} 筆 · ${list.length?n+1:0}–${Math.min(n+60,list.length)}</span><div class="tags"><button type="button" class="mini" data-page="${n-60}" ${n?'':'disabled'}>← 上頁</button><button type="button" class="mini" data-page="${n+60}" ${n+60<list.length?'':'disabled'}>下頁 →</button></div></div>`;
 $('#rootList').innerHTML=pager+'<div class="spacer">'+grid(['重建詞','層次','詞義','來源與狀態'],list.slice(n,n+60).map(([id,h,t,g])=>[jump(h,h,'pie'),E(t),E(g),id==='wp'?'<span class="fine">社群候選 · 待核</span>':id==='ie'?'<span class="badge badge-cognate">IE-CoR</span>':'<span class="fine">'+(id==='guide'?atlasTab('',h,'希梵對照總表'):E(src(id)))+'</span>']))+'</div>'
}

/* ===== Tab 7: Sources & Coverage (V1 / E1) ===== */
function evidence(){
 const ids=Object.entries(info.sources),sum=k=>ids.reduce((n,[,v])=>n+(v[5][k]||0),0),coverage=info.coverage;
 const edTitle=ed==='study'?'非商業版':'公開候選版';
 $('#view').innerHTML=heading('資料與覆蓋',ed==='study'?'非商業版另含 MW、MW 名詞詞幹及 UD 希臘語料（共 '+ids.length+' 份來源），請依各層條款署名、限非商業使用及相同方式分享。':'公開候選版已隔離研究限定模組（共 '+ids.length+' 份來源），未收 MW 本機全文；公開前仍須履行署名與同授權義務。')+
 `${atlasTotals()}${rootInventory()}<section class="section-block"><div class="between"><h2>${E(edTitle)}</h2><span class="badge ${ed==='study'?'badge-warn':'badge-cognate'}">${ids.length} 份來源</span></div>
 <div class="ledger-metrics">${grid(['詞條記錄','形態分析','語料詞位','詞族記錄'],[['head','form','ex','kin'].map(k=>fmt(sum(k)))])}</div>
 <p>以下按詞頭原拼去重，計算能接至至少一筆形態分析的交集；未扣除不變詞，亦不預設同形異義已全數分開。</p>
 ${grid(['語言','詞條拼法','有形態資料詞頭','兩者交集','交集比例'],Object.entries(coverage).map(([l,c])=>[names[l],fmt(c.entries),fmt(c.any),fmt(c.both),(c.both*100/c.entries).toFixed(1)+'%']))}
 <p class="fine spacer">交集不代表整張範式齊備；希臘常規直說式無 1 雙故以 8 格計，Ζεύς 與 πολύς 保留已知缺格基準。</p></section>
 ${bookStats()}
 ${info.checks?'<section class="section-block"><details class="info"><summary>逐類範式驗收（'+info.checks.length+' 張表）</summary><div class="spacer">'+grid(['類型','例詞','系統','有形／預期','來源','備註'],info.checks.map(([c,q,t,x,id,n])=>[E(c),jump(q),E(t),E(x),E(src(id)),E(n)]))+'</div></details></section>':''}
 <section class="section-block"><h2>來源與授權清單</h2><p>Sanskrit Heritage © Gérard Huet 1994–2026　<a href="/licences/LGPLLR.pdf">LGPLLR 與使用條款</a> · <a href="/licences/NOTICE.md">全部來源、署名與修改說明</a></p>
 ${grid(['模組','授權','詞條','形態分析','表面形','語料詞位','詞族'],ids.map(([id,[l,n,lic,u,desc,v]])=>[source(id),E(lic),...[v.head,v.form,v.surfaces,v.ex,v.kin].map(fmt)]))}
 <div class="spacer">${ids.map(([id,[l,n,lic,u,desc]])=>`<div class="entry"><strong>${source(id)}</strong>　<span class="badge">${E(lic)}</span><p class="fine">${E(desc)}</p></div>`).join('')}</div>
 <div class="tags gap">${['NOTICE.md','SL_morph.xml.gz','SL_morph_dtd.txt','Heritage.py','slp_core.py','restore.py','LGPLLR.pdf','Vidyut.txt','Sandhi.txt','GreekInflexion.txt','LSJ.txt','Gentium.txt','Nagari.txt'].map(x=>ext('/licences/'+x,x.split('.')[0])).join(' ')} ${ext('https://en.wiktionary.org/wiki/Wiktionary:Copyrights','Wiktionary')} ${ext('https://creativecommons.org/licenses/by-sa/4.0/','BY-SA 4.0')} ${ext('https://creativecommons.org/licenses/by-sa/3.0/','BY-SA 3.0')} ${ext('https://creativecommons.org/licenses/by/4.0/','BY 4.0')}</div><p class="fine spacer">所有查詢皆在本機執行；僅點擊外部出處時才會開啟原站。</p></section>`
}

/* ===== Modal Dialog with Reliable Focus Restoration (K1) ===== */
let typed='',otherHits=[],otherQ='',replaceAt=1;
function popup(title,body,opener=document.activeElement){
 if(!modal.open&&opener instanceof HTMLElement)modalOpener=opener;
 modal.innerHTML=`<div class="dialog-head"><h2 tabindex="-1">${E(title)}</h2><button type="button" class="mini" data-close aria-label="關閉視窗">關閉 ×</button></div><div class="dialog-body">${body}</div>`;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 const autoFocus=modal.querySelector('input[type="search"], input[type="text"], .dialog-head h2');
 autoFocus?.focus({preventScroll:true});
}
modal.addEventListener('close',()=>{
 if(modalOpener&&modalOpener.isConnected){
  const el=modalOpener;modalOpener=null;
  requestAnimationFrame(()=>el.focus({preventScroll:true}));
 }else modalOpener=null;
});
modal.addEventListener('click',e=>{
 if(e.target===modal)modal.close();
});

function fail(err){
 $('#view').removeAttribute('aria-busy');
 $('#live').textContent='查詢發生錯誤：'+err.message;
 console.error(err);
}

function changeGroup(i,j,k,restoreSelector=''){
 const a=panels[i];if(!a||!a.groups[j])return;
 // If staying in the exact same group and picking a cell, update in place (zero focus loss!)
 if(j===a.i&&k){selectCellInPlace(i,k);return}
 focus=i;a.i=j;const b=a.groups[j];
 picked=k||(b.cells[picked]?picked:b.sel||['1-sg','nom-sg','3-sg'].find(c=>b.cells[c])||Object.keys(b.cells)[0]);
 sync();draw();saveHistoryState();
 const targetSel=restoreSelector||(k?`article[data-panel="${i}"] button[data-cell="${CSS.escape(k)}"]`:`article[data-panel="${i}"] .groupsel`);
 const el=targetSel?$(targetSel):null;
 el?.focus({preventScroll:true});
}
const category=g=>g.type==='decl'&&!g.kind?g.d||'decl':g.d||g.kind||g.ten||'other';

function candidates(opener){
 popup('詞頭與全部分析',`<p class="fine">${hits.some(h=>h[7])?'依鍵位與備用拼音列出有資料的讀法。不同語言的拼音相合並不表示同源。':'優先列原拼相合者，其次列忽略重音與長短音的候選。'}至多 44 個詞頭，各列前 10 筆分析。</p>`+hits.map(([l,h,n,g,an,ids,,form,method],i)=>`<div class="entry"><div class="tags"><small>${names[l]}${method?' · '+inputNames[method]:''}${form&&form!==h?" · "+E(form)+" →":""}</small><button type="button" class="linkword" data-hit="${i}">${E(h)}</button><span class="fine">${E(g)}</span></div><div class="fine">${ids.map(src).join(' · ')}</div>${an.map(([w,t,id,p],j)=>`<button type="button" class="choice" data-hit="${i}" data-reading="${j}"><span class="lex">${E(w)}</span>　${E(lab(t))}　<small>${E(p)} · ${src(id)}</small></button>`).join('')}</div>`).join(''),opener)
}
function custom(i,opener){
 replaceAt=i;
 popup(i>=panels.length?'加入對讀詞':'換詞對照',`<form id="otherform" class="tags"><input class="filter" type="search" aria-label="對讀詞" required maxlength="150" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="原文、Mac 鍵位、HK 或 *祖根" id="otherq"><button class="primary" type="submit">查詢</button></form><div id="otherhits" class="spacer"><div class="tags"><small>常用詞：</small>${['φέρω','bhṛ','δίδωμι','dā','mātṛ','πατήρ','chid','λανθάνω'].map(q=>`<button type="button" class="linkword" data-other="${E(q)}">${E(q)}</button>`).join('')}</div></div>`,opener);
}
async function findOther(q){
 const box=$('#otherhits');box.textContent='查找詞形…';
 const data=await api('search',{q,lang:'auto'});if(!box.isConnected||q!==$('#otherq').value.trim())return;
 otherHits=data.hits;otherQ=data.roman?q:data.q;
 box.innerHTML=otherHits.map(([l,h,n,g,an],j)=>`<button type="button" class="choice" data-pick="${j}"><small>${names[l]}</small>　<span class="lex">${E(h)}</span>　${E(g)}<br><small>${n<14?'相近詞頭　':''}${E(an.slice(0,3).map(([w,t])=>w+' · '+lab(t)).join(' / '))}</small></button>`).join('')||'<p class="fine">無相合詞頭。</p>'
}
async function selectOther(j){
 const [l,h]=otherHits[j],token=++queryID;
 const selectedQ=otherHits[j][7]||otherQ;
 const a=await panel(l,h,selectedQ);if(token!==queryID)return;
 panels[replaceAt]=a;rel=null;pinned=true;
 if(replaceAt===originalSide){query=otherQ;typed=selectedQ;hits=otherHits;lang=l;backLinks=[];$('#q').value=otherQ;$('#lang').value=l}
 sheet='morph';
 if(!panels[focus]?.groups.length)focus=replaceAt;
 if(a.groups[0]?.sel||panels.length===1){focus=replaceAt;picked=a.groups[0]?.sel||Object.keys(a.groups[0]?.cells||{})[0]}
 sync();draw();trail();saveHistoryState()
}
async function witnesses(i,w,offset=0,only='',opener){
 const a=panels[i],data=await api('examples',{lang:a.l,h:a.h,word:w,offset,source:only});
 const pager=(n,label)=>`<button type="button" class="mini" data-witness="${E(w)}" data-only="${E(only)}" data-offset="${n}" data-side="${i}">${label}</button>`;
 popup((w||a.h)+' · '+fmt(data.total)+' 筆原文語料',`<p class="fine">${a.l==='gr'?'希臘語語料跨時期收錄，須核對作者、作品與方言。':'RV 採吠陀重音轉寫，DCS 跨多時期；DCS 註釋末尾 * 代表語料庫推回的連音前拼法。'}${w?' 本列為詞頭與寬鬆字形匹配，請確認格位與上下文。':''}</p><div class="between spacer">${offset?pager(Math.max(0,offset-30),'← 上頁'):'<span></span>'}${data.total>offset+30?pager(offset+30,'下頁 →'):''}</div>${readings(data.rows)||'<p class="fine gap">此範圍尚無用例，可另查辭典引句。</p>'}${w?'<div class="spacer">'+pager(0,'瀏覽整個詞頭用例')+'</div>':''}`,opener)
}
function proof(i,k,opener){
 const a=panels[i],b=a.groups[a.i],rows=b.cells[k];
 const [l,n,lic,u,desc]=info.sources[rows[0][0]];
 const v=rows[0][3].includes('跨來源補形')?'跨來源補形候選':['rg','rs'].includes(b.src)?'文法規則選編':b.src==='ed'?'文獻重建':b.src==='wp'?'開放重建候選':b.src==='gi'?'教材核對生成形':b.src==='mor'?'分析器候選':['nom','dn','gl'].includes(b.src)?'依詞幹推算':['rv','dx'].includes(b.src)?'原文語料記錄':['vy','sh'].includes(b.src)?'文法引擎生成':'轉錄形態記錄';
 popup(a.h+' · '+v,`<div class="tags">${source(rows[0][0])} <span class="badge">${E(lic)}</span> <span class="badge">${E(b.period)}</span></div><p class="fine spacer">${E(desc)}</p><p class="fine">${E(englishLabel(b,k))}　${ext('https://adyates.com/wp-content/uploads/2025/09/lundquistyates2018morph.pdf#page='+((b.type==='decl')?'35':'70'),'比較形態學參照')}${b.src==='sh'?' · '+ext('https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_IV#266','Whitney §266'):''}</p>${rows.map(r=>{
  const {cut,hints}=extraRule(a,b,k,r[1]);
  return `<div class="entry"><h3 class="lex">${word(a,r)}</h3><p>${E(lab(r[2]))}</p><p class="mono fine">${E(r[2])}</p>${a.l==='sa'?tagLinks(b,k,r[1]):''}${cut?'<div class="seg">'+E(cut)+'</div>':''}<p class="fine">${E(r[3])}</p>${hints.concat(grammar(a,b,k)).map(x=>'<p>'+E(x)+'</p>').join('')}${l!=='pie'?`<div class="spacer"><button type="button" class="mini" data-side="${i}" data-witness="${E(r[1])}">核對原文語料</button></div>`:''}</div>`
 }).join('')}
 ${peerEvidence(a,b,k,i)}${a.b.map(r=>'<div class="entry">'+pairLink(r,r[1]+' · '+r[2])+' <span class="grade">'+r[10]+' · '+gradeNames[r[10]]+'</span>'+citeRow(r)+'</div>').join('')}
 <p class="tip spacer">${l==='pie'?'星號代表構擬；單一格位的文獻依據不能推及整張範式。':'來源切分與生成規則屬共時描述，不等於歷史音變。'}</p>`,opener)
}

/* ===== Global Events ===== */
document.addEventListener('click',async e=>{
 // Save state synchronously before any internal hash link navigates away (G2 / D1 / D2 / E1)
 const anchor=e.target.closest('a[href^="#"]');
 if(anchor){
  if(anchor.matches('.head-link')&&new URL(location.href).searchParams.get('timing')==='1')lookupStart=performance.now();
  if(modal.open)modal.close();
  saveHistoryState();
  return
 }
 const el=e.target.closest('button');if(!el)return;
 const d=el.dataset,i=Number(d.side??el.closest('[data-panel]')?.dataset.panel??0);
 try{
  if(d.close!==undefined){modal.close();return}
  if(d.q!==undefined){if(modal.open)modal.close();go(d.q,d.l);return}
  if(d.volumeIndex!==undefined){
   const section=$$('.library-col')[Number(d.volumeIndex)];
   if(section){section.scrollIntoView({block:'start'});section.querySelector('a')?.focus({preventScroll:true})}
   return
  }
  if(d.page!==undefined){drawRoots(+d.page);saveHistoryState();return}
  if(d.parallel!==undefined){modal.close();await useParallel(+d.parallel);return}
  if(d.other!==undefined){$('#otherq').value=d.other;await findOther(d.other);return}
  if(d.pick!==undefined){modal.close();await selectOther(+d.pick);return}
  if(d.hit!==undefined){if(modal.open)modal.close();const h=hits[+d.hit],r=h[4][d.reading];await choose(h,r?r[0]:d.spelling||h[7]||typed,r?r[1]+'@'+r[2]:'');return}
  if(d.cell!==undefined){selectCellInPlace(i,d.cell);return}
  if(d.quickcell!==undefined){
   selectCellInPlace(i,d.quickcell);
   $(`button[data-quickcell="${CSS.escape(d.quickcell)}"]`)?.focus({preventScroll:true});
   return
  }
  if(d.scrollPanel!==undefined){
   const target=$(`article[data-panel="${d.scrollPanel}"]`);
   if(target){
    target.scrollIntoView({block:'start'});
    (target.querySelector('td:is(.picked,.related,.functional) button')||target.querySelector('button'))?.focus({preventScroll:true})
   }
   return
  }
  if(d.path!==undefined){showPath(+d.path,el);return}
  if(d.list!==undefined){tableList(+d.list,el);return}
  if(d.group!==undefined){if(modal.open)modal.close();changeGroup(i,+d.group,'',`article[data-panel="${i}"] .shortcuts button[data-group="${d.group}"]`);return}
  if(d.proof!==undefined){proof(i,d.proof,el);return}
  if(d.witness!==undefined){await witnesses(i,d.witness,Number(d.offset||0),d.only||'',el);return}
  switch(d.act){
   case 'supplement':await fetchSupplement(i,el);break;
   case 'evidence':{
    const box=$('#pair-evidence');
    box.hidden=!box.hidden;
    el.setAttribute('aria-expanded',String(!box.hidden));break
   }
   case 'roman':romanGuide(el);break;
   case 'other-senses':{
    const a=panels[i];a.groups=a.alternates;a.alternates=[];a.versions=uniq(a.groups.map(g=>g.layer));a.b=[];a.linksByHead=[];
    rel=null;pinned=true;changeGroup(i,0);break
   }
   case 'analyses':candidates(el);break;
   case 'parts':{
    if(delayedLookup&&!parts.length){
     const stamp=queryID;
     el.disabled=true;el.textContent='正在分析…';
     try{
      const analysis=await api('split',{q:typed,lang:panels[originalSide]?.l||hits[0]?.[0]});
      if(stamp===queryID)parts=analysis
     }
     finally{el.disabled=false;el.textContent='連音拆詞'}
     if(stamp!==queryID)return
    }
    popup('連音與拆詞',(partList()||'<p>未找到可用的拆詞。</p>')+'<p class="fine spacer">按規則反推或語料切分所得，不代表句義或唯一讀法。</p>',el);break}
   case 'parallel':parallels(el);break;
   case 'compare':custom(panels.length>2?2:panels.length===2?1-focus:panels.length,el);break;
   case 'switch':custom(i,el);break;
   case 'restore':history.replaceState(null,'');await load()
  }
 }catch(ex){fail(ex)}
});

document.addEventListener('change',e=>{
 let el=e.target;
 if(el.id==='edition'){
  prefs.open=false;
  ed=el.value;info=null;rootRows=[];lastBook=null;bookState={};
  if(sheet==='mw'&&ed==='open')sheet='morph';
  if(route==='read')go(query,lang);
  else{
   let o=Object.fromEntries(current().s);delete o.ed;
   if(o.book==='mw'&&ed==='open'){o={book:'dc',mode:'head',q:o.h||o.q||''}}
   sendRoute(route,o)
  }
  return
 }
 if(['length','script'].includes(el.id)){
  if(route==='verbs'&&$('#verbScript')){$('#verbScript').value=$('#script').value;verbPage(current().s,++queryID).catch(fail);return}
  if(route==='read'&&sheet==='morph'&&panels.length){
   const activeId=el.id;
   draw();
   document.getElementById(activeId)?.focus({preventScroll:true});
   saveHistoryState();
  }
  return
 }
 const i=el.closest('[data-panel]')?.dataset.panel;
 if(i===undefined)return;
 const a=panels[+i],b=a.groups[a.i];let j;let cls='';
 if(el.matches('.layer')){j=a.groups.findIndex(g=>g.layer===el.value);cls='.layer'}
 else if(el.matches('.cats')){j=a.groups.findIndex(g=>g.layer===b.layer&&category(g)===el.value);cls='.cats'}
 else if(el.matches('.groupsel')){j=+el.value;cls='.groupsel'}
 else return;
 changeGroup(+i,j,'',`article[data-panel="${i}"] ${cls}`)
});

document.addEventListener('submit',e=>{
 e.preventDefault();
 if(e.target.id==='finder'){$('#keyPreview').hidden=true;$('#q').blur();const q=$('#q').value.trim();
  lookupStart=q&&$('#mode').value==='word'&&new URL(location.href).searchParams.get('timing')==='1'?performance.now():0;
  if(q)readSearch(q,$('#lang').value,$('#mode').value)}
 if(e.target.matches('.family-chooser')){
  const o=Object.fromEntries(new FormData(e.target));
  sendRoute(ed,{q:o.gr,l:'gr',h:o.gr,family:e.target.dataset.family,peer:o.sa})
 }
 if(e.target.id==='otherform')findOther($('#otherq').value.trim()).catch(fail)
});

window.addEventListener('hashchange',()=>{
 if(modal.open)modal.close();
 load().catch(fail);
});

// Keyboard UX: '/' focuses active page search; Arrow keys navigate inside paradigm matrix!
const navButton=$('#contents'),prefs=$('#preferences');
function showNavigation(open){
 navButton.setAttribute('aria-expanded',String(open));
 if(open)prefs.open=false
}
navButton.addEventListener('click',()=>showNavigation(navButton.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{
 if(!navButton.contains(e.target))showNavigation(false);
 if(!prefs.contains(e.target))prefs.open=false;
 if(!e.target.closest('#finder'))$('#keyPreview').hidden=true
});
document.addEventListener('focusin',e=>{
 if(!e.target.closest('.masthead'))showNavigation(false);
 if(!prefs.contains(e.target))prefs.open=false;
 if(!e.target.closest('#finder'))$('#keyPreview').hidden=true
});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||modal.open)return;
 if(prefs.open){prefs.open=false;prefs.querySelector('summary').focus()}
 if(navButton.getAttribute('aria-expanded')==='true'){showNavigation(false);navButton.focus()}
 $('#keyPreview').hidden=true
});

document.addEventListener('keydown',e=>{
 if(modal.open)return;
 const tag=document.activeElement?.tagName;
 if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!['INPUT','TEXTAREA','SELECT'].includes(tag)){
  const inp=route==='read'?$('#q'):$('#bookForm [type="search"], #verbForm [type="search"], #termForm [type="search"], #pairForm [type="search"], #rootInput');
  if(inp&&!inp.closest('[hidden]')){e.preventDefault();inp.focus();inp.select()}
  return
 }
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)&&document.activeElement?.matches('.matrix button[data-cell]')){
  const btn=document.activeElement,td=btn.closest('td'),tr=td?.closest('tr'),tbody=tr?.closest('tbody');
  if(!tbody)return;
  const rows=[...tbody.querySelectorAll('tr')];
  let r=rows.indexOf(tr),c=[...tr.children].indexOf(td);
  const dr=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;
  const dc=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
  let nr=r+dr,nc=c+dc;
  while(nr>=0&&nr<rows.length&&nc>=1&&nc<rows[nr].children.length){
   const nextBtn=rows[nr].children[nc]?.querySelector('button[data-cell]');
   if(nextBtn){e.preventDefault();nextBtn.focus();return}
   nr+=dr;nc+=dc;
  }
 }
});

if(location.protocol==='file:')$('#view').innerHTML='<section class="empty-recovery"><h2>請由本機服務開啟百科</h2><p>請雙擊上層資料夾的「開啟百科.command」或「開啟公開候選版.command」；本頁需透過本機 Python 服務讀取 SQLite 詞庫。</p></section>';
else {catalogueEvents();load().catch(fail)}

function quickMenu(a,i){
 const g=a.groups[a.i];
 const inLayerTerms=uniq(a.groups.filter(x=>x.layer===g.layer).map(category));
 const allTerms=uniq([...inLayerTerms,...a.groups.map(category)]).filter(Boolean);
 const curTerm=category(g);
 return `<div class="shortcuts" aria-label="切換屈折系統">${allTerms.map(t=>{
  let j=a.groups.findIndex(z=>z.layer===g.layer&&category(z)===t);
  const inLayer=j>=0;
  if(!inLayer)j=a.groups.findIndex(z=>category(z)===t);
  const on=curTerm===t;
  const lbl=({decl:'變格',other:'其他'})[t]||C[t]||lab(t);
  return `<button type="button" class="${on?'chosen':''}${inLayer?'':' other-layer'}" aria-pressed="${on}" data-group="${j}" title="${E(inLayer?'於目前來源切換':'切換至收錄此系統之來源')}">${E(lbl)}</button>`
 }).join('')}</div>`
}
function tableList(i,opener){
 const a=panels[i];
 popup(a.h+' · 全部範式（'+a.groups.length+'）',`<div class="tags"><input class="filter" type="search" id="tableQ" placeholder="主動、分詞、aorist、Vedic…" aria-label="篩選範式"><select aria-label="篩選資料層" id="tableFilter"><option value="">全部來源</option>${a.versions.map(v=>opt(v,[src(v.split('|')[0]),...v.split('|').slice(1)].filter(Boolean).join(' · '))).join('')}</select></div><p class="fine spacer">各來源獨立分列，點任一列即切換。</p><div id="tableBody"></div>`,opener);
 function update(){
  let txt=$('#tableQ').value.toLowerCase().trim().split(/\s+/),v=$('#tableFilter').value;
  $('#tableBody').innerHTML=a.groups.map((g,j)=>{
   const t=[src(g.src),g.period,g.code].filter(Boolean).join(' · '),en=englishLabel(g);
   if(v&&v!==g.layer||!txt.every(x=>(g.title+' '+en+' '+t).toLowerCase().includes(x)))return '';
   return `<button type="button" class="choice ${j===a.i?'chosen':''}" data-side="${i}" data-group="${j}"><strong>${E(g.title)}</strong> · ${Object.keys(g.cells).length} 格 · <span class="lex">${E(Object.values(g.cells)[0]?.[0]?.[1])}</span><br><small>${E(en)} · ${E(t)}</small></button>`
  }).join('')||'<p class="fine">此來源尚無符合表格。</p>'
 }
 $('#tableQ').oninput=update;$('#tableFilter').onchange=update;update();
}

let options=[];
function parallels(opener){
 options=[];let lines='';
 for(let [i,a] of panels.entries()){
  if(a.l==='pie')continue;
  const side=a.l==='gr'?1:2;
  for(const r of parallelsIndex){
   if(!r[side].split(' ').includes(a.h))continue;
   lines+=`<div class="entry"><strong>${E(a.h)} · ${r[0]}</strong><div class="tags spacer">${r[3-side].split(' ').map(h=>{
    const j=options.push([i,h,r[0],r[3],parallelsIndex.indexOf(r)])-1;return `<button type="button" class="linkword" data-parallel="${j}">${E(h)}</button>`
   }).join('')}</div><p class="fine">${r[3]}</p><div class="tags">${atlas.axes[parallelsIndex.indexOf(r)].refs.map(([u,v])=>ext(u,v)).join(' ')}</div></div>`
  }
 }
 popup('選擇相同構詞類型的例詞',(lines||'<p class="fine">尚無編者配對，可按「自選並排」對比他詞。</p>')+atlasTab('P','','列出本類組合'),opener)
}
async function useParallel(j){
 const [i,h,topic,note,axis]=options[j],a=panels[i],token=++queryID,b=await panel(a.l==='gr'?'sa':'gr',h,'');if(token!==queryID)return;
 panels=a.l==='gr'?[a,b]:[b,a];focus=a.l==='gr'?0:1;originalSide=focus;sheet='morph';
 const g=a.groups.findIndex(x=>axis===5?x.ten==='prf'&&x.mood==='ind'&&x.voice==='act':axis===14?x.ten==='ipf'&&x.mood==='ind'&&x.voice==='act':axis===15?x.ten==='prs'&&x.mood==='opt'&&x.voice==='act':a.groups.some(y=>y.type==='verb')?x.ten==='prs'&&x.mood==='ind'&&x.voice==='act'&&!x.d&&(!a.preferred||x.code===a.preferred):x.type==='decl'&&(!nominalGenders[a.h]||x.gen===nominalGenders[a.h]));
 if(g>=0)a.i=g;
 rel=atlas.patterns.find(x=>x[1]===panels[0].h&&x[2]===panels[1].h&&+x[5]===axis);pinned=true;
 picked=['nom-sg','1-sg','3-sg'].find(k=>a.groups[a.i]?.cells[k])||'';sync();draw();trail();saveHistoryState()
}

const notes=[{"g":"λανθάνω","short":"鼻音中綴","rows":[["現在式","1 單","λανθάνω|{λα}[ν]{θ}[άν]ω","chinadmi|{chi}[na]{d}mi"],["不定過去","1 單","ἔλαθον|ἔ{λαθ}ον","acchidam|a{cchid}am"],["完成式","3 單","λέληθε|[λέ]{ληθ}ε","ciccheda|[ci]{cched}a"]],"analysis":[["回到希臘語內部","λα-ν-θ-άν-ω 裡，第一個 ν 插在 λαθ- 的末輔音之前，-αν- 另外接在後面。ἔ-λαθ-ον 兩者都沒有。λέ-ληθ-ε 又用了重疊音節和另一個母音等級。"],["在梵語重做一次","第 7 類強幹 chi-na-d- 在 d 前插入 -na-。換到 a-cchid-a-m 和 ci-cched-a，鼻音不見了。短母音後可見 cch 的寫法，完成式另有 ci- 和 i ∼ e 的交替。"],["限制結論","15:55 前後，講者用 √dviṣ 和 √chid 討論哪個詞幹最基本，17:07 才轉到 λανθάνω。這兩欄都示範鼻音中綴，沒有理由把「躲過注意」和「切斷」重建成同一個詞根。"]],"refs":[["Smyth §523","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s523"],["Smyth · λ","https://grammars.alpheios.net/smyth/xhtml/ppl.html"],["Whitney §684","https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_IX#684"],["Learn Sanskrit · 第 2、7 類","https://learnsanskrit.org/guide/verbs-1/the-ad-and-rudh-classes/"]],"time":955,"aux":1027},{"g":"φαίνω","short":"隱去的音","rows":[["現在式","3 單","φαίνει|{φαίν}ει","bhāti|{bhā}ti"],["未來式","3 單","φανεῖ|{φαν}εῖ","bhāsyati|{bhā}[sya]ti"],["不定過去","3 單","ἔφηνε|ἔ{φην}ε","abhāsīt|a{bhā}[s]īt"]],"analysis":[["現在的 ι 從哪來","先以希臘語內部的 φαν- 為底。歷史分析用 *phan-yō 示意現在詞幹。n 後的滑音 *y 在這個環境留下 -αιν-，所以字典詞頭是 φαίνω。"],["從另一條路得到 η","第一不定過去可示意成 *e-phan-s-a。鼻音後的 s 消失，前面短 α 補償延長，在這個 Attic 環境成為 η，得到 ἔφηνα。未來式則經 φανέω 收縮為 φανῶ。"],["分開構詞和詞源","梵語 √bhā「發光」可直接加 -ti，第 2 類。反過來看希臘語，不能把 φαν- 整段當作共同祖根。兩邊常聯繫到 *bʰeh₂-「發光」這一詞族，但希臘語的 -ν- 和現在標記 *-y- 都不能直接抄入梵語。"]],"refs":[["Smyth §518","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s518"],["Smyth §535","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s535"],["Smyth §544","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s544"],["Smyth · φ","https://grammars.alpheios.net/smyth/xhtml/ppf.html"],["Massetti · *bʰeh₂-","https://www.cambridge.org/core/journals/classical-quarterly/article/comparative-lens-on-meaning-etymology-and-phraseology/8BC1D4868E468BCD5BEAF8A12A3E466D"]],"time":955,"aux":2013},{"g":"φέρω","short":"主題母音","rows":[["現在式","1 單","φέρω|{φέρ}ω","bharāmi|{bhar}[ā]mi"],["現在式","1 複","φέρομεν|{φέρ}[ο]μεν","bharāmaḥ|{bhar}[ā]maḥ"],["現在式","2 複","φέρετε|{φέρ}[ε]τε","bharatha|{bhar}[a]tha"],["未完成過去","3 單","ἔφερε|ἔ{φερ}[ε]","abharat|a{bhar}[a]t"]],"analysis":[["找出主題母音","φερ-ο-μεν、φερ-ε-τε 的 ο／ε 介於詞根和人稱詞尾。梵語第 1 類的 bhar-ā-maḥ、bhar-a-tha 也有主題母音。這兩組的分布各有發展，別逐格把 ο 換成 ā。"],["提出可以檢驗的對應","希臘語 φ 在古典期讀送氣的 p，梵語 bh 是濁送氣音。和拉丁語詞首 f 一起比，傳統重建採 *bʰ。希臘語 ε 和拉丁語 e 也幫我們判斷梵語 a 在本例對應 *e。"],["測試重建的邊界","這支持共有的 *bʰer-，旁證是 IE-CoR 5036。梵語字典記 √bhṛ，常見強化形為 bhar-。希臘語未來 οἴσω 和不定過去 ἤνεγκον／ἤνεγκα 另用其他來源的詞幹，屬補充法。"]],"refs":[["Smyth §429","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.9.html#s429"],["Smyth §499","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s499"],["Smyth · φ","https://grammars.alpheios.net/smyth/xhtml/ppf.html"],["IE-CoR 5036","https://iecor.clld.org/cognatesets/5036"],["UT Austin · bher-","https://lrc.la.utexas.edu/lex/master/0229"],["LiLa · LIV","https://github.com/CIRCSE/LIV"]],"time":491,"aux":765},{"g":"εἰμί","short":"無主題母音","rows":[["現在式","1 單","εἰμί|{εἰ}μί","asmi|{as}mi"],["現在式","3 單","ἐστί|{ἐσ}τί","asti|{as}ti"],["現在式","1 複","ἐσμέν|{ἐσ}μέν","smaḥ|{s}maḥ"],["現在式","3 複","εἰσί|εἰσί","santi|{s}anti"]],"analysis":[["從最透明的一格開始","ἐσ-τί、as-ti、拉丁語 es-t 共同比出 s 和 t 的界線。詞根直接接詞尾，中間沒有 φέρ-ε-τε 那樣的主題母音。"],["回頭處理例外","第一人稱可從較早的 *es-mi 出發。希臘語失去 μ 前的 s，母音補償延長，Attic 寫作 ει。梵語 asmi 還清楚看得到 s。"],["把強弱幹分開","梵語 as-mi 與 s-maḥ 顯示有母音與零級的交替。Attic ἐσμέν 把 ἐσ- 推廣到這一格。常見重建為 *h₁es- ∼ *h₁s-，開頭的喉音不能只從這三行字母推定。"]],"refs":[["Smyth §768","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s768"],["Whitney §636","https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_IX#636"],["LiLa · LIV","https://github.com/CIRCSE/LIV"],["Leppänen · 表 17","https://edoc.ub.uni-muenchen.de/24098/1/Leppaenen_Ville.pdf#page=111"]],"time":651,"aux":544},{"g":"εἶμι","short":"強幹與弱幹","rows":[["現在式","1 單","εἶμι|{εἶ}μι","emi|{e}mi"],["現在式","1 複","ἴμεν|{ἴ}μεν","imaḥ|{i}maḥ"],["現在式","3 單","εἶσι|{εἶ}σι","eti|{e}ti"],["現在式","2 複","ἴτε|{ἴ}τε","itha|{i}tha"]],"analysis":[["換人稱檢查","εἶ-μι／ἴ-μεν 反覆出現的差異是 ει／ι。梵語 e-mi／i-maḥ 的 e／i 在相同欄位交替。這裡沒有另外一個主題母音。"],["提出兩種等級","通常把這個詞根記成 *h₁ey-，也寫作 *h₁ei̯-。完整級 *h₁ey- 和零級 *h₁i- 可以解釋這兩組。*y 在零級充當音節核心，寫作 i。"],["不要把時間一起搬過去","形態上是兩個古老的無主題現在式。Attic 若要說「我正在去」，常用 ἔρχομαι。梵語 emi 不必因為 εἶμι 常有未來義就一律譯成未來。"]],"refs":[["Smyth §773","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s773"],["Smyth §774","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s774"],["Whitney §612","https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_IX#612"],["Leppänen · 表 17","https://edoc.ub.uni-muenchen.de/24098/1/Leppaenen_Ville.pdf#page=111"],["LiLa · LIV","https://github.com/CIRCSE/LIV"]],"time":663,"aux":564},{"g":"δίδωμι","short":"現在式重疊","rows":[["現在式","1 單","δίδωμι|[δί]{δω}μι","dadāmi|[da]{dā}mi"],["現在式","1 複","δίδομεν|[δί]{δο}μεν","dadmaḥ|[da]{d}maḥ"],["現在式","3 單","δίδωσι|[δί]{δω}σι","dadāti|[da]{dā}ti"],["不定過去","3 單","ἔδωκε|ἔ{δω}[κ]ε","adāt|a{dā}t"]],"analysis":[["拆掉第一層","δί-δω-μι、da-dā-mi 各多出一個以 d 起頭的音節。它們都標示現在詞幹。兩種語言採用的重疊母音不同。"],["現在詞幹內部還會變","1 複的 δί-δο-μεν、da-d-maḥ 保留重疊。ω 變 ο，梵語根部的 ā 則沒有了。強弱交替和有無重疊是兩個問題。"],["試著解釋 ω","*deh₃- 是同源詞典採用的重建。*h₃ 使相鄰的 *e 帶 o 色彩，在這個位置消失後留下長母音。梵語的 ā 本身不能告訴你是哪個喉音。可改和 τίθημι、ἵστημι 對照。"]],"refs":[["Smyth §738","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s738"],["Smyth §551","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s551"],["Learn Sanskrit · 第 3 類","https://learnsanskrit.org/guide/verbs-1/the-hu-class/"],["IE-CoR 405","https://iecor.clld.org/cognatesets/405"],["LiLa · LIV","https://github.com/CIRCSE/LIV"],["Willi · 第 30 頁，註 3","https://api.pageplace.de/preview/DT0400.9781108173834_A32163953/preview-9781108173834_A32163953.pdf#page=64"]],"time":1303,"aux":1337},{"g":"τίθημι","short":"送氣與異化","rows":[["現在式","1 單","τίθημι|[τί]{θη}μι","dadhāmi|[da]{dhā}mi"],["現在式","1 複","τίθεμεν|[τί]{θε}μεν","dadhmaḥ|[da]{dh}maḥ"],["現在式","3 單","τίθησι|[τί]{θη}σι","dadhāti|[da]{dhā}ti"],["不定過去","3 單","ἔθηκε|ἔ{θη}[κ]ε","adhāt|a{dhā}t"]],"analysis":[["先找真正的根首","τί-θη-μι 對 da-dhā-mi，重疊音節的 τ、d 都不送氣。根首 θ、dh 都保留送氣。這是兩語討論 Grassmann 異化律時的經典例子。"],["把對應放入更大的系列","傳統分析用 *dʰ 對應希臘語 θ、梵語 dh。和 φέρ-／bhar- 一樣，這裡的希臘語是清送氣，梵語是濁送氣。重疊的第一個音節另受異化影響。"],["拿「給」做對照","*dʰeh₁- 的 *h₁ 不把 e 染成 o，因此有 θη-。*deh₃- 則有 δω-。兩個梵語強幹都出現 ā。希臘語在這裡保留了一項梵語無法單獨展示的對立。"]],"refs":[["Smyth §447","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.9.html#s447"],["Smyth §738","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s738"],["Smyth §551","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s551"],["Whitney §668","https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_IX#668"],["UNC · Grassmann 異化律","https://users.castle.unc.edu/~jlsmith/ling202/demos/1114_grimm-and-exceptions.pdf#page=5"],["LiLa · LIV","https://github.com/CIRCSE/LIV"],["Willi · 第 30 頁，註 3","https://api.pageplace.de/preview/DT0400.9781108173834_A32163953/preview-9781108173834_A32163953.pdf#page=64"]],"time":1351,"aux":1363},{"g":"ἵστημι","short":"站立與使立","rows":[["現在式","1 單","ἵστημι|[ἵ]{στη}μι","tiṣṭhāmi|[ti]{ṣṭh}[ā]mi"],["現在式","3 單","ἵστησι|[ἵ]{στη}σι","tiṣṭhati|[ti]{ṣṭh}[a]ti"],["不定過去","3 單","ἔστη|ἔ{στη}","asthāt|a{sthā}t"]],"analysis":[["先看沒有重疊的一格","ἔ-στη 和 a-sthā-t 讓人看到 st／sth 和長母音。比較拉丁語 stāre。傳統重建寫 *steh₂-。梵語 th 是一個送氣音，這裡不可另擬成希臘語 θ。"],["為何不是 ἵσταμι","*h₂ 給相鄰的 e 帶來 a 色彩。長 ā 在這個 Attic 環境轉成 η。弱幹 α 見於 ἵσταμεν。現在重疊的早期 *si- 在希臘語留下粗氣，梵語的 tiṣṭha- 則發展出不同的音形。"],["相同祖根，後來重新分類","希臘語保留 -μι 型的現在式，梵語 tiṣṭhati 雖有重疊，按傳統列第 1 類，帶主題母音。比較時看每個構件，不因為有重疊就一律編進第 3 類。"]],"refs":[["Smyth · ι","https://grammars.alpheios.net/smyth/xhtml/ppi.html"],["Smyth §738","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s738"],["Smyth §542","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s542"],["IE-CoR 309","https://iecor.clld.org/cognatesets/309"],["Willi · 第 30 頁，註 3","https://api.pageplace.de/preview/DT0400.9781108173834_A32163953/preview-9781108173834_A32163953.pdf#page=64"]],"time":1337,"aux":1769},{"g":"ζεύγνυμι","short":"鼻音的位置","rows":[["現在式","1 單","ζεύγνυμι|{ζεύγ}[νυ]μι","yunajmi|{yu}[na]{j}mi"],["現在式","3 單","ζεύγνυσι|{ζεύγ}[νυ]σι","yunakti|{yu}[na]{k}ti"],["旁證","名詞","ζυγόν|{ζυγ}όν","yugam|{yug}am"]],"analysis":[["名詞提供不同環境","ζυγόν 與 yugam 可和拉丁語 iugum 比較。名詞中看得見 g，也能確認 n 並非這個詞族所有形式的必要成分。"],["比較鼻音的位置","希臘語 ζεύγ-νυ-μι 以 -νυ- 為現在標記。梵語第 7 類 yu-na-j-mi 是中綴，弱形為 yu-ñ-j-，如 yuñjanti。和希臘語 -νυ- 構造較像的是第 5 類 su-no-ti。"],["保留兩層結論","兩個動詞可追溯至 *yewg-，也記 *i̯eu̯g-。認定共同詞根，仍允許各支用不同辦法建造現在詞幹。不能從字義相同推出每個鼻音都直接對應。"]],"refs":[["Smyth · ζ","https://grammars.alpheios.net/smyth/xhtml/ppz.html"],["Smyth §418","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.9.html#s418"],["Whitney §684","https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_IX#684"],["UT Austin · yoke 詞族","https://lrc.la.utexas.edu/lex/master/0785"],["LiLa · LIV","https://github.com/CIRCSE/LIV"]],"time":1119,"aux":1281},{"g":"λείπω","short":"元音交替","rows":[["現在式","3 單","λείπει|{λείπ}ει","riṇakti|{ri}[ṇa]{k}ti"],["完成式","3 單","λέλοιπε|[λέ]{λοιπ}ε","rireca|[ri]{rec}a"],["不定過去","3 單","ἔλιπε|ἔ{λιπ}ε","—"]],"analysis":[["先在希臘語內建模","λειπ- 是 e 級，λοιπ- 是 o 級，λιπ- 是零級。零級只抽掉交替位置的 e／o，剩下的 i 仍能作音節核心。這種交替叫 ablaut。"],["再看另一支怎麼造現在式","梵語 ri-ṇa-k-ti 在根末音前插入鼻音。拉丁語 linquō 也有鼻音，希臘語 λείπω 卻沒有。梵語的 ṇ 與前面的 r 有關。只比字典形式會錯過這組關係。"],["為什麼要第三支","把 λείπω、riṇakti 和 linquō 的末輔音放在一起，拉丁語 qu 提供唇化的線索。*leykʷ- 是綜合更多材料的分析。不能從這一組推出每個 π 都對應 k，也不能把所有 l 都換成 r。"]],"refs":[["Smyth §477","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.9.html#s477"],["Smyth §547","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s547"],["Smyth §564","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s564"],["Smyth · λ","https://grammars.alpheios.net/smyth/xhtml/ppl.html"],["Witczak · 鼻音中綴","https://ojs.srce.hr/fluminensia/article/download/21280/11477/78942#page=2"],["LiLa · LIV","https://github.com/CIRCSE/LIV"]],"time":1896,"aux":2072},{"g":"οἶδα","short":"沒有重疊的完成式","rows":[["完成式","1 單","οἶδα|{οἶδ}α","veda|{ved}a"],["完成式","1 複","ἴσμεν|{ἴσ}μεν","vidma|{vid}ma"],["完成式","2 單","οἶσθα|{οἶσ}θα","vettha|{vet}tha"]],"analysis":[["重建的詞根與詞幹分開寫","常見重建為 *weyd-「看見」，完成式單數用 o 級 *woyd-，弱幹用 *wid-。希臘語的詞首 *w 後來消失，較早的字母 ϝ 可以幫你記這個音。"],["驗算兩個等級","*oi 在希臘語留下 οι，梵語對應 e。弱幹則見 ι／i。οἶσθα 和 vettha 讓人看到一個特別的第二人稱詞尾。依 Smyth §799，ἴσμεν 的 σ 受 ἴστε 影響，較老的形式有 ἴδμεν。"],["形態與語意分開","「已看到，因此知道」是理解狀態義的線索。兩邊都是完成形，可以表示當下知道。VedaWeb 把「知道」列為 √vid- 2。別把表示「找到」的另一條 √vid 一起計入。"]],"refs":[["Smyth §794","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s794"],["Smyth §799","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s799"],["Whitney §790","https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_X#790"],["IE-CoR 2307","https://iecor.clld.org/cognatesets/2307"],["LiLa · LIV","https://github.com/CIRCSE/LIV"]],"time":2093,"aux":2037},{"g":"δο · θε · στα","short":"跨詞根驗算","rows":[["給予","強／弱","δίδωμι · δίδομεν|δί{δω}μι · δί{δο}μεν","dā|{dā}"],["放置","強／弱","τίθημι · τίθεμεν|τί{θη}μι · τί{θε}μεν","dhā|{dhā}"],["站立","強／弱","ἵστημι · ἵσταμεν|ἵ{στη}μι · ἵ{στα}μεν","sthā|{sthā}"]],"analysis":[["先為資料編號","把弱幹的 ε、α、ο 暫叫 E、A、O 三組。從這張表就能看見三組有別，尚未決定這些差異的發音或年代。"],["對照既有的重建","常見分析把「放」擬為 *dʰeh₁-，弱級 *dʰh₁-。「站」用 *steh₂-／*sth₂-，「給」用 *deh₃-／*dh₃-。在這些輔音間的零級環境，希臘語分別出現 ε、α、ο。"],["哪些結論仍需外證","強級 *eh₁、*eh₂、*eh₃ 大致給早期希臘語 ē、ā、ō。此處 Attic 的 ā 又變成 η。精確的喉音系統要靠更多詞族及安納托利亞語等獨立證據。h₁、h₂、h₃ 是符號，並不等於三個已知讀音。"]],"refs":[["Smyth §738","https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s738"],["IE-CoR 405","https://iecor.clld.org/cognatesets/405"],["IE-CoR 309","https://iecor.clld.org/cognatesets/309"],["Willi · 第 30 頁，註 3","https://api.pageplace.de/preview/DT0400.9781108173834_A32163953/preview-9781108173834_A32163953.pdf#page=64"],["LiLa · LIV","https://github.com/CIRCSE/LIV"]],"time":2289,"aux":450}];

function comparisonPath(g){
 const i=notes.findIndex(x=>x.g===g);
 return i>=0?`<button type="button" class="text-action" data-path="${i}">展開詞幹分析</button>`:''
}
function showPath(i,opener){
 const a=notes[i],link=s=>ext('https://www.youtube.com/watch?v=m-qr4a-m8CM&t='+s+'s','影片 '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0'));
 const line=(r,l)=>{
  const [w,pieces]=r.split('|');
  if(w==='—')return '—';
  const marked=E(pieces||w).replace(/\{([^}]+)\}/g,'<b>$1</b>').replace(/\[([^\]]+)\]/g,'<em>$1</em>');
  return `<div>${w.split(' · ').map(x=>jump(x,x,l)).join(' · ')}<div class="marked">${marked}</div></div>`
 };
 popup(a.g+' · '+a.short,`<p class="fine">點上行詞形回查原表；下行深綠為追蹤之詞根或詞幹，淺金標出特別對照之構件。</p>
 <div class="scroller"><table class="paths"><thead><tr><th scope="col">對讀</th><th scope="col">Greek</th><th scope="col">Sanskrit</th></tr></thead><tbody>${a.rows.map(([t,n,g,s])=>`<tr><td>${E(t)}<br><small>${E(n)}</small></td><td>${line(g,'gr')}</td><td>${line(s,'sa')}</td></tr>`).join('')}</tbody></table></div>
 ${a.analysis.map(([t,v])=>`<div class="entry"><strong>${E(t)}</strong><p>${E(v)}</p></div>`).join('')}
 <div class="tags spacer">${[a.time,a.aux].filter(Boolean).map(link).join(' ')} ${a.refs.map(([t,url])=>ext(url,t)).join(' ')}</div>
 <div class="tags gap">${notes.map((v,j)=>j===i?'':`<button type="button" class="mini" data-path="${j}">${E(v.short)}</button>`).join('')}</div>`,opener)
}

function peerEvidence(a,b,k,i){
 const seen=new Set();
 const here=b.cells[k].map(r=>plain(r[1],a.l));
 let links=[];
 for(const [j,other] of a.groups.entries()){
  if(b.src===other.src||other.type!==b.type||!other.cells[k]||other.kind!==b.kind||other.d!==b.d)continue;
  if(['mood','voice','ten'].some(s=>b[s]&&other[s]&&b[s]!==other[s]))continue;
  if(b.gen&&other.gen&&b.gen!==other.gen)continue;
  const same=other.cells[k].find(r=>here.includes(plain(r[1],a.l)));
  if(!same||seen.has(other.layer))continue;
  seen.add(other.layer);
  links.push(`<button type="button" data-side="${i}" data-group="${j}" class="choice"><strong>${E(same[1])}</strong> · ${E(lab(same[2]))}<br><span class="fine">${E([src(same[0]),same[4],other.code].filter(Boolean).join(' · '))}</span></button>`);
 }
 return links.length?`<details class="info"><summary>同格同形的其他來源（${links.length}）</summary><p class="fine">略去長短標記或吠陀音高；詞義與時期須另核，點選可切換表格。</p>${links.join('')}</details>`:''
}
