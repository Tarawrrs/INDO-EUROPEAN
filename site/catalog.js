'use strict';
const bookLabel={lsj:'LSJ · 希英大辭典',mw:'Monier-Williams · 梵英大辭典',dc:'DCS · 梵語詞庫'};
const bookShort={lsj:'LSJ',mw:'MW',dc:'DCS'};
const ppNames=['現在','未來','不定過去','完成主動','完成中被動','不定過去被動'];
const dcclink='https://dcc.dickinson.edu/zh-hans/greek-core-list';
const sGuide='https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.9.html';
const sideGloss={
 '06.0149':'問、詢問','04.0044':'出生、生成','09.0043':'知道、認識','02.0026':'躺臥','04.0073':'思考','01.0187':'伴隨','02.0006':'舔','04.0011':'顫抖','04.0092':'愉悅',
 '01.1049':'引導、帶領','01.1130':'獲得','01.1164':'說話','10.0379':'傳達訊息','01.1074':'喝','02.0051':'守護','01.1151':'烹煮','01.1143':'看見','02.0002':'擊殺、去','01.0994':'知曉','01.1016':'喚醒','04.0068':'了解','01.0262':'驅趕、移動','07.0004':'留下、排空','01.0002':'生長','01.0003':'競爭','01.0643':'活著','01.1144':'咬','04.0067':'存在','06.0168':'獲得','07.0013':'考察','01.0001':'是、存在、成為','10.0382':'獲得、達到','01.1137':'去、走','01.1045':'攜帶、承載','01.0979':'飛、落下','01.1079':'給予','02.0054':'切割、收割','03.0010':'給、交付','03.0011':'放置','02.0060':'是、存在','02.0040':'去','02.0059':'知道','01.1077':'站立','07.0007':'連接、套軛','07.0003':'切斷','02.0003':'憎恨','01.1092':'聽','08.0010':'做、造成','02.0001':'吃','03.0001':'獻祭','04.0001':'玩、擲骰','05.0001':'壓榨','06.0001':'擊、刺','07.0001':'阻擋','08.0001':'伸展','09.0001':'購買','10.0001':'偷竊','02.0046':'發光'};
