---
name: "古希臘語・梵語比較形態學"
description: "以雙欄詞條、變化表與原典對讀古希臘語和梵語。"
colors:
  paper: "#fff"
  ink: "#162534"
  ink-2: "#354c64"
  dim: "#50677d"
  hair: "#dce6f0"
  rule: "#c8d7e6"
  wash: "#f1f6fb"
  accent: "#1d5da0"
  accent-deep: "#103e70"
  accent-mid: "#7295b8"
  accent-soft: "#e8f3ff"
  ochre: "#854c00"
  ochre-line: "#a76805"
  ochre-soft: "#fff7de"
  picked: "#d9ebff"
  cell-ink: "#134d8c"
  focus-cell: "#0b385e"
  focus-search: "#9ac5f1"
  relation: "#f4f8fc"
  warning: "#8E2C1A"
  warning-soft: "#F9ECEA"
typography:
  display:
    fontFamily: "Gentium, Nagari, \"Songti TC\", \"Noto Serif TC\", \"PMingLiU\", Georgia, serif"
    fontSize: "clamp(48px, 4.8vw, 68px)"
    fontWeight: 400
    lineHeight: 1.18
  display-mobile:
    fontFamily: "Gentium, Nagari, \"Songti TC\", \"Noto Serif TC\", \"PMingLiU\", Georgia, serif"
    fontSize: "clamp(29px, 8.8vw, 46px)"
    fontWeight: 400
    lineHeight: 1.26
  gloss:
    fontFamily: "Philology, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Nagari, system-ui, \"PingFang TC\", \"Noto Sans TC\", \"Microsoft JhengHei\", sans-serif"
    fontSize: "clamp(20px, 1.65vw, 25px)"
    fontWeight: 500
    lineHeight: 1.45
  headline:
    fontFamily: "Philology, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Nagari, system-ui, \"PingFang TC\", \"Noto Sans TC\", \"Microsoft JhengHei\", sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "Philology, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Nagari, system-ui, \"PingFang TC\", \"Noto Sans TC\", \"Microsoft JhengHei\", sans-serif"
    fontSize: "21px"
    fontWeight: 600
    lineHeight: 1.3
  query:
    fontFamily: "Gentium, Nagari, \"Songti TC\", \"Noto Serif TC\", \"PMingLiU\", Georgia, serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1.3
  form:
    fontFamily: "Gentium, Nagari, \"Songti TC\", \"Noto Serif TC\", \"PMingLiU\", Georgia, serif"
    fontSize: "25px"
    fontWeight: 400
    lineHeight: 1.35
  source:
    fontFamily: "Gentium, Nagari, \"Songti TC\", \"Noto Serif TC\", \"PMingLiU\", Georgia, serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.82
  body:
    fontFamily: "Philology, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Nagari, system-ui, \"PingFang TC\", \"Noto Sans TC\", \"Microsoft JhengHei\", sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.68
  label:
    fontFamily: "Philology, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Nagari, system-ui, \"PingFang TC\", \"Noto Sans TC\", \"Microsoft JhengHei\", sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.6
  mono:
    fontFamily: "ui-monospace, \"SF Mono\", Menlo, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.6
  primary:
    fontFamily: "Philology, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Nagari, system-ui, \"PingFang TC\", \"Noto Sans TC\", \"Microsoft JhengHei\", sans-serif"
    fontSize: "14.5px"
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: "0.04em"
  linkword:
    fontFamily: "Gentium, Nagari, \"Songti TC\", \"Noto Serif TC\", \"PMingLiU\", Georgia, serif"
    fontSize: "19.5px"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  cell: "0px"
  badge: "2px"
  control: "3px"
  dialog: "4px"
  search: "7px"
spacing:
  gutter: "clamp(16px, 4vw, 64px)"
  spread: "38px"
  spread-compact: "28px"
  spread-mobile: "20px"
components:
  navigation:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  navigation-current:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.accent}"
  finder:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.query}"
    rounded: "{rounded.search}"
    height: "62px"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper}"
    typography: "{typography.primary}"
    rounded: "{rounded.control}"
    padding: "7px 18px"
  button-primary-hover:
    backgroundColor: "{colors.accent-deep}"
    textColor: "{colors.paper}"
  button-mini:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.control}"
    padding: "4px 10px"
  button-mini-hover:
    backgroundColor: "{colors.wash}"
    textColor: "{colors.accent-deep}"
  button-mini-chosen:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.accent-deep}"
  button-reading:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.accent}"
    rounded: "{rounded.control}"
    padding: "6px 14px"
  button-reading-selected:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper}"
  button-return:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "6px 13px"
  linkword:
    textColor: "{colors.accent}"
    typography: "{typography.linkword}"
    rounded: "{rounded.cell}"
    padding: "1px 0"
  paired-word:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.display}"
  reading-gloss:
    textColor: "{colors.ink}"
    typography: "{typography.gloss}"
  relation:
    backgroundColor: "{colors.relation}"
    textColor: "{colors.ink-2}"
    padding: "11px 18px"
  matrix-tools:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink-2}"
    rounded: "{rounded.control}"
    padding: "4px 7px"
  matrix:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.form}"
    rounded: "{rounded.cell}"
    padding: "9px 4px"
  matrix-picked:
    backgroundColor: "{colors.picked}"
    textColor: "{colors.cell-ink}"
  matrix-related:
    backgroundColor: "{colors.accent-soft}"
    textColor: "{colors.cell-ink}"
  matrix-functional:
    backgroundColor: "{colors.ochre-soft}"
    textColor: "{colors.ochre}"
  book-text:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.source}"
