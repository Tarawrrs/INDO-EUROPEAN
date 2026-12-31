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
for(const f of ['roman','rules','grammar','catalog','english','languages'])vm.runInContext(read(f+'.js'),ctx,{filename:f});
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
console.log('Interface OK:',termRows.length,'terms,',Object.keys(grNotes).length,'Greek notes,',Object.keys(abbrDict).length,'abbreviations and common labels');