// Editorial short glosses for comparison headwords without a DCC gloss.
// Keep each language and numbered Sanskrit root independent of its peer.
function glossList(text){
 return Object.fromEntries(text.trim().split('\n').map(line=>{
  const [key,zh,en]=line.split('|');return [key,[zh,en]]
 }))
}
const greekBrief=glossList(`
ὄρνυμι|激起、催促|rouse, urge on
ζεύγνυμι|套軛、連結|yoke, join
ὀδούς|牙齒、獠牙|tooth, tusk
ὀστέον|骨頭|bone
ἧπαρ|肝臟|liver
ὄνυξ|指甲、爪|fingernail, claw
γόνυ|膝蓋|knee
ὀμφαλός|肚臍、中心|navel, centre
καρδία|心臟、心|heart
ἐσθίω|吃、吞食|eat, devour
ἐμέω|嘔吐|vomit
δάκνω|咬|bite
πέτομαι|飛、飛奔|fly, dart
κάθημαι|坐著|be seated
ὀσφραίνομαι|聞到、嗅出|smell, catch the scent of
τέτταρες|四|four
πλήρης|充滿的|full
εὐρύς|寬廣的|wide, spacious
χλωρός|黃綠的、淡綠的|yellow-green, pale green
ἐρυθρός|紅色的|red
δεξιός|右邊的、靈巧的|right, skilful
ὀμίχλη|霧、薄霧|mist, fog
ἀστήρ|星辰|star
χιών|雪|snow
σκιά|影子、陰影|shadow, shade
κύων|狗|dog
ὄφις|蛇|snake
κέρας|獸角、號角|horn
μύρμηξ|螞蟻|ant
χθές|昨天|yesterday
ζυγόν|軛、橫梁|yoke, crossbeam
δόρυ|木材、長矛|wood, spear
ἄρκτος|熊、北方|bear, north
μένος|力量、氣勢|strength, spirit
πλατύς|寬闊的、平坦的|broad, flat
ὠκύς|迅速的|swift
κλυτός|聞名的、光榮的|renowned, glorious
γνωτός|已知的、熟悉的|known, familiar
μαίνομαι|發狂、盛怒|rave, be furious
βάσκω|走、前往|go, walk
φράτηρ|同一氏族的成員|member of a phratry
Ζεύς|宙斯|Zeus
κλέος|名聲、榮耀|fame, glory
κλύω|聽見、聆聽|hear, listen to
δέρκομαι|看清、注視|see clearly, gaze
τείνω|拉緊、伸展|stretch, extend
λείχω|舔|lick
τρέω|因恐懼而逃走|flee in fear
τέρπω|使愉悅、取悅|delight, please
ἄμβροτος|不死的、神聖的|immortal, divine
πῆχυς|前臂、肘尺|forearm, cubit
χήν|鵝|goose
νεφέλη|雲、雲霧|cloud, mist
ἠώς|黎明|dawn
πόσις|丈夫、飲用|husband, drinking
γένυς|顎、下巴|jaw, chin
δολιχός|長的|long
δῶρον|禮物、贈品|gift, present
θιγγάνω|觸及、碰觸|touch, reach
λαγχάνω|抽籤取得、分得|obtain by lot
`);
const sanskritBrief=glossList(`
śrū|聽從|listening to
srū|水流、泉水|stream, spring
pitṛ|父親|father
mātṛ|母親|mother
duhitṛ|女兒|daughter
bhrātṛ|兄弟|brother
pād|腳、足|foot
danta|牙齒、象牙|tooth, tusk
hasta|手、象鼻|hand, elephant’s trunk
asthi|骨頭|bone
yakṛt|肝臟|liver
nakha|指甲、爪|nail, claw
jānu|膝蓋|knee
nābhi|肚臍、中心|navel, centre
hṛd|心臟、心|heart
pañcan|五|five
catur|四|four
tri|三|three
dvi|二|two
nava|新的、九|new, nine
mahat|大的、偉大的|large, great
pūrṇa|充滿的、完整的|full, complete
uru|寬廣的|wide, broad
hari|黃褐的、金黃的|tawny, golden
guru|沉重的、老師|heavy, teacher
rohita|紅色的、赤馬|red, a chestnut horse
dakṣiṇa|右邊的、南方的|right, southern
mih|霧、細雨|mist, rain
sūrya|太陽、太陽神|sun, sun god
star|星辰|star
hima|寒冷的、霜雪|cold, frost, snow
chāyā|影子、陰影|shadow, shade
śvan|狗|dog
ahi|蛇|snake
śṛṅga|角、山峰|horn, peak
vamra|螞蟻|ant
nāman|名字、名稱|name
saṃvatsara|年、整年|year, full year
nṛ|人、男子|person, man
go|牛、牛群|cow, cattle
manas|心、思想|mind, thought
svādu|甜的、美味的|sweet, tasty
pṛthu|寬闊的、廣大的|broad, extensive
āśu|迅速的|swift
śruta|聽聞的、博學的|heard, learned
saptan|七|seven
nau|船|boat, ship
div|天空、天界|sky, heaven
amṛta|不死的、甘露|immortal, nectar
udan|水|water
bāhu|手臂|arm
haṃsa|雁、天鵝|goose, swan
nabhas|雲霧、天空|mist, sky
viś|聚落、氏族|settlement, clan
pati|主人、丈夫|lord, husband
hanu|顎、下巴|jaw, chin
dīrgha|長的、長久的|long, lasting
daśan|十|ten
śata|一百|a hundred
navan|九|nine
aṣṭan|八|eight
ṣaṣṭha|第六|sixth
aṣṭama|第八|eighth
daśama|第十|tenth
asmad|我、我們|I, we
yuṣmad|你、你們|you
kim|什麼、哪一個|what, which
deva|神、天神|god, deity
phala|果實、結果|fruit, result
rāma|羅摩、令人愉快的|Rāma, pleasing
tad|那個、它|that, it
yad|所指的人或事物（關係代詞）|who, which, that
hyas|昨天|yesterday
ca|和、也|and, also
apa|離開、從|away, from
api|也、甚至|also, even
anti|在近處、在面前|near, in front of
aśva|馬|horse
yuga|軛、時代|yoke, age
dāru|木材|wood
ṛkṣa|熊|bear
cakra|輪、圓盤|wheel, disc
janas|人群、族類|people, race
vacas|話語、言語|speech, word
jñāta|已知的|known
śravas|聲名、榮耀|fame, glory
uṣas|黎明|dawn
`);
const numberedBrief=glossList(`
01.0984|嘔吐、吐出|vomit, spit out
02.0011|坐著、停留|sit, remain
01.1075|聞、嗅|smell, sniff
01.1147|灑水、排尿|sprinkle, urinate
01.0988|忍受、承受|endure, bear
01.0862|轉動、進行、存在|turn, proceed, exist
04.0055|遮覆、選擇（原釋有歧義）|cover or choose (ambiguous gloss)
10.0312|說話|speak
01.0863|成長、增加|grow, increase
10.0313|說話|speak
04.0015|投擲、推動|throw, impel
06.0005|投擲、推動|throw, impel
01.1090|流動|flow
01.1092|聽見、聆聽|hear, listen to
01.0803|降雨、灑下|rain, sprinkle
`);
for(const [code,[zh]] of Object.entries(numberedBrief))sideGloss[code]=zh;
// These are translations of the supplied Sanskrit root gloss, not new
// senses inferred from an adjacent Greek word or from an unnumbered root.
const dhatuBrief=glossList(`
gatau|行走、移動|going, moving
hiṃsāyām|傷害|harming
śabde|發聲|making a sound
bhāṣāyām|說話|speaking
saṅghāte|聚合、結合|gathering, joining
dīptau|發光|shining
saṃvaraṇe|遮蓋、封閉|covering, enclosing
bandhane|綑綁|binding
vṛddhau|成長、增加|growth, increase
avyakte śabde|發出不清晰的聲音|making an indistinct sound
calane|移動、搖動|moving, shaking
adane|吃|eating
chedane|切斷|cutting
vyaktāyāṃ vāci|清楚說話|articulate speech
sevane|服侍、親近|serving, attending
preraṇe|推動、驅使|impelling
āsvādane|品嚐|tasting
dāhe|燃燒|burning
paribhāṣaṇe|言說|speaking
steye|偷竊|stealing
sañcalane|移動、搖晃|moving, shaking
secane|灑、澆注|sprinkling, pouring
anādare|輕視、忽視|disrespect, disregard
pūjāyām|敬奉|honouring
dāne|給予|giving
prayatne|努力|effort
varjane|避開、排除|avoiding, excluding
snehane|潤澤|moistening
vibhāge|分開、分配|dividing, distributing
kṣepe|投擲|throwing
kauṭilye|彎曲、狡詐|crookedness
viloḍane|攪動|stirring
bhakṣaṇe|吃、吞食|eating
hasane|笑|laughing
uñche|拾取遺穗|gleaning
kampane|顫動|trembling
unmāde|發狂|madness
rakṣaṇe|保護|protecting
pūraṇe|填滿|filling
prīṇane|使喜悅|pleasing
pāke|烹煮、成熟|cooking, ripening
vayohānau|衰老|ageing
bhedane|劈開、分裂|splitting
darśane|看見|seeing
vyāptau|遍及|pervading
kṣaye|衰減、消亡|decline, loss
ardane|折磨|tormenting
grahaṇe|抓取、接受|taking, grasping
vaiklavye|慌亂、不安|agitation, distress
ācchādane|覆蓋|covering
dhāraṇe|持有、支撐|holding, supporting
kṣaraṇe|流出、滴落|flowing, dripping
gatyām|行進|going
vibhājane|分配、劃分|dividing
made|陶醉|intoxication
viśaraṇe|散開、瓦解|dispersing, falling apart
pratighāte|阻擋、抵禦|obstruction, resistance
bhaye|害怕|fear
stutau|讚頌|praising
`);
const grNotes={
 'λαμβάνω':'λα-μ-β-αν- 是現在幹；看 ἔ-λαβ-ον 先辨過去增音 ἐ-，再找詞幹 λαβ-。同形可作「我拿了」（1 單）或「他們拿了」（3 複）；未來 λήψομαι 用中間詞尾仍表「拿」。',
 'λέγω':'說話義含補充法：現在 λεγ-、未來 ἐρῶ、不定過去 εἶπον、完成 εἴρηκα。LSJ 另收「拾集、數」等義，不可將不同詞幹歸為同一詞根。',
 'εἶπον':'常作 λέγω「說」的不定過去，辭典亦另立 εἶπον 詞頭。人稱（1 單／3 複）須依句中主詞判定。',
 'εἶδον':'ὁράω「見」的不定過去，ἰδών 屬同系統分詞。查字時可對照兩詞頭。',
 'ἔρχομαι':'現在 ἐρχ-、不定過去 ἦλθον、完成 ἐλήλυθα；Attic 常以 εἶμι 表未來，不能只靠現在幹推過去式。',
 'ὁράω':'ὁρα-、ὀπ-、ἰδ- 分屬不同系統：未來 ὄψομαι、不定過去 εἶδον、完成 ἑόρακα（補充法）。',
 'φέρω':'φερ-、οἰσ-、ἐνεγκ- 分屬不同系統；第三欄 ἤνεγκα 與 ἤνεγκον 皆為不定過去。比較 √bhṛ 時先取現在幹。',
 'φαίνω':'現在 φαίνω、未來 φανῶ；ἔφηνα 常表使顯現，ἐφάνην 常表顯現，勿單以被動譯第六欄。',
 'λείπω':'λειπ-、λιπ-、λοιπ- 分見於 λείπω、ἔλιπον、λέλοιπα，呈現典型的元音交替（ablaut）。',
 'λανθάνω':'現在式 λα-ν-θ-αν- 帶鼻音，第二不定過去 ἔ-λαθ-ον 露出詞幹 λαθ-。梵語 √chid 僅為構詞平行。',
 'ἵστημι':'現在式重疊；第三欄及物 ἔστησα「使站立」、不及物 ἔστην「站定」，完成 ἕστηκα 表站立狀態。',
 'τίθημι':'比較 τί-θη-μι、τί-θε-μεν 與 ἔ-θη-κα：現在式有重疊與強弱交替，第三欄的 κ 屬不定過去。',
 'δίδωμι':'比較 δί-δω-μι 與 δί-δο-μεν：δι- 為重疊，δω-／δο- 分強弱幹；ἔδωκα 在第三欄，非完成式。',
 'εἰμί':'「是」的現在系統含 εἰμί、ἐσμέν，未來 ἔσομαι；注意與「去」εἶμι 的重音與母音區別。',
 'εἶμι':'「去」在 Attic 現在直說式常帶未來義；注意與 εἰμί 的重音差異。',
 'οἶδα':'表現在狀態的完成式（列第四欄），單數 οἶδα 與複數 ἴσμεν 有詞幹交替。',
 'λύω':'對照 λυ-：ἔ-λυ-σα 帶過去增音 ἐ-，λέ-λυ-κα 帶重疊 λε-，二者標記功用不同。',
 'ἔχω':'比較 ἔχω、ἕξω、ἔσχον：粗氣與平氣須分開辨認，第二不定過去詞幹為 σχ-。',
 'γιγνώσκω':'現在 γι-γνω-σκ-，第二不定過去 ἔ-γνω-ν 露出詞幹 γνω-。',
 'πείθω':'主動常作「說服」，中被動表「服從」常接與格，πέποιθα 表「信賴」。',
 'ἀκούω':'聽見的人（來源）常接屬格，聽見的事物常接賓格，請核對 LSJ 語境。',
 'τίς':'帶重音 τίς 為疑問代詞「誰」，對照不定代詞 τις。','τις':'不定代詞 τις 表「某人」，對照疑問代詞 τίς。','μέν':'先標示一方，常與後文 δέ 呼應轉折，未必逐字譯出。'
};
const abbrDict={'fut.':'future 未來式','pf.':'perfect 完成式','perf.':'perfect 完成式','plpf.':'pluperfect 過去完成式','impf.':'imperfect 未完成過去式','aor.':'aorist 不定過去式','ind.':'indicative 直說式／依語境也可能是不變詞','subj.':'subjunctive 虛擬式','opt.':'optative 祈願式','impv.':'imperative 命令式','inf.':'infinitive 不定詞','part.':'participle 分詞','act.':'active 主動','med.':'middle 中間','pass.':'passive 被動','att.':'Attic 阿提卡','ep.':'Epic 史詩用法','ion.':'Ionic 愛奧尼亞','dor.':'Doric 多利亞','hom.':'Homer 荷馬','c.':'with，與…連用（依上下文）','gen.':'genitive 屬格','dat.':'dative 與格','acc.':'accusative 賓格','nom.':'nominative 主格','voc.':'vocative 呼格','loc.':'locative 處格','abl.':'ablative 從格','instr.':'instrumental 工具格','sg.':'singular 單數','pl.':'plural 複數','du.':'dual 雙數','cf.':'compare 參見','ib.':'同上書或同處','id.':'同一人或同前義','v.':'見，或依上下文為動詞','cl.':'動詞類別 gaṇa','mfn.':'三性形容詞','m.':'masculine 陽性','n.':'neuter 中性','f.':'feminine 陰性','p.':'parasmaipada，P 組','ā.':'ātmanepada，Ā 組','rv.':'Ṛgveda 梨俱吠陀','av.':'Atharvaveda 阿闥婆吠陀','mbh.':'Mahābhārata 摩訶婆羅多','pāṇ.':'Pāṇini 波你尼','sg':'單數','pl':'複數'};

function localLink(page,params,title,cls=''){
 return `<a class="${cls}" href="#${page}?${E(new URLSearchParams({ed,...params}).toString())}">${E(title)}</a>`
}
function arrowLink(k,id,label){return localLink('dictionary',{book:k,id},label)}
function getbook(l){return l==='gr'?'lsj':info.private?'mw':'dc'}
function bookHead(book,h){
 const aliases=info?.rootAudit?.aliases||{prach:'pracch'};
 const alt=Object.keys(aliases).find(key=>aliases[key]===h);
 if(book==='mw'&&alt)return alt;
 if(book==='dc'){
  const canonical=aliases[h]||h;
  const row=info?.rootAudit?.rows.find(r=>r[0]===canonical);
  if(row?.[5]&&!(row[3]&1)&&alt)return alt;
  if(row?.[3]&1||h==='prach')return canonical
 }
 return h
}
function readWord(h,l,word=h,code='',label=h){
 if(l==='sa'&&word===h)h=info?.rootAudit?.aliases?.[h]||h;
 return localLink(ed,{q:word,l,h,code},label,'lookupLink')
}

