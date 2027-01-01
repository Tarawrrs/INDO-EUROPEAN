'use strict';
// Original comparative notes. A = published pairing, B = root / sense alignment,
// C = explicit reservation. A grade applies to the stated comparison only.
const lyURL='https://adyates.com/wp-content/uploads/2025/09/lundquistyates2018morph.pdf#page=';
const atlasLines=s=>s.trim().split('\n').map(x=>x.split('|'));
// Greek · Sanskrit citation head · comparison key · source locator(s) · cue · note · English
const atlasNew=atlasLines(`
ἵππος|aśva|*h₁éḱwos|Y5 Y12 L0461|馬|比較主格 híppos、áśvas，再看雙數。希臘語的送氣和雙寫 π 另有問題。|Horse. Compare the nominative and dual. Greek aspiration and double π require separate explanation.
ζυγόν|yuga|*yugóm|Y17 L0785|軛|中性單數 ζυγόν、yugám 的主賓格相同。可再比 ζεύγνυμι、yuj 的動詞詞幹。|Yoke. Both neuters share a nominative and accusative. Compare the verbs ζεύγνυμι and yuj separately.
δόρυ|dāru|*dóru|Y4 L0350|木材|取木材義。兩側中性主賓單數都不另加詞尾，希臘語又指矛。|Wood. Both neuters have a zero ending in the direct singular. Greek also means spear.
βοῦς|go|*gʷṓus|Y35 L0734|牛|比主格 βοῦς、gauḥ，再檢查斜格 βοός、goḥ。重建詞根與詞幹層次仍可討論。|Cattle. Compare βοῦς and gauḥ with genitives βοός and goḥ. The underlying stem analysis is debated.
ἄρκτος|ṛkṣa|*h₂ŕ̥tḱos|Y4|熊|比較動物名中的 -ρκτ- 與 -ṛkṣ-。排除梵語同拼形容詞義。|Bear. Compare -ρκτ- with -ṛkṣ- in the animal name. Exclude homonymous adjectives.
κύκλος|cakra|*kʷekʷlo-|Y29 L1092|輪|比較 kʷe-kʷl- 的重疊與兩支的不同反映。希臘陽性和梵語中性須分開。|Wheel. Compare the reduplicated formation. Masculine Greek and neuter Sanskrit differ in gender.
γένος|janas|*ǵénos|Y32 L0566|族類|取中性 jánas。屬格 γένους 和 jánasaḥ 要追到 s 詞幹，另比拉丁 genus。|Lineage. Compare the neuter s-stems using the genitives γένους and jánasaḥ, also Latin genus.
ἔπος|vacas|*wékʷos|Y49|言語|屬格的早期形式 (ϝ)έπεος 和 vácasas 露出 s 詞幹交替。希臘語已失詞首 w。|Utterance. Older (ϝ)έπεος and vácasas show the s-stem alternation. Greek lost initial w.
μένος|manas|*ménos|Y49 Y56|心力|比較中性 μένος、mánas 及其屬格。希臘偏向力量與激情，梵語偏向心思。|Compare neuter μένος and mánas and their genitives. Force or spirit in Greek, mind in Sanskrit.
ἡδύς|svādu|*sweh₂d-ú-|Y51 Y39|甜美|比 -ύ-、-ú- 與斜格的 -έ(ϝ)-、-áv-，再比兩語最高級。|Sweet. Compare -ύ- and -ú- with oblique -έ(ϝ)- and -áv-, then the superlatives.
πλατύς|pṛthu|*pl̥th₂-ú-|Y52 L1531|寬廣|並讀 πλατ-、pṛth- 和 u 詞幹交替。梵語 ṛ 在這裡可反映音節化的流音。|Broad. Compare πλατ- and pṛth- and the u-stem alternation. Sanskrit ṛ reflects a syllabic liquid.
ὠκύς|āśu|*h₁ōḱ-ú-|Y52|迅速|比較希臘 κ 和梵語 ś，再看兩側 u 詞幹的弱格。|Swift. Compare Greek κ and Sanskrit ś, then inspect the oblique u-stems.
κλυτός|śruta|*ḱlu-tó-|Y38 L0984|聞名|用 κλυ-τό-、śru-tá- 分開聽聞詞根和形容詞後綴，並比阿維斯陀語 sruta-。|Heard, renowned. Separate the root from the adjective suffix in κλυ-τό- and śru-tá-. Compare Avestan sruta-.
γνωτός|jñāta|*ǵneh₃-tó-|Y44 L0567|已知|比較 γνω-τός、jñā-tá- 的形容詞構造，排除梵語專名。|Known. Compare the adjectives γνω-τός and jñā-tá-. Exclude the Sanskrit proper name.
ἑπτά|saptan|*septḿ̥|Y55|七|比較希臘詞首氣音與梵語 s。梵語表中用 saptá，希臘基數詞不變格。|Seven. Compare initial Greek aspiration with Sanskrit s. Greek is indeclinable. The Vedic form is saptá.
ἕπομαι|sac|*sekʷ-|Y65|跟隨|比較中動 ἕπεται、sácate 及拉丁 sequitur。梵語取伴隨義。|Follow. Compare middle ἕπεται and sácate with Latin sequitur. Select the sense of accompanying.
μαίνομαι|man|*men-|Y86|心智活動|比較 μαίνεται、mányate 的現在式。由思考到狂亂，意義已分化。|Compare the presents μαίνεται and mányate. Thinking and raging have diverged semantically.
βάσκω|gam|*gʷem-|Y86 L0701|行走|以詩語命令式 βάσκε 與吠陀 gá(c)chati 比較帶 *-sḱe/o- 的現在幹。希臘語不限於 Attic。|Motion. Compare poetic imperative βάσκε with Vedic gá(c)chati for the present in *-sḱe/o-. The Greek example is poetic.
ναῦς|nau|*néh₂us|L1353|船|比較主格 ναῦς、nauḥ 及斜格中的母音交替。不能從主格直接抄出全表。|Ship. Compare ναῦς and nauḥ, then the vocalism in oblique cases. The nominative alone does not predict the paradigm.
φράτηρ|bhrātṛ|*bʰréh₂tēr|L0288|胞親與氏族|梵語 bhrātā 指兄弟，希臘語指胞族成員。比較 -τηρ 與 -tṛ 的親屬名詞構造。|Brother and phratry member. Compare the kinship stems in -τηρ and -tṛ despite the Greek social specialization.
Ζεύς|div|*dyēus|L0322|天與天神|比較 Ζεύς、Διός 與 dyauḥ、divaḥ。只取天的名詞，排除同拼動詞。|Sky and sky god. Compare Ζεύς, Διός with dyauḥ, divaḥ. Exclude homonymous verbs.
κλέος|śravas|*ḱléwos|L0984|聲名|比較 κλε(ϝ)-、śrav- 與中性 s 詞幹。和聽聞動詞同族。|Fame. Compare κλε(ϝ)- and śrav- plus the neuter s-stem. Related to the verbs of hearing.
κλύω|śru|*ḱlew-|L0984|聽見|以 κλυ- 和 śru- 為比較單位，śṛṇoti 的鼻音屬現在幹。|Hear. Compare κλυ- and śru-. The nasal of śṛṇoti belongs to the present stem.
γιγνώσκω|jñā|*ǵneh₃-|L0567 Y44|辨認|ἔγνων 顯出 γνω-，和 jñā- 比較。γι- 和 -σκ- 留在現在幹，梵語 jānāti 另有鼻音。|Know. Compare γνω- in ἔγνων with jñā-. Greek present γι- and -σκ- contrast with the nasal of jānāti.
γίγνομαι|jan|*ǵenh₁-|L0566 Y85|出生與生成|比 γίγνομαι、ἐγενόμην 和 jāyate。另查 γένος、janas，避免與知曉的根混同。|Come to be. Compare γίγνομαι and ἐγενόμην with jāyate. Compare γένος and janas, distinct from the root of knowing.
βαίνω|gam|*gʷem-|L0701 Y72|去|比較 ἔβην 一系與吠陀 ágan。勿由現在式 βαίνω、gacchati 推斷兩者有同樣後綴。|Go. Compare the ἔβην system with Vedic ágan. βαίνω and gacchati use different present formations.
φύω|bhū|*bʰuH-|L0249|生長與成為|比 φυ- 與 bhū-，再比 ἔφυν、abhūt。使生長和成為的語義及配價有別。|Grow or become. Compare φυ- and bhū- in ἔφυν and abhūt. Senses and valency differ.
πυνθάνομαι|budh|*bʰewdʰ-|L0250|探知與覺知|ἐπυθόμην 的 πυθ- 和 budh- 可比。希臘語可譯作問，這裡比較的是知覺義。|Find out, awaken. Compare πυθ- in ἐπυθόμην with budh-. A translation as ask is insufficient to identify the root.
δέρκομαι|dṛś|*derḱ-|L0349|看見|比較 δερκ- 和 dadarśa 中的 darś-。梵語一般現在式 paśyati 用另一詞根。|See. Compare δερκ- with darś- in dadarśa. The Sanskrit present paśyati uses another root.
κεῖμαι|śī|*ḱey-|L0865|躺臥|對照 κεῖται 與 śete 的詞根和中動詞尾，另比希臘複數 κεῖνται。|Lie down. Compare the roots and middle endings of κεῖται and śete, then plural κεῖνται.
τείνω|tan|*ten-|L1988|伸展|比較 τεν- 和 tan-，另查 τόνος、tanoti。兩側現在式的擴展不同。|Stretch. Compare τεν- with tan-, also τόνος and tanoti. The present stems differ.
λείχω|lih|*leyǵʰ-|L1149|舔|比較 λειχ- 和 leh-，梵語 leḍhi 的末音要回到詞根再比。|Lick. Compare λειχ- and leh-. Recover the root before interpreting the cluster in leḍhi.
ἔχω|sah|*seǵʰ-|L1661|持有與承受|比較 ἔχω、ἕξω、ἔσχον 的交替與 sahate。意義已分化，僅比詞根。|Hold and endure. Compare the alternation in ἔχω, ἕξω and ἔσχον with sahate at root level.
τρέω|tras|*tres-|L2042|顫抖|希臘語母音間的 s 消失，梵語 trasyati 保存根末 s。|Tremble. Greek loses intervocalic s. Sanskrit trasyati retains the final s of the root.
τέρπω|tṛp|*terp-|L2010|愉悅與滿足|比 τερπ- 和 tṛp- 的母音等級。注意及物和不及物義的差別。|Delight and satisfaction. Compare τερπ- and tṛp- and check transitivity.
ἄμβροτος|amṛta|*n̥-mr̥-to-|L1298|不死的|分出否定前綴 ἀ-、a-，再比死亡詞根與 -το-、-ta-。|Immortal. Separate negative ἀ- and a-, the root for dying and -το- or -ta-.
ὕδωρ|udan|*wódr̥|L0136|水|希臘主格 ὕδωρ 與屬格 ὕδατος 交替，梵語保留鼻音詞幹 udan-。|Water. Compare ὕδωρ, ὕδατος with the nasal stem udan-. The oblique stems were remodeled.
πῆχυς|bāhu|*bʰeh₂ǵʰu-|L0187|前臂|比較 πῆχυς 與 bāhu 的 u 詞幹，希臘語引申為肘尺。|Forearm. Compare the u-stems of πῆχυς and bāhu. Greek also denotes a cubit.
χήν|haṃsa|*ǵʰans-|L0615|鵝|對照 χην-、haṃs-，梵語有額外的 a 詞幹。鳥類名稱的使用範圍有別。|Goose. Compare χην- and haṃs-. Sanskrit has an a-stem extension and a wider range of bird referents.
νεφέλη|nabhas|*nebʰ-|L0481|雲霧|比 νεφ-、nabh-。希臘陰性名詞和梵語中性 s 詞幹是不同派生。|Cloud. Compare νεφ- and nabh-. The Greek feminine and Sanskrit neuter s-stem are different derivatives.
ἠώς|uṣas|*h₂éwsōs|L0141 Y5|黎明|比較早期希臘 ἠώς 和吠陀 uṣás，另核 Attic ἕως 的方言差別。|Dawn. Compare early Greek ἠώς and Vedic uṣás. Check the dialectal contrast with Attic ἕως.
οἶκος|viś|*weyḱ-|L2121|家與聚落|比較失去詞首 w 的 οἶκος 和 viś 的聚落義。排除同拼的入內動詞。|House and settlement. Greek lost initial w. Compare the noun viś, excluding the homonymous verb.
πόσις|pati|*pótis|L1550|丈夫與主人|取丈夫義與 pati 比。希臘語另有飲用義的同形名詞。|Husband or master. Compare pati with the husband sense. Greek has a homonym meaning drinking.
γένυς|hanu|*ǵenu-|L0572|下顎|比 γενυ-、hanu-。與表示膝的 γόνυ、jānu 分列。|Jaw. Compare γενυ- and hanu-. Distinguish γόνυ and jānu for knee.
δολιχός|dīrgha|*dl̥h₁gʰó-|L0333|長|比較詞中流音和 χ、gh，先核對形容詞的長度義。|Long. Compare the liquid and χ with gh in the adjective of length.
δέκα|daśan|*déḱm̥|L0328|十|希臘 κ、梵語 ś，另比拉丁 decem。梵語以 daśan 為索引。|Ten. Compare Greek κ and Sanskrit ś, also Latin decem. Indexed under daśan.
ἑκατόν|śata|*ḱm̥tóm|L0328|百|比較 -κατόν 與 śatám。希臘詞首 ἑ- 的分析另議。|Hundred. Compare -κατόν with śatám. The initial Greek ἑ- is a separate question.
ἐννέα|navan|*h₁néwn̥|L0484|九|取數詞 náva，與 νέος 所對的形容詞 nava 分開。|Nine. Keep the numeral distinct from the adjective nava paired with νέος.
ὀκτώ|aṣṭan|*oḱtṓw|L1414|八|比較 -κτ- 和 -ṣṭ-，核對拉丁 octō。|Eight. Compare -κτ- with -ṣṭ- and Latin octō.
ἕκτος|ṣaṣṭha|*sweḱs|L1929|第六|兩側是由六派生的序數。不要把序數後綴併入共同的數詞基底。|Sixth. Separate the ordinal suffixes from the shared numeral base for six.
ὄγδοος|aṣṭama|*oḱtṓw|L1414|第八|比較以八為基底的不同序數構造，另查 ὀκτώ。|Eighth. The two ordinal formations share the numeral base. Compare ὀκτώ.
δέκατος|daśama|*déḱm̥|L0328|第十|從 δέκα、daśa 分出各自的序數後綴。|Tenth. Isolate the distinct ordinal suffixes after δέκα and daśa.
ἐγώ|asmad|*h₁eǵ-|L0446 Y25|我|只比主格 ἐγώ、aham。asmad 是查表標目，其他格使用不同詞幹。|I. Compare nominatives ἐγώ and aham only. asmad is a lookup label. Other cases use different stems.
σύ|yuṣmad|*tu-|L2052 Y25|你|比較單數 σύ、tvam 和斜格的 t 系列。yuṣmad 是全表標目。|You. Compare singular σύ and tvam and oblique t- forms. yuṣmad labels the paradigm.
τίς|kim|*kʷo-|L1102|誰與何物|比較疑問代詞的不同詞幹級，參看中性 τί、kim，排除不定代詞 τις。|Who or what. Compare the interrogative stems and neuter τί and kim. Exclude indefinite τις.
τε|ca|*kʷe|L1085|與|兩側都是後置連詞，再比拉丁 -que。只比較粒詞，無須變位變格。|And. Both are postpositive conjunctions. Compare Latin -que. No inflection is expected.
ἀπό|apa|*apo|L0102|從與離開|比較介詞和前綴的分離義。構句方式可能不同。|Away from. Compare the separative use of the preposition and preverb. Syntax varies.
ἐπί|api|*epi|L0492|在上與附加|取古老介詞用法比較。梵語還常表示也或甚至。|Compare the older adpositional use. Sanskrit also commonly means also or even.
ἀντί|anti|*h₂enti|L0094|面對|取早期方位義，梵語 ánti 表近旁，希臘語另發展出代替義。|Facing. Compare the old spatial use. Vedic ánti means near. Greek also developed a sense of substitution.
`);

