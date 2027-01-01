'use strict';
// Keys 0..9 follow the existing relation tuple. 10=assessment, 11=citations,
// 12=attested source form(s), 13=secondary literature cited by IE-CoR.
const gradeNames={A:'較高',B:'有條件',C:'有異說',P:'構詞平行',D:'待核線索'};
function bibliography(codes){
 return codes.split(' ').filter(Boolean).map(code=>{
  const n=code.slice(1);
  switch(code[0]){
   case 'Y':return [lyURL+n,'Lundquist & Yates 2018 · PDF '+n];
   case 'L':return ['https://lrc.la.utexas.edu/lex/master/'+n,'UT Austin · IELEX '+n];
   case 'S':return ['https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html#s'+n,'Smyth §'+n];
   case 'W':return ['https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_'+(+n>=780?'X':'IX')+'#'+n,'Whitney §'+n];
   default:throw Error(code)
  }
 })
}
const guideRefs=['Y83','Y83 L0376','Y85','Y71 L0229','Y70 L0517','L0452','Y89 L2115','Y17 L0785','','','Y5 Y35','Y35 L1228','Y35 L0432','Y84 L0011','W683','W683','S523 W697','W733','Y5','Y4'];
function buildAtlas(data){
 const index=new Map(),save=r=>index.set(r[1]+'|'+r[2],r);
 data.bridges.forEach(([g,s,p,label,note,url,stamp],i)=>{
  const refs=bibliography(guideRefs[i]||'');
  if(!refs.some(x=>x[0]===url))refs.push([url,url.includes('iecor.')?'IE-CoR '+url.split('/').pop():'比較依據']);
  save([p,g,s,'',label,String(i),'ed',note,url,stamp,p?([5,7,8,9].includes(i)?'B':'A'):'P',refs,[],[]])
 });
 for(const [originalP,sourceGreek,original,la,label,id] of data.ie){
  // Keep yesterday and hand separate even when their normalized labels coincide.
  const p=id==='5015'?'*ǵʰés-':originalP;
  const g=id==='5058'?'σκιά':sourceGreek;
  const [grade,target,note,en]=ieIndex.get(String(id)),s=target||original,ref='https://iecor.clld.org/cognatesets/'+id;
  Languages.register(note,en);
  const saved=index.get(g+'|'+s),[raw,books]=ieSources[id];
  const row=saved||[p,g,s,la,label,id,'ie',note,ref,0,grade,[],[],[]];
  row[3] ||= la;
  if(!row[11].some(x=>x[0]===ref))row[11].push([ref,'IE-CoR '+id]);
  row[12].push([id,raw,label,sourceGreek]);row[13].push([id,books]);save(row)
 }
 for(const [g,s,p,codes,gl,note,en] of atlasNew){
  const refs=bibliography(codes);
  Languages.register(note,en);
  save([p,g,s,'',gl,codes,'lit',note,refs[0][0],0,codes.startsWith('Y')?'A':'B',refs,[],[]])
 }
 const direct=[...index.values()].filter(r=>r[0]);
 const axes=parallelsIndex.map(([label,gg,ss,note],i)=>({label,gg:gg.split(' '),ss:ss.split(' '),note,refs:bibliography(formationRefs[i]),i}));
 const patterns=axes.flatMap(({label,gg,ss,note,refs,i})=>gg.flatMap(g=>ss.map(s=>['',g,s,'',label,String(i),'pattern',note,refs[0][0],0,'P',refs,[],[]])));
 const entries=[...direct,...[...index.values()].filter(r=>!r[0])];
 return {entries,direct,patterns,axes}
}
let atlas;
const uniqueCount=(rows,pos)=>new Set(rows.map(r=>pos?r[pos]:r[1]+'|'+r[2])).size;
const atlasSide=l=>({pie:0,gr:1,sa:2})[l];
function linksFor(l,h){
 if(!atlas)return [];
 const pos=atlasSide(l);
 const rows=atlas.entries.filter(r=>r[pos]===h);
 if(l==='sa'&&h==='pracch')rows.push(atlas.patterns.find(r=>r[1]==='γιγνώσκω'&&r[2]===h));
 return rows
}
function familyMatches(l,h){
 const n=atlasSide(l);
 return bilingualFamilies.filter(r=>n?r[n].some(x=>x[0]===h):r[0]===h)
}
function rankedSeries(a,q,t){
 const sa=a.l==='sa',h=a.h;
 if(sa)a.preferred=comparisonCodes[h]||a.preferred||ieVerb[h]||'';
 const groups=grouped(a,q,t);
 if(uninflected[a.l]?.includes(h)&&(!q||plain(q,a.l)===h)&&!t){
  a.alternates=groups;return []
 }
 if(t||q&&plain(q,a.l)!==h&&groups.some(b=>b.hit>=135))return groups;
 if(!sa){
  // Do not promote the first surviving oblique form to display head.
  // Keep dialect and source boundaries when another series has the lemma.
  if(groups[0]?.type==='decl'&&!groups[0].cells['nom-sg']){
   const m=groups.findIndex(b=>b.type==='decl'&&b.cells['nom-sg']?.some(r=>plain(r[1],'gr')===plain(h,'gr')));
   if(m>0)groups.unshift(...groups.splice(m,1))
  }
  return groups
 }
 // A noun with a homonymous verb (div) or a generated form (star) needs
 // an explicitly identified series. Do not change an exact form selection.
 const gender=nominalGenders[h];
 const target=groups.find(b=>h==='star'?b.src==='rv'&&b.gen==='f':
  gender?b.gen===gender&&b.type==='decl'&&!b.kind&&b.cells['nom-sg']:
  a.preferred&&b.code===a.preferred&&b.type==='verb'&&!b.d&&b.ten==='prs'&&b.mood==='ind'&&b.voice!=='pass');
 if(target&&!(h==='vid'&&groups[0].ten==='prf'))groups.unshift(...groups.splice(groups.indexOf(target),1));
 return groups
}
function compareSearch(data,q,l){
 if(!atlas)return data;
 // Retain competing inflected analyses. Prefer only exact citation forms
 // that have an independent entry in the curated comparison index.
 const key=data.q?.replace(/^√/,'');
 if(l!=='gr'&&l!=='pie'&&atlas.direct.some(r=>r[2]===key)){
  const i=data.hits.findIndex(x=>x[0]==='sa'&&x[1]===key&&x[2]>=100);
  if(i>0)data.hits.unshift(...data.hits.splice(i,1))
 }
 if(l==='pie'||l==='auto'&&q.startsWith('*')){
  const p=atlas.direct.find(x=>x[0]===q);
  if(p){
   const i=data.hits.findIndex(x=>x[1]===q);
   if(i<0)data.hits.unshift(['pie',q,120,p[4],[],[],'']);
   else if(i>0)data.hits.unshift(...data.hits.splice(i,1))
  }
 }
 return data
}
function resolvePair(a,s){
 const choice=s.get('pair'),axis=s.get('axis');
 if(s.has('family')&&a.l==='gr'){
  const candidate=candidatePair(s.get('family'),a.h,s.get('peer'));
  if(candidate)a.b=[candidate,...a.b];
  return
 }
 if(!choice)return;
 const row=(axis===null?atlas.entries:atlas.patterns).find(r=>r[1]+'|'+r[2]===choice&&r[atlasSide(a.l)]===a.h&&(axis===null||r[5]===axis));
 if(!row)return;
 a.b=[row,...a.b.filter(r=>r!==row)];
 if(axis!==null){
  const i=a.groups.findIndex(x=>axis==='5'?x.ten==='prf'&&x.mood==='ind'&&x.voice==='act':axis==='14'?x.ten==='ipf'&&x.mood==='ind'&&x.voice==='act':axis==='15'?x.ten==='prs'&&x.mood==='opt'&&x.voice==='act':false);
  if(i>=0)a.i=i
 }
}
function pairLink(r,label='並排讀表',l='gr'){
 const h=r[atlasSide(l)];
 if(r[10]==='D')return localLink(ed,{q:r[1],l:'gr',h:r[1],family:r[0],peer:r[2]},label,'lookupLink');
 return localLink(ed,{q:h,l,h,pair:r[1]+'|'+r[2],...(r[6]==='pattern'?{axis:r[5]}:{})},label,'lookupLink')
}
function atlasTab(mode='',q='',label='希梵對照總表',exact=false){
 return localLink('roots',{view:'pairs',mode,q,...(exact?{exact:'1'}:{})},label)
}
function citeRow(r,showNote=true){
 const [p,g,s,la,label,id,kind,note,ref,stamp,grade,refs,raw,books]=r;
 const line=refs.map(([url,t])=>ext(url,t)).join('　');
 return `<div class="pair-cites">
 ${showNote?'<p>'+E(note)+'</p>':''}
 ${raw.map(([k,w,gl,gr])=>`<p class="fine">IE-CoR ${k} · ${E(gl)} · ${E(gr)}${gr!==g?" → "+E(g):""} · <span>早期吠陀語</span> <b class="lex">${E(w)}</b> → <span>查表詞頭</span> <b class="lex">${E(s)}</b></p>`).join('')}
 <div class="tags">${line}${stamp?ext('https://www.youtube.com/watch?v=m-qr4a-m8CM&t='+stamp+'s','影片 '+Math.floor(stamp/60)+':'+String(stamp%60).padStart(2,'0')):''}</div>
 ${books.map(([n,b])=>`<p class="fine"><span>轉引自同源組</span> ${n} · ${E(b)}</p>`).join('')}
 ${grade==='P'?'<p class="fine">只比較表列現象。例詞組合由編者選配，詞源另判。</p>':kind==='lit'?'<p class="fine">星號為編者對讀標目。原書的拼法、層次和分析可能不同。</p>':''}
 </div>`
}
// The four steps are editorial categories, never a probability. Formation
// parallels are on a different axis, so P has an unscaled pair of strokes.
function evidenceScale(grade){
 if(!Object.hasOwn(gradeNames,grade))return '';
 const level='DCBA'.indexOf(grade)+1;
 const ticks=level?[1,2,3,4].map(i=>'<i'+(i<=level?' class="filled"':'')+'></i>').join(''):'';
 return '<span class="grade evidence-scale level-'+grade+'"><span aria-hidden="true" class="ticks">'+ticks+'</span><b>'+grade+'</b> · '+(level?gradeNames[grade]:'不評同源')+'</span>'
}
function evidenceKey(){
 return `<details class="info"><summary>如何讀證據等級</summary>
 <p>等級只評所述關係。詞形分析、年代、整張範式和精確祖形須各自核對。</p>
 <p>A · 較高　文獻直接比較或同源組有明確支持。</p>
 <p>B · 有條件　限於詞根、特定義項、舊索引的歸組或跨期詞頭對接。</p>
 <p>C · 有異說　保留原作者的疑問或不規則之處。</p>
 <p>D · 待核線索　兩側各有社群記錄，未逐對證明。派生、借入、同形與誤接都可能混入。</p>
 <p>P · 構詞平行　文法支持比較項目。相同構詞不判定兩詞的祖源。</p>
 <p>IE-CoR 採同一基本概念和同源組的交集。頁碼依該組書目轉引，未逐一核讀付費原書。舊式重建採用不同符號，請核對原條。</p>
 <div class="tags">${ext('https://www.nature.com/articles/s41597-025-05445-3','Anderson et al. · IE-CoR')} ${ext('https://lrc.la.utexas.edu/guides/lex_user','UT Austin · IELEX')} ${ext(lyURL+1,'Lundquist & Yates · The morphology of Proto-Indo-European')} ${ext('/licences/NOTICE.md','資料署名')}</div></details>`
}
function pairCard(r){
 const [p,g,s,la,gl,,,,,,grade]=r;
 return `<article class="pair-row"><div class="pair-head">
 <b>${pairLink(r,g)} <span>·</span> ${pairLink(r,s,'sa')}</b>
 <span>${E(gl)}</span>${evidenceScale(grade)}</div>
 <div class="tags">${p?jump(p,p,'pie'):''}${la?'<span>Lat. '+E(la)+'</span>':''}${pairLink(r)}</div>
 <details><summary>對照說明與依據</summary>${citeRow(r)}</details></article>`
}
function familySource([p,gg,ss]){
 function side(rows,l){
  return rows.map(([h,desc,refs,ok])=>{
   const urls=refs.map(ref=>ext('https://en.wiktionary.org/wiki/'+encodeURIComponent(ref)+(l==='gr'?'#Ancient_Greek':'#Sanskrit'),'詞條')).join(' ');
   return `<span class="member">${ok?readWord(h,l):'<b class="lex">'+E(h)+'</b>'} <small>${desc?ext('https://en.wiktionary.org/wiki/Reconstruction:Proto-Indo-European/'+encodeURIComponent(p.slice(1)),'後裔表'):''} ${urls}${ok?'':' · 僅原來源'}</small></span>`
  }).join(' ')
 }
 return `<article class="pair-row"><div class="pair-head"><b class="lex">${E(p)}</b><span class="grade">D · 待核線索</span></div>
 <div class="sides"><div>${side(gg,'gr')}</div><div>${side(ss,'sa')}</div></div>${familyChooser(p,gg,ss)}</article>`
}
function atlasTotals(){
 const direct=atlas.direct,rows=atlas.patterns;
 function row(mode,name,a,grouped=false){
  return [atlasTab(mode,'',name),fmt(grouped?a.length:uniqueCount(a)),...[1,2].map(j=>fmt(grouped?new Set(a.flatMap(r=>r[j].map(v=>v[0]))).size:uniqueCount(a,j)))]
 }
 return `<section class="section-block pair-totals"><h2>希梵對照總表</h2>
 ${grid(['對照範圍','詞對或組數','希臘詞形拼法','梵語詞形拼法'],[row('','全部詞源對照',direct),...['A','B','C'].map(k=>row(k,k+' · '+gradeNames[k],direct.filter(r=>r[10]===k))),row('P','構詞平行',rows),row('D','待核詞族',bilingualFamilies,true)])}
 <p class="fine"><span>兩側均可選詞的待核詞族</span> ${bilingualFamilies.filter(r=>r[1].some(x=>x[3])&&r[2].some(x=>x[3])).length} · ${atlasTab('D','','並排核對')}</p>
 <p class="fine"><span>兩側都有形態資料</span> ${direct.filter(r=>!uninflected.gr.includes(r[1])&&!uninflected.sa.includes(r[2])).length} · ${localLink('roots',{view:'pairs',invariant:'1'},'含不變詞')} ${direct.filter(r=>uninflected.gr.includes(r[1])||uninflected.sa.includes(r[2])).length}</p>
 <p class="fine"><span>構詞類別</span> ${atlas.axes.length} · <span>含重複比較項目</span> ${rows.length}</p>
 <p class="fine">詞對按兩側查表詞頭去重。構詞按類型交叉選讀，可能與詞源重疊。待核詞族只計有雙側記錄的祖形，含未能連回本庫的拼法。</p>
 ${evidenceKey()}</section>`
}
function pairsPage(s){
 const mode=s.get('mode')||'',q=s.get('q')||'',k=fold(q),axis=s.get('axis'),isFamily=mode==='D',isPattern=mode==='P';
 const all=isFamily?bilingualFamilies:isPattern?atlas.patterns:atlas.direct;
 const hits=all.filter(r=>{
  if(s.has('invariant')&&!uninflected.gr.includes(r[1])&&!uninflected.sa.includes(r[2]))return false;
  if(s.has('exact')&&q){
   if(isFamily)return r[0]===q||[...r[1],...r[2]].some(x=>x[0]===q);
   if(!r.slice(0,3).includes(q))return false
  }
  if(isFamily)return !k||[r[0],...[...r[1],...r[2]].flatMap(v=>[v[0],...v[2]])].some(x=>fold(x).includes(k));
  if(mode&&mode!==r[10]||isPattern&&axis!==null&&axis!==r[5])return false;
  return !k||[r[0],r[1],r[2],r[4],r[7],Languages.english(r[7]),r[5],...r[12].flat()].some(x=>fold(x).includes(k))||q==='prach'&&r[2]==='pracch'
 });
 const offset=Math.max(0,Number(s.get('offset'))||0),size=isFamily?10:20;
 const pager=pagelinks('roots',{view:'pairs',q,mode,...(s.has('exact')?{exact:'1'}:{}),...(axis!==null?{axis}:{})},hits.length,offset,size);
 $('#view').innerHTML=heading('希梵對照總表','由兩側詞頭、祖形、釋義或來源編號檢索。點詞頭可從該側開啟對讀。')+
 `<div class="tags">${localLink('roots',{},'PIE 詞族與重建')} ${localLink('classes',{},'構詞索引')} ${localLink('evidence',{},'資料與覆蓋')}</div>
 <form class="shelfForm" id="pairForm">
 <input name="q" type="search" autocapitalize="none" value="${E(q)}" placeholder="ἵππος, aśva, horse, *yugóm" aria-label="搜尋希梵詞對">
 <select name="mode" aria-label="對照範圍">${opt('','全部詞源對照',!mode)}${Object.entries(gradeNames).map(([m,n])=>opt(m,m+' · '+n,mode===m)).join('')}</select>
 ${isPattern?'<select name="axis" aria-label="構詞類別">'+opt('','全部分類',!axis)+atlas.axes.map(r=>opt(r.i,r.label,axis===String(r.i))).join('')+'</select>':''}
 <button class="primary" type="submit">查詢</button></form>
 ${s.has('invariant')?'<p>含不變詞 · '+atlasTab('','','全部詞源對照')+'</p>':''}
 ${isFamily?'<p>雙側詞形來自 Wiktionary 的後裔表或各語詞條。每個連結只支持該側的來源記錄，組內不自動兩兩配對。</p>':''}
 ${isPattern?'<p>同一詞對能比較多種構詞，下列按比較項目分列。</p>':''}
 ${evidenceKey()}${pager}
 ${hits.slice(offset,offset+size).map(isFamily?familySource:pairCard).join('')||'<p>查無符合資料</p>'}
 ${pager}`;
 $('#pairForm').onsubmit=e=>{
  e.preventDefault();const params=Object.fromEntries(new FormData(e.target));
  if(params.mode!=='P'||!params.axis)delete params.axis;
  sendRoute('roots',{view:'pairs',...params})
 }
}
function formationsPage(){
 return `<section class="section-block"><h2>構詞平行</h2><p>先選要比較的構造，再從兩側例詞開表。每組可回查比較文法。</p>
 ${atlas.axes.map(({label,gg,ss,note,i,refs})=>`<details class="formation"><summary>${E(label)} <small>${gg.length} × ${ss.length}</small></summary><p>${E(note)}</p>
 <div class="tags">${localLink('roots',{view:'pairs',mode:'P',axis:i},'列出本類組合')} ${refs.map(([u,t])=>ext(u,t)).join(' ')}</div>
 <p class="lex">${E(gg.join(' · '))}　/　${E(ss.join(' · '))}</p></details>`).join('')}</section>`
}