/* ===== Dictionary Directory & Browse (D1 / D2) ===== */
function bookForm(o){
 return `<form id="bookForm" class="shelfForm"><input name="q" type="search" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="辭典查詢" value="${E(o.q||'')}" placeholder="λόγος、dadAti、give"><select aria-label="辭典範圍" name="book">${opt('all','全部辭典',!o.book||o.book==='all')+Object.keys(info.books.books).map(x=>opt(x,bookLabel[x],o.book===x)).join('')}</select><select name="mode" aria-label="辭典查法">${[['word','查詞形'],['head','詞頭起首'],['text','全文'],['meaning','英文釋義'],['cite','引文／書證']].map(([x,t])=>opt(x,t,x===(o.mode||'word'))).join('')}</select><button class="primary" type="submit">查詢</button></form>`
}
function pagelinks(page,o,n,start,size,offsetKey='offset'){
 const go=(i,t)=>localLink(page,{...o,[offsetKey]:i},t,'pager');
 return `<div class="pager-bar">${start?go(Math.max(start-size,0),'← 上頁'):''}<small>${n&&start<n?fmt(start+1)+'–'+fmt(Math.min(n,start+size))+' / ':''}${fmt(n)} 筆</small>${start+size<n?go(start+size,'下頁 →'):''}</div>`
}
function getLetters(k){
 const choices=k==='lsj'?'α β γ δ ε ζ η θ ι κ λ μ ν ξ ο π ρ σ τ υ φ χ ψ ω':'a ā i ī u ū ṛ ṝ ḷ e ai o au k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v ś ṣ s h';
 return `<div class="letters" aria-label="${E(bookShort[k])} 字母索引">${choices.split(' ').map(q=>localLink('dictionary',{q,book:k,mode:'head'},q)).join('')}</div>`
}
function volumeIndex(books){
 if(books.length<2)return '';
 return '<div class="book-switch">'+books.map((k,i)=>`<button type="button" data-volume-index="${i}">${bookShort[k]}</button>`).join('')+'</div>'
}
function dictionaryHome(){
 return volumeIndex(Object.keys(info.books.books))+`<div class="library">${Object.entries(info.books.books).map(([k,s])=>`<section class="library-col"><h2>${bookLabel[k]}</h2><div class="book-meta">${fmt(s.records)} 筆記錄 · ${fmt(s.distinct)} 種詞頭拼法</div><div class="tags">${(k==='lsj'?['λέγω','λαμβάνω','λόγος']:['dā','bhū','dharma']).map(h=>localLink('dictionary',{book:k,h},h,'lookupLink')).join('　')}</div>${getLetters(k)}<div>${localLink('dictionary',{book:k,mode:'head',browse:'1'},'從第一條瀏覽 →')}</div></section>`).join('')}</div>
 <section class="section-block"><h2>從英文釋義反查希臘語與梵語</h2><div class="tags">${['give','father','carry','take hold of','bring'].map(q=>localLink('dictionary',{mode:'meaning',book:'all',q},q,'lookupLink')).join('　')}</div><p class="fine spacer">全文按連續完整字詞查詢，忽略大小寫與附加符號；「英文釋義」與「引文／書證」為結構化線索而非定論。詞頭起首略去希臘重音，梵語帶長音時優先比對原拼；選「查詞形」會先還原詞頭。</p></section>`
}
function bookNote(){
 return `<p class="fine gap">說明：LSJ 斜體與 MW 排除書證標記後的片段用作釋義線索，部分義項與引文仍有重疊；DCS 僅收釋義無獨立引文欄。${info.private?'MW 依科隆電子版 XML 記錄排列。':'公開候選版未收 MW 本機全文，請另查 '+ext('https://www.sanskrit-lexicon.uni-koeln.de/scans/MWScan/2020/web/','Cologne MW 原站')+'。'}</p>`
}

async function dictionaryPage(s,token){
 let o=Object.fromEntries(s),book=info.books.books[o.book]?o.book:'all';
 if(o.book==='mw'&&!info.private){o={book:'dc',q:o.h||o.q||'',mode:'head'};book='dc'}
 const top=heading('辭典閱覽室','輸入詞形可還原詞頭。查 give 等英文詞時，請選「英文釋義」或「全文」。')+bookForm({...o,book,q:o.q||o.h});
 const view=$('#view');
 if((o.id||o.h)&&book!=='all'){
  view.innerHTML=top+'<div id="bookpage"></div>';
  await showBook($('#bookpage'),book,o.h||'',o.id||'',false,o.find||'');
  return
 }
 if(!o.q&&!o.flag&&!o.browse){view.innerHTML=top+dictionaryHome()+bookNote();return}
 view.innerHTML=top+'<p class="fine">正在查詢本機辭典…</p>';

 // Independent per-book pagination when browsing all books side by side (D1)
 let columnsData=[];
 if(book==='all'){
  const bookKeys=Object.keys(info.books.books).filter(k=>!o.lang||o.lang==='auto'||(k==='lsj'?o.lang==='gr':o.lang==='sa'));
  const fetched=await Promise.all(bookKeys.map(k=>{
   const off=Math.max(0,parseInt(o['o_'+k]??o.offset??'0',10)||0);
   return api('browse',{...o,q:o.mode==='head'?bookHead(k,o.q):o.q,book:k,offset:off}).then(res=>({book:k,n:res.books[0]?.n||0,rows:res.books[0]?.rows||[],offset:res.offset,limit:res.limit}));
  }));
  if(token!==queryID)return;
  columnsData=fetched;
 }else{
  const res=await api('browse',{...o,q:o.mode==='head'?bookHead(book,o.q):o.q,book});
  if(token!==queryID)return;
  columnsData=res.books.map(b=>({...b,offset:res.offset,limit:res.limit}));
 }

 const pageBase={...o,book};
 view.innerHTML=top+volumeIndex(columnsData.map(x=>x.book))+`<div class="library results">${columnsData.map(({book:k,n,rows,offset,limit})=>{
  const offKey=book==='all'?'o_'+k:'offset';
  const pagerHtml=pagelinks('dictionary',pageBase,n,offset,limit,offKey);
  return `<section class="library-col"><div class="col-head"><h2>${bookLabel[k]}</h2>${pagerHtml}</div>${o.mode==='head'&&book!=='all'?getLetters(k):''}
  ${rows.map(([i,h,r,type,pre,match,post,dev])=>`<div class="result"><div class="between"><div>${localLink('dictionary',{book:k,id:i,find:match||''},h,'lookupLink')}${dev?' <span class="dev">'+E(dev)+'</span>':''}</div>${type||r?'<span class="result-type">'+E(type||r)+'</span>':''}</div><p>${E(pre)}${match?'<mark>'+E(match)+'</mark>':''}${E(post)||(!match&&!pre?'本條無獨立釋文（請展開查閱上層條目）':'')}</p></div>`).join('')||'<p class="fine gap">本書無符合記錄。</p>'}
  ${rows.length>6?'<div class="spacer">'+pagerHtml+'</div>':''}</section>`
 }).join('')}</div>`+bookNote()
}

/* ===== Lexicon XML Rendering & Reader (S2 / D2) ===== */
function abbreviate(t,k,tag){
 const term=t.trim().toLowerCase(),answer=abbrDict[term];
 if(!answer||k==='lsj'&&['ā.','p.'].includes(term)||['author','title'].includes(tag))return E(t);
 return `<button type="button" class="abbr" data-explain="${E(answer)}" title="${E(answer)}">${E(t)}</button>`
}
function encodedText(x){
 return x.replace(/&(amp|lt|gt|quot|apos|#x[\da-f]+|#\d+);/gi,(m,c)=>{
  if(c[0]!=='#')return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[c]||m;
  const n=c[1]==='x'?parseInt(c.slice(2),16):Number(c.slice(1));return n<=1114111?String.fromCodePoint(n):m
 })
}
// Only emit fixed application markup. XML is segmented as data, including unknown tags.
function bookText(k,x,needle){
 const raw=x.body??x.raw;let tags=[],links=[],s='',index=0;
 const attr=(a,n)=>a.match(new RegExp('(?:^|\\s)'+n+'="([^"]*)"'))?.[1]||'';
 for(const bit of raw.split(/(<[^>]+>)/g)){
  if(!bit)continue;
  if(bit[0]==='<'){
   const label=bit.match(/^<\/?([\w.-]+)/)?.[1];if(!label)continue;
   if(bit.startsWith('</')){tags.pop();continue}
   if(label==='sense'){
    const n=attr(bit,'n'),level=Number(attr(bit,'level'))||1;
    if(n){const id='sense-'+x.i+'-'+(++index);
     s+=`<span id="${id}" class="sensenum lev${Math.min(level,5)}">${E(n)}</span> `;
     if(level<=2||links.length<1)links.push([id,n])
    }else s+='<span class="newpara"></span>'
   }
   if(label==='pb')s+='<small class="marginref"> 〔'+E(attr(bit,'n'))+'〕 </small>';
   if(label==='lb'||label==='br')s+='<br>';
   if(!bit.endsWith('/>'))tags.push(label);continue
  }
  const txt=encodedText(bit),t=tags.at(-1);let value=E(txt);
  if(k==='dc'){s+=value;continue}
  if(t==='head'||t==='hom'||t==='b')value='<b>'+value+'</b>';
  else if(t==='i')value='<i>'+value+'</i>';
  else if(t==='ls'||tags.includes('bibl'))value='<small class="citref">'+value+'</small>';
  else if(t==='s'||t==='quote'||t==='foreign'||t==='gk'||t==='ref'||t==='orth'){
   const key=txt.trim().replace(/[,;.·]$/,'');
   const l=/[α-ωΑ-Ω\u1f00-\u1fff]/.test(key)?'gr':'sa';
   if(key&&key.length<46&&!/\s|[˚…]/.test(key)&&(l==='gr'||t==='s'))value=`<button type="button" class="inlineword" data-q="${E(key)}" data-l="${l}" title="查這個詞形">${value}</button>`;
   else value='<span class="inquote">'+value+'</span>'
  }
  else if(t==='sup'||t==='sub')value='<'+t+'>'+value+'</'+t+'>';
  else if(['tns','gram','mood','abbr','ab','lex','case','number','gen'].includes(t))value=abbreviate(txt,k,t);
  s+=value
 }
 const toc=links.length?`<div class="toc"><small>義項導覽</small>${links.map(([id,n])=>`<button type="button" data-anchor="${id}" data-loc="義項 ${E(n)}">${E(n)}</button>`).join('')}</div>`:'';
 return {html:toc+'<div class="booktext">'+(s.trim()||'<span class="fine">'+(x.m.inherited?'原書標明承接上層詞條，請點上方「上層」查閱正文。':'來源無獨立釋義。')+'</span>')+'</div>',links}
}
function volume(k,x,find){
 const m=x.m;
 const srcLink=k==='mw'?'https://sanskrit-lexicon.uni-koeln.de/scans/MWScan/2020/web/webtc/getword.php?key='+encodeURIComponent(m.key1)+'&input=slp1&output=roman':k==='lsj'?'https://logeion.uchicago.edu/'+encodeURIComponent(x.h):info.sources.dc[3];
 const locSummary=k==='mw'?`科隆 L ${m.L} · 頁欄 ${m.pc}`:k==='lsj'?x.ref:x.ref;
 const metaLeft=k==='mw'
  ? `<span class="tag">${E(m.cls)}</span>${m.hom?' <span class="tag">同形 '+E(m.hom)+'</span>':''} <span class="mw-id-badge">科隆 L ${E(m.L)} · 頁欄 ${E(m.pc)}</span>${m.inherited?' <span class="tag">承接上層詞性</span>':''}`
  : k==='lsj'
   ? `<span class="tag">${E(m.type)}</span> <small class="mono">${E(x.ref)}</small>`
   : `<span class="tag">${E(m.pos||'DCS')}</span> <small class="mono">${E(x.ref)}</small>`;
 const rendered=bookText(k,x,find);
 return {
  links:rendered.links,
  html:`<article class="volume" id="rec-${x.i}" data-loc="${E(locSummary)}"><div class="volume-meta"><div class="tags">${metaLeft}</div><small>${ext(srcLink,k==='mw'?'Cologne 原站':k==='lsj'?'Logeion':'DCS')}</small></div>
 ${x.parent?'<p class="fine">上層條目：'+arrowLink(k,x.parent[0],x.parent[1]+' · '+x.parent[2])+'</p>':''}
 ${rendered.html}
 ${x.children.length?`<details class="info"><summary>子條　${x.childCount||x.children.length}</summary><div class="tags">${x.children.map(([n,h,r])=>arrowLink(k,n,h+' · '+r.split(' · ')[0])).join('　')} ${x.childCount?localLink('dictionary',{mode:'parent',q:x.i,book:k},'全部子條 →'):''}</div></details>`:''}
 <details class="original"><summary>${k==='dc'?'原始釋義':'原始 XML'} · 記錄 #${x.i}</summary><pre>${E(x.raw)}</pre></details></article>`
 }
}