---

# Design System: 古希臘語・梵語比較形態學

## Overview

**Creative North Star: "雙欄對讀辭典"**

讀者打開一個詞條，先看到兩個大字詞形和各自的簡義。以 δίδομεν 與 dadmaḥ 為例，左欄寫「給、給予、交付」，右欄寫「給、交付」。兩欄各有自己的語法分析、詞頭和查證入口。

兩欄共用一條中線。視線往下移，先遇到說明兩語關係的橫列，再進入各自的變化表。白底、細線和靠近詞形的藍色連結，讓讀者能沿同一欄查原典，也能橫向比讀同一格。

**Key Characteristics:**

- 詞形領讀，每一語都有自己的簡義。
- 雙欄共用基準線，變化表各自保留原有的格位。
- 以字重、框線和文字圖例區分選取與對應。

## Colors

白底配深墨色正文，冷藍色引導查詢與移格，赭色提醒讀者留意對應條件。

### Primary

- **辭典藍**（#1d5da0）用於兩語連結、查詢按鈕、表頂線及選格框。滑過主要按鈕時加深至 #103e70。
- **選格藍**（#d9ebff）襯托主動選取的粗體詞形。對側直接對應格用淡藍（#e8f3ff），兩者共用深藍字（#134d8c）。

### Secondary

- **赭色**（#854c00）標記功能對應與構詞平行。功能對應格另用淡黃底（#fff7de）及赭色虛框（#a76805）。
- **磚紅**（#8E2C1A）提示需留意的狀態，例如同拼異根時暫停原詞族判定。

### Neutral

- **墨色**（#162534）用於詞形與正文。說明用灰藍（#354c64），出處和圖例用較淡的灰藍（#50677d）。
- **紙白**（#fff）鋪滿頁面。查詢帶與表頭用淺藍灰（#f1f6fb），對照說明用更淺的底色（#f4f8fc）。細分隔線用 #dce6f0，欄線和表格橫線用 #c8d7e6。

### Named Rules

**The Shared Ink Rule.** 兩語沿用同一套墨色與連結藍。用語言名稱和詞形辨認欄位，用框線與字重辨認格位狀態。

## Typography

詞頭與變化表以 Gentium 排多調希臘文和 IAST。簡義和標籤中的 IAST（如 preraṇe、Pāṇini）整詞沿用介面字體，包含附加符號。Philology 是 Gentium 的別名，只在介面提供希臘字母與上下標。Nagari 限用於天城文及相關符號。中文襯線字依序回退至 Songti TC、Noto Serif TC、PMingLiU。介面採系統無襯線字，中文可用 PingFang TC、Noto Sans TC 或 Microsoft JhengHei。識別碼使用 ui-monospace、SF Mono、Menlo。

### Hierarchy

- **詞形與簡義**　詞形採常規字重（400，48–68px，行高 1.18），簡義略重（500，20–25px，行高 1.45）。兩者在寬螢幕共用基線。天城文與轉寫並列時，天城文用主字的 0.6 倍，窄螢幕另起一行並放大至 0.8 倍。
- **頁標與表題**　索引頁標採無襯線字（700，32px，行高 1.3），表題中的語言名稱採無襯線字（600，21px，行高 1.3），旁列藍色詞頭（26px）。
- **查詢與表格**　輸入詞形（30px）稍大於表內詞形（25px，行高 1.35）。異形另起一行，縮至主字的 0.83 倍。
- **正文與註解**　介面正文採 16px、行高 1.68，補充說明採 13.5px、行高 1.6。原典採 20px、行高 1.82，正文行寬上限 84ch。

## Layout

內容區置中，最寬 1192px。兩邊留白隨視窗調整（16px 至 64px，基準 4vw）。詞條與變化表共用兩個等寬欄位，欄距 38px。只有單語時，完整範式最寬 880px。詞形、簡義和分析之間留小間隔，完整段落以橫線和較大的上下留白分組。

