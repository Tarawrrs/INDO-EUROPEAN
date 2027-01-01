'use strict';
// English keyboard input. Generate lookup keys only. Every displayed spelling
// and analysis must come back from one of the active edition's sources.
const Roman = (() => {
 const distinct = xs => [...new Set(xs)];
 const bare = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ς','σ').replaceAll('ṁ','m');
 const latin = x => /^[a-zēō]+$/i.test(x.normalize()) && x.length <= 80;
 // macOS Greek Polytonic on a US keyboard. The accent keys come before
 // the vowel. Without marks we search all accents and both breathings.
 const macLetters={
  w:'ς',e:'ε',r:'ρ',t:'τ',y:'υ',u:'θ',i:'ι',o:'ο',p:'π',
  a:'α',s:'σ',d:'δ',f:'φ',g:'γ',h:'η',j:'ξ',k:'κ',l:'λ',
  z:'ζ',x:'χ',c:'ψ',v:'ω',b:'β',n:'ν',m:'μ'
 };
 const marks={"'":'\u0313','"':'\u0314',';':'\u0301','[':'\u0342',']':'\u0300',
  '/':'\u0313\u0301','?':'\u0314\u0301','-':'\u0313\u0342','_':'\u0314\u0342',
  '=':'\u0313\u0300','+':'\u0314\u0300','{':'\u0345'};
 function mac(input){
  if(!input||input.length>80)return '';
  let out='',pending='';
  for(const c of input){
   if(marks[c]){pending+=marks[c];continue}
   const k=macLetters[c.toLowerCase()];
   if(!k||pending&&!/[αεηιουωρ]/.test(k))return '';
   out+=(c===c.toLowerCase()?k:k.toUpperCase())+pending;
   pending=''
  }
  return pending?'':out.normalize()
 }
 // Harvard-Kyoto (Sanskrit Library / Cologne). Case is part of a phoneme.
 const hkLetters={A:'ā',I:'ī',U:'ū',R:'ṛ',RR:'ṝ',lR:'ḷ',lRR:'ḹ',M:'ṃ',H:'ḥ',
  G:'ṅ',J:'ñ',T:'ṭ',D:'ḍ',N:'ṇ',z:'ś',S:'ṣ'};
 function hk(input){
  if(!/^[aAiIuURleoMHkghGcjJTtDdNnpbmyrvsSz]+$/.test(input)||input.length>80)return '';
  return input.replace(/lRR|lR|RR|[AIURMHGJTDNzS]/g,c=>hkLetters[c])
 }
 function primary(input,lang){
  return lang==='gr'?mac(input):lang==='sa'?hk(input.replace(/^√/,'')):''
 }
 const exact=x=>x.toLowerCase().normalize('NFD').replaceAll('ς','σ').replaceAll('\u0300','\u0301').normalize();
 const unaccentSA=x=>exact(x).normalize('NFD').replaceAll('s\u0301','ś').replace(/[\u0300-\u0302]/g,'').normalize();
 function matches(w,spelling,lang){
  if(!spelling)return false;
  if(lang==='sa')return unaccentSA(w)===spelling;
  if(exact(spelling)===bare(spelling))return bare(w)===bare(spelling);
  return exact(w).normalize('NFD').replace(/[\u0304\u0306]/g,'').normalize()===exact(spelling)
 }
 const greekAlphabet = {
  a:'α', b:'β', g:'γ', d:'δ', e:'εη', ē:'η', z:'ζ', h:'η', i:'ι', k:'κ', c:'κ',
  l:'λ', m:'μ', n:'ν', o:'οω', ō:'ω', p:'π', r:'ρ', s:'σ', t:'τ', u:'υ', y:'υ',
  f:'φ', x:'ξ', w:'ω', th:'θ', ph:'φ', ch:'χ', kh:'χ', rh:'ρ', ps:'ψ', ks:'ξ'
 };
 // Each spelling is bounded independently of the number of ambiguous vowels.
 // For long strings retain the all-short and all-long readings as well.
 function greek(input) {
  if(!latin(input))return [];
  const q=input.toLowerCase().replace(/n(?=g|k|ch|x)/g,'g');
  const keys=[];
  for(const spelling of distinct([q.replace(/^h(?=[aēeiōouy])/u,''),q])){
   const symbols=spelling.match(/th|ph|ch|kh|rh|ps|ks|./gu);
   if(!symbols||symbols.some(s=>!greekAlphabet[s]))continue;
   const choices=symbols.map(s=>greekAlphabet[s]);
   let words=[''];
   for(const options of choices){
    words=words.flatMap(w=>[...options].map(c=>w+c)).slice(0,12);
   }
   keys.push(...words,choices.map(x=>x.at(-1)).join(''));
  }
  return distinct(keys).slice(0,24)
 }
 function sanskrit(input){
  if(!/^[a-z]+$/i.test(input)||input.length>80)return [];
  const q=input.toLowerCase();
  // Keep the literal IAST spelling, e.g. ch in gacchati, alongside common
  // keyboard conventions. Both ś and ṣ share the existing accentless key s.
  const list=[q];
  if(/^sanskrit(a)?$/.test(q))list.push('samskrta');
  for(const [pattern,replacement] of [[/aa|ii|uu/g,x=>x[0]],[/sh/g,'s'],[/ri/g,'r'],[/chh|ch/g,x=>x==='chh'?'ch':'c']]){
   for(const v of [...list]){
    const alt=v.replace(pattern,replacement);
    if(alt!==v&&!list.includes(alt))list.push(alt);
   }
  }
  return list.slice(0,16)
 }
 function keys(q,lang){
  const main=primary(q,lang);
  const fallback=lang==='gr'?greek(q):lang==='sa'?sanskrit(q):[];
  return distinct(main?[bare(main),...fallback]:fallback).slice(0,24)
 }
 function rank(hit,q,word,head,variant,common){
  const [l,h,n,,,ids]=hit, has=s=>ids.includes(s);
  // Cross-language ranking discounts the old exact-string bonus. A plain
  // Latin transcription never matches an accented Greek string byte for byte.
  let score=Math.min(n,65)+Math.max(0,n-65)*.14+(head?5:0);
  if(l==='gr'){
   if(common)score+=22;
   if(has('rg'))score+=9;
   if(has('gi'))score+=6;
   if(has('lsj'))score+=4;
   if(has('att'))score+=3;
   if(has('ud')&&has('wg'))score+=3;
   if(h!==h.toLowerCase())score-=4;
   if(/^h[aeiouyēō]/.test(q)&&word.normalize('NFD').includes('\u0314'))score+=14;
   if(/^[a-z]/.test(q)&&!/^h|^rh/.test(q)&&word.normalize('NFD').includes('\u0314'))score-=2;
   if(word.normalize('NFD').includes('\u0300'))score-=2;
   if(word.normalize('NFD').includes('\u0345'))score-=5
  }else{
   if(has('rs'))score+=13;
   if(has('vy')&&has('sh')&&n>=120)score+=6;
   if(/^(sh|s)ri$/.test(q)&&word==='śrī')score+=17;
   if(has('sh')&&has('vy'))score+=7;
   if(has('sh')&&has('dx'))score+=2;
   if(has('dc')&&has('mw'))score+=3;
   if(has('sh')&&has('ws'))score+=4;
   if(variant){
    if(q.includes('sh')&&/[śṣ]/.test(word))score+=33;
    if(q.includes('ri')&&/[ṛṝ]/.test(word))score+=12;
    if(/aa|ii|uu/.test(q)&&/[āīū]/.test(word))score+=15
   }
  }
  if(/^[-‐]|[-‐]$/.test(h))score-=25;
  if(/^[\u0300-\u036f]/.test(h))score-=30;
  return score
 }
 function spellingScore(w,q,lang){
  if(lang==='gr')return (q.startsWith('h')&&w.normalize('NFD').includes('\u0314')?1:0);
  return Number(q.includes('sh')&&/[śṣ]/.test(w))+Number(q.includes('ri')&&/[ṛṝ]/.test(w))+Number(/aa|ii|uu/.test(q)&&/[āīū]/.test(w))
 }
 // Citation aliases are edition-specific. Keep the source spelling visible
 // and preserve competing analyses. Never turn a shared form into an alias.
 async function lookup(input,read,aliases={prach:'pracch'}){
  // Fetch the alternate citation key alongside the user's spelling.
  const requested=(input.q||'').trim().normalize().replace(/^√/,'');
  const aliasKey=hk(requested)||requested;
  const pre=input.lang!=='gr'&&input.lang!=='pie'&&Object.hasOwn(aliases,aliasKey)
   ?read({lang:'sa',q:aliases[aliasKey],probe:1}).catch(()=>null):null;
  const result=await lookupRaw(input,read);
  if(input.lang==='gr'||input.lang==='pie')return result;
  const key=result.q?.normalize().replace(/^√/,'');
  const alias=Object.hasOwn(aliases,key)?aliases[key]:'';
  const canonical=alias||(key==='pṛcchati'?'pracch':key);
  if(!alias&&!Object.values(aliases).includes(canonical))return result;
  const hits=result.hits.slice();
  let target=hits.find(x=>x[0]==='sa'&&x[1]===canonical&&x[2]>=100);
  if(alias&&!target){
   const roots=(aliasKey===key&&await pre)||await read({lang:'sa',q:canonical,probe:1});
   target=roots.hits.find(x=>x[1]===canonical);
   if(target)target=[...target,canonical,'alias']
  }
  if(!target)return result;
  return {...result,hits:[target,...hits.filter(x=>x[0]!=='sa'||x[1]!==canonical)]}
 }
 async function lookupRaw(input,read){
  const original=(input.q||'').trim().normalize(),lang=input.lang||'auto';
  if(!original||!['auto','sa','gr'].includes(lang))return read(input);
  // Preserve the Sanskrit root marker and sandhi syntax. Do not apply the
  // transliterator to glosses, quotations, PIE, or mixed-script text.
  if(lang!=='gr'&&/^√[a-z]+$/i.test(original)){
   const root=hk(original.slice(1));
   if(root)return read({lang:'sa',q:'√'+root})
  }
  if(lang!=='gr'&&/\s/.test(original)&&/^[a-z\s’']+$/i.test(original)){
   const phrase=original.replace(/[a-z]+/gi,x=>hk(x)||x);
   if(phrase!==original)return read({lang:'sa',q:phrase})
  }
  const q=original.toLowerCase(),tasks=[];
  const long=q.replaceAll('aa','ā').replaceAll('ii','ī').replaceAll('uu','ū');
  for(const l of (lang==='auto'?['gr','sa']:[lang])){
   const pref=primary(original,l);
   for(const key of keys(original,l)){
    const direct=bare(pref)===key;
    const spelling=direct?pref:l==='sa'&&key===bare(long)?long:key;
    tasks.push({lang:l,q:spelling,key,pref:direct?pref:''})
   }
  }
  if(!tasks.length)return read(input);
  const results=await Promise.all(tasks.map(({q,lang})=>read({q,lang,probe:1})));
  const choices=new Map();
  results.forEach((data,i)=>{
   const {key,pref,lang:l}=tasks[i];
   for(const hit of data.hits){
    if(hit[2]<14)continue; // A prefix alone cannot establish a reading.
    const h=hit[1],head=bare(h)===key;
    const forms=distinct(hit[4].map(v=>v[0]).filter(w=>bare(w)===key));
    if(!head&&!forms.length)continue;
    const candidates=head?[h,...forms]:forms;
    const direct=candidates.find(w=>matches(w,pref,l));
    const surface=direct||(head?h:forms.sort((a,b)=>spellingScore(b,q,l)-spellingScore(a,q,l))[0]);
    const method=direct?(l==='gr'?'mac':'hk'):'fallback';
    // Compare readings within a tier. Explicit Harvard-Kyoto capitals or
    // Greek accent keys distinguish spellings before frequency can intervene.
    const explicit=l==='sa'?/[A-Zz]/.test(original):/[^a-z]/i.test(original)||q.length===1;
    const tier=direct?(l==='sa'&&/[A-Z]/.test(original)?3:1+Number(explicit)):0;
    let score=rank(hit,q,surface,head&&surface===h,l==='sa'&&key!==q,data.common?.includes(h));
    if(q.length===1&&h===pref)score+=40;
    const id=l+'|'+h,previous=choices.get(id);
    const group={hit:[...hit,surface,method],score,tier,related:data.related||[]};
    if(!previous)choices.set(id,group);
    else{
     const [a,b]=compare(group,previous)<0?[group,previous]:[previous,group];
     a.hit[4]=a.hit[4].concat(b.hit[4]).slice(0,10);
     a.hit[5]=distinct(a.hit[5].concat(b.hit[5]));
     if(!a.hit[3])a.hit[3]=b.hit[3];
     choices.set(id,a)
    }
   }
  });
  function compare(a,b){return b.tier-a.tier||b.score-a.score}
  const sorted=[...choices.values()].sort(compare);
  if(!sorted.length){
   // Keep original suggestions, including Sanskrit sandhi and Greek crasis.
   if(lang==='gr')return read({q:tasks[0].q,lang:'gr'});
   return read(input)
  }
  const best=sorted[0],l=best.hit[0];
  const other=sorted.find(x=>x.hit[0]!==l);
  if(other&&sorted.indexOf(other)>2)sorted.splice(2,0,...sorted.splice(sorted.indexOf(other),1));
  const hits=sorted.slice(0,44).map(g=>g.hit);
  if(input.quick)return {lang:l,q:best.hit[7],hits,parts:[],related:[],roman:true};
  const detail=await read({q:best.hit[7],lang:l});
  for(const h of hits){
   if(h[0]===l&&!h[3])h[3]=detail.hits.find(x=>x[1]===h[1])?.[3]||'';
  }
  return {lang:l,q:best.hit[7],hits,parts:detail.parts||[],related:detail.related||best.related,roman:true}
 }
 return {lookup,keys,bare,primary,mac,hk}
})();