function pickedCellSummary(){
 const a=panels[focus];if(!a)return '';
 const b=a.groups[a.i];if(!b||!picked||!b.cells[picked])return a.h;
 const row=b.cells[picked][0];
 const [r,n]=picked.split('-');
 const pos=b.type==='verb'?(r+' '+(C[n]||'')):b.type==='decl'?((C[r]||r)+'格'+(C[n]?' '+C[n]:'')):'';
 const value=row?.[1]||a.h;
 const shown=a.l==='gr'&&!$('#length').checked?ulen(value):a.l==='sa'&&$('#script').value==='dev'&&row?.[5]?row[5]:value;
 return shown+(pos?' · '+pos.trim():'');
}
function updateBookReturnLabel(){
 const btn=$('#bookZone .book-return-btn');
 if(btn)btn.textContent='← 返回所選格 · '+pickedCellSummary();
}
function setBookStickyLoc(text){
 const loc=$('#bookStickyLoc');
 if(loc)loc.textContent=text||'';
}

async function showBook(el,book,h,id='',inline=false,find=''){
 const mark=Symbol();el.loading=mark;
 el.innerHTML='<p class="fine">正在開啟辭典…</p>';
 if(!id)h=bookHead(book,h);
 const data=await api('book',{book,h,id});if(!el.isConnected||el.loading!==mark)return;
 const l=book==='lsj'?'gr':'sa',head=data.h,items=data.items;
 const availBooks=[getbook(l),...(l==='sa'&&info.private?['dc']:[])];
 const controls=`<div class="tags">${availBooks.length>1?availBooks.map(k=>`<button type="button" class="mini ${k===book?'activevol':''}" data-vol="${k}" data-hword="${E(head)}">${bookShort[k]}</button>`).join(''):''}${l==='sa'&&!info.private?ext('https://www.sanskrit-lexicon.uni-koeln.de/scans/MWScan/2020/web/','查 MW 原站'):''}</div>`;
 if(!items.length){
  const stickyEmpty=inline?`<div class="book-sticky-bar"><button type="button" class="book-return-btn" data-return-morph>← 返回所選格 · ${E(pickedCellSummary())}</button><div class="book-sticky-context"><span class="book-sticky-head">${E(head)}</span><small>${E(bookLabel[book])}</small></div>${controls}</div>`:'';
  el.innerHTML=`${stickyEmpty}<section class="bookreader"><p class="gap">${E(head)} 在本書無同拼詞頭。${data.near?localLink('dictionary',{book,h:data.near},'相近拼法 '+data.near):''} ${localLink('dictionary',{book,mode:'head',q:head},'查相近詞頭')}</p></section>`;
  return
 }
 const active=inline?panels[bookSide]:null;
 const group=active?.groups[active.i];
 const gn=group?.cl?.startsWith('cl')?Number(group.cl.slice(2)):Number.parseInt(active?.preferred||'');
 const match=book==='mw'&&group?.type==='verb'&&gn?items.find(x=>new RegExp('\\bcl\\.\\s*'+gn+'\\.').test(x.body.replace(/<[^>]+>/g,'').slice(0,95))):null;
 const target=items.find(x=>x.i===Number(id))||match||items[0];
 const [before,after]=data.nearby;
 const activeRootNote=inline&&book==='mw'&&group?.src==='vy'&&group.code?`目前查表為詞根號 ${group.code}（第 ${gn||'?'} 類）；以下 L 號與頁欄屬科隆 MW 電子版，與詞根號各自獨立。`:'';
 const stickyBar=inline
  ? `<div class="book-sticky-bar" role="region" aria-label="原典閱覽導覽">
      <button type="button" class="book-return-btn" data-return-morph>← 返回所選格 · ${E(pickedCellSummary())}</button>
      <div class="book-sticky-context"><span class="book-sticky-head">${E(head)}</span><small>${E(bookShort[book])}</small><span id="bookStickyLoc" class="book-sticky-loc">${match?'對照第 '+gn+' 類：L '+E(match.m.L)+' · '+E(match.m.pc):''}</span></div>
      <div class="book-sticky-actions">${match?`<button type="button" class="mini sticky-jump-desktop" data-anchor="rec-${match.i}" data-loc="科隆 L ${E(match.m.L)} · 頁欄 ${E(match.m.pc)}">跳至第 ${gn} 類 L ${E(match.m.L)}</button>`:''}${controls}${localLink('dictionary',{book,id:target.i},'獨立閱覽 ↗','mini')}</div>
     </div>`
  : `<div class="book-sticky-bar" role="region" aria-label="詞條導覽">
      <button type="button" class="mini" data-hist-back>← 返回前頁</button>
      <div class="book-sticky-context"><span class="book-sticky-head">${E(head)}</span><small>${E(bookLabel[book])}</small><span id="bookStickyLoc" class="book-sticky-loc"></span></div>
      <div class="book-sticky-actions">${controls}${readWord(head,l,head,'','查詞形與對讀')}</div>
     </div>`;

 const renderedVolumes=items.map(x=>volume(book,x,find));
 const allSenses=renderedVolumes.flatMap(v=>v.links);
 const toc=items.length>1?`<div class="toc"><small>同拼 ${data.n} 筆分列記錄（獨立詞條）</small>${items.map(x=>{
  const isM=match&&x.i===match.i;
  const loc=book==='mw'?`科隆 L ${x.m.L} · 頁欄 ${x.m.pc}`:x.ref;
  const lbl=(x.m.hom?x.m.hom+' · ':'')+(x.m.L?'L '+x.m.L:'#'+x.i)+(isM?'（第 '+gn+' 類）':'');
  return `<button type="button" class="${isM?'toc-match':''}" title="${E(x.ref)}" data-anchor="rec-${x.i}" data-loc="${E(loc)}">${E(lbl)}</button>`
 }).join('')}</div>`:'';

 // Sticky desktop outline for multi-record (e.g. MW 13 entries) or multi-sense (e.g. LSJ λαμβάνω) articles
 let outlineHtml='';
 if(items.length>1){
  outlineHtml=`<aside class="book-outline" aria-label="詞條記錄目錄"><div class="book-outline-title">${E(bookShort[book])} 同拼記錄（${data.n}）</div><div class="book-outline-list">${items.map(x=>{
   const isM=match&&x.i===match.i;
   const loc=book==='mw'?`科隆 L ${x.m.L} · 頁欄 ${x.m.pc}`:x.ref;
   const lbl=(x.m.hom?x.m.hom+'. ':'')+(x.m.L?'L '+x.m.L:'#'+x.i)+(x.m.pc?' ('+x.m.pc+')':'')+(isM?' ★第 '+gn+' 類':'');
   return `<button type="button" class="${isM?'toc-match':''}" data-anchor="rec-${x.i}" data-loc="${E(loc)}">${E(lbl)}</button>`
  }).join('')}</div></aside>`;
 }else if(allSenses.length>=2){
  outlineHtml=`<aside class="book-outline" aria-label="義項目錄"><div class="book-outline-title">${E(head)} 義項導覽</div><div class="book-outline-list">${allSenses.map(([sid,sn])=>`<button type="button" data-anchor="${sid}" data-loc="義項 ${E(sn)}">義項 ${E(sn)}</button>`).join('')}</div></aside>`;
 }

 el.innerHTML=`${stickyBar}<div class="book-shell ${outlineHtml?'has-outline':''}">${outlineHtml}<section class="bookreader ${l}"><div class="book-header">
 <div class="between"><div><h2 class="book-lemma">${E(head)}${target.dev?' <span class="dev">'+E(target.dev)+'</span>':''}</h2><small>${E(bookLabel[book])} · 同拼 ${data.n} 筆 · ${E(info.sources[book][2])} · ${source(book)}</small></div>
 <div class="tags fine">${before?arrowLink(book,before[0],'← '+before[1]):''}　${after?arrowLink(book,after[0],after[1]+' →'):''}　${localLink('dictionary',{book,mode:'head',q:head},'查同首詞')}</div></div>
 ${comparisonGuide(head,l)}
 <div class="book-apparatus"><strong>編者說明</strong>：<span>${book==='lsj'?'斜體為原版釋義標記；點虛底線縮寫可查展開，點引文中希臘詞可回查形態（按返回鍵可續讀）。':book==='mw'?'依 1899 年原書順序排列，H1–H4 為記錄層級，頁欄 473,2 表第 473 頁第 2 欄。':'每筆依 DCS 詞目編號分列。'}</span>${E(activeRootNote)}</div>
 ${book!=='dc'?abbrPanel():''}
 ${match?`<div class="matchline"><span>目前查詢屬第 ${gn} 類動詞</span><button type="button" data-anchor="rec-${match.i}" data-loc="科隆 L ${E(match.m.L)} · 頁欄 ${E(match.m.pc)}" class="mini">跳到同類詞條 L ${E(match.m.L)}（頁欄 ${E(match.m.pc)}）↓</button><small>請仍核對該條釋義</small></div>`:''}
 ${toc}</div>
 ${data.prev?'<p class="spacer">'+arrowLink(book,data.prev,'← 前 40 筆')+'</p>':''}
 ${renderedVolumes.map(v=>v.html).join('')}
 ${data.next?'<p class="spacer">'+arrowLink(book,data.next,'續讀後面記錄 →')+'</p>':''}
 </section></div>`;

 const selected=el.querySelector('#rec-'+target.i);
 if((id||match)&&selected){
  selected.classList.add('targetrow');
  if(find){
   const walk=document.createTreeWalker(selected.querySelector('.booktext'),NodeFilter.SHOW_TEXT);
   let node;while((node=walk.nextNode())){const idx=node.data.toLocaleLowerCase().indexOf(find.toLocaleLowerCase());if(idx<0)continue;
    const m=document.createElement('mark');m.textContent=node.data.slice(idx,idx+find.length);node.splitText(idx).splitText(find.length);node.nextSibling.replaceWith(m);break}
  }
  if(!inline&&(target!==items[0]||find)){(selected.querySelector('mark')||selected).scrollIntoView({block:'center'})}
 }
 // Restore saved inline book anchor/scroll if returning to same book & headword (S2)
 if(inline&&sheet===book){
  const saved=bookState[book+'|'+h];
  if(saved){
   if(saved.anchorId){
    const anc=el.querySelector('#'+CSS.escape(saved.anchorId));
    if(anc)anc.classList.add('chosenAnchor');
   }
   if(saved.locText)setBookStickyLoc(saved.locText);
   if(typeof saved.scrollY==='number'&&saved.scrollY>0)requestAnimationFrame(()=>{if(el.isConnected&&el.loading===mark&&sheet===book)window.scrollTo(0,saved.scrollY)});
  }
 }
}
function abbrPanel(){
 return '<details class="info"><summary>縮寫對照表</summary><div class="abbrgrid">'+Object.entries(abbrDict).filter(([k])=>!['p.','ā.','sg','pl'].includes(k)).map(([k,v])=>'<div><b>'+E(k)+'</b> '+E(v)+'</div>').join('')+'</div></details>'
}