| 視窗寬度上限 | 版面調整 |
| --- | --- |
| 1140px | 頁邊改為 24px，欄距 28px，表內詞形縮至 22px。 |
| 1020px、1010px | 先收起原典側目錄，再將主導覽收進雙欄目錄。 |
| 950px | 辭典與索引搜尋列分行，書目改為單欄。 |
| 860px | 變化表改為上下排列，查詢語言在前，兩表相隔 30px。頂部詞條仍並排。 |
| 840px | 原典字級降至 18.5px，行高 1.78。 |
| 700px | 頁邊 16px，欄距 20px。兩語以子網格對齊詞形、簡義與分析。詞形為 29–46px，簡義為 17px。展開出處時占滿兩欄。每份變化表上方的來源與範式選單各占一行，高度至少 40px，間距 5px。 |
| 640px | 六大主要形的獨立摘要改為兩欄，原典工具列縮短。 |
| 420px、360px | 頁邊依序縮至 13px、10px。最窄版簡義為 16px。 |

短索引表可將標籤移到數值上方。六欄動詞索引保留首欄，讓其餘各欄在表內橫向捲動。

## Elevation & Depth

詞條、表格與原典共用白色頁面。原典工具列固定在頂端，底部一條細線標示邊界。設定、打字預覽、窄版目錄和對話框浮在內容上方。

### Shadow Vocabulary

- 設定面板（`0 5px 26px #19395829`）、打字預覽（`0 6px 22px #16364d24`）和窄版目錄（`0 8px 26px #122d492b`）各自靠近觸發控制項。
- 對話框（`0 24px 60px rgba(23, 22, 20, 0.18)`）搭配半透明遮罩（`rgba(23, 22, 20, 0.38)`）。

## Shapes

表格以直角和橫線區分資料列，表頂線 2px，列線 1px。標記用 2px 圓角，按鈕與選單用 3px，對話框用 4px。桌機查詢框外緣為 7px，輸入區與提交按鈕在接合處保持直角。

## Components

### 導覽與查詢

書標是一棵詞源樹。赭色星號代表重建形式，藍色枝條向下分岔。中英書名採無襯線字，桌面字級 21px。桌面圖示寬 36px，手機 28px，480px 以下用短書名，連結保留完整的可讀名稱。分頁圖示與頁首共用 SVG。

七個分頁共用頁首，當前分頁用藍字和 3px 底線。桌機查詢列高 62px，左側選查法與語言，中段輸入詞形，右側提供打字提示和查詢。手機將選單移至輸入列下方，上排高 50px，圖示按鈕保留可讀名稱。

主要按鈕用藍底白字，標準內距為上下 7px、左右 18px。次要按鈕採透明底與細框，內距為上下 4px、左右 10px，滑過時加淺藍灰底。停用按鈕降至 40% 不透明度。鍵盤焦點一般用 2px 藍色外框，向外偏移 3px。桌機查詢整組聚焦時另有 3px 淺藍外框。

### 雙欄詞條與讀法

每欄依序呈現詞形、簡義、語法分析、詞頭與辭典入口，詳細出處可展開。出處、對照說明和表下補充資料使用同款折角，收合時朝下，展開時朝上。簡義過長時，正文保留節錄，出處提供完整文字。查無簡義時顯示「尚無簡義，請查閱原典」。

同形異解的讀法按鈕列在詞條下方。每個按鈕至少高 40px，未選時白底藍字，選定時藍底白字並同步更新 `aria-pressed`。對照說明另占一行，在此標明同源、構詞平行或自選對照的依據。

### 變化表與原典

表頭下方的詞形按鈕占滿儲存格，桌機至少高 58px，手機至少高 52px。方向鍵移動焦點，深藍焦點框（3px，內縮 4px）與選格框（2px，內縮 2px）彼此獨立。允許動態效果時，選中與直接對應格用 240ms 的底色和框線變化提示位置。

表下注明來源與圖例，再展開所選詞形的構詞和原文。窄版將另一語的配對詞形放在分析段落內，以「看梵語全表」或「看古希臘語全表」標明目的地。原典採全寬閱讀區，固定工具列保留回到所選格的入口。

## Do's and Don'ts

### Do:

- **Do** 在兩欄各自顯示簡義和出處，並以 δίδομεν 和 dadmaḥ 核對兩欄的文字。
- **Do** 讓已選格用粗體及 2px 藍色實線，直接對應格保留常規字重，功能對應格加上文字和 2px 赭色虛線。
- **Do** 在 700px 以下仍並排顯示兩語的詞形與簡義，讓兩份完整變化表上下排列。

### Don't:

- **Don't** 把鄰欄或祖根的釋義填入缺少簡義的欄位。
- **Don't** 將「無獨立形」和「資料未收」合併為同一種空格。
- **Don't** 用選格底色取代鍵盤焦點的 3px 深藍框。