// IE-CoR via Lexibank v1.2.1, CC BY 4.0. Early Vedic spelling and abbreviated references from Justification.
const ieSources={
 "225": [
  "pā́t",
  "NIL 526-540 · Beekes 2010 1227-1228 · EWAia II:77-78 · LIV² 458"
 ],
 "328": [
  "dán",
  "NIL 208-220 · LIV² 230-231 · Beekes 2010 1049 · EWAia I:693-694"
 ],
 "411": [
  "hástaḥ",
  "NIL 170-173 · EWAia II:812 · Beekes 2010 1620-1621"
 ],
 "519": [
  "ásthi",
  "Beekes 2010 1119 · EWAia I:150-151 · Beekes 2010 157-158"
 ],
 "718": [
  "yákr̥t",
  "NIL 392-395 · Beekes 2010 522 · EWAia II:391"
 ],
 "2268": [
  "nakhá-",
  "Beekes 2010 1086-1087 · EWAia II:4-5"
 ],
 "2456": [
  "jā́nu",
  "IEW 381-382 · Beekes 2010 283 · EWAia I:584-585 · IEW 380-382"
 ],
 "5026": [
  "nā́bhiḥ",
  "NIL 385-387 · Beekes 2010 1080 · EWAia II:13-14"
 ],
 "6458": [
  "hā́rdi",
  "NIL 417-423 · Beekes 2010 644 · EWAia II:818"
 ],
 "72": [
  "jīv-",
  "LIV² 215-216 · Beekes 2010 505 · EWAia I:594"
 ],
 "210": [
  "ad-",
  "LIV² 230-231 · Beekes 2010 375 · EWAia I:61-62"
 ],
 "309": [
  "sthā-",
  "LIV² 590-592 · Beekes 2010 601 · EWAia II:764-766"
 ],
 "380": [
  "pā-",
  "LIV² 262 · Beekes 2010 1194-1195 · EWAia II:113-114"
 ],
 "405": [
  "dā-",
  "LIV² 105-106 · Beekes 2010 331-332 · EWAia I:713-715"
 ],
 "840": [
  "vam(i)-",
  "LIV² 680 · Beekes 2010 416-417 · EWAia II:534-535"
 ],
 "1456": [
  "daṃś-",
  "LIV² 117-118 · EWAia I:688 · Beekes 2010 299 · LIV² 142"
 ],
 "1486": [
  "pat-",
  "LIV² 476 · Beekes 2010 1181-1182 · EWAia II:71-72"
 ],
 "1536": [
  "ā́s-",
  "LIV² 232 · Beekes 2010 518 · EWAia I:181"
 ],
 "2307": [
  "vid-",
  "LIV² 665-667 · Beekes 2010 1053 · EWAia II:579-581"
 ],
 "5036": [
  "bhr̥-",
  "LIV² 76-77 · Beekes 2010 1562-1564 · EWAia I:246-249"
 ],
 "6163": [
  "jíghra-",
  "LIV² 221 · Beekes 2010 1121 · EWAia I:520"
 ],
 "39": [
  "páñca",
  "Eichner 1982 383-569 · Beekes 2010 1172-1173 · EWAia II:65-66"
 ],
 "44": [
  "catvā́raḥ",
  "Eichner 1982 298-382 · Beekes 2010 1471-1472 · EWAia I:526-527"
 ],
 "146": [
  "tráyaḥ",
  "Eichner 1982 142-297 · LIPP 2 803-805 · Beekes 2010 1502 · EWAia I:675-678"
 ],
 "153": [
  "dvá-",
  "Eichner 1982 1-141 · LIPP 2 168-174 · Beekes 2010 359 · EWAia I:761-763"
 ],
 "86": [
  "náva-",
  "NIL 524-526 · Beekes 2010 1009 · EWAia II:25 · LIV² 455-456"
 ],
 "360": [
  "máhi",
  "NIL 468-478 · Beekes 2010 917-918 · EWAia II:337-338"
 ],
 "2235": [
  "pūrṇá-",
  "Beekes 2010 1191-1192 · EWAia II:156-157"
 ],
 "3090": [
  "urú-",
  "Beekes 2010 483-484 · EWAia I:227"
 ],
 "6332": [
  "hári-",
  "Beekes 2010 1638 · EWAia II:805-806"
 ],
 "6470": [
  "gurú-",
  "Beekes 2010 202-203 · EWAia I:490-491"
 ],
 "6592": [
  "rohitá-",
  "NIL 580-584 · Beekes 2010 465-466 · EWAia II:471 · LIV² 508-509"
 ],
 "6595": [
  "dákṣiṇa-",
  "Beekes 2010 316-317 · EWAia I:690-691 · LIV² 112"
 ],
 "42": [
  "míh-",
  "Beekes 2010 1077 · EWAia II:374-375"
 ],
 "131": [
  "(s)tar-",
  "NIL 348-354 · Beekes 2010 156-157 · EWAia II:755-756"
 ],
 "314": [
  "sū́ryaḥ",
  "NIL 606-611 · Beekes 2010 516 · EWAia II:742"
 ],
 "649": [
  "himáḥ",
  "NIL 162-169 · Beekes 2010 1619-1620 · EWAia II:815-816"
 ],
 "5058": [
  "chāyā́",
  "Beekes 2010 1350-1351 · Beekes 2010 1359-1360 · EWAia I:559-560"
 ],
 "21": [
  "śvā́",
  "NIL 436-440 · EWAia II:674-675"
 ],
 "648": [
  "áhiḥ",
  "Beekes 2010 1134-1135 · EWAia I:157"
 ],
 "2457": [
  "śŕ̥ṅgam",
  "Beekes 2010 676-677 · EWAia II:653"
 ],
 "5007": [
  "vamráḥ",
  "Beekes 2010 982 · EWAia II:507"
 ],
 "5097": [
  "nakhá-",
  "Beekes 2010 1086-1087 · EWAia II:4-5"
 ],
 "82": [
  "nā́ma",
  "EWAia II:35-37 · Beekes 2010 1084-1085"
 ],
 "515": [
  "saṃvatsaráḥ",
  "Beekes 2010 476-477 · EWAia II:495"
 ],
 "2316": [
  "nár-",
  "NIL 332-335 · Beekes 2010 103-104 · EWAia II:19-20"
 ],
 "5015": [
  "hyáḥ, hiáḥ",
  "NIL 69-81 · Beekes 2010 1692 · EWAia II:822"
 ]
};