/* ===== Verb Indices (V2 / V3) ===== */
function ppSrc(s){return s==='dcc'?'DCC':s==='ltrg'?'LTRG':s==='rg'||s==='gl'?'推算':s==='gi'?'教材核形':s==='wg'?'詞庫':'解析候選'}
function ppShow(r,j,full=false){
 const col=r.forms[j];if(!col.length)return '<span class="src-nil">— 未收</span>';
 const rows=full?col:col.filter(x=>x[1]===col[0][1]).slice(0,3);
 return rows.map(([w,sourceId,tag])=>{
  const head=({'εἶπον':'εἶπον','εἶδον':'εἶδον'}[w]||r.h);
  let link=w.startsWith('-')?E(w):readWord(head,'gr',w,'',w);
  const isEst=sourceId==='rg'||sourceId==='gl';
  const lbl=full?ppSrc(sourceId)+' '+(info.sources[sourceId]?.[1]||'')+' '+tag:ppSrc(sourceId);
  return `<div>${link}<small class="${isEst?'src-est':''}">${E(lbl)}</small></div>`
 }).join('')
}
function gramClass(g){return `<button type="button" class="tipterm" data-def="cl${g}">第 ${g} 類 · ${termMap['cl'+g][3]}</button>`}
function saShow(r,j){
 const vs=r.forms[j];
 const sc=$('#script').value;
 return vs.length?vs.map(([w,d,p])=>`<div>${readWord(r.h,'sa',w,r.code,sc==='dev'?d:w)} <small>${E(p)}</small>${sc==='both'?'<span class="dev">'+E(d)+'</span>':''}</div>`).join(''):'<span class="src-nil">— 未收</span>'
}
const ieVerb={jīv:'01.0643',ad:'02.0001',pā:'01.1074',vam:'01.0984','daṃś':'01.1144',pat:'01.0979','ās':'02.0011','ghrā':'01.1075'};
function rootLinks(r){
 const l=r.code?'sa':'gr',code=comparisonCodes[r.h]||ieVerb[r.h];
 const rows=linksFor(l,r.h).filter(x=>x[0]&&(!r.code||(!['div','viś'].includes(r.h)&&(!code||r.code===code))));
 if(rows.length&&(!r.code||code||r.pie.length))return rows.map(x=>pairLink(x,x[0]+' · '+x[10],l)).join(' ');
 if(r.pie.length)return r.pie.map(p=>jump(p,p,'pie')).join(' ');
 const item=info.ie.find(([p,g,s])=>p&&ieVerb[s]&&(r.code?(s===r.h&&ieVerb[s]===r.code):g===r.h));
 return item?'<small>IE-CoR 候選</small> '+jump(item[0],item[0],'pie'):''
}
function resolveHomonym(a){
 if(!a||a.l!=='sa')return;
 a.linksByHead??=a.b;
 const b=a.groups[a.i],ref=a.preferred||ieVerb[a.h];
 const off=(['div','viś'].includes(a.h)&&b?.type==='verb')||ref&&b&&(b.src==='vy'?b.code!==ref:(b.type==='verb'&&b.cl?.startsWith('cl')&&!b.d&&Number(b.cl.slice(2))!==parseInt(ref)));
 a.b=off?[]:a.linksByHead;
 a.differentRoot=off
}
function miniPP(r,j=-1){
 return `<div class="ppline">${ppNames.map((n,i)=>`<div class="${j===i?'pplit':''}"><small>${i+1} · ${n}</small>${ppShow(r,i)}</div>`).join('')}</div>`
}
function verbGloss(r){
 const sense=sideGloss[r.code]?[sideGloss[r.code],numberedBrief[r.code]?.[1]]:dhatuBrief[r.gloss];
 return Array.isArray(sense)?glossHTML(...sense):''
}
function verbArticle(r,gr){
 if(!gr){
  const g=parseInt(r.code);return `<h3 class="lex">√${E(r.h)}　<span class="dev">${E(r.dev)}</span>　<span class="root-id-pill">詞根 ${E(r.code)}</span></h3>
  <p class="spacer">${gramClass(g)}　${E(termMap['cl'+g][8])}</p><p class="spacer">Dhātupāṭha：${E(r.gloss)}　<strong>${verbGloss(r)}</strong>　<small class="mono">SLP1 ${E(r.up)}</small></p>
  <div class="verbgrid spacer">${grid(['現在 P','現在 Ā','未來','完成'],[r.forms.map((_,j)=>saShow(r,j))])}</div><p class="fine spacer">限此根號第三人稱單數（未套用使役等派生）；Vidyut 規則生成未必見於所有文獻。${source('vy')}</p>
  <div class="tags spacer">${readWord(r.h,'sa',r.h,r.code,'以此根號開表')} ${rootLinks(r)}</div>`
 }
 const stem=Object.entries(r.stem).filter(([k])=>/^[1-6][+\-]$/.test(k));
 return `<div class="tags">${readWord(r.h,'gr')} ${rootLinks(r)}　<span>${E(r.gloss)}</span></div>
 ${grNotes[r.h]?'<p class="entry-clue">'+E(grNotes[r.h])+' '+ext(sGuide,'Smyth')+'</p>':''}
 <div class="verbgrid detailpp spacer">${grid(['主要形','各來源列形','教材詞幹'],ppNames.map((p,i)=>[(i+1)+' · '+p,ppShow(r,i,true),stem.filter(([k])=>parseInt(k)===i+1).map(([k,v])=>'<div>'+E(k.endsWith('+')?'增音側 ':'非增音側 ')+E(v)+'</div>').join('')||'—']))}</div>
 ${stem.length?'<p class="fine spacer">詞幹欄保留 LTRG 正負分支與引擎註記，屬共時生成切分，不等於 PIE 祖根。</p>':''}
 ${r.line?'<p class="lex spacer">'+E(r.line)+'</p>':''}<p class="fine spacer">${ext(dcclink,'DCC')} · ${ext('https://github.com/jtauber/greek-inflexion/blob/master/STEM_DATA/ltrg_lexicon.yaml','LTRG')}　同形異義、不同時期或語態可能並列；連字號起首限複合用法。</p>`
}
let verbRows=[];
async function verbPage(s,token){
 const o=Object.fromEntries(s),l=o.l==='sa'?'sa':'gr',gr=l==='gr',scope=o.scope||(!o.q&&gr?'core':'all');
 let scopes=[['all','全索引'],['core',gr?'DCC 核心動詞':'選讀常用根']];
 if(gr)scopes.push(['teach','有教材列形'],['six','教材六欄皆有'],...ppNames.flatMap((name,i)=>['未收','教材列形','其他來源','推算'].map((label,j)=>[''+(i+1)+j,name+' · '+label])));
 else scopes.push(...info.books.sa.classes.map(([g])=>[''+g,'第 '+g+' 類 '+termMap['cl'+g][3]]));
 const scriptSelect=!gr?`<select id="verbScript" aria-label="梵語文字顯示">${opt('roman','IAST',$('#script').value==='roman')}${opt('both','雙行',$('#script').value==='both')}${opt('dev','天城文',$('#script').value==='dev')}</select>`:'';
 const top=heading(gr?'希臘語主要詞形':'梵語動詞根（Dhātupāṭha）',gr?'橫向比較六大主要形系統；點列首詞頭可核對所有異形與來源依據。':'每個根號獨立成列（共 2,229 筆），分清同拼異義；四欄皆為第三人稱單數規則代表形。')+
 `<div class="subtabs">${localLink('verbs',{l:'gr'},'希臘語 · 六大主要形',gr?'tabon':'taboff')}${localLink('verbs',{l:'sa'},'梵語 · 十類動詞根',gr?'taboff':'tabon')}</div>
 <form id="verbForm" class="shelfForm"><input name="q" type="search" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="查動詞清單" value="${E(o.q||'')}" placeholder="${gr?'λαμβάνω、lambanv、簡義':'dā、dadAti、03.0010'}"><input type="hidden" name="l" value="${l}"><select name="scope" aria-label="篩選清單">${scopes.map(([k,n])=>opt(k,n,k===scope)).join('')}</select>${scriptSelect}<button class="primary" type="submit">篩選</button>${localLink('verbs',{l,scope:'all'},'全索引')}</form>`;
 const view=$('#view');view.innerHTML=top+'<p class="fine">正在讀取動詞索引…</p>';
 let a=await api('verbs',{...o,lang:l,scope});if(token!==queryID)return;verbRows=a.rows;
 const columns=gr?['動詞與簡義',...ppNames.map((n,i)=>(i+1)+' · '+n)]:['編號與動詞根','類別 / gaṇa','詞根義','現在 P','現在 Ā','未來','完成'];
 let rows=a.rows.map((r,i)=>{
  const lead=`<button type="button" class="linkword" data-verb="${i}">${E(gr?r.h:'√'+r.h)}</button>${gr?'':'<div class="dev">'+E(r.dev)+'</div>'}<small>${gr?(r.rank?'DCC #'+r.rank+' · ':'')+E(r.gloss):'<span class="mono">'+E(r.code)+'</span>'}</small>${rootLinks(r)?'<div>'+rootLinks(r)+'</div>':''}`;
  const attested=linksFor(l,r.h).filter(x=>x[0]&&(gr||r.code===(comparisonCodes[r.h]||ieVerb[r.h])||r.pie?.includes(x[0])));
  const linked=lead+(attested.length?'<small>'+attested.map(x=>pairLink(x,x[gr?2:1]+' · '+x[10],l)).join(' ')+'</small>':'');
  return gr?[linked,...r.forms.map((_,j)=>ppShow(r,j))]:[linked,gramClass(parseInt(r.code)),E(r.gloss)+'<small>'+verbGloss(r)+'</small>',...r.forms.map((_,j)=>saShow(r,j))]
 });
 const note=gr?'優先顯示 DCC、LTRG 教材列形；其餘取直說式第一人稱單數候選（略去明標他方言者）；「推算」為規則生成，「未收」為資料缺口（不強造缺形）。':'根號與梵語釋文出自 Vidyut Dhātupāṭha；代表形屬文法規則生成，不等於實際文獻皆具 P／Ā 兩組。';
 view.innerHTML=top+`<section class="verbgrid"><div class="between">${pagelinks('verbs',{...o,l,scope},a.n,a.offset,a.limit)}<small>${fmt(a.n)} 列</small></div><p class="fine spacer">${note}</p>${rows.length?grid(columns,rows):'<p class="fine gap">無符合記錄，可清空篩選或至「詞形對讀」查其他人稱。</p>'}${rows.length>6?'<div class="spacer">'+pagelinks('verbs',{...o,l,scope},a.n,a.offset,a.limit)+'</div>':''}</section>`
}

