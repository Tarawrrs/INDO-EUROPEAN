from core import *
S={
'gl':('gr','LSJ 規則推算','CC BY-SA 4.0','https://github.com/helmadik/LSJLogeion','Perseus、Logeion 的 LSJ 詞頭及語法提示。依常見第一、第二變格和主題現在式規則試算，使用 James Tauber 的 greek-accentuation。未逐一核對方言、詞性、重音與缺格。'),
'dc':('sa','DCS 辭典','CC BY 4.0','https://github.com/OliverHellwig/sanskrit/tree/master/dcs/data/conllu/lookup','Oliver Hellwig, The Digital Corpus of Sanskrit, 2010–2024。依 dictionary.csv 轉製，保留語法、詞義、詞目 ID 和前綴，省略空白詞頭及一筆斷行破損詞頭。'),
'dn':('sa','DCS 詞幹推算','CC BY 4.0','https://github.com/OliverHellwig/sanskrit/blob/master/dcs/data/conllu/readme.md','Oliver Hellwig, DCS。依可轉寫的名詞與形容詞，由 Vidyut 0.4.0 獨立推算。形容詞性別、陰性後綴、數的限制、複合詞與例外未逐一核實。'),
'pc':('sa','Pañcatantra · ÚFAL','CC BY-SA 4.0','https://universaldependencies.org/treebanks/sa_ufal/index.html','UD Sanskrit-UFAL contributors，Charles University。選取公開測試集《五卷書》序言和第一卷開頭，依 UD 拆分後的轉寫索引，保留原句。'),
'dx':('sa','DCS 原文','CC BY 4.0','https://github.com/OliverHellwig/sanskrit/tree/master/dcs/data/conllu/files','Oliver Hellwig, The Digital Corpus of Sanskrit, 2010–2024。依 CoNLL-U 轉製，保存篇章、行號與原標記，涵蓋早期至晚期，無單一時期。'),
'rg':('gr','Attic 範式選編','編者規則表','https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2.html','選取常用詞幹，按 Smyth 的變位和變格系統整理，保留可動 ν。此層依文法列形，非逐一文本實證。'),
'rs':('sa','古典梵語範式選編','編者規則表','https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_V','按 Whitney 第四至五章整理。以古典停頓形列常用名詞，未列全體異形。'),
'ed':('pie','編者對讀','註出個別文獻','https://adyates.com/wp-content/uploads/2025/09/lundquistyates2018morph.pdf','逐條比讀、重建選例。祖根下只列個別有據格位。'),
'ie':('pie','IE-CoR','CC BY 4.0','https://doi.org/10.5281/zenodo.23183358','Heggarty, Anderson & Scarborough，Lexibank v1.2.1。依同一基本概念及同源組交集，保留組號。古典 Attic 對早期吠陀語。'),
'gi':('gr','Greek Inflexion','MIT','https://github.com/jtauber/greek-inflexion','James Tauber。用原詞幹和規則生成，僅取和 Pratt、LTRG、Dik 測試相合者。規則輸出的分段與歷史詞源須分開讀。'),
'lsj':('gr','LSJ · Logeion','CC BY-SA 4.0','https://github.com/helmadik/LSJLogeion','Liddell, Scott, Jones。Perseus Digital Library, Tufts University，Helma Dik／Logeion 修訂。另存 XML 全文、義項層級、引文和交叉指引。跨時期，例詞須看方言。'),
'wg':('gr','Wiktionary · GR','CC BY-SA 4.0','https://kaikki.org/dictionary/Ancient%20Greek/index.html','English Wiktionary contributors 經 Tatu Ylonen 的 Wiktextract／Kaikki。選取詞形和釋義，保留表頭。未標方言的動詞可能兼含通用希臘語。'),
'uni':('gr','UniMorph · grc','CC BY-SA 3.0','https://github.com/unimorph/grc','UniMorph contributors。名詞性資料。分離前置冠詞，原列仍可在格位檢閱。'),
'att':('gr','Perseus · Attic','CC BY-SA 4.0','https://github.com/PerseusDL/canonical-greekLit','Perseus Digital Library, Tufts University。Xenophon, Anabasis，E. C. Marchant 校訂。Plato, Apology，J. Burnet 校訂。擷取正文和節號，32 筆另加中文判讀。'),
'sh':('sa','Sanskrit Heritage','LGPLLR','https://sanskrit.uohyd.ac.in/SKT/xml.html','© Gérard Huet 1994–2026，3.84。SLP1 XML 轉寫，保留同形序號，另索引詞末 s／r 的休止形。程序產生的分析。改作語料沿用 LGPLLR，無擔保。'),
'vy':('sa','Vidyut','MIT','https://github.com/ambuda-org/vidyut/tree/main/vidyut-prakriya','© ambuda.org 2022。只用獨立 MIT Dhātupāṭha 與 0.4.0 引擎。類別指基本詞根，衍生形為規則輸出，未必實際通行。部分常用詞另取推導末步。'),
'ws':('sa','Wiktionary · SA','CC BY-SA 4.0','https://kaikki.org/dictionary/Sanskrit/index.html','English Wiktionary contributors 經 Wiktextract／Kaikki。天城文轉 IAST，社群詞幹、詞義與表式。古典文法優先看 Heritage。'),
'rv':('sa','RV · Zürich','CC BY 4.0','https://github.com/VedaWebProject/vedaweb-data/tree/main/rigveda/TEI','Rigveda · University of Zurich，VedaWeb / CCeH。J. Halfmann、N. Korobzow、A. Casaretto、A. Fischer、P. Coenen 等修訂。擷取 zurich_info 和 pāda，保留原詞根編號與重音，合併形態代碼。'),
'wp':('pie','Wiktionary · PIE','CC BY-SA 4.0','https://kaikki.org/dictionary/Proto-Indo-European/index.html','English Wiktionary contributors 經 Wiktextract／Kaikki。重建、詞族與模板生成詞形皆為候選。詞族可能跨越多層派生，不能直接認作同一屈折格。'),
'mw':('sa','MW · Cologne','CC BY-NC-SA 3.0','https://www.sanskrit-lexicon.uni-koeln.de/scans/MWScan/2020/web/webtc/download.html','Monier-Williams 1899，Cologne Digital Sanskrit Lexicon。© 2014 The Sanskrit Library and Thomas Malten。依 XML 檔頭，另保留 XML 及結構索引，梵語轉 IAST，保留 L 編號。限非商業使用。'),
'nom':('sa','MW 詞幹推算','CC BY-NC-SA 3.0','https://github.com/sanskrit/data/tree/main/monier-williams','Sanskrit Data 的 MW 詞幹與性別，經 Vidyut 推算。未核實缺格、專名、複合詞或陰性衍生等特例，限非商業研究。'),
'ud':('gr','UD Perseus','CC BY-NC-SA 2.5','https://github.com/UniversalDependencies/UD_Ancient_Greek-Perseus','UD Ancient Greek Perseus contributors。擷取原文句、詞位、詞元及標記，含不同方言、時期，限非商業使用。')
}
PRIVATE=('mw','ud','nom')
def source_ids(research=False):
 return [k for k in S if (research or k not in PRIVATE) and dbfile(k,k in PRIVATE).exists()]
