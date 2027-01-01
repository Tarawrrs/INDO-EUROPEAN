'use strict';
// Exercise the shipped presentation strings without fetching any dictionary.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=process.argv[2]||path.join(__dirname,'..','site');
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const ctx=vm.createContext({
 URL,location:{href:'http://localhost/?ui=en'},document:{
  documentElement:{},getElementById:()=>({setAttribute(){},addEventListener(){}})
 },
 MutationObserver:class{observe(){}disconnect(){}}
});
for(const f of ['roman','rules','grammar','catalog','english','languages','atlas','families','compare'])vm.runInContext(read(f+'.js'),ctx,{filename:f});
const {Languages,termRows,termHit,grNotes,abbrDict,sideGloss,C}=vm.runInContext('({Languages,termRows,termHit,grNotes,abbrDict,sideGloss,C})',ctx);
const leftovers=[];
function check(s){
 if(/[一-鿿]/.test(Languages.english(s)))leftovers.push([s,Languages.english(s)]);
}
assert.equal(Languages.active,'en');
assert.equal(Languages.english('打字提示'),'Typing guide');
assert.equal(Languages.english('δίδομεν · dadmaḥ'),'δίδομεν · dadmaḥ');
for(const q of ['lat','laT','laṭ','लट्','let','leT','lot','loT'])assert.equal(termHit(q)?.[1],q==='लट्'||q==='laṭ'?'lat':q.toLowerCase(),q);
for(const line of termRows){check(line[4]);check(line[8]);}
for(const map of [grNotes,abbrDict,sideGloss,C])for(const value of Object.values(map))check(value);
for(const match of read('index.html').matchAll(/>([^<>]+)<|(?:aria-label|placeholder|title)="([^"]+)"/gu))check(match[1]||match[2]);
for(const s of ['看梵語全表 ↓','↑ 回到古希臘語','目前查詢屬第 3 類動詞','同拼 13 筆分列記錄（獨立詞條）','跳至第 3 類 L 91212','動詞索引','第 3 人稱 單數','資料與覆蓋','第 1 類'])check(s);
assert.deepEqual(leftovers,[]);
// Neither a precomposed IAST letter nor its decomposed marks should switch
// a UI word into the Greek or Devanagari face.
const iast='preraṇe Pāṇini kṣipyati āīūṛṝḷḹṃṁḥṅñṭḍṇśṣ';
const css=read('ui.css');
for(const face of ['Philology','Nagari']){
 const block=css.match(new RegExp('@font-face\\s*\\{[^}]*font-family:\\s*'+face+';[^}]*\\}'))?.[0];
 const ranges=block?.match(/unicode-range:\s*([^;]+)/)?.[1];
 assert.ok(ranges,face+' needs script-specific ranges');
 const spans=Array.from(ranges.matchAll(/U\+([\dA-F]+)(?:-([\dA-F]+))?/gi),([,a,b=a])=>[parseInt(a,16),parseInt(b,16)]);
 const covers=c=>spans.some(([a,b])=>a<=c.codePointAt(0)&&c.codePointAt(0)<=b);
 for(const c of new Set(iast+iast.toUpperCase()+iast.normalize('NFD')))assert.ok(!covers(c),face+' overrides '+c);
 for(const c of face==='Philology'?'ἔλαβονεἶμι₁':'क्षिपति')assert.ok(covers(c),face+' misses '+c);
}
console.log('Interface OK:',termRows.length,'terms,',Object.keys(grNotes).length,'Greek notes,',Object.keys(abbrDict).length,'abbreviations and common labels');

// Exercise the same display functions as the browser without starting the
// data worker. Small fixtures keep root identity and cell selection explicit.
ctx.location.protocol='file:';
ctx.URLSearchParams=URLSearchParams;
ctx.history={};
ctx.window={addEventListener(){}};
ctx.Worker=class{};
const controls={'#script':{value:'roman'},'#length':{checked:false}};
ctx.document.querySelector=s=>controls[s]||{addEventListener(){}};
ctx.document.addEventListener=()=>{};
const render=code=>vm.runInContext(code,ctx);
render(read('ui.js'));
render(`
 info={private:true,sources:{}};
 const verb=(cells,src,code)=>({type:'verb',ten:'aor',mood:'ind',voice:'act',cells,src,code,rate:1});
 const greek={l:'gr',h:'λαμβάνω',d:[],dcc:[1,'拿、獲得','take'],i:0,groups:[verb({
   '1-sg':[['wg','ἔλαβον']],'3-pl':[['wg','ἔλαβον']]
 },'wg','')]};
 const sanskrit={l:'sa',h:'chid',d:[],i:0,groups:[verb({
   '1-sg':[['vy','acchidam']],'3-pl':[['vy','acchidan']]
 },'vy','07.0003')]};
 panels=[greek,sanskrit]; picked='1-sg'; typed='ἔλαβον';
`);
const first=render('parseZoneHTML()');
assert.match(first,/拿、獲得/);
assert.match(first,/切斷/);
assert.match(first,/acchidam/);
assert.match(first,/data-sheet="lsj"/);
assert.match(first,/data-side="1" data-sheet="mw"/);
assert.equal(first.match(/data-quickcell=/g).length,2);
const second=render("picked='3-pl'; parseZoneHTML()");
assert.match(second,/acchidan/);
assert.doesNotMatch(second,/acchidam/);
assert.match(second,/data-quickcell="3-pl"[^>]*aria-pressed="true"/);
assert.doesNotMatch(render('info.private=false;parseZoneHTML()'),/data-sheet="mw"/);
assert.match(render('parseZoneHTML()'),/data-sheet="dc"/);
assert.match(render("delete sanskrit.groups[0].cells['3-pl']; parseZoneHTML()"),/未收對應格/);
assert.equal(render("script('sa','dadāti','ददाति')"),'dadāti');
controls['#script'].value='both';
assert.match(render("script('sa','dadāti','ददाति')"),/dadāti<\/span><span class="dev".*ददाति/);
controls['#script'].value='dev';
assert.equal(render("script('sa','dadāti','')"),'dadāti');
assert.doesNotMatch(render("script('sa','dadāti','ददाति')"),/dadāti/);
console.log('Pair OK: independent glosses, alternative readings, gaps, editions and scripts');