/* ===== Lookup Head-Entry & Sheet Management (G1 / G2 / S1 / S2) ===== */
function mainpart(b){
 if(!b)return -1;
 return ({prs:0,ipf:0,fut:b.voice==='pass'?5:1,aor:b.voice==='pass'?5:2,prf:['mp','mid','pass'].includes(b.voice)?4:3,plup:['mp','mid','pass'].includes(b.voice)?4:3})[b.ten]??-1
}
function glossCard(a,b){
 if(a.l==='gr')return a.dcc?.[1]||'';
 if(a.l==='sa'&&b?.type==='verb'){
  const c=b.code&&b.src==='vy'?b.code:a.preferred||ieVerb[a.h];
  if(!b.d&&b.cl?.startsWith('cl')&&c&&Number(b.cl.slice(2))!==parseInt(c))return '';
  if(sideGloss[c])return (b.d?lab(b.d)+' · 基本根義 ':'')+sideGloss[c]
 }
 return ''
}

let sheet='morph',originalSide=0,bookSide=0,backLinks=[],lastBook=null,bookState={};

function shortCellTag(b,k){
 const [r,n]=k.split('-');
 if(b.type==='verb'){
  const pron={'1-sg':'我','2-sg':'你','3-sg':'他','1-pl':'我們','2-pl':'你們','3-pl':'他們','1-du':'我倆','2-du':'你倆','3-du':'他倆'}[k];
  return r+' '+(C[n]||'')+(pron?'（'+pron+'）':'');
 }
 if(b.type==='decl')return (C[r]||r)+'格'+(C[n]?' '+C[n]:'');
 return lab(k.replace('-',' '))
}

// A gloss belongs to a headword (and, for a verb, to its particular root).
// Never substitute the translation of its neighbour or a PIE gloss.
const verbalSense={śru:'01.1092',sru:'01.1090',vṛt:'01.0862',vṛdh:'01.0863',vṛṣ:'01.0803'};
function entryGloss(a,b){
 const brief=a.l==='gr'&&!a.dcc?greekBrief[a.h]:
  a.l==='sa'&&!b?.d&&(!b||b.type==='decl'&&!b.kind)?sanskritBrief[a.h]:null;
 if(Array.isArray(brief))return [brief[0],'編者簡義',brief[1]];
 const gloss=glossCard(a,b);
 if(gloss)return [gloss,a.l==='gr'?'DCC #'+a.dcc[0]+' · 繁中簡義':'編者簡義',
   a.l==='gr'?a.dcc[2]:!b.d&&numberedBrief[b.src==='vy'?b.code:a.preferred]?.[1]];
 if(a.l==='sa'&&b?.type==='verb'&&b.src==='vy'){
  const root=a.verbs?.find(x=>x.code===b.code);
  const sense=dhatuBrief[root?.gloss];
  if(Array.isArray(sense)&&!b.d)return [sense[0],'Dhātupāṭha · 編者簡義',sense[1]];
  if(root?.gloss)return [root.gloss,'Dhātupāṭha'];
 }
 if(a.h==='madhu'&&b?.gen==='n'){
  const sense=a.d.find(r=>r[0]==='dc'&&r[2]?.includes('mead'));
  if(sense)return ['蜂蜜、蜂蜜酒','DCS · 編者簡義','honey, mead']
 }
 const entries=a.d.filter(x=>x[2]&&!x[2].includes('Template:')&&!/[\uFFF0-\uFFFF]/u.test(x[2]));
 const first=entries.find(x=>x[0]===(a.l==='gr'?'wg':'dc'))||entries[0];
 if(first){
  const key=first[0]==='dc'&&a.l==='sa'&&!a.differentRoot&&verbalSense[a.h];
  const sense=key&&numberedBrief[key];
  if(sense&&/^to /.test(first[2]))return [sense[0],'DCS · 編者簡義',sense[1]];
  return [first[2],src(first[0])]
 }
 return [hits.find(x=>x[0]===a.l&&x[1]===a.h)?.[3]||'尚無簡義，請查閱原典','']
}

function glossHTML(gloss,en,limit=95){
 const short=s=>s.length>limit?s.slice(0,limit-1)+'…':s;
 if(en)return `<span data-gloss-en="${E(short(en))}">${E(short(gloss))}</span>`;
 return E(short(gloss))
}

function readingLine(b,k){
 const [pos,n]=k.split('-');
 const type=lab([b.d,b.ten,b.mood,b.voice,b.kind,b.type==='decl'&&!b.kind?b.gen:''].filter(Boolean).join(' '));
 const inflection=(b.type==='decl'?C[pos]+'格':b.type==='verb'?'第 '+pos+' 人稱':'')+(C[n]?' '+C[n]+'數':'');
 return [inflection,type].filter(Boolean).join(' · ')||b.title
}

