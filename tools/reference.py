"""Editorial bridges. One spelling may have several dictionary entries."""
from core import *
LUND='https://adyates.com/wp-content/uploads/2025/09/lundquistyates2018morph.pdf#page='
WILLI='https://api.pageplace.de/preview/DT0400.9781108173834_A32163953/preview-9781108173834_A32163953.pdf#page=64'
SMY='https://grammars.alpheios.net/smyth/xhtml/body.1_div1.2_div2.10.html'
WH='https://en.wikisource.org/wiki/Sanskrit_Grammar_(Whitney)/Chapter_IX'
IE='https://iecor.clld.org/cognatesets/'
YT='https://www.youtube.com/watch?v=m-qr4a-m8CM&t='
# lemma G, lemma S, root, meaning, comparison, documentation, position in lecture
BR=[
('δίδωμι','dā','*deh₃-','給','δί-δω-μι、δί-δο-μεν 和 da-dā-mi、da-d-maḥ 的第一音節是重疊。從 ἔδωκα、adāt 比較沒有重疊的詞幹。梵語請選第 3 類 03.0010，另有其他同形根。',IE+'405',1303),
('τίθημι','dhā','*dʰeh₁-','放置','τί-θη-μι 和 da-dhā-mi 的第一個塞音都不送氣。從 ἔθηκα 和 adhāt 可辨出詞根首音 θ／dh。把弱幹 θε- 和 δο-、στα- 並讀，能看到古希臘語保留的三分對立。',WILLI,1351),
('ἵστημι','sthā','*steh₂-','使立、站立','比較 ἵ-στη-μι、ἵ-στα-μεν 及 ti-ṣṭh-a-ti。梵語現在式雖有重疊，按傳統列第 1 類。Attic ἔστησα 常帶受詞，ἔστην 讀作「我站定」。',WILLI,1337),
('φέρω','bhṛ','*bʰer-','攜帶','φερ-ο-μεν、φερ-ε-τε 顯示主題母音 ο／ε。梵語 √bhṛ 在 bharati 裡強化。拉丁 ferō 提供詞首旁證。οἴσω、ἤνεγκον 等補充詞幹不能直接歸入這一根。',LUND+'84',491),
('εἰμί','as','*h₁es-','是、存在','ἐσ-τί 和 as-ti 直接接人稱詞尾。比較早期 *es-mi 與 asmi，希臘語的 s 在 m 前消失，母音補償延長。1 複 ἐσμέν、smaḥ 呈現不同的類推結果。','https://edoc.ub.uni-muenchen.de/24098/1/Leppaenen_Ville.pdf#page=111',651),
('εἶμι','i','*h₁ey-','去','εἶ-μι、ἴ-μεν 和 e-mi、i-maḥ 都有完整級與零級的差異。Attic 直說式常指將來。這個讀法無法直接移植到梵語。','https://edoc.ub.uni-muenchen.de/24098/1/Leppaenen_Ville.pdf#page=111',663),
('οἶδα','vid','*weyd-','知道','完成式單數 οἶδα、veda 與複數 ἴσμεν、vidma 對照。單數可比較 *woid-，弱幹比較 *wid-。希臘語失去詞首 *w。梵語取 02.0059，吠陀語料作 √vid- 2。',IE+'2307',2093),
('ζεύγνυμι','yuj','*yewg-','套軛','名詞 ζυγόν、yugam 可用來確認詞根末輔音。ζεύγ-νυ-μι 加後綴，yu-na-j-mi 在詞根內插鼻音。同源詞也可用不同的現在式構造。','https://lrc.la.utexas.edu/lex/master/0785',1119),
('λείπω','ric','*leykʷ-','離開、留下','λείπω、λέλοιπα、ἔλιπον 對比 e 級、o 級、零級。梵語 ri-ṇa-k-ti 和拉丁語 linquō 另有鼻音。唇化的重建還要看拉丁語 qu。','https://ojs.srce.hr/fluminensia/article/download/21280/11477/78942#page=2',1896),
('φαίνω','bhā','*bʰeh₂-','發光、顯現','以 φαν- 解釋 *phan-yō → φαίνω、*e-phan-s-a → ἔφηνα 和 φανέω → φανῶ。希臘語的 -ν- 不宜直接搬到梵語。表面 φανῶ 也可能是 ἐφάνην 的虛擬式。','https://www.cambridge.org/core/journals/classical-quarterly/article/comparative-lens-on-meaning-etymology-and-phraseology/8BC1D4868E468BCD5BEAF8A12A3E466D',955),
('πατήρ','pitṛ','*ph₂tḗr','父親','主格 πατήρ、pitā 與屬格 πατρός、pituḥ 展現親屬名詞強弱詞幹。比較拉丁 pater、patris。重建屬格的元音有異說，梵語屬格經過改造。',LUND+'35',0),
('μήτηρ','mātṛ','*méh₂tēr','母親','比較 μήτηρ／μητρός、mātā／mātuḥ。兩語保留 r 詞幹。希臘語在強弱格間可見 -τηρ-／-τρ-，梵語弱格另有變化。',LUND+'35',0),
('θυγάτηρ','duhitṛ','*dʰugh₂tḗr','女兒','由 θυγάτηρ、θυγατρός 看 -τηρ-／-τρ-。梵語取 duhitā、duhituḥ。比較的單位是整個親屬名詞，內部構詞有爭議。',LUND+'35',0),
('ἄγω','aj','*h₂eǵ-','引導、驅趕','比較 ἄγει、吠陀語 ájati 及拉丁 agit。注意兩語顎音的不同反映，主題母音在詞根與人稱詞尾之間。',LUND+'84',491),
('λανθάνω','chid','','鼻音中綴','λα-ν-θ-άν-ω、ἔ-λαθ-ον、λέ-ληθ-ε 顯示現在詞幹特有的鼻音。和 chi-na-d-mi 比較插入的位置。兩詞的意思分別是「逃過注意」和「切斷」，只比較構詞。',SMY+'#s523',1027),
('λαμβάνω','chid','','鼻音中綴','λα-μ-β-άν-ω 的 μ 在雙唇音 β 前。ἔλαβον 留下 λαβ-。ἐλάμβανον 仍採現在詞幹，可見鼻音標記詞幹系統。',SMY+'#s523',980),
('δείκνυμι','su','','鼻音後綴','δείκ-νυ-μι 和 su-no-ti 都可比較帶鼻音的現在後綴。這是構詞對照，su 並非「顯示」的同源詞。',WH+'#697',1122),
('λύω','bhū','','主題變位','λύ-ο-μεν、λύ-ε-τε 與 bhav-ā-maḥ、bhav-a-tha 都能在詞尾前分出主題母音。兩者詞義不同。',SMY+'#s499',491),
('λόγος','deva','','主題名詞','第二變格陽性與梵語 a 詞幹陽性可以並排比較基本詞尾。梵語有八格，希臘語中的歷史合流和句法重疊應分開讀。',LUND+'8',0),
('δῶρον','phala','','中性主題名詞','比較雙數與複數的主格、賓格、呼格。兩語中性名詞三格常同形。',LUND+'7',0)]
CODES={'ad':'02.0001','bhā':'02.0046','hu':'03.0001','su':'05.0001','div':'04.0001','kṛ':'08.0010','cur':'10.0001','śru':'01.1092','tud':'06.0001','tan':'08.0001','dviṣ':'02.0003','rudh':'07.0001','krī':'09.0001','aj':'01.0262','dā':'03.0010','dhā':'03.0011','bhṛ':'01.1045','bhū':'01.0001','as':'02.0060','i':'02.0040','yuj':'07.0007','ric':'07.0004','vid':'02.0059','sthā':'01.1077','chid':'07.0003','gam':'01.1137'}
CATS=[
('Attic · 動詞','主題變位 λύω φέρω πέμπω|縮約動詞 τιμάω ποιέω δηλόω|重疊與無主題 δίδωμι τίθημι ἵστημι ἵημι|其他無主題 εἰμί εἶμι φημί δείκνυμι ζεύγνυμι|鼻音與詞根交替 λανθάνω λαμβάνω λείπω|不規則及補充 ἔρχομαι ὁράω λέγω οἶδα ἔχω|前綴複合 ἀποδίδωμι καταλείπω ἀνίστημι ἀπέρχομαι'),
('Attic · 變格','第一變格 χώρα τιμή θάλαττα νεανίας|第二變格 λόγος ἄνθρωπος δῶρον νεώς|第三變格 φύλαξ σῶμα πατήρ μήτηρ γένος ἀνήρ πόλις βασιλεύς ναῦς Ζεύς|形容詞與級 ἀγαθός καλός κακός μέγας πολύς σοφώτερος κρείττων|代名詞與冠詞 ὁ ἐγώ σύ αὐτός οὗτος ὅς τίς τις|數詞 εἷς δύο τρεῖς τέτταρες πέντε|分詞 λύων διδούς ὤν'),
('梵語 · 現在十類','1·bhū bhū bhṛ gam sthā|2·ad ad as i dviṣ vid|3·hu hu dā dhā|4·div div|5·su su śru|6·tud tud|7·rudh rudh yuj chid ric|8·tan tan kṛ|9·krī krī|10·cur cur|派生使役、願望、強意 bhū gam kṛ dā'),
('梵語 · 變格','a與ā詞幹 deva rāma phala latā senā|i與u詞幹 agni mati guru nadī vadhū|ṛ與輔音詞幹 pitṛ mātṛ duhitṛ rājān rājan nāman manas marut vāc|形容詞與級 sundara mahāt mahat śreyas śreṣṭha|代名詞 tad yad kim idam asmad yuṣmad|數詞 eka dvi tri catur pañcan|分詞 bhavat dadat gacchat'),
('比較 · 詞族','親屬名詞 πατήρ μήτηρ θυγάτηρ|喉音的反映 δίδωμι τίθημι ἵστημι|有無主題母音 φέρω εἰμί|完成、元音交替 οἶδα λείπω|原始印歐語 *bʰer- *deh₃- *h₁es- *weyd- *ph₂tḗr')]
def make():
 db=create('ed')
 for i,(g,s,p,gl,note,ref,t) in enumerate(BR):
  kin(db,p,g,s,'',gl,str(i))
  if p:head(db,p,'比較詞條',gl,note,ref)
 # Forms independently described in Lundquist & Yates (2018), §§2,4. Inflection in the WP layer is shown separately.
 for h,w,t,p in [('*h₁es-','*h₁ésmi','prs ind act 1 sg',70),('*h₁es-','*h₁ési','prs ind act 2 sg',70),('*h₁es-','*h₁ésti','prs ind act 3 sg',70),('*h₁es-','*h₁sénti','prs ind act 3 pl',72),('*ph₂tḗr','*ph₂tḗr','nom sg m',35),('*ph₂tḗr','*ph₂trés','gen sg m',35),('*ph₂tḗr','*ph₂trós','gen sg m',35),('*méh₂tēr','*méh₂tēr','nom sg f',35),('*dʰugh₂tḗr','*dʰugh₂tḗr','nom sg f',35),('*bʰer-','*bʰéreti','prs ind act 3 sg',84),('*h₂eǵ-','*h₂éǵeti','prs ind act 3 sg',84)]:form(db,h,w,t,'Lundquist & Yates · PDF '+str(p))
 finish(db)
if __name__=='__main__':make()

