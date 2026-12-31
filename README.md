# INDO-EUROPEAN · 古希臘語與梵語比較形態學

從課文裡的一個詞形出發，查它的詞頭、義項與變化表，再並排讀另一種語言的對應形式。希臘語主表以 Attic 為先，梵語以古典梵語為先，另列吠陀語等時期的材料。繁體中文導讀保留英文文法術語、希臘文重音、IAST 和天城文。

**[下載完整本機版](https://github.com/Tarawrrs/INDO-EUROPEAN/releases/latest)** · [資料來源與授權](data/legal/NOTICE.md) · [查詞測試](data/open/lookups.json)

[各辭典授權與大型資料下載方式](RIGHTS.md)

## 開始使用

1. 從 Releases 下載名稱以 `INDO-EUROPEAN-Base19-v` 開頭的 ZIP。解壓縮後約需 3.2 GiB。GitHub 自動產生的 Source code 和一般 git clone 只有程式與統計，沒有大型 SQLite 資料庫。
2. 使用 Python 3.10 以上，SQLite 須支援 FTS5 及 JSON。無須另裝 Python 套件。macOS 可以雙擊「開啟公開候選版.command」。也可以在含有 `serve.py` 的目錄執行下列指令。Windows 可將 `python3` 改為 `py -3`。
3. 保留終端機視窗。若瀏覽器未自動開啟，請開啟終端機顯示的網址。按 Ctrl+C 關閉服務。

```sh
python3 serve.py --public-only --port 8794 --open
```

查詢服務只監聽本機，查詞無須連網或 API 金鑰。點選外部書證才會開啟來源網站。根目錄的 `index.html` 為離線驗收報告。開發者可將完整下載包內的 `data/open/*.db` 和 `data/open/*.lex` 複製到相同版本的原始碼目錄下對應位置，再執行上述指令。

## 試讀

| 輸入 | 可以觀察的內容 |
| --- | --- |
| ἔλαβον | 回查 λαμβάνω、辨認第一人稱單數及第三人稱複數，對讀六大主要形和 LSJ 原文 |
| δίδομεν | 比較 δίδωμι 和 √dā 的重疊現在式，從第一人稱複數看 dadmaḥ |
| ददाति 或 dadāti | 查看梵語第三類 03.0010，再讀傳統詞尾組與人稱標記 |
| πατρός | 比較 πατήρ 和 pitṛ 的屬格，檢視兩種語言如何分配格的用法 |
| lat、let、lot | 對讀 laṭ、leṭ、loṭ 和例詞 patati、patāti、patatu |
| give | 切到辭典全文搜尋，比對希、梵兩書的英文釋義和引文 |
| *h₁es- | 觀察重建詞根、屈折形式和不同語支的反映 |

## 收錄範圍

本版有 19 個資料來源，含 LSJ（117,214 筆）、DCS（180,279 筆）、2,229 筆梵語根號及 79 個文法術語對照項。各書的記錄數含同拼條目。研究版的 Monier-Williams 科隆電子版未包含在下載包。

「資料與覆蓋」可按書目、欄位與缺項抽查。語料例證、規則推算、跨期形式與待考重建各有標示。並排有時只表示構詞法或句法功能相近。閱讀歷史語言學分析時請核對各項證據。

字典、語料、字型與其他第三方資料保留各自授權、署名及隨附檔案，詳見 [NOTICE](data/legal/NOTICE.md)。Sanskrit Heritage 的原始 XML 與轉換工具一併附在 `data/legal/`。


**Sanskrit Heritage © Gérard Huet 1994–2026**　此資源與使用依 [LGPLLR](data/legal/LGPLLR.pdf) 提供。可為自身使用修改本套件及針對這些修改進行逆向除錯。可讀 XML、轉換程式與替換方法隨附。
