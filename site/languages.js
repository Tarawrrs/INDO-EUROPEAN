'use strict';
// All routes build from the same source records. Localize their presentation
// only. Never write translated values into a lookup key, a tag or a URL.
const Languages=(()=>{
 const catalog=new Map(Object.entries(IE_EN)),bookmarks=new WeakMap();
 for(const row of termRows)if(!catalog.has(row[4]))catalog.set(row[4],row[5]);
 const han=/[一-鿿]/,uiAttrs=['title','placeholder','aria-label','alt','aria-description'];
 const localeKey='ie-atlas.locale',toggle=document.getElementById('locale');
 const phrases=/[一-鿿]+(?:[，、。；：／・「」！？（）]+[一-鿿]+)*/g;
 const punctuation={'，':', ','、':', ','。':'. ','（':' (','）':')','「':'“','」':'”','／':' / ','：':' · ','；':'. ','！':'! ','？':'? ','　':'  '};
 const editor=new Map();
 function register(zh,en){
  if(zh&&en&&han.test(zh)&&!editor.has(zh))editor.set(zh,en)
 }
 for(const table of [greekBrief,sanskritBrief,numberedBrief]){
  for(const [zh,en] of Object.values(table))register(zh,en)
 }
 function segment(x){
  if(catalog.has(x))return catalog.get(x);
  if(editor.has(x))return editor.get(x);
  return x.replace(/[一-鿿]+/g,z=>catalog.get(z)||editor.get(z)||z)
 }
 function english(text){
  if(text==='：')return ' · ';
  if(!text||!han.test(text))return text;
  const t=text.trim(),pad=s=>text.slice(0,text.indexOf(t))+s+text.slice(text.indexOf(t)+t.length);
  if(catalog.has(t)||editor.has(t))return pad(catalog.get(t)||editor.get(t));
  // Match the entire note before treating its citation as a separate unit.
  const cite=t.indexOf('〔');
  if(cite>0)return pad(english(t.slice(0,cite).trimEnd())+' '+t.slice(cite).replace(/，/g,', '));
  if(t.startsWith('DCC #')&&t.includes(' · '))return pad(t.split(' · ').map(english).join(' · '));
  const mw=t.match(/^目前查表為詞根號 ([\d.]+)（第 ([\d?]+) 類）/);
  if(mw)return pad(' The selected root is '+mw[1]+' (class '+mw[2]+'). Cologne MW entry numbers (L) and page references are independent of root numbers.');
  // Inflection tags and counts are composed at runtime.
  let s=t.replace(/目前查詢屬第 (\d+) 類動詞/g,'Selected verb · class $1')
   .replace(/跳至第 (\d+) 類/g,'Jump to class $1')
   .replace(/對照第 (\d+) 類：/g,'Class $1 · ')
   .replace(/同拼 ([\d,]+) 筆分列記錄（獨立詞條）/g,'$1 separate entries with this spelling')
   .replace(/同拼 ([\d,]+) 筆/g,(_,n)=>n+(n==='1'?' entry':' entries')+' with this spelling').replace(/第\s*(\d+)\s*類/g,'Class $1').replace(/第\s*([123])\s*人稱/g,(_,n)=>['','1st person','2nd person','3rd person'][n])
   .replace(/第\s*(\d+)\s*主要形/g,'Principal part $1')
   .replace(/第\s*(\d+)\s*(?:筆|條)/g,'Entry $1')
   .replace(/(\d+)\s*筆分析/g,'$1 analyses').replace(/([123])\s*(單|雙|複)(?!數)/g,(_,n,k)=>n+({單:'sg',雙:'du',複:'pl'})[k])
   .replace(/第\s*(\d+)／(\d+)/g,'$1 / $2').replace(/([\d,]+)\s*格(?![一-鿿])/g,'$1 slots')
   .replace(/第\s*(\d+)\s*頁/g,'Page $1');
  s=s.replace(phrases,segment).replace(/\b1 (spelling|record|result|slot)s\b/g,'1 $1').replace(/\b1 analyses\b/g,'1 analysis');
  if(s===t)return text;
  return pad(s.replace(/[，、。（）「」／：；！？　]/g,c=>punctuation[c]).replace(/ +([,.!)])/g,'$1').replace(/ +/g,' ').trim())
 }
 function apply(node,k,from){
  if(!from)return;
  let store=bookmarks.get(node),prior=store?.[k];
  if(prior&&prior.en===from)return;
  if(!han.test(from)&&from!=='：'){if(prior)delete store[k];return}
  const translated=(k==='#'&&node.parentElement?.getAttribute('data-gloss-en'))||english(from);
  if(translated===from)return;
  if(!store){store={};bookmarks.set(node,store)}
  store[k]={zh:from,en:translated};
  if(k==='#')node.data=translated;
  else node.setAttribute(k,translated)
 }
 function change(n){
  if(n.nodeType===3){apply(n,'#',n.data);return}
  if(n.nodeType!==1||n.matches('script,style,noscript,[data-no-translate]'))return;
  for(const k of uiAttrs)if(n.hasAttribute(k))apply(n,k,n.getAttribute(k));
  for(let c=n.firstChild;c;c=c.nextSibling)change(c)
 }
 function undo(n){
  const prev=bookmarks.get(n);
  if(prev){
   for(const [k,v] of Object.entries(prev)){
    if(k==='#'){if(n.data===v.en)n.data=v.zh}
    else if(n.getAttribute(k)===v.en)n.setAttribute(k,v.zh)
   }
   bookmarks.delete(n)
  }
  for(let c=n.firstChild;c;c=c.nextSibling)undo(c)
 }
 const observer=new MutationObserver(records=>{
  for(const rec of records){
   if(!rec.target.isConnected)continue;
   if(rec.type==='attributes')apply(rec.target,rec.attributeName,rec.target.getAttribute(rec.attributeName));
   else if(rec.type==='characterData')change(rec.target);
   else for(const added of rec.addedNodes)if(added.isConnected)change(added)
  }
 });
 let active='zh-Hant';
 function select(locale){
  observer.disconnect();
  active=locale==='en'?'en':'zh-Hant';
  const en=active==='en';
  document.documentElement.lang=active;
  toggle.textContent=en?'繁中':'English';
  toggle.lang=en?'zh-Hant':'en';
  toggle.setAttribute('aria-label',en?'切換至繁體中文':'Switch to English');
  if(en){
   change(document.documentElement);
   observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:uiAttrs})
  }else undo(document.documentElement)
 }
 let saved;
 try{saved=localStorage.getItem(localeKey)}catch{}
 select(new URL(location.href).searchParams.get('ui')||saved);
 toggle.addEventListener('click',()=>{
  select(active==='en'?'zh-Hant':'en');
  try{localStorage.setItem(localeKey,active)}catch{}
  const u=new URL(location.href);
  if(u.searchParams.has('ui')){
   u.searchParams.set('ui',active==='en'?'en':'zh');
   history.replaceState(history.state,'',u)
  }
 });
 return {register,english,get active(){return active}}
})();
