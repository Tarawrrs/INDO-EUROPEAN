# 22 層線上版

線上版沿用 `site/` 的顯示與操作邏輯。查詢在瀏覽器的 Web Worker 內執行，從同一網域按需取得壓縮資料。查詢文字留在瀏覽器的網址片段及歷史紀錄。主機可看到一般連線資訊和所取用的分片路徑。分享包含查詢的連結會把相應文字交給收件人。

## 從公開發行包重建

使用 Python 3.11 以上，SQLite 支援 JSON、FTS5 和 fts5vocab，Node.js 22 以上。從 [v1.0.0 發行頁](https://github.com/Tarawrrs/INDO-EUROPEAN/releases/tag/v1.0.0) 取得 NC22 ZIP。以下在專案根目錄執行，第二個參數指定尚未建立的工作目錄。請在資料所在磁碟預留約 8 GiB 可用空間。

```sh
python3 web/rebuild.py ../INDO-EUROPEAN-NC22-v1.0.0.zip ../ie-web-build
python3 -m http.server 8897 --bind 127.0.0.1 --directory ../ie-web-build/dist
```

重建程式比對發行包 SHA-256，再從乾淨副本產生資料。網站目錄只有 `dist/`。所有資料都來自 NC22，Eulexis 及其衍生索引未納入。下載版的 `serve.py` 仍僅在電腦本機接受查詢。

## 如何核對

- `build.py` 依詞頭及詞形分別建立正向和反向索引，另編語料、篇章與拆詞片段。程式核對兩種索引的總數及所有語料筆數。
- `lex.py` 保存辭典原文與記錄 ID，從 SQLite FTS5 逐詞匯出欄位和位置供片語檢索。兩版的動詞、資料來源和覆蓋統計分開計算。預先整理常用的希梵對讀項目，以縮短第一次開表的等待。
- `site/roman.js` 先按 Mac Greek Polytonic 鍵位與區分大小寫的 Harvard–Kyoto 比對，再列較寬鬆的拼音。預覽在本機轉寫，候選須命中所選版本的索引。詞形、詞頭起首、動詞索引及自選並排都用相同的鍵位。查英文意義或引文仍保留原查詢。
- `site/english.js` 與 `site/languages.js` 負責繁中及英文介面，`?ui=en` 或 `?ui=zh` 優先於瀏覽器記憶的語言。切換時不重新查詢，保留輸入、已選格位與分頁。點「打字提示」可實際試查。
- `engine.js` 負責反查、候選排序、連音、變化表、例證、辭典全文、動詞索引及 PIE 關聯。全文結果優先列常用對譯，其他依記錄編號排列。與本機 SQLite 依相關性排列的順序可能有別，罕見同形詞的候選次序也可能不同。
- `audit.py` 逐一解壓所有分片，核對索引排序、每個來源的正反向筆數和辭典編號。
- `interface.cjs` 檢查雙語標籤、術語、縮寫、古希臘語導讀、兩欄簡義、同形多解切換、缺格、字體和原典分版，執行 `node web/interface.cjs` 可使用原始碼自測。也可以傳入建置完成的 `dist` 路徑。
- `test.cjs` 檢查檔案內容及查詢結果，本機測試包括 70 組英文鍵盤查詢、35 組詞形、來源隔離、辭典欄位統計、短語及例證。重建時自動執行，也可單獨重跑。

```sh
node web/test.cjs ../ie-web-build/dist ../ie-web-build/INDO-EUROPEAN-NC22/data/study/lookups.json
```

## 部署

使用 Cloudflare Workers Static Assets，只有靜態檔案。遞交前先在正確帳號下確認專案名稱。從新的工作目錄執行以下檢查，確認後使用同一條指令移除 `--dry-run` 即可部署。更新發行包時須一併更新校驗碼、檢查數值、分片快取版本及[各來源聲明](../RIGHTS.md)。

```sh
npx wrangler@4.172.1 deploy --assets ./dist --name indo-european --compatibility-date 2026-05-01 --dry-run
```

瀏覽器需支援 Web Workers、DecompressionStream 和現代 JavaScript。不同版本共用部分分片，網站整體受 NC22 各層的授權限制。選擇 19 層只會改變顯示與檢索範圍。若要單獨散布 19 層資料，請使用 Base19 發行包。

## 詞源與構詞對照驗收

`site/atlas.js` 的定位碼 Y、L、S、W 分別對應 Lundquist & Yates 的 PDF 頁次、UT Austin IELEX 的詞族號、Smyth 和 Whitney 的文法節號。IE-CoR 的原拼和轉引書目依 Lexibank v1.2.1 的 forms 和 cognatesets 記錄。每次改資料應核對等級、同形詞和跨期查表對應。組件按相同詞頭去重，保留重複來源和異說。形態分析與原始辭典沿用 NC22，對照索引在顯示層共用，不修改發行包中的 SQLite。

```sh
python3 tools/lineages.py ../ie-web-build/INDO-EUROPEAN-NC22/data/open > site/families.js
python3 web/build.py ../ie-web-build finish
node web/interface.cjs ../ie-web-build/dist
node web/comparisons.cjs ../ie-web-build/dist COMPARISONS.md
```

最後一步分別讀取兩版的實際資料，檢查每對的雙向入口、來源、PIE 標目、同形根防誤接和雙側形態覆蓋。Markdown 說明取自 `web/comparison-intro.md`。調整詞對後請同步檢查說明數字與測試基準。

## 先顯示候選，再開表

用 [計時模式](https://indo-european.ex-libris.workers.dev/?ui=zh&timing=1) 打開詞形對讀，送出查詢後可在頁尾讀到毫秒數。從送出表單開始，以結果更新後第二次 requestAnimationFrame 近似畫面出現的時間。多詞頭查詢先計到候選，點詞頭時另起一次，計到變化表出現。這不包含讀者挑選時間，也不等於首次開站耗時。計時留在頁面上，不上傳。

可移植到其他查詢工具的做法如下。

1. 先畫出依賴關係。詞頭、簡義與能區分候選的分析先回傳。同一詞頭的多個人稱仍共用一張表。拆詞與原文例句等到使用者需要時才查。短語和無命中時保留完整查詢。
2. 把獨立工作併行。選定詞頭後，兩語同時讀取。核對所選根號後才顯示對照。查詢序號防止舊回覆蓋過新結果。回到選單可重用同一查詢的 Promise，版本和輸入語言都是快取鍵。
3. 已排序的大索引先以二分搜尋定位分片，再定位分片內的第一列，只讀到不再匹配為止。Web Worker 負責解壓、還原拼法與排序，避免長時間佔用介面主執行緒。
4. 用 web/quick.cjs 在建站時跑正式查詢器，輸出常用詞和代表形。字表取自 DCC 詞頭與不定過去主要形、梵語核心詞根與現在例形、詞頭異拼、教材及驗收例詞。每次開啟只在背景載入當前版本的精簡包。尚未下載、下載失敗或罕見詞都走完整分片索引。不要從使用者輸入紀錄建表。
5. 測試要分冷啟動、已開站的首次查詞與重查。分開報告候選時間、開表時間和資料請求數。查相同的詞，也要測快取以外的詞。不要把已在記憶體的候選時間當成所有查詢的速度。

## 詞根異拼核對

`python3 tools/rootaudit.py ../ie-web-build/INDO-EUROPEAN-NC22/data` 按 2,229 個不同根號比對辭典詞頭。1,797 種拼法中有跨類別、跨義項的情況。逐根號計，1,926 筆在 MW 有同拼詞頭，1,093 筆在 DCS 有同拼詞頭。這兩欄可能重疊，也不判定是否同義。

非商業版另查詞尾 ch／cch 及第十類末尾 i 的差異，要求 MW 動詞類和現在式例形同時吻合。85 個根號有此類線索。只有 7 種單一根號的 ch／cch 異拼設為查詢別名，其他保留候選及 L 號。基礎版只有開放資料支持的 2 種查詞別名，不帶入 MW 的記錄。舊有 prach 導讀另保留 Whitney 的個別說明。判斷範圍只及上述規則，未全面校勘其他音變、詞義或印刷異文。

重建與回歸測試沿用上節指令。web/comparisons.cjs 會核對兩個版本的選單、別名、級別、延後讀取前後的詞形與書證，以及舊有的比較資料。