function rootGuide(head,code=''){
 if(head==='pracch'||head==='prach')return askGuide(head);
 const audit=info.rootAudit;
 if(!audit)return '';
 const canonical=audit.aliases[head]||head;
 const rows=audit.rows.filter(r=>r[0]===canonical&&(!code||r[1]===code)||r[4].some(x=>x[0]===head));
 const notes=rows.flatMap(([h,c,w,mask,refs,dcAlt])=>{
  const alt=Object.keys(audit.aliases).find(k=>audit.aliases[k]===h);
  if(!refs.length&&!alt)return [];
  const links=refs.map(([k,n,f])=>localLink('dictionary',{book:'mw',h:k},'MW '+k+' · L '+n)+' → <span class="lex">'+E(f)+'</span>');
  if(dcAlt&&alt)links.push(localLink('dictionary',{book:'dc',h:alt},'DCS '+alt));
  if(!links.length&&alt)links.push(E(alt));
  return ['<div>'+readWord(h,'sa',h,c,'√'+h+' · '+c)+'　'+links.join(' · ')+'</div>']
 });
 if(!notes.length)return '';
 return `<div class="ask-guide"><details><summary>為什麼查到不同拼法</summary>
  ${notes.join('')}<p>${info.private?'MW 的動詞類與現在式例形均相合。這是查表線索，同形的義項和根號仍須分辨。':'辭典和動詞根索引可採不同拼法。請按根號核對義項。'}</p>
  </details></div>`
}
function rootInventory(){
 const audit=info.rootAudit;
 if(!audit)return '';
 const rows=audit.rows,n=rows.length,dc=rows.filter(r=>r[3]&1).length;
 const summary=(label,list)=>`<details class="info"><summary>${label} · ${fmt(list.length)}</summary>
 <div class="root-crosswalk">${list.map(([h,c,w,mask,refs])=>`<div>${readWord(h,'sa',h,c,'√'+h+' · '+c)}
 <span class="lex">${E(w||'—')}</span>
 ${mask&1?localLink('dictionary',{book:'dc',h},'DCS'):''}
 ${mask&2?localLink('dictionary',{book:'mw',h},'MW'):''}
 ${refs.map(([k,id,f])=>localLink('dictionary',{book:'mw',h:k},'MW '+k+' · L '+id+' · '+f)).join(' ')}</div>`).join('')}</div></details>`;
 return `<section class="section-block"><h2>梵語詞根與辭典拼法</h2>
 <p>依根號逐筆比對，拼法相同不保證同義。異拼候選限於詞尾 ch／cch 及第十類末尾 i 的差異，另核對 MW 的動詞類及現在式例形。</p>
 <p>${fmt(n)} 個根號 · ${fmt(new Set(rows.map(r=>r[0])).size)} 種拼法　DCS ${fmt(dc)} / ${fmt(n)}${info.private?'　MW '+fmt(rows.filter(r=>r[3]&2).length)+' / '+fmt(n):''}</p>
 ${summary('可用異拼查詞根',rows.filter(r=>Object.values(audit.aliases).includes(r[0])))}
 ${info.private?summary('MW 異拼線索',rows.filter(r=>r[4].length))+summary('MW 未見同拼詞頭',rows.filter(r=>!(r[3]&2))):''}
 ${summary('DCS 未見同拼詞頭',rows.filter(r=>!(r[3]&1)))}</section>`
}
function askGuide(head){
 const reading=head==='pracch';
 return `<div class="ask-guide"><span>詢問</span> · ${info.private?localLink('dictionary',{book:'mw',h:'prach'},'MW prach · L 130824')+' · ':''}${reading?'√pracch · 06.0149':readWord('pracch','sa','pracch','06.0149','√pracch · 06.0149')} → ${jump('pṛcchati','pṛcchati','sa')}
 <details><summary>為什麼查到不同拼法</summary>
 <p>Whitney §756a 由 prach 列出現在幹 pṛcchá-。DCS 和動詞根索引用 pracch。aprākṣīt 是不定過去的一個形式。</p>
 <div class="tags">${ext(bibliography('W756')[0][0],'Whitney §756a')} ${ext(lyURL+86,'Lundquist & Yates · PDF 86')} ${jump('aprākṣīt','aprākṣīt','sa')} ${atlasTab('P','pracch','構詞平行')}</div>
 </details><span class="ask-meaning"><span>希臘語問義可查</span> ${jump('ἐρωτάω')}、${jump('ἔρομαι')}</span></div>`
}
function comparisonGuide(h,l){
 const guide=l==='sa'?rootGuide(h):'';
 const rows=linksFor(l,h).filter(x=>x[0]);
 return guide+(rows.length?`<div class="pair-nav"><span>詞源對照</span>${rows.map(r=>pairLink(r,(l==='sa'?r[1]:r[2])+' · '+r[10],l)).join(' ')}${atlasTab('',h)}</div>`:'')
}