function parallelEntry(a,i){
 const b=a.groups[a.i],g=a.l==='gr',root=!g&&b?.type==='verb';
 const independent=Boolean(b&&i!==focus&&!panels[focus]?.groups.length);
 const k=b&&(independent?['nom-sg','nom-pl','3-sg'].find(x=>b.cells[x])||Object.keys(b.cells)[0]:cellMatchState(a,i,b,picked||'').current);
 const row=k&&b.cells[k]?.[0],isQuery=i===originalSide;
 const lemma=(root?'√':'')+script(a.l,a.h,a.dev);
 const missing=b&&k?statusOf(a,b,...k.split('-')):'';
 const label=!b&&uninflected[a.l]?.includes(a.h)?'此義為不變詞。':row?readingLine(b,k):!b?'尚無範式':missing&&missing!=='—'?missing:'未收對應格';
 const form=row&&!(isQuery&&b.type==='other'&&plain(a.q||'',a.l)===plain(a.h,a.l)&&plain(row[1],a.l)!==plain(a.h,a.l))?word(a,row):lemma;
 const [gloss,sourceName,en]=entryGloss(a,b);
 const original=sourceName&&!en&&!/[一-鿿]/.test(gloss);
 const sourceGloss=!g&&b?.src==='vy'&&a.verbs?.find(v=>v.code===b.code)?.gloss;
 const j=g?mainpart(b):-1;
 const principal=g&&a.verbs?.length?j>=0?'第 '+(j+1)+' 主要形 · '+ppNames[j]:'六大主要形':'';
 const books=g?['lsj']:info.private?['mw','dc']:['dc'];
 const title=panels.length===1||i===0?'h1':'h2';
 const bookLinks=books.map(id=>`<button data-side="${i}" data-sheet="${id}">${E('查 '+bookShort[id])}</button>`).join('');
 const functional=row&&!independent&&i!==focus&&k!==picked;
 const explain=row?`<button data-side="${i}" data-witness="${E(row[1])}">查原文</button><button data-side="${i}" data-proof="${E(k)}">分析依據</button>`:'';
 const heading=`<${title} class="head-lemma" lang="${g?'grc':'sa-Latn'}">${form}</${title}>`;
 return `<section class="paired-word" data-queried="${isQuery}" aria-label="${names[a.l]}">
  <div class="word-line">${heading}<span class="readinggloss">${original?'<small class="gloss-origin">原文 · '+E(sourceName)+'</small>':''}${glossHTML(gloss,en)}</span></div>
  <div class="reading">${b&&['Epic','Homeric','Vedic','Ionic','Doric','Aeolic'].includes(b.period)?'<strong>'+E(b.period)+'</strong> · ':''}${independent?'<strong>獨立示例</strong> · ':''}${functional?'<strong>功能對應</strong> · ':''}${E(label).replace(' · ','<span class="reading-break"> · </span>')}</div>
  <div class="byline"><button class="goto-form" data-scroll-panel="${i}">${names[a.l]}<span class="lex">${lemma}</span></button>${bookLinks}</div>
  <details class="word-notes" name="entry-notes"><summary>${g?principal||'讀法與出處':'Pāṇini 與出處'}</summary>
   <div class="source-body">
   ${principal?`<div class="pp-drawer">${miniPP(a.verbs[0],j)}<button type="button" data-side="${i}" data-vhead="0">查看六欄來源與詞幹</button></div>`:''}
   ${row?`<div class="lang-en">${E(englishLabel(b,k))}</div>`:''}
   ${!g&&row?tagLinks(b,k,row[1]):''}
   ${b?.src==='vy'?`<span>Dhātupāṭha ${E(b.code)}${sourceGloss?' · <span lang="sa-Latn">'+E(sourceGloss)+'</span>':''}</span>`:''}
   <div class="tags">${explain}${a.verbs?.length?localLink('verbs',{l:a.l,q:a.h,scope:'all'},g?'動詞清單':'動詞根索引'):''}${g?'':localLink('terms',{},'術語索引')}</div>
   ${sourceName?`<p class="fine">${E(sourceName)}${gloss.length>95?' · '+E(gloss):''}</p>`:''}
   ${a.dcc?`<p>${E(a.dcc[2])}　${ext(dcclink,'Dickinson College Commentaries')}</p>`:''}
   ${g&&grNotes[a.h]?`<p>${E(grNotes[a.h])} ${ext(sGuide,'Smyth')}</p>`:''}
   </div>
  </details>
 </section>`
}

function parseZoneHTML(){
 const a=panels[originalSide],b=a.groups[a.i];
 const hit=hits.find(x=>x[0]===a.l&&x[1]===a.h);
 const k=b&&cellMatchState(a,originalSide,b,picked||'').current;
 const entries=panels.map((item,i)=>item.l==='pie'?'':parallelEntry(item,i)).join('');
 // Direct same-surface disambiguation buttons inside current paradigm (e.g. ἔλαβον → 1 單 / 3 複)
 const sameSurfaceCells=b&&typed?Object.entries(b.cells).filter(([,rs])=>rs.some(r=>plain(r[1],a.l)===plain(typed,a.l))).map(([ck])=>ck):[];
 const same=hit?.[4]?.filter(x=>plain(x[0],a.l)===plain(typed||'',a.l))||[];
 const ambiguous=uniq(same.map(x=>x[1]).map(x=>{let f=x.split(' '),p=f.filter(x=>pers.includes(x)),n=f.filter(x=>nums.includes(x)),c=f.filter(x=>cases.includes(x));return p.length===1&&n.length===1?p[0]+' '+C[n[0]]:c.length&&n.length?c.map(x=>C[x]).join('／')+'格 '+C[n[0]]:''}).filter(Boolean));

 let disambigHtml='';
 if(sameSurfaceCells.length>1){
  disambigHtml=`<span class="disambig-bar"><span class="disambig-label">同形異解</span><span class="disambig-group">${sameSurfaceCells.map(ck=>`<button type="button" class="disambig-btn" data-quickcell="${E(ck)}" data-side="${originalSide}" aria-pressed="${ck===k}">${E(shortCellTag(b,ck))}</button>`).join('')}</span>${ambiguous.length>sameSurfaceCells.length?'<button type="button" class="text-action" data-act="analyses">其餘分析</button>':''}</span>`;
 }else if(ambiguous.length>1){
  disambigHtml=`<span class="disambig-bar"><span class="disambig-label">同形異解</span><button type="button" class="text-action" data-act="analyses">${E(ambiguous.slice(0,5).join('、'))}（全部分析）</button></span>`;
 }

 const scope=rel?.[10]==='D'?'<div class="parallel-caption">自選詞族候選 · D · 待核線索</div>':rel?.[10]==='P'?'<div class="parallel-caption"><b>只比構詞</b> · <span>'+E(rel[4])+'</span></div>':'';
 return `${scope}<div class="pair-line">${entries}</div>${disambigHtml}`
}

function spellingChoices(a,hit){
 if(!hit?.[7])return '';
 const keys=new Set(Roman.keys(query.trim(),a.l)),current=plain(typed,a.l);
 const found=new Map(),b=a.groups[a.i];
 function include(w,cell=''){
  if(!keys.has(Roman.bare(w)))return;
  const k=plain(w,a.l);
  if(!found.has(k))found.set(k,{w:k===current?typed:w,cell});
  else if(cell&&found.get(k).cell!==cell)found.get(k).cell=''
 }
 // Prefer other readings within the same paradigm, before homographs
 // elsewhere in the article. Never infer a cell from spelling alone.
 if(b)for(const [k,rs] of Object.entries(b.cells))for(const r of rs)include(r[1],k);
 include(typed);
 for(const r of a.f){if(found.size>=6)break;include(r[1])}
 if(found.size<2)return '';
 return `<div class="rootchip"><span class="rootchip-label">相近拼法</span>${[...found].map(([k,{w,cell}])=>{
  const desc=cell&&['verb','decl'].includes(b.type)?shortCellTag(b,cell):'';
  return `<button type="button" data-hit="${hits.indexOf(hit)}" data-spelling="${E(w)}" aria-pressed="${k===current}" class="${k===current?'root-active':''}">${E(w)}${desc?' · '+E(desc):''}</button>`
 }).join('')}</div>`
}
function relatedHeads(a){
 const related=backLinks.filter(([h])=>h!==a.h);
 return related.length?'<div class="fine spacer">也見於：'+related.map(([h,c,q])=>readWord(h,a.l,q,c,h+' '+c)).join('　')+'</div>':''
}
function summaryBox(){
 const a=panels[originalSide];if(!a||a.l==='pie')return '';
 const b=a.groups[a.i],g=a.l==='gr',hit=hits.find(x=>x[0]===a.l&&x[1]===a.h);
 const r=a.verbs?.[0];
 const rootChips=!g&&r&&a.verbs.length>1?`<div class="rootchip"><span class="rootchip-label">同拼詞根：</span>${a.verbs.slice().sort((x,y)=>Number(y.code===b?.code)-Number(x.code===b?.code)).map(v=>{
  const isAct=v.code===b?.code;
  const sg=sideGloss[v.code]?sideGloss[v.code].split('、')[0]:'';
  return `<button type="button" class="${isAct?'root-active':''}" data-rootid="${E(v.code)}" title="${E(v.gloss+(sideGloss[v.code]?' · '+sideGloss[v.code]:''))}">${E(v.code)} · ${E(v.forms[0][0]?.[0]||v.forms[1][0]?.[0]||v.h)}${sg?'（'+E(sg)+'）':''}${isAct?' · 目前':''}</button>`
 }).join('')}</div>`:'';
 const noteworthySplits=parts.filter(row=>/融合|呼應|DCS|省音|crasis/i.test(String(row.at(-1)||'')));
 const inlineSplits=noteworthySplits.length?`<div class="fine spacer">拆詞提示：${noteworthySplits.slice(0,2).map(row=>row.slice(0,-1).map(q=>jump(q)).join(' + ')+' <span class="badge">'+E(row.at(-1))+'</span>').join('　')}</div>`:'';

 const spellings=spellingChoices(a,hit);
 const more=spellings||rootChips?`<details class="variants"><summary>${spellings?'相近拼法':'同拼詞根'}</summary>${spellings}${rootChips}</details>`:'';
 return `<section class="summarycard" aria-label="詞條摘要">
  <div id="summaryParse" aria-live="polite">${parseZoneHTML()}</div>
  ${a.l==='sa'?rootGuide(a.h,b?.code):''}
  ${inlineSplits}
  <div id="related-heads">${relatedHeads(a)}</div>
  <div class="reading-tools">${more}</div>
 </section>`
}