// Reading cues are editorial. The raw Vedic form and group id remain available.
const ieCues=atlasLines(`
225|B|pād|從屬格 ποδός、padaḥ 認出齒音。pā́t 是主格，查表用 pād。|Compare genitives ποδός and padaḥ. Index nominative pā́t under pād.
328|B|danta|早期 dán 和 ὀδόντ- 可比。查表借用擴為 a 詞幹的 danta。|Compare early dán with ὀδόντ-. The lookup table uses the extended a-stem danta.
411|B||詞首 χ 和 h 可比，兩個名詞的詞幹擴展不同。|Compare initial χ and h. The stem extensions differ.
519|A||比較 ὀστ- 和 asth-，注意兩支擴展成不同名詞。|Compare ὀστ- and asth- with different nominal extensions.
718|B||檢查 ἧπαρ 的斜格 ἥπατος 和 yakṛt 的異幹，初始喉音未定。|Check ἧπαρ, ἥπατος and the heteroclitic yakṛt. Initial laryngeal uncertain.
2268|A||比較 ὄνυχ-、nakh- 和拉丁 unguis。爪與指甲共用此詞對。|Compare ὄνυχ-, nakh- and Latin unguis. Nail and claw share this pair.
2456|A||兩側都是中性 u 詞幹，另比拉丁 genū。|Both are neuter u-stems. Compare Latin genū.
5026|A||比較 -μφαλ-、nābh- 的鼻音和送氣塞音，派生部分不同。|Compare nasal and aspirate in -μφαλ- and nābh-. Derivation differs.
6458|B||hā́rdi 為早期字形，並查 hṛd。兩側名詞經不同改造。|Read early hā́rdi alongside hṛd. The nouns were remodeled differently.
72|A||並比希臘 βίος。ζ 和 β 的分歧要看後接音。|Compare Greek βίος. The different initial reflexes depend on the following sound.
210|A||希臘另看 ἔδομαι 的 ἐδ-，和 ad- 比。|Compare ἐδ- in Greek ἔδομαι with ad-.
309|A||比 ἔστην、ásthām 的不定過去。|Compare the aorists ἔστην and ásthām.
380|A||取 pibati 的喝義，排除 pāti 的保護義。|Select pibati, drink. Exclude pāti, protect.
405|A||比較無重疊的 ἔδωκα 和 adāt，再比現在式。|Compare unreduplicated ἔδωκα and adāt before the presents.
840|A||對照希臘失去的詞首 w 和梵語 v，另比拉丁 vomere。|Greek lost initial w. Compare Sanskrit v and Latin vomere.
1456|A||比較 δακ-、daṃś-，注意兩側鼻音的位置。|Compare δακ- and daṃś- and the placement of the nasals.
1486|A||比較 πετ- 和 pat-，飛與落的語義有分化。|Compare πετ- and pat-. Flying and falling diverge semantically.
1536|A||去除希臘前綴 καθ-，再與 āste 的坐義比。|Isolate the Greek prefix καθ- before comparison with āste, sits.
2307|A||兩語完成式皆可表知道的狀態。|Both perfects can express the state of knowing.
5036|A||比較 φερ- 和 bhar-，限於攜帶的詞根。|Compare φερ- and bhar-, restricted to the root for carrying.
6163|C||LIV² 與 Beekes 支持此連結，EWAia I 520 有保留。|LIV² and Beekes support this connection. EWAia I 520 expresses reservations.
39|A||比 πέντε、páñca，再以拉丁 quīnque 核對唇化。|Compare πέντε and páñca. Check labiovelars against Latin quīnque.
44|B||兩支各自固定不同的重音與母音交替形式。|The branches generalized different accent and ablaut variants.
146|A||比較陽性 τρεῖς、tráyaḥ 及中性 τρία、trī́。|Compare masculine τρεῖς and tráyaḥ with neuter τρία and trī́.
153|A||區分獨立雙數與複合詞中的 dvi-。|Distinguish independent duals from combining dvi-.
86|A||比較 νέος、náva 的形容詞義，排除數詞九。|Compare adjectives νέος and náva, excluding the numeral nine.
360|B|mahat|máhi 是早期形式。以 mahat 比較 μέγας 和 μεγάλου 的詞幹交替。|For early máhi compare mahat with the alternation of μέγας and μεγάλου.
2235|B||比充滿的詞根，形容詞派生不同。|Compare the root for filling. The adjective formations differ.
3090|A||觀察 εὐρύς 和 urú 的 u 詞幹及陰性形式。|Compare the u-stems and their feminines in εὐρύς and urú.
6332|B||兩種顏色詞的涵義橫跨黃與綠，限於詞根比較。|The color terms span yellow and green. Compare at root level.
6470|A||比較 βαρ-、gur- 和 u 詞幹，另比拉丁 gravis。|Compare βαρ-, gur- and the u-stems with Latin gravis.
6592|B||比紅色詞根，留意 -ρό- 和 -ita- 是不同擴展。|Compare the root for red. The extensions -ρό- and -ita- differ.
6595|B||取右側義，比 δεξ- 和 dakṣ-，後綴不同。|Compare δεξ- and dakṣ- in the sense right. Suffixes differ.
42|B||比較霧義和 μ、m，名詞派生不同。|Compare the mist sense and μ with m. Nominal formations differ.
131|B|star|原資料以括號標 s。star 只作查詢入口，優先核對吠陀複數。|The source marks s as optional. Use star as an index and check Vedic plurals first.
314|B||太陽名詞有多個重建詞幹，另比拉丁 sōl。|Several stems are reconstructed for sun. Compare Latin sōl.
649|C||雪義可比，原組對詞幹重建加問號。|Snow is comparable. The source marks the stem reconstruction with a question mark.
5058|B||比較陰影義，喉音的確切音值未定。|Compare the sense of shadow. The specific laryngeal is uncertain.
21|A||比較 κύων、κυνός 和 śvā、śunaḥ 的強弱幹。|Compare strong and weak stems in κύων, κυνός and śvā, śunaḥ.
648|B||蛇名詞多被視為同源，精確祖形有爭論。|Usually linked as snake names. The precise ancestral shape is debated.
2457|B||同屬角的詞根，śṛṅga 有不同的擴展。|Compare the root for horn. śṛṅga has a different extension.
5007|C||多處不規則音變，禁忌改形只是一種解釋。|Several irregular changes. Taboo deformation is only one proposal.
5097|A||爪與指甲分屬兩個概念組，詞頭對只算一次。|Claw and nail occupy two sets but count as one headword pair.
82|A|nāman|nā́ma 是中性主賓單數，查 nāman 並比 ὀνόματος。|Index neuter singular nā́ma under nāman. Compare ὀνόματος.
515|B||只比較 ἔτος 和 saṃ-vats-ara 中表示年的構詞成分。|Compare ἔτος only with the year component of saṃ-vats-ara.
2316|A||比較 ἀνήρ、ἀνδρός 和 nṛ 的強弱幹。|Compare ἀνήρ and ἀνδρός with the strong and weak stems of nṛ.
5015|B||兩者均為昨天的副詞。與手的擬根拼法相近，分組解讀。|Both are adverbs for yesterday. Keep the similarly written reconstruction for hand separate.
`);
const ieIndex=new Map(ieCues.map(([k,...v])=>[k,v]));