def access(key):
 return sqlite3.connect(dbfile(key,key in PRIVATE).as_uri()+'?mode=ro&immutable=1',uri=True)
def scan(ids):
 for id in ids:
  f=dbfile(id,id in PRIVATE);db=sqlite3.connect(f)
  db.execute('pragma temp_store=file')
  db.execute('drop table if exists catalog')
  db.execute('create table catalog (k text,h text,primary key(k,h)) without rowid')
  for table in ('head','form','ex'):
   cursor=db.execute('select distinct h from '+table)
   db.executemany('insert or ignore into catalog values(?,?)',((fold(h),h) for h, in cursor if h))
  db.execute('drop table if exists metrics')
  db.execute('create table metrics(label text,n integer)')
  for tbl in ('head','form','ex','kin','catalog'):
   n=db.execute('select count(*) from '+tbl).fetchone()[0];db.execute('insert into metrics values (?,?)',(tbl,n))
  db.execute('insert into metrics values ("paradigms",(select count(*) from (select distinct h from form)))')
  db.execute('insert into metrics values ("surfaces",(select count(distinct w) from form))')
  db.commit()
  print(id,dict(db.execute('select * from metrics')),flush=True);db.close()
if __name__=='__main__':scan(sys.argv[1:] or source_ids(True))

