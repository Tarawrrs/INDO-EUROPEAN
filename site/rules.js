'use strict';
const C={prs:'現在',prf:'完成',fut:'未來',aor:'不定過去',ipf:'未完成過去',plup:'過去完成',fpf:'未來完成',fut2:'迂說未來',past:'過去',cond:'條件式',ben:'祝願式',imp:'命令',opt:'祈願',ind:'直說',sub:'虛擬',inj:'無增音式',part:'分詞',inf:'不定詞',abs:'獨立式',pperf:'迂說完成',act:'主動',mid:'中間',pass:'被動',mp:'中被動',nom:'主',voc:'呼',acc:'賓',gen:'屬',dat:'與',ins:'工具',abl:'從',loc:'處',sg:'單',du:'雙',pl:'複',m:'陽',n:'中',f:'陰',c:'通',caus:'使役',des:'願望',intens:'強意',comp:'比較級',sup:'最高級',uf:'不變詞',iic:'複合詞首',iip:'複合詞首',iiv:'迂說前項',adv:'副詞',text:'實例',oblique:'間接格',impf:'未完成過去',ger:'動副詞'};
const nums=['sg','pl','du'],cases=['nom','acc','gen','dat','ins','abl','loc','voc'],keys='prs ipf fut fut2 aor prf plup fpf past cond ben pperf'.split(' '),moods='ind imp sub opt inj'.split(' '),voices=['act','mp','mid','pass'],kinds=['part','inf','abs','iic','iip','iiv','uf','avya'],gener=['m','f','n','c'],pers=['1','2','3'],derived=['caus','des','intens','comp','sup'];
const ulen=x=>x.normalize('NFD').replace(/[\u0304\u0306]/g,'').normalize('NFC');
const plain=(x,l)=>l==='gr'?ulen(x.toLowerCase()).normalize('NFD').replaceAll('\u0300','\u0301').normalize('NFC'):l==='sa'?x.toLowerCase().normalize('NFD').replaceAll('s\u0301','ś').replace(/[\u0300\u0301]/g,'').normalize('NFC'):x;
const fold=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f√* -]/g,'').replaceAll('ς','σ').replaceAll('ʰ','h').replaceAll('ʷ','w').replace(/[₁₂₃]/g,i=>'₀₁₂₃'.indexOf(i));
const lab=s=>s.split(' ').filter(Boolean).map(t=>C[t]||(/^cl\d/.test(t)?'第 '+t.slice(2)+' 類':/^aor\d/.test(t)?'Aor. '+t.slice(3):t)).join(' ');
const member=(arr,t)=>arr.find(x=>t.includes(x))||'';
function grouped(a,query='',request=''){
 const buckets=new Map(),q=plain(query,a.l),isHead=q===plain(a.h,a.l);
 const folded=fold(query),sameHead=folded===fold(a.h),scoreForms=q&&(!isHead||request);
 const rank={gl:2,rg:91,rs:102,rv:12,dn:3,dx:9,gi:43,vy:40,wg:40,ws:18,wp:20,sh:38,mor:14,nom:2,ed:50,uni:19};
 for(const r of a.f){
  const [src,w,t,z,period]=r,F=t.split(' '),f=F.flatMap(k=>k.split('/'));
  const kind=member(kinds,f),ten=member(keys,f),mood=member(moods,f),voice=member(voices,f),d=member(derived,f),num=member(nums,f),person=member(pers,f),gen=f.filter(s=>gener.includes(s)).join('/'),cs=f.filter(s=>cases.includes(s)),cl=f.find(s=>/^(cl|aor)\d/.test(s))||'';
  let code=src==='vy'?z.split(' ')[0]:src==='sh'?z.split(' · ')[0]:src==='rv'?z:src==='dx'?z.split(' · ')[1]:'';
  const layer=[src,period,code].join('|');
  const type=cs.length?'decl':person?'verb':kind==='part'?'stem':'other';
  let label=[d,ten,mood,voice,kind,gen.split('/').map(x=>C[x]).join('/'),cl].filter(Boolean).join(' ');
  const key=layer+'|'+type+'|'+label;
  let b=buckets.get(key);
  if(!b){
   let rate=(rank[src]||0)+(period==='Attic'?29:0)+(src==='wg'&&period==='未分期'?13:0)+(code&&code===a.preferred?38:0)+(ten==='prs'?20:0)+(a.h==='οἶδα'&&ten==='prf'?30:0)+(mood==='ind'?14:0)+(voice==='act'?6:0)+(type==='decl'&&!kind?47:0)+(a.preferred&&type==='verb'&&ten==='prs'&&!d?13:0)-(d?25:0)-(kind?20:0)-(period&&!['Attic','古典模型','文法生成','未分期','課本範式','重建候選','文獻重建','推算候選'].includes(period)?90:0)+(gen==='m'?4:0);
   if(src==='sh'&&code.endsWith('#1'))rate+=3;
   if(src==='sh'&&a.h==='vid'&&code==='vid#1'&&ten==='prf')rate+=75;
   if(src==='gi'&&type==='verb')rate+=16;
   if(src==='gl'||src==='dn'||src==='nom')rate-=20;
   if(src==='ed')rate+=65;
   if(type==='decl'&&a.l==='sa'&&['phala','nāman','manas','asthi'].includes(a.h)&&gen==='n')rate+=11;
   if(type==='decl'&&a.l==='sa'&&['mātṛ','duhitṛ','nadī','latā','mati','vadhū','vāc'].includes(a.h)&&gen==='f')rate+=20;
   if(src==='sh'&&a.preferred&&cl==='cl'+parseInt(a.preferred))rate+=4;
   b={key,layer,src,period,code,ten,mood,voice,kind,gen,type,d,cl,title:(type==='decl'&&!kind?'變格　':'')+lab(label||'其他形式'),cells:{},rate,hit:0,sel:''};
   buckets.set(key,b)
  }
  const rows=cs.length?cs:[person||gen||'form'];
  for(const y of rows){
   let k=y+'-'+(['decl','verb'].includes(type)?num||'all':'all');
   let list=b.cells[k]||=[];
   if(!list.some(v=>v[1]===w&&v[3]===z))list.push(r);
   if(!scoreForms)continue;
   let hit=w===query?140:plain(w,a.l)===q?135:fold(w)===folded?41:0;
   if(request&&(t+'@'+src===request||t===request)&&hit)hit+=300;
   if(sameHead&&hit<135&&!request)hit=0;
   if(src==='gl'&&!request&&hit)hit=Math.min(hit,130);
   if(hit>b.hit){b.hit=hit;b.sel=k}
  }
 }
 let bs=Array.from(buckets.values());
 const strong=bs.some(g=>g.hit>=135);
 for(const g of bs){
  if(!strong&&g.hit>0)g.hit+=158;
  if(g.src==='sh'&&g.type==='decl'&&g.cells['voc-pl']&&!g.cells['voc-sg']&&g.cells['nom-sg']&&!g.kind){
   const candidates=bs.filter(t=>['dn','ws','nom'].includes(t.src)&&t.gen===g.gen&&t.type==='decl'&&!t.kind&&t.cells['voc-sg']);
   const pairs=candidates.flatMap(t=>t.cells['voc-sg']),vs=[...new Set(pairs.map(r=>r[1]))];
   if(vs.length===1&&new Set(pairs.map(r=>r[0])).size>=2){
    const r=pairs[0];g.cells['voc-sg']=[[r[0],r[1],r[2],r[3]+' · 跨來源補形（候選） '+[...new Set(pairs.map(r=>r[0]))].join(' / '),r[4],r[5]]]
   }
  }
  if(g.src==='sh'&&g.type==='decl'&&!g.cells['voc-du']&&g.cells['nom-du']&&(g.cells['voc-sg']||g.cells['voc-pl'])){
    g.cells['voc-du']=g.cells['nom-du'].map(([s,w,t,z,e,d])=>[s,w,t.replace(/\bnom\b/,'voc'),z+' · 規則推導，呼格雙數沿用主格雙數。Whitney §266',e,d])
  }
  const den=g.type==='verb'?(a.l==='gr'?8:9):g.type==='decl'?(a.l==='gr'?15:24):1;
  g.rate+=Math.min(Object.keys(g.cells).length/den,1)*14;
  if(Object.keys(g.cells).length<=2&&den>1)g.rate-=26;
  if(g.src==='gi'&&Object.keys(g.cells).length<den)g.rate-=23;
 }
 return bs.sort((a,b)=>b.hit+b.rate-a.hit-a.rate);
}
function matchGroup(from,other){
 if(!from||!other.groups.length)return -1;
 let best=-1,score=-Infinity;
 other.groups.forEach((g,i)=>{
  if(g.type!==from.type)return;
  let fit=g.rate/2;
  if(other.preferred&&g.src==='vy'&&g.code!==other.preferred)return;
  if(other.l==='sa'&&typeof nominalGenders!=='undefined'&&nominalGenders[other.h]===g.gen)fit+=42;
  if(other.h==='star'&&g.src==='rv'&&g.gen==='f')fit+=80;
  for(const [k,p] of Object.entries({ten:80,mood:45,voice:32,d:32,kind:48,gen:15})){
    if(from[k]===g[k])fit+=p;
    else if(k==='voice'&&((from[k]==='mp'&&['mid','pass'].includes(g[k]))||(g[k]==='mp'&&['mid','pass'].includes(from[k]))))fit+=p*.8
  }
  if(from.ten&&g.ten!==from.ten)return;
  if(from.mood&&g.mood!==from.mood)return;
  if(from.kind!==g.kind||from.d!==g.d)return;
  if(from.voice&&g.voice!==from.voice&&!([from.voice,g.voice].includes('mp')&&[from.voice,g.voice].every(x=>['mid','pass','mp'].includes(x))))return;
  if(fit>score){best=i;score=fit}
 });
 return best
}
function extraRule(a,b,k,w){
 const [role,num]=k.split('-'),tag=role+num;
 const hints=[];
 if(b.type==='decl'){
  if(b.cells[k]?.[0]?.[3]?.includes('跨來源補形'))hints.push('呼格單數據其他來源交叉補形，仍屬候選。見分析及依據。');
  if(b.cells[k]?.[0]?.[3]?.includes('規則推導'))hints.push('本格依 Whitney §266 從雙數主格推得。');
  if(role==='ins')hints.push('工具格可表示手段或伴隨。希臘語與格的部分用法可以對讀，並不表示詞尾相同。');
  if(role==='abl')hints.push('從格可標來源、分離。希臘語常以屬格或介系詞加屬格表達。');
  if(role==='loc')hints.push('處格常標位置。希臘語部分與格及 ἐν 加與格承接相近功能。');
  if(b.gen==='n'&&['nom','acc','voc'].includes(role))hints.push('中性詞的主、賓、呼格同形，必須依上下文決定功能。');
  if(num==='du')hints.push('雙數專指一對。幾個格共用同一形式時，仍分列各種分析。');
  if(role==='gen'&&a.h==='πατήρ')hints.push('πατρ-ός 顯露弱幹 πατρ-。比較主格 πατήρ 和受格 πατέρα。');
 }else if(b.type==='verb'){
  if(b.ten==='ipf')hints.push('未完成過去沿用現在詞幹。增音與人稱詞尾要另行辨認。');
  if(b.ten==='aor')hints.push('不定過去詞幹表完整體。希臘語增音主要出現在過去直說式。');
  if(b.voice==='mp')hints.push('中間與被動在這個系統共用若干形式，語境才決定讀法。');
  if(a.l==='sa'&&b.d)hints.push('先形成派生詞幹，再接人稱詞尾。類號指基本詞根的歸類。');
  if(a.l==='sa'&&a.h==='dā'&&tag==='3sg'&&b.ten==='prs'&&b.voice==='act'&&b.mood==='ind'&&!b.d)hints.push('RV 1.40.4a dádāti 和 1.91.20b dadāti 同格。獨立句中非句首的限定動詞往往不帶重音。見 Whitney §§591–594。');
 }
 const att={
 'δίδωμι':{ '1sg':'δί · δω · μι','2sg':'δί · δω · ς','3sg':'δί · δω · σι(ν)','1pl':'δί · δο · μεν','2pl':'δί · δο · τε','3pl':'διδόασι(ν)　歷史詞尾另經音變','2du':'δί · δο · τον','3du':'δί · δο · τον'},
 'τίθημι':{'1sg':'τί · θη · μι','1pl':'τί · θε · μεν','2pl':'τί · θε · τε','3sg':'τί · θη · σι(ν)'},
 'ἵστημι':{'1sg':'ἵ · στη · μι','1pl':'ἵ · στα · μεν','3sg':'ἵ · στη · σι(ν)'},
 'εἰμί':{'1sg':'*es-mi → εἰμί','3sg':'ἐσ · τί(ν)','1pl':'ἐσ · μέν'},
 'εἶμι':{'1sg':'εἶ · μι','1pl':'ἴ · μεν'},
 'φέρω':{'1sg':'φέρ · ω','1pl':'φέρ · ο · μεν','2pl':'φέρ · ε · τε','3sg':'φέρ · ει'},
 'λανθάνω':{'1sg':'λα · ν · θ · άν · ω','3sg':'λα · ν · θ · άν · ει'}
 };
 let cut=(b.ten==='prs'&&b.mood==='ind'&&b.voice==='act'&&att[a.h]?.[tag])||'';
 if(a.l==='gr'&&!cut&&b.type==='verb'&&b.ten==='prs'&&b.mood==='ind'&&b.voice==='act'&&a.h.endsWith('ω')&&!/[αεο]ω$/.test(a.h)){
  const ending={'1sg':'ω','2sg':'εις','3sg':'ει','1pl':'ομεν','2pl':'ετε','3pl':'ουσι','2du':'ετον','3du':'ετον'}[tag];
  const f=ulen(w).replace(/ν$/,'');
  if(ending&&fold(f).endsWith(ending.replace(/ν$/,''))&&fold(w).startsWith(fold(a.h.slice(0,-1))))cut=ulen(w).slice(0,ulen(a.h).length-1)+' · '+ulen(w).slice(ulen(a.h).length-1);
 }
 if(a.l==='gr'&&!cut&&b.type==='decl'&&a.h.endsWith('ος')&&(b.src==='rg'||(b.src==='wg'&&b.cells[k][0][3].includes('declension-2')))&&fold(w).startsWith(fold(a.h.slice(0,-2))))cut=ulen(w).slice(0,-(ulen(w).length-a.h.length+2))+' · '+ulen(w).slice(a.h.length-2);
 if(a.l==='sa'&&!cut&&b.type==='decl'&&!b.kind&&/a$/.test(a.h)&&a.h.length>2&&w.startsWith(a.h.slice(0,-1))&&w.length>=a.h.length)cut=a.h.slice(0,-1)+' · '+w.slice(a.h.length-1);
 if(!cut&&b.src==='rg'&&['πατήρ','μήτηρ','θυγάτηρ'].includes(a.h)){
  const suf={gensg:'ός',datsg:'ί',accsg:'α',nompl:'ες',accpl:'ας',genpl:'ων',nomdu:'ε',gendu:'οιν',datdu:'οιν',accdu:'ε'}[tag];
  if(suf&&fold(w).endsWith(fold(suf)))cut=w.slice(0,-suf.length)+' · '+w.slice(-suf.length)
 }
 if(!cut&&b.src==='rs'&&a.h.endsWith('ṛ')){
  const suf={datsg:'e',inssg:'ā',locsg:'i',nompl:'aḥ',nomdu:'au',accdu:'au',insdu:'bhyām',datdu:'bhyām',abldu:'bhyām',accsg:'am',locpl:'ṣu',inspl:'bhiḥ'}[tag];
  if(suf&&w.endsWith(suf))cut=w.slice(0,-suf.length)+' · '+suf
 }
 if(b.type==='verb'&&b.mood==='ind'&&b.voice==='act'&&b.ten==='prs'&&!b.d&&['δίδωμι','τίθημι','ἵστημι','εἰμί','εἶμι','dā','dhā','as','i'].includes(a.h)){
  const note={'1sg':'比較無主題詞尾 *-mi。赫梯語 ēšmi 和吠陀語 ásmi 也保存這個詞尾。','2sg':'PIE 無主題 2 單 *-si。各語有同化或類推，勿從 Attic 的 -ς 直接回推祖形。','3sg':'比較 *-ti。Attic ἐστί、梵語 asti 保留 t，δίδωσι 的 -σι 反映另一語音環境。','1pl':'1 複可重建 *-me- 的核心。Attic -μεν、Doric -μες 與梵語 -maḥ 的末輔音不同，重建有分歧。','2pl':'2 複可比較 *-te-。主動語尾有各語的再造。','3pl':'比較無主題 *-enti，或母音後的 *-nti。要分辨詞幹的交替和詞尾本身。','1du':'比較 *-we-。梵語 -vaḥ 保存第一人稱雙數，Attic 主動式沒有獨立對應。'}[tag];
  if(note)hints.push(note+'〔Lundquist & Yates，PDF 70–72〕')
 }
 return {cut,hints}
}


