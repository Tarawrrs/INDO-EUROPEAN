# 下載與再利用

本專案是免費的語文學習工具。選擇版本時請以實際用途為準。以下是依採用的資料版本整理的使用說明，無法代替個別法律意見。資料檔的作者、修改內容及附件詳見各自下載包內的 `data/legal/NOTICE.md`。原典、電子轉錄、形態表及語料標註可能有不同權利人。

| 資料 | 依據 | 本專案的處理 |
|---|---|---|
| LSJ（Logeion） | [CC BY-SA 4.0](https://github.com/helmadik/LSJLogeion/blob/master/LICENSE.md) | 保留原始署名與連結，詞條及衍生檢索資料沿用同版授權 |
| DCS 詞庫與原文 | [本次採用的 CoNLL-U 目錄，CC BY 4.0](https://github.com/OliverHellwig/sanskrit/blob/8aeed5a1343d0e48b64eb32af8c00e8c6eb29359/dcs/data/conllu/readme.md) | 註明 Oliver Hellwig、採用版本、轉寫與拆分。授權判斷限此目錄 |
| 英語 Wiktionary 與 Kaikki | [Wiktionary 授權說明](https://en.wiktionary.org/wiki/Wiktionary:Copyrights) | 採 CC BY-SA 4.0 文字條款，保留來源及回查路徑。單頁引入的第三方內容可能另有例外，未逐頁審定 |
| DCC 核心詞與主要形 | [CC BY-SA 3.0](https://dcc.dickinson.edu/vocab/core-vocabulary) | 標識 DCC 與 DCO 譯者團隊、轉繁與重編。LTRG 的 MIT 聲明另附 |
| Sanskrit Heritage | [SL morph 原站](https://sanskrit.uohyd.ac.in/SKT/xml.html) · [LGPLLR §4](data/legal/LGPLLR.pdf) | 隨附原 XML、DTD、可讀轉換程式和替換步驟。可為自用修改套件和逆向除錯 |
| Cologne Monier-Williams 與名詞層 | [電子版檔頭](https://raw.githubusercontent.com/sanskrit-lexicon/csl-orig/main/v02/mw/mwheader.xml) · [名詞來源](https://github.com/sanskrit/data/blob/main/monier-williams/LICENSE) · [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/legalcode.en) | 僅限非商業使用。表列每筆 L 號，轉製資料和原始檔頭隨 NC22 版單獨保留。禁止將這些資料改標成允許商用的條款 |
| UD Ancient Greek Perseus | [樹庫說明](https://universaldependencies.org/treebanks/grc_perseus/index.html) · [CC BY-NC-SA 2.5](https://creativecommons.org/licenses/by-nc-sa/2.5/legalcode.en) | 僅 NC22 版。此語料的限制與 LSJ 不同，原作者和條款隨附 |
| Eulexis 的 analyses_gr.txt | [資料說明](https://github.com/PhVerkerk/Eulexis_off_line/blob/0da9fba1123ea991401abfb49ea0631ea3958879/Eulexis_data/NOTES.md) · [來源沿革](https://outils.biblissima.fr/fr/eulexis/doc/class_lemmat.html) | 未能確認第三方 Diogenes 形態清單的再散布許可。兩包皆不含此資料庫及其衍生主要形 |

各資料層保留原授權。舉例來說，使用單獨的 DCS 詞庫仍適用該詞庫的 BY 條款。NC22 包含限非商業使用的資料，在介面上切回 19 層仍會保有這些檔案。若不需要 NC 資料，請選 Base19。Base19 仍須遵守署名、相同方式分享等義務，未逐條保證一切商業使用均符合授權。

依 [Creative Commons 對非商業用途的說明](https://creativecommons.org/faq/#does-my-use-violate-the-noncommercial-clause-of-the-licenses)，要看實際目的是否主要指向商業利益或金錢報酬。即使免費，若要用於推廣商品、商業服務、接案或廣告，應先重新核對，必要時向權利人取得許可。公開下載和自行再利用是兩項不同的判斷。

## 為什麼資料庫放在 Releases

[GitHub 一般 Git 物件有 100 MiB 檔案上限](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)。本專案保留可以直接比對版本的程式碼與權利聲明，將查詢用的大型資料表壓縮後放在 [Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)。每個附件小於 2 GiB。

下載一個 ZIP 即可，無須安裝 Git LFS。可另下載同次發行的 SHA256SUMS.txt，將 `shasum -a 256 檔名.zip` 或 Windows PowerShell 的 `Get-FileHash 檔名.zip` 結果與相應列對照。別將兩個 ZIP 解出到同一目錄。