function saveCurrentBookScroll(){
 if(sheet==='morph'||!panels[bookSide])return;
 const h=panels[bookSide].h;
 const key=sheet+'|'+h;
 const chosen=$('#bookZone .chosenAnchor');
 const loc=$('#bookStickyLoc')?.textContent||'';
 bookState[key]={scrollY:Math.round(window.scrollY),anchorId:chosen?.id||bookState[key]?.anchorId||'',locText:loc||bookState[key]?.locText||''};
}

function switchSheet(what,fromRestore=false,side=bookSide){
 if(!$('#morphZone'))return;
 clearTimeout(scrollTimer);
 if(!fromRestore&&sheet!=='morph'&&what!==sheet)saveCurrentBookScroll();
 bookSide=side;
 const h=panels[bookSide]?.h||'';
 const saved=what!=='morph'?bookState[what+'|'+h]:null;
 sheet=what;
 $('#morphZone').hidden=sheet!=='morph';
 $('#bookZone').hidden=sheet==='morph';
 const summary=$('.summarycard');
 if(summary)summary.hidden=sheet!=='morph';
 if(sheet==='morph'){
  if(!fromRestore)saveHistoryState();
  return;
 }
 if(lastBook!==sheet+h){
  lastBook=sheet+h;
  const zone=$('#bookZone');
  showBook(zone,what,h,'',true).then(()=>{
   if(!zone.isConnected||what!==sheet||side!==bookSide||fromRestore)return;
   const back=zone.querySelector('.book-return-btn');
   if(!saved)zone.scrollIntoView({block:'start'});
   back?.focus({preventScroll:true});
   saveHistoryState()
  }).catch(fail);
 }else{
  updateBookReturnLabel();
  if(!fromRestore){
   if(!saved?.scrollY)$('#bookZone').scrollIntoView({block:'start'});
   $('#bookZone .book-return-btn')?.focus({preventScroll:true});
  }
  if(!fromRestore&&saved){
   if(typeof saved.scrollY==='number'&&saved.scrollY>0){
    window.scrollTo(0,saved.scrollY);
    requestAnimationFrame(()=>{window.scrollTo(0,saved.scrollY);saveHistoryState()});
   }else if(saved.anchorId){
    document.getElementById(saved.anchorId)?.scrollIntoView({block:'start'});
    saveHistoryState();
   }else saveHistoryState();
  }else if(!fromRestore)saveHistoryState();
 }
}

/* ===== Coverage Book Stats (E1 / V1) ===== */
function bookStats(){
 const st=info.books;
 let rows=Object.entries(st.books).map(([book,r])=>{
  const v=(flag,n)=>localLink('dictionary',{book,flag,browse:'1',mode:'head'},fmt(n));
  return [bookLabel[book],v('records',r.records),v('distinct',r.distinct),v('body',r.body),v('text',r.indexed),v('empty',r.records-r.body),v('link',r.link),v('miss',r.distinct-r.link)]
 });
 const gr=st.gr,sa=st.sa;
 const verbN=(scope,n,l='gr')=>localLink('verbs',{l,scope},fmt(n));
 return `<section class="section-block"><h2>逐書覆蓋</h2><p>點數字可翻閱對應批次；原始記錄、正文、全文索引與形態交集各自計算。</p>
 ${grid(['書目','入庫記錄','詞頭拼法','有正文','可全文查','無獨立正文','可接形態¹','未接形態¹'],rows)}
 <p class="fine spacer">¹ 按不同詞頭拼法與任一同拼形態求交集（含推算）。LSJ 收有 key 之 div2；DCS 排除空白與斷行，另有僅含標點而無可檢索字詞者。${info.private?'MW 按 L 記錄分列，11 筆空正文承接上層詞性。':'公開候選版未收科隆 MW 電子版。'}</p>
 <h3 class="gap">希臘語主要形覆蓋</h3><p>${verbN('all',gr.n)} 列候選中，${verbN('core',gr.core)} 列屬 DCC 核心動詞，${verbN('teach',gr.teach)} 列至少一欄有教材列形，${verbN('six',gr.six)} 列六欄皆有教材列形。</p>
 ${grid(['主要形','教材列形','其他來源','只見推算','未收'],gr.cols.map((v,j)=>[(j+1)+' · '+ppNames[j],...[1,2,3,0].map(i=>verbN(''+(j+1)+i,v[i]))]))}
 <p class="fine spacer">每列按詞頭拼法歸組，依序歸入首個有資料類別。${ext(dcclink,'DCC')} 共 ${st.dcc} 筆核心詞導讀（${ext('https://dcc.dickinson.edu/vocab/core-vocabulary','Christopher Francese 等及 Dickinson Classics Online 中譯')} · CC BY-SA 3.0，轉繁並補譯）。</p>
 <h3 class="gap">梵語動詞根與讀表術語</h3><p>共 ${verbN('all',sa.n,'sa')} 筆根號，同拼異義各自成列；以下為基本動詞現在直說式第三人稱單數。</p>
 ${grid(['類別','根號數','至少一組有代表形','兩組皆缺'],sa.classes.map(([g,n,x])=>[gramClass(g),verbN(g,n,'sa'),fmt(x),fmt(n-x)]))}
 <div class="tags gap">${localLink('terms',{},'全部 '+termRows.length+' 項術語','mini')}${Object.entries(gramSections).map(([cat,t])=>localLink('terms',{cat},t.split(' · ')[0]+'（'+termRows.filter(x=>x[0]===cat).length+'）','mini')).join('')}</div>
 <p class="fine spacer">術語數含總稱與分項；liṅ 另分祈願與祝願用法，leṭ 依吠陀資料對讀。</p></section>`
}

function sendRoute(key,vals){
 saveHistoryState();
 const path=key+'?'+new URLSearchParams({ed,...vals});
 if(location.hash.slice(1)===path)load().catch(fail);else location.hash=path
}
function readSearch(q,l,mode,book='all'){
 if(mode==='word'||!mode){
  if(termHit(q)&&l==='auto'&&!q.startsWith('√')){sendRoute('terms',{q});return}
  go(q,l);return
 }
 if(mode==='terms'){sendRoute('terms',{q});return}
 sendRoute('dictionary',{q,book:book!=='all'?book:l==='gr'?'lsj':'all',lang:l==='sa'?'sa':'auto',mode})
}

function catalogueEvents(){
 document.addEventListener('submit',e=>{
  const key=e.target.id;if(!['bookForm','termForm','verbForm'].includes(key))return;
  e.preventDefault();let o=Object.fromEntries(new FormData(e.target));o.q=o.q.trim();
  if(key==='termForm')sendRoute('terms',o);
  if(key==='verbForm')sendRoute('verbs',o);
  if(key==='bookForm'){
   if(o.mode==='word'&&o.q){
    const lang=o.book==='all'?'auto':o.book==='lsj'?'gr':'sa';
    sendRoute(ed,{q:o.q,l:lang,show:o.book==='all'?'auto':o.book})
   }else sendRoute('dictionary',{...o,browse:'1'})
  }
 });
 document.addEventListener('change',e=>{
  if(e.target.id==='verbScript'){
   $('#script').value=e.target.value;
   if(route==='verbs')load().catch(fail);
   return
  }
  if(['verbForm','termForm'].includes(e.target.form?.id)&&e.target.tagName==='SELECT')e.target.form.requestSubmit()
 });
 document.addEventListener('click',e=>{
  const element=e.target.closest('button');if(!element)return;
  const d=element.dataset;
  if(d.sheet){switchSheet(d.sheet,false,Number(d.side));return}
  if(d.returnMorph!==undefined){
   saveCurrentBookScroll();
   switchSheet('morph');
   requestAnimationFrame(()=>{
    const target=$(`article[data-panel="${focus}"] td.picked button`)||$(`article[data-panel="${originalSide}"] .matrix button`);
    if(target){target.scrollIntoView({block:'center'});target.focus({preventScroll:true})}
    else {window.scrollTo(0,0);$('#q').focus({preventScroll:true})}
   });
   return
  }
  if(d.histBack!==undefined){history.back();return}
  if(d.toggle){
   const box=document.getElementById(d.toggle);
   if(box){
    const opening=box.hidden;
    box.hidden=!opening;
    element.setAttribute('aria-expanded',String(opening));
   }
   return
  }
  if(d.def&&termMap[d.def]){popup('術語對照',termCard(termMap[d.def])+'<div class="spacer">'+localLink('terms',{cat:termMap[d.def][0]},'查看同類術語 →','mini')+'</div>',element);return}
  if(d.explain){popup(element.textContent,'<p>'+E(d.explain)+'</p>'+abbrPanel(),element);return}
  if(d.anchor){
   const target=document.getElementById(d.anchor);
   if(target){
    const shell=target.closest('.book-shell')||target.closest('.bookreader');
    shell?.querySelectorAll('.chosenAnchor').forEach(x=>x.classList.remove('chosenAnchor'));
    shell?.querySelectorAll('.book-outline button.outline-active').forEach(x=>x.classList.remove('outline-active'));
    target.classList.add('chosenAnchor');
    shell?.querySelector(`.book-outline button[data-anchor="${CSS.escape(d.anchor)}"]`)?.classList.add('outline-active');
    target.scrollIntoView({block:'start'});
    if(d.loc)setBookStickyLoc(d.loc);
    else if(target.dataset.loc)setBookStickyLoc(target.dataset.loc);
    if(route==='read'&&sheet!=='morph'){saveCurrentBookScroll();saveHistoryState()}
   }
   return
  }
  if(d.vol){if(route==='read')switchSheet(d.vol);else sendRoute('dictionary',{book:d.vol,h:d.hword});return}
  if(d.verb!=null||d.vhead!=null||d.rootid){
   const v=d.rootid?panels[originalSide].verbs.find(x=>x.code===d.rootid):d.verb!=null?verbRows[+d.verb]:panels[Number(d.side??originalSide)].verbs[+d.vhead];
   if(v)popup((v.code?'√':'')+v.h+' · '+(v.code?'詞根與代表形':'六大主要形'),verbArticle(v,!v.code),element)
  }
 })
}
