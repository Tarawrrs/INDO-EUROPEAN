'use strict';
// sūtra numbers lead to relevant rules, not a claim of complete derivation.
const gramSections={'L':'時態與語氣 · lakāra','P':'人稱、數與性','V':'詞尾組與句法','N':'格 · vibhakti','G':'動詞十類 · gaṇa','D':'構詞、派生與非限定式'};
const termData=`L|lat|लट्|laṭ|現在直說式|present indicative|3.2.123|patati|現在的陳述。比較 √pat 的 patatu 和吠陀語 patāti。laṭ 是推導時的標記，完成形裡看不到整個 laṭ。
L|lit|लिट्|liṭ|完成式|perfect|3.2.115|babhūva|傳統規則給出非親見過去等條件。歷史語法的完成式在吠陀語也可表當前狀態，如 veda。
L|lut|लुट्|luṭ|迂說未來式|periphrastic future|3.3.15|bhavitā|傳統條件包括非當日的將來。由施事名詞式的成分與助動詞構成，第三人稱不另顯助動詞。
L|lrt|लृट्|lṛṭ|一般未來式|simple future|3.3.13|bhaviṣyati|常見 -sya-、-iṣya-。可與迂說未來式 bhavitā 比較。
L|let|लेट्|leṭ|吠陀虛擬式|Vedic subjunctive|3.4.7|patāti|傳統經文連到 liṅ 的用義。現代描述常對應吠陀虛擬式，還要看現在、不定過去或完成詞幹。RV 7.25.1c 可見 pátāti。這裡的 ā 很關鍵。
L|lot|लोट्|loṭ|命令式|imperative|3.3.162|patatu|可用於請求或指示。第三人稱可譯「讓他…」。與 liṅ 的語用範圍有重疊。
L|lan|लङ्|laṅ|未完成過去式|imperfect|3.2.111|abhavat|以現在系統詞幹配過去詞尾。傳統有非當日過去的條件，實際使用隨時期而異。
L|lin|लिङ्|liṅ|祈願和祝願用法|optative and benedictive|3.3.161|bhavet|同一 lakāra 在讀表時常拆成 vidhi-liṅ 和 āśīr-liṅ，因此十個傳統名稱與頁面分表數可能不同。
L|vidhi|विधिलिङ्|vidhi-liṅ|祈願式|optative|3.3.161|bhavet|可表可能、應當、請求等。與 āśīr-liṅ 的形成方式及主要用法有別。
L|ben|आशीर्लिङ्|āśīr-liṅ|祝願式|benedictive|3.3.173|bhūyāt|願他成為。祝福也可用 loṭ，此處特指祝願用法的 liṅ 詞形。
L|lun|लुङ्|luṅ|不定過去式|aorist|3.2.110|abhūt|有根不定過去、帶 s 等多種詞幹。傳統過去條件和現代語法的體貌分類須分開讀。
L|lrn|लृङ्|lṛṅ|條件式|conditional|3.3.139|abhaviṣyat|以未來詞幹配過去式標記，常表條件沒有實現。對照 bhaviṣyati。
P|3|प्रथमपुरुष|prathama-puruṣa|第三人稱|third person|1.4.108|bhavati|談及的人或物。「第一組」對應現代第三人稱，字面翻成第一人稱會剛好讀反。
P|2|मध्यमपुरुष|madhyama-puruṣa|第二人稱|second person|1.4.105|bhavasi|對方，與 tvam「你」相應。
P|1|उत्तमपुरुष|uttama-puruṣa|第一人稱|first person|1.4.107|bhavāmi|說話者，與 aham「我」相應。
P|sg|एकवचन|eka-vacana|單數|singular|1.4.22|bhavati|一個。名詞與動詞都可標記數。
P|du|द्विवचन|dvi-vacana|雙數|dual|1.4.22|bhavataḥ|兩個。與複數分列，注意希臘語的雙數不一定有相同人稱格位。
P|pl|बहुवचन|bahu-vacana|複數|plural|1.4.21|bhavanti|多於兩個的常規用法。
P|m|पुंलिङ्ग|puṃliṅga|陽性|masculine|4.1.3|devaḥ|文法性。名詞有固有性，形容詞和分詞通常與所修飾的詞一致。
P|f|स्त्रीलिङ्ग|strīliṅga|陰性|feminine|4.1.3|nadī|有些詞需要另造陰性詞幹。
P|n|नपुंसकलिङ्ग|napuṃsakaliṅga|中性|neuter|7.1.23|phalam|注意主、賓格常同形。
V|para|परस्मैपद|parasmaipada|P 組詞尾|P endings, often active|1.4.99|bhavati|例如 -ti。屬於詞尾選擇，與主動語義常相合，仍要看詞根和用法。
V|atma|आत्मनेपद|ātmanepada|Ā 組詞尾|Ā endings, often middle|1.4.100|labhate|如 -te。可出現在中間式和被動式，但不能單憑詞尾斷定被動。
V|ubh|उभयपद|ubhayapada|兩組詞尾皆有|both sets of endings|1.3.72|yajati|同一根可能依義或條件選 P 或 Ā。索引若列兩組，代表引擎在這兩欄都有輸出。
V|kart|कर्तरि|kartari|施事取向|agent construction|3.4.69|pacati|施事主導動詞的一致關係。可以用 P 或 Ā 組。
V|karm|कर्मणि|karmaṇi|受事取向|passive construction|3.4.69|pacyate|受事主導一致關係。現在系統常見 -ya- 和 Ā 組詞尾。
V|bhave|भावे|bhāve|動作本身|impersonal construction|3.4.69|gamyate|不及物用法可形成無人稱結構。單靠 -yate 無法和受事式判別。
V|tin|तिङ्|tiṅ|限定動詞詞尾|finite verb endings|3.4.78|bhavati|九個 P 和九個 Ā。tiṅ-anta 表以這類詞尾結束的形式。
V|sup|सुप्|sup|名詞性詞尾|nominal endings|4.1.2|devaḥ|七組三數。呼格的用法另列，傳統上屬第一組。
N|nom|प्रथमा|prathamā|主格|nominative|2.3.46|devaḥ|第一格。和 prathama-puruṣa 的「第一組人稱」屬於不同系統。
N|acc|द्वितीया|dvitīyā|賓格|accusative|2.3.2|devam|典型受詞，也可表方向等。
N|ins|तृतीया|tṛtīyā|工具格|instrumental|2.3.18|devena|常表工具或被動句施事。希臘與格承擔部分工具用法。
N|dat|चतुर्थी|caturthī|與格|dative|2.3.13|devāya|常表接受者或目的。
N|abl|पञ्चमी|pañcamī|從格|ablative|2.3.28|devāt|離開、來源等。部分功能由希臘屬格表達。
N|gen|षष्ठी|ṣaṣṭhī|屬格|genitive|2.3.50|devasya|領屬、關係等。不能把每一格都綁定一種語義角色。
N|loc|सप्तमी|saptamī|處格|locative|2.3.36|deve|時間、地點等。部分功能由希臘與格表達。
N|voc|सम्बोधन|sambodhana|呼格|vocative|2.3.47|deva|直接呼喚。現代讀表常獨列第八行，傳統歸入 prathamā。
G|cl1|भ्वादि|bhvādi|第一類|class 1|3.1.68|bhavati|常見根元音提升再加主題母音 -a-。√bhū → bhava-。
G|cl2|अदादि|adādi|第二類|class 2|2.4.72|atti|詞根直接接詞尾，注意強弱交替和接合變化。
G|cl3|जुहोत्यादि|juhotyādi|第三類|class 3|2.4.75|dadāti|重疊現在式。√dā 的 dadāti 可與複數 dadmaḥ 比讀。
G|cl4|दिवादि|divādi|第四類|class 4|3.1.69|dīvyati|常見 -ya-。與被動式同有 y 仍須分清構詞。
G|cl5|स्वादि|svādi|第五類|class 5|3.1.73|sunoti|現在幹強形 -no-、弱形 -nu-。
G|cl6|तुदादि|tudādi|第六類|class 6|3.1.77|tudati|加 -a-，根通常用弱級。與第一類比較。
G|cl7|रुधादि|rudhādi|第七類|class 7|3.1.78|chinatti|鼻音中綴。√chid 的 chinatti 對 chindanti。
G|cl8|तनादि|tanādi|第八類|class 8|3.1.79|tanoti|常見 -o-／-u-，注意 √kṛ 的特殊變化。
G|cl9|क्र्यादि|kryādi|第九類|class 9|3.1.81|krīṇāti|強幹 -nā-，弱幹 -nī- 或 -n-，可因音境捲舌化。
G|cl10|चुरादि|curādi|第十類|class 10|3.1.25|corayati|常見 -aya-。和使役構詞相近，須按詞根與詞義辨認。`;
const termPlus=`L|lakara|लकार|lakāra|動詞時態語氣標記|tense and mood marker|3.4.77|bhavati|laṭ、loṭ 等是推導的起始標記。先由時態或語氣選標記，再由人稱、數與詞尾組決定 tiṅ。表中的名稱未必能逐字譯成現代時態。
P|purusa|पुरुष|puruṣa|人稱|person|1.4.101|bhavāmi|傳統依第三、第二、第一人稱排三列。百科主表採現代順序，勿依位置直接對號。
P|vacana|वचन|vacana|數|number|1.4.102|bhavataḥ|傳統常按單、雙、複排列。百科主表為方便與希臘文並讀，排列為單、複、雙。
V|pada|पद|pada|詞與詞尾組|word or set of endings|1.4.14|labhate|在完整語法中可指屈折後的詞。動詞表中的 pada 欄多指 P、Ā 的區別。可對照 1.4.99 和 1.4.100。
V|prayoga|प्रयोग|prayoga|句法用法|construction|3.4.69|pacyate|讀表時常見 kartari、karmaṇi、bhāve 三種。要用句中成分的作用來判斷，和 pada 分開。
V|tinanta|तिङन्त|tiṅanta|限定動詞|finite verb|1.4.14|gacchati|指帶 tiṅ 詞尾的形式。對照分詞 gacchan，後者可以按性、數、格變化。
V|subanta|सुबन्त|subanta|名詞性屈折形式|inflected nominal|1.4.14|devaḥ|指帶 sup 詞尾的形式，範圍也包括形容詞與分詞等。
N|vibhakti|विभक्ति|vibhakti|屈折詞尾與格的組別|inflectional ending, case series|1.4.104|devam|名詞表常依七組格尾列出，經文本身也把 tiṅ 詞尾納入這個術語。勿把格尾和動作角色一一等同。
N|karaka|कारक|kāraka|動作參與者的角色|participant role|1.4.23|devena|施事、受事、工具等由所參與的事件決定。同一個工具格在不同句子裡可能標工具，也可能標施事。
G|gana|गण|gaṇa|詞根組別|verb class|1.3.1|dadāti|十類按傳統根表排列，以每類開頭的詞根等命名。類號描述基本根的組別，尤其有助於判讀現在系統。
D|vikarana|विकरण|vikaraṇa|造幹成分|stem formative|3.1.68|bhavati|例如第一類的 śap，在常規現在幹可看到 a。不同類的加入、替換和刪除有各自的規則。
D|pratyaya|प्रत्यय|pratyaya|詞綴|affix|3.1.1|bhavati|此術語可涵蓋派生和屈折成分。詞綴在推導過程可被替換或刪去。
D|it|इत्|it|技術標記音|indicatory sound|1.3.9|bhavati|例如 tip 的 p 是標記。它會在推導中刪去，不能把 tip 當作讀到的 -ti 原樣附上。
D|upasarga|उपसर्ग|upasarga|動詞前綴|preverb|1.4.59|āgacchati|如 ā- 加在 √gam 所造的形式上。前綴可能改變詞義，讀複合詞時要另查整個詞頭。
D|root|धातु|dhātu|動詞根|verbal root|1.3.1|√bhū|梵語傳統分析的起點。相同拼法可有多筆根號，PIE 則是另一層的歷史重建。
D|base|प्रातिपदिक|prātipadika|名詞性詞幹|nominal stem|1.2.45|deva|用於名詞性屈折。查 devaḥ 可從 deva- 入辭典。
D|krt|कृत्|kṛt|動詞名詞性等派生詞綴|primary derivative suffix|3.1.93|kartṛ|附在動詞根之後，包括造分詞和若干非限定式的後綴。
D|caus|णिच्|ṇic|使役|causative|3.1.26|bhāvayati|使成為。第十類也可見相同的構詞材料。
D|des|सन्|san|願望動詞|desiderative|3.1.7|bubhūṣati|想成為。這是另造動詞幹，和祈願語氣不同。
D|intens|यङ्|yaṅ|強意動詞|intensive|3.1.22|bobhūyate|重疊可表強烈或反覆，須與第三類和完成式的重疊分辨。
D|inf|तुमुन्|tumun|不定詞 -tum|infinitive|3.3.10|kartum|可表目的。其他時期也有別種不定式。
D|abs|क्त्वा|ktvā|獨立式 -tvā|absolutive|3.4.21|kṛtvā|常表同一施事之前項動作。帶前綴的形式也常用 lyap。
D|lyap|ल्यप्|lyap|前綴獨立式 -ya|absolutive in -ya|7.1.37|āgamya|常和前綴共現，表先行動作。
D|kta|क्त|kta|過去分詞 -ta|past participle|3.2.102|kṛta|及物根常表受事，部分不及物根可表主動完成，如 gata。
D|ktavat|क्तवतु|ktavatu|過去主動分詞|past active participle|3.2.102|kṛtavān|由 -tavant- 等詞幹變格。
D|satr|शतृ|śatṛ|主動 -ant- 分詞|active participle|3.2.124|bhavan|看單複數與性別時要切換強弱詞幹。未來式也有相應形式。
D|sanac|शानच्|śānac|中間或被動分詞|middle or passive participle|3.2.124|labhamāna|如 -māna-，依詞幹辨認中間與被動。
D|tavya|तव्य|tavya|義務分詞|gerundive in -tavya|3.1.96|kartavya|應被做、應做。和表示計畫的未來式分開。
D|aniyar|अनीयर्|anīyar|義務分詞|gerundive in -anīya|3.1.96|karaṇīya|可表示必要、適合等。
D|guna|गुण|guṇa|元音級變|guṇa grade|1.1.2|bhavati|i、u、ṛ 的常見對應為 e、o、ar。與 PIE 元音交替相關，但兩套術語不能直接替換。
D|vrddhi|वृद्धि|vṛddhi|增級|vṛddhi grade|1.1.1|bhāvayati|常見 ā、ai、au。比較 √bhū 的 bhavati 與 bhāvayati。
D|abhyasa|अभ्यास|abhyāsa|重疊音節|reduplicant|6.1.4|dadāti|在 dadāti 裡，前一段 da- 是重疊部分。`;
const tinRows=[['tip','tas','jhi'],['sip','thas','tha'],['mip','vas','mas'],['ta','ātām','jha'],['thās','āthām','dhvam'],['iṭ','vahi','mahiṅ']];
const supRows=[['su̐','au','jas'],['am','auṭ','śas'],['ṭā','bhyām','bhis'],['ṅe','bhyām','bhyas'],['ṅasi̐','bhyām','bhyas'],['ṅas','os','ām'],['ṅi','os','sup']];
const nominalOrder=['nom','acc','ins','dat','abl','gen','loc'];
function termSuffix(ids){
 const col=['sg','du','pl'].findIndex(x=>ids.includes(x));
 if(col<0)return '';
 if(ids.includes('sup')){
  const row=nominalOrder.findIndex(x=>ids.includes(x));
  return row<0?'':supRows[row][col]
 }
 const r=['3','2','1'].findIndex(x=>ids.includes(x));
 return r<0||!ids.includes('tin')||!ids.some(x=>['para','atma'].includes(x))?'':tinRows[r+(ids.includes('atma')?3:0)][col]
}
function suffixTable(id){
 const v=id==='tin';const rs=v?tinRows:supRows;
 return '<details class="suffixes" open><summary>推導用的 '+(v?'18':'21')+' 個詞尾代號</summary><p class="fine">按傳統單、雙、複順序；實際詞形須再經替換與語音規則。</p>'+grid([v?'組別與人稱':'格','單','雙','複'],rs.map((row,i)=>[(v?(i<3?'P ':'Ā ')+termMap[3-i%3][3].split('-')[0]+' ('+(3-i%3)+')':termMap[nominalOrder[i]][3]),...row]))+'</details>'
}
const termRows=(termData+'\n'+termPlus).split('\n').map(x=>x.split('|')),termMap=Object.fromEntries(termRows.map(r=>[r[1],r]));
const normTerm=x=>fold(x).replace(/[.:·_‐‑–—]/g,'').replace(/(.+)lakara$/,'$1');
function termHit(q){
 const v=normTerm(Roman.hk(q)||q);if(!v)return;
 return termRows.find(([,id,d,i])=>normTerm(d)===v||normTerm(i)===v||normTerm(q.replace(/लकारः?$/,''))===normTerm(d)||({vidhiling:'vidhi',ling:'lin',lang:'lan',lung:'lun',lring:'lrn',ashirling:'ben',asirling:'ben',vidhilin:'vidhi',ashirlin:'ben',asirlin:'ben',lan:'lan',lin:'lin',lrn:'lrn',satṛ:'satr',parasmaipadam:'para',atmanepadam:'atma'})[v]===id)
}
function tagsFor(b,k,w=''){
 const [y,n]=k.split('-'),r=[],cl=/^cl[1-9]0?$/.test(b.cl||'')?b.cl:'';
 if(b.type==='verb'){
  const lak=({imp:'lot',sub:'let',opt:'vidhi'})[b.mood]||(!['inj','sub','opt'].includes(b.mood)&&({ben:'ben',cond:'lrn',prs:'lat',ipf:'lan',prf:'lit',aor:'lun',fut:'lrt',fut2:'lut'})[b.ten]);
  r.push(lak,y,n);
  if(b.src==='vy'||b.src==='sh'||b.src==='rs'){
   if(b.voice==='act')r.push('para');
   if(['mid','pass'].includes(b.voice))r.push('atma')
  }
  if(b.src==='vy')r.push(b.voice==='pass'?'karm':'kart');
  r.push(cl,b.d,'tin')
 }else{
  if(b.type==='decl')r.push(y,n,...(b.gen||'').split('/'),'sup');
  if(b.kind==='part'){
   r.push('krt');
   if(b.src==='vy'){
    if(b.ten==='past')r.push(b.voice==='act'?'ktavat':'kta');
    if(b.ten==='prs')r.push(b.voice==='act'?'satr':'sanac');
    if(b.ten==='fut'&&b.voice==='pass')r.push(w.includes('tavya')?'tavya':w.includes('anīy')||w.includes('aṇīy')?'aniyar':'')
   }
  }
  if(b.kind==='inf'&&/tu[mṃ]$/.test(w))r.push('inf');
  if(b.kind==='abs')r.push(w.endsWith('tvā')?'abs':w.endsWith('ya')?'lyap':'');
  r.push(cl,b.d)
 }
 return Array.from(new Set(r.filter(x=>termMap[x])))
}
function tagLinks(b,k,w){
 const ids=tagsFor(b,k,w),end=termSuffix(ids);if(!ids.length)return '';
 return '<div class="vartika"><span class="vartika-label">Pāṇini</span>'+ids.map(id=>`<button type="button" class="tipterm" data-def="${id}" title="${E(termMap[id][2]+' · '+termMap[id][4])}">${E(termMap[id][3])}</button>`).join(' · ')+(end?`　<span class="vartika-label">詞尾代號</span><button type="button" class="tipterm" data-def="${b.type==='verb'?'tin':'sup'}">${E(end)}</button>`:'')+(ids.includes('let')?' <span class="badge">吠陀用法</span>':'')+(b.mood==='inj'?' <small>無增音式未指定 lakāra</small>':'')+'</div>'
}
function termCard(t){
 const [s,k,d,i,cn,en,su,w,ex]=t;
 return `<article class="termcard"><div class="between"><h3><span class="lex">${E(i)}</span><span class="dev">${E(d)}</span></h3>${ext('https://ashtadhyayi.com/sutraani/'+su.replaceAll('.','/'),'Aṣṭ. '+su)}</div><div class="termtitle"><span class="term-cn">${E(cn)}</span><span>${E(en)}</span></div><p>${E(ex)}</p>${['tin','sup'].includes(k)?suffixTable(k):''}<div class="tags"><small>例</small>${jump(w,w,'sa')}${k==='let'?ext('https://sanskritdictionary.com/panini/3-4-7','3.4.7 注例'):''}${k.startsWith('cl')?localLink('verbs',{l:'sa',scope:k.slice(2)},'瀏覽第 '+k.slice(2)+' 類'):''}</div></article>`
}
function termPage(s){
 const q=s.get('q')||'',cat=s.get('cat')||'',pin=termHit(q);
 let list=termRows.filter(x=>!cat||x[0]===cat).filter(x=>!q||(pin?x===pin:x.slice(2).some(z=>normTerm(z).includes(normTerm(q))||normTerm(z).includes(normTerm(Roman.hk(q)||q)))||(['tin','sup'].includes(x[1])&&(x[1]==='tin'?tinRows:supRows).flat().some(y=>normTerm(y)===normTerm(q)))));
 const specimen=`<div class="scroller"><table class="trio-table"><caption>同一個 √pat 主動第三人稱單數：先看母音與詞尾，再對照傳統名稱</caption><thead><tr><th>傳統標記</th><th>現代對應</th><th>詞形（IAST / 天城文）</th><th>說明</th></tr></thead><tbody>${[
  ['lat','patati','पतति','陳述（現在直說）'],
  ['lot','patatu','पततु','請求、命令'],
  ['let','patāti','पताति','吠陀虛擬（注意長音 ā，見 RV 7.25.1c）']
 ].map(([k,w,d,note])=>`<tr><td><button type="button" class="tipterm" data-def="${k}">${E(termMap[k][3])}</button> <span class="dev">${E(termMap[k][2])}</span></td><td>${E(termMap[k][4])} <small class="lang-en">${E(termMap[k][5])}</small></td><td><span class="trio-form">${jump(w,w,'sa')}<span class="dev">${d}</span></span></td><td class="fine">${E(note)}</td></tr>`).join('')}</tbody></table></div>`;
 $('#view').innerHTML=heading('梵語文法術語','將現代比較語法與 Pāṇini 傳統術語對照。經號指向相關規則，實際推導另須配合多條經文。')+
 `<form class="shelfForm" id="termForm"><input autocapitalize="none" autocorrect="off" spellcheck="false" type="search" name="q" value="${E(q)}" placeholder="lat, let, lot, लट्, tip" aria-label="查術語"><select name="cat" aria-label="術語分類">${opt('','全部分類')+Object.entries(gramSections).map(([v,x])=>opt(v,x,cat===v)).join('')}</select><button class="primary" type="submit">查術語</button>${localLink('terms',{},'全部 '+termRows.length+' 項')}</form>
 ${pin&&['lat','let','lot','lun','cl6'].includes(pin[1])?'<div class="pair-nav">'+jump(pin[1]==='lun'?'aprākṣīt':pin[1]==='lot'?'pṛcchatu':pin[1]==='let'?'patāti':'pṛcchati')+atlasTab('P','pracch','構詞平行')+'</div>':''}
 ${q||cat?'':specimen}<p class="fine">延伸對照：${ext('https://learnsanskrit.org/vyakarana/tinanta/lakara/','lakāra')}　·　${ext('https://learnsanskrit.org/vyakarana/tinanta/tin/','tiṅ')}　·　${ext('https://learnsanskrit.org/vyakarana/subanta-1/vibhakti/','vibhakti')}</p>`+
 (list.length?Object.entries(gramSections).map(([g,title])=>{let a=list.filter(x=>x[0]===g);return a.length?`<section class="termlist"><h2>${title}</h2><div>${a.map(termCard).join('')}</div></section>`:''}).join(''):'<section class="empty-recovery"><p>沒有符合「'+E(q)+'」的術語。可改用 IAST 或切換到全部分類。</p><div class="tags">'+localLink('terms',{},'檢視全部 '+termRows.length+' 項','mini')+'</div></section>')
}