const parallelsIndex=[
 ['重疊現在式','δίδωμι τίθημι ἵστημι ἵημι','dā dhā hu','比較重疊音節、強弱詞幹與主動詞尾。'],
 ['無主題變位','εἰμί εἶμι δίδωμι τίθημι ἵστημι','as i ad dviṣ dā dhā','觀察詞尾前是否有主題母音。'],
 ['鼻音中綴','λαμβάνω λανθάνω μανθάνω τυγχάνω θιγγάνω λαγχάνω πυνθάνομαι','chid yuj rudh ric','觀察鼻音插入的位置；希臘語另有 -αν-。'],
 ['鼻音後綴','δείκνυμι ζεύγνυμι','su śru','比較鼻音後綴與強弱形式。'],
 ['主題現在式','φέρω λύω λείπω ἄγω φαίνω λαμβάνω λανθάνω','bhū bhṛ gam tud aj sthā','先分出主題母音，再比較人稱詞尾。'],
 ['完成式','οἶδα λείπω φέρω λύω','vid dā bhū','比較完成式重疊、強弱詞幹及狀態義。'],
 ['親屬名詞','πατήρ μήτηρ θυγάτηρ','pitṛ mātṛ duhitṛ','比較主格、賓格與斜格的 r 詞幹。'],
 ['主題名詞','λόγος ἄνθρωπος δῶρον','deva phala rāma aśva','比較 o 與 a 詞幹，留意中性主、賓格同形。'],
 ['代名詞','ἐγώ σύ ὅς τίς τις οὗτος','asmad yuṣmad kim tad yad','對照代詞的格位功能與同形異用。'],
 ['帶 *-sḱe/o- 的現在幹','βάσκω γιγνώσκω θνῄσκω','pracch gam','觀察 -σκ- 和 -cch-。βάσκε 與 gacchati 可比行走詞根。pṛcchati 另比拉丁 poscit。'],
 ['中性 s 詞幹','γένος κλέος μένος ἔπος','janas śravas manas vacas','由屬格找出 s 詞幹，注意希臘語失去母音間的 s 和後續縮約。'],
 ['u 詞幹形容詞','βαρύς εὐρύς πλατύς ἡδύς ὠκύς','guru uru pṛthu svādu āśu','比較主格和屬格的 u 詞幹交替，再看陰性派生。'],
 ['動詞形容詞 *-tó-','κλυτός γνωτός','śruta jñāta','找出 -τός 和 -ta，區分詞幹與性數格詞尾。'],
 ['中性主賓同形','δῶρον ζυγόν δόρυ γόνυ','phala yuga dāru jānu','比較中性主賓同形。主題和無主題詞幹使用不同的標記。'],
 ['主題元音與過去增音','φέρω λύω ἄγω','bhṛ bhū aj','先比較 ἔφερον 和 abharam。辨認增音、現在幹和次要人稱詞尾。'],
 ['祈願式','φέρω εἰμί','bhṛ as','比較 φέροι、bharet 以及 εἴη、syāt 的祈願標記。'],
 ['數詞與數','δύο τρεῖς τέτταρες','dvi tri catur','從二的雙數和三、四的複數比較性與格的分布。']
];
// Each list describes a comparison axis. The cited grammars support the
// formation, not every possible cross-product as an etymological equation.
const formationRefs=['Y83 W642','Y70 W603','S523 W683 Y83','S523 W697 W711','S499 W733 Y84','Y89 W780','Y35','Y4 Y5','Y25','S526 W756 Y86','Y32 Y49','Y51 Y52','Y38 Y44','Y4 Y6','Y71','Y69','Y26'];
const comparisonCodes={pracch:'06.0149',gam:'01.1137',jñā:'09.0043',jan:'04.0044',sac:'01.0187',man:'04.0073',budh:'01.0994',dṛś:'01.1143',śī:'02.0026',lih:'02.0006',sah:'01.0988',tras:'04.0011',tṛp:'04.0092'};
const nominalGenders={madhu:'n',janas:'n',śravas:'n',manas:'n',vacas:'n',dāru:'n',yuga:'n',nabhas:'n',cakra:'n',śata:'n',udan:'n',jānu:'n',nāman:'n',nau:'f',uṣas:'f',viś:'f',pād:'m',div:'m',star:'f',chāyā:'f',go:'m',danta:'m'};
const uninflected={gr:'πέντε ἑπτά ὀκτώ ἐννέα δέκα ἑκατόν τε ἀπό ἐπί ἀντί χθές'.split(' '),sa:['ca','apa','api','anti','hyas']};