function familyRefs(p,[h,desc,refs],l){
 const result=refs.map(ref=>['https://en.wiktionary.org/wiki/'+encodeURIComponent(ref)+(l==='gr'?'#Ancient_Greek':'#Sanskrit'),h+' · Wiktionary']);
 if(desc)result.push(['https://en.wiktionary.org/wiki/Reconstruction:Proto-Indo-European/'+encodeURIComponent(p.slice(1)),h+' · '+p]);
 return result
}
function candidatePair(p,g,s){
 // Only accept independently sourced sides of the same recorded family.
 const f=bilingualFamilies.find(x=>x[0]===p);
 const gr=f?.[1].find(x=>x[0]===g&&x[3]),sa=f?.[2].find(x=>x[0]===s&&x[3]);
 if(!gr||!sa)return;
 const refs=[...familyRefs(p,gr,'gr'),...familyRefs(p,sa,'sa')];
 return [p,g,s,'','','','candidate','這是你從同組選出的兩個詞。兩側各有來源，尚未核實兩詞直接同源。請對照原詞義、派生層次與音變。',refs[0][0],0,'D',refs,[],[]]
}
function familyChooser(p,gg,ss){
 const query=current().s.get('q');
 if(!gg.some(r=>r[3])||!ss.some(r=>r[3]))return '<p class="fine">有一側僅見於原來源。</p>';
 const select=(label,key,arr)=>`<select aria-label="${label}" name="${key}">${arr.filter(r=>r[3]).map(([h])=>opt(h,h,h===query)).join('')}</select>`;
 return `<form class="family-chooser" data-family="${E(p)}">${select('古希臘語','gr',gg)}${select('梵語','sa',ss)}<button type="submit" class="mini">並排核對</button></form>`
}