const english={prs:'present',ipf:'imperfect',aor:'aorist',prf:'perfect',plup:'pluperfect',fut:'future',fpf:'future perfect',fut2:'periphrastic future',past:'past',mp:'middle/passive',act:'active',mid:'middle',pass:'passive',ind:'indicative',sub:'subjunctive',imp:'imperative',opt:'optative',inj:'injunctive',ben:'benedictive',cond:'conditional',caus:'causative',des:'desiderative',intens:'intensive',part:'participle',abs:'absolutive',inf:'infinitive',comp:'comparative',sup:'superlative',m:'masculine',f:'feminine',n:'neuter',c:'common',nom:'nominative',acc:'accusative',gen:'genitive',dat:'dative',ins:'instrumental',abl:'ablative',loc:'locative',voc:'vocative',sg:'singular',pl:'plural',du:'dual',1:'1st',2:'2nd',3:'3rd'};
function englishLabel(b,k=''){
 return [b.d,b.ten,b.mood,b.voice,b.kind,b.gen,...k.split('-')].map(x=>english[x]).filter(Boolean).join(' · ')
}
function statusOf(a,b,y,n){
 if(a.l==='pie')return '待考';
 if(a.h==='Ζεύς'&&n!=='sg')return '常規限單';
 if(a.h==='πολύς'&&n==='du')return '本表未列';
 if(b.type==='verb'&&a.l==='gr'){
  if(b.mood==='imp'&&y==='1')return '不適用';
  if(y==='1'&&n==='du')return '無獨立形'
 }
 if(b.type==='decl'&&y==='voc'&&(a.l==='gr'&&['ὁ','ὅς','τίς','τις','οὗτος','αὐτός','ἐγώ','σύ'].includes(a.h)||a.l==='sa'&&['tad','yad','idam','asmad','yuṣmad','kim'].includes(a.h)))return '通常不用';
 if(({δύο:'du',τρεῖς:'pl',τέτταρες:'pl',εἷς:'sg',dvi:'du',tri:'pl',catur:'pl',pañcan:'pl'})[a.h]&&({δύο:'du',τρεῖς:'pl',τέτταρες:'pl',εἷς:'sg',dvi:'du',tri:'pl',catur:'pl',pañcan:'pl'})[a.h]!==n)return '限數';
 return '—'
}
function grammar(a,b,k){
 const [role]=k.split('-'),attic=a.l==='gr';
 let items=[];
 if(b.type==='decl'){
  let use={nom:'主格常標主語，也可標述語名詞。',voc:'呼格用於直接稱呼。',gen:'屬格可限定名詞、表示所屬或部分。',acc:'賓格常標直接受詞，也可標距離或時間延續。',dat:'與格常標接受者。'}[role];
  if(use)items.push(use);
  if(role==='dat'&&attic)items.push('標工具和處所時，可分別比較梵語工具格和處格。');
  if(role==='gen'&&attic)items.push('若表分離或來源，另比較梵語從格。');
 }
 if(b.kind==='part')items.push('分詞帶動詞系統的意義，又依性、數、格與所修飾的詞一致。');
 if(b.kind==='inf')items.push('不定詞不按人稱和數變化。');
 if(b.kind==='abs')items.push('梵語獨立式常表示同一行動者先完成的動作。');
 if(b.mood==='imp')items.push('命令式可用於命令、請求或勸告。');
 if(b.mood==='opt')items.push(attic?'祈願式可表願望，與 ἄν 同用可表可能。':'祈願式可表願望、可能或勸告。');
 if(b.mood==='sub'&&attic)items.push('虛擬式常用於勸誘或預期的從句。');
 if(b.ten==='prf'&&a.h==='οἶδα')items.push('完成式有現在的「知道」義。可把單數 οἰδ- 和複數 ἰσ- 放回 *woid-、*wid- 比較。');
 if(b.d)items.push(({caus:'使役可表示讓另一人進行動作。',des:'願望動詞可表示想做某事。',intens:'強意動詞可強調程度或反覆。',comp:'比較級比較兩者的程度。',sup:'最高級可指出一組中程度最高者。'})[b.d]);
 if(a.l==='sa'&&b.src==='rv')items.push('吠陀語表只列本批語料中能按詞根及格位歸類的實例。');
 return items.filter(Boolean)
}

