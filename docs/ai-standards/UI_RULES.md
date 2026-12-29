# UI_RULES：介面、Tokens、字級、RWD

第二層｜做 UI、樣式、版面時才讀，可只讀需要的章。規則編號與章節編號全套共用，拆檔後不重編。等級與來源標記見 `MASTER_RULES.md` 第 0 章。

## 1. UI／UX 一致性

### 強制

| 編號 | 執行標準 | 驗收條件 | 來源 |
|---|---|---|---|
| UI-M1 | 同功能、同層級的元件共用同一個 class 或元件，不得每頁各寫一份 | 新增元件前先搜尋既有元件；回報寫明「沿用 X」或「找不到可沿用的，新增 Y」 | 紀錄 |
| UI-M2 | 能點的東西必須有外框、底色、底線或圖示；純文字只用來顯示資訊 | 逐一檢查本次改到的可點元素，不靠 hover 也能看出可以點 | 紀錄 |
| UI-M3 | 互動元件具備 default、hover、focus-visible、disabled 四種狀態；會等待的操作另有 loading | 四種狀態各有截圖或逐一操作過；送出中不能重複觸發 | 紀錄 |
| UI-M4 | 選取狀態不能只靠淡色差異，至少同時改變「底色、邊框粗細、圖示、字重」其中兩項 | 截圖轉灰階後仍分得出選取與未選取 | 紀錄 |
| UI-M5 | 文字對比：一般文字至少 4.5:1；24px 以上，或 18.66px 以上粗體，至少 3:1 | 用工具量測，每個主題（淺色、深色、各主題色）都要量 | 標準 |
| UI-M6 | 有資料的畫面要處理空白、載入、錯誤、資料過多四種情況 | 各操作一次；錯誤訊息寫出原因和下一步，不只寫「發生錯誤」 | 新訂 |
| UI-M7 | 刪除等破壞性操作要能復原，或先確認；無法復原的一定先確認 | 實際刪除並復原一次，資料完全相同；復原提示停留時間足夠操作（過往採用 5 秒） | 紀錄 |
| UI-M8 | 未知的資料顯示「未知」或留空，不得當成 0 或自動填預設值 | 測試一筆缺欄位資料，統計數字不受影響 | 紀錄 |
| UI-M9 | 支援 `prefers-reduced-motion: reduce`，關閉位移與循環動畫 | 模擬該設定後，功能仍可完整使用 | 標準 |

### 建議

| 編號 | 執行標準 | 來源 |
|---|---|---|
| UI-S2 | 第一次進站先看到引導或空白狀態，不直接顯示他人或範例結果 | 紀錄 |
| UI-S3 | 工具頁第一屏直接出現可操作區，標語不超過一行 | 紀錄 |
| UI-S4 | 表單先用按鈕或選單取代打字，不合法的選項不可選（例如 2 月 31 日） | 紀錄 |
| UI-S5 | 視覺方向未定時，依 `DESIGN_RESEARCH.md` 研究後提供 2–3 個單頁方向圖，選定後才套用全站；方向已確認就不再重問 | 紀錄 |
| UI-S6 | 介面文字用繁體中文台灣用語；同一動作全站用同一個詞 | 紀錄 |

### 專案自訂

- UI-P1 風格關鍵字與「不要的風格」
- UI-P2 動畫與進階視覺工具；同一用途只用一套（TS-M4），不同用途可以搭配
- UI-P3 是否支援深色模式
- UI-P4 專案美術定位，以及與預設研究比例不同的地方（見 `DESIGN_RESEARCH.md`）

---

## 2. Design Tokens 與元件共用

### 強制

| 編號 | 執行標準 | 驗收條件 | 來源 |
|---|---|---|---|
| TK-M1 | 顏色、字級（含行高、字重、字距）、圓角、陰影、z-index、動態時間集中在一個 token 來源（`tokens.css` 或單檔專案的 `:root`） | 全專案只有一處定義；重複定義 0 個 | 紀錄 |
| TK-M2 | **本次新增或修改的程式碼**不得直接寫色碼、字級、圓角數值，一律用 `var(--…)` | 執行 2.1 檢查指令；每筆結果都已修正或說明例外 | 紀錄 |
| TK-M3 | 需要新數值時，先找最接近的既有 token；確定不夠用才新增，並寫用途註解 | 回報列出新增的 token 與原因；沒有就寫「無」 | 紀錄 |
| TK-M4 | 命名用用途，不用外觀（`--color-danger`，不是 `--red`） | 新增的 token 沒有以色名命名；底層色票除外 | 新訂 |
| TK-M5 | 不得引用沒有定義的變數 | 檢查結果 0 個 | 紀錄 |
| TK-M6 | 修改共用 token 或共用元件前，先搜尋所有使用處 | 回報列出受影響頁面；每種版型至少一頁有前後截圖 | 紀錄 |

### 建議

- TK-S1 專案自備 design lint 腳本，放進 CI。
- TK-S2 `!important` 只用於覆寫第三方樣式，並加註解。
- TK-S3 JS、SVG、Canvas 內的顏色也從 token 讀取。
- TK-S4 同一組文字只在最外層設定顏色 transition，內層繼承；巢狀 transition 會造成閃爍。

### 專案自訂

- TK-P1 token 檔案位置
- TK-P2 額外禁止的寫法。過往有專案禁止 `position:absolute`，這是單一專案的決定，不是通用規則

### 2.1 檢查指令（只看本次新增的行）

```bash
git diff -U0 origin/main...HEAD -- '*.css' '*.scss' '*.html' '*.jsx' '*.tsx' ':(exclude)*tokens*' \
  | grep -E '^\+[^+]' | grep -vE '^\+[[:space:]]*--' \
  | grep -nE '#[0-9a-fA-F]{3,8}([^0-9a-zA-Z_-]|$)|rgba?\(|hsla?\(|font-size:[[:space:]]*[0-9.]|border-radius:[[:space:]]*[1-9.]|!important'
```

先 commit 再執行。沒有輸出就是通過。頁內連結（`#abc`）和 `border-radius:50%` 可能誤判，人工確認即可。

---

## 3. 字級、間距、圓角、色彩

下列數值供**新專案**當起點。既有專案沿用自己的數值；使用者提供明確設計稿時，以設計稿為準。

### 強制

| 編號 | 執行標準 | 驗收條件 | 來源 |
|---|---|---|---|
| VS-M1 | 主要字級預設最多 7 個語意層級，全部由 Typography Tokens 管理；桌機與手機數值可以不同，但對應同一層級 | 每個字級都對應一個 token；沒有為單一元件微調而新增的相近字級；例外已照 3.1 登記 | 使用者決定 |
| VS-M2 | 內文至少 16px，次要文字至少 13px，標籤至少 12px；純裝飾且 `aria-hidden` 的字除外 | 4.3 檢查腳本 `smallText` 為 0 或都有說明；遊戲介面與圖表可依 3.1 登記例外，但要實際確認讀得清楚 | 紀錄（內文、次要）、新訂（標籤） |
| VS-M3 | 同層級區塊、卡片、表單的間距相同，只用間距級距內的數值 | 本次改動沒有無理由的零碎值；光學對齊等例外已註解 | 紀錄 |
| VS-M4 | 同一種元件只有一種圓角；巢狀時內層圓角 ≤ 外層 | 同頁的按鈕、輸入框、下拉選單並排截圖檢查 | 紀錄 |
| VS-M5 | 狀態色（成功、警告、錯誤、選取）固定用途，不拿來裝飾，也不能只靠顏色傳達 | 每種狀態同時有文字或圖示 | 紀錄（用途）、標準（不只靠顏色） |
| VS-M6 | 明確宣告支援的色彩模式：只做淺色就寫 `color-scheme: light` | 手機切到深色模式後開啟，畫面符合專案設定 | 紀錄 |

### 3.1 字級例外

可以例外：特殊品牌標題、大型數據顯示、遊戲介面、海報式視覺、特殊圖表與資訊呈現、使用者提供的明確設計稿。

- 例外也要做成 token，以用途命名，例如 `--fs-x-score`，不得直接寫在元件裡。
- 在 token 旁註解「用途、使用位置」，不需要另外徵求同意。
- 新增前先確認現有層級與例外都不適用；同一用途只能有一個例外字級。
- 改版時順便移除已經沒有使用的例外。

### 建議：預設級距

| 類別 | 數值 |
|---|---|
| 字級 | 主標 32（手機 26）、區塊標題 22、卡片標題 18、內文 16、次要 14、標籤 12 |
| 行高 | 標題 1.25–1.35、中文內文 1.6–1.75、按鈕 1.2 |
| 字重 | 400、600，需要強調時加 800 |
| 間距 | 4、8、12、16、24、40、64 |
| 圓角 | 小物件 6、面板與輸入框 12、膠囊 999 |
| 控制項高度 | 大 54、中 44、小 34（只用於桌機密集列，手機升為 44） |
| 焦點框 | 2px 實線、外移 2px |
| disabled | 透明度 0.45，並使用真正的 `disabled` 或 `aria-disabled` |

字級、間距、圓角取自過往一個專案的規範；控制項高度、焦點框與 disabled 取自另一專案的稽核建議；行高、字重為新訂。

- VS-S1 主色只用於主要按鈕與關鍵狀態；同一畫面只有一個主要按鈕。
- VS-S2 中英文混排同一行用 `align-items: baseline` 對齊，避免不同字體行高造成高低差。
- VS-S4 字重以 3 種內為原則，依品牌與字型需要可調整。
- VS-S3 中文字型做子集化時，新增文案後要重新檢查缺字。

### 起始 tokens

```css
:root {
  color-scheme: light;               /* 支援深色才改為 light dark */
  /* 顏色：待專案填入，不要直接沿用別的專案 */
  --color-bg: ;  --color-surface: ;  --color-text: ;  --color-text-muted: ;
  --color-border: ;  --color-primary: ;  --color-on-primary: ;
  --color-success: ;  --color-warning: ;  --color-danger: ;  --color-focus: ;
  --fs-h1: 2rem;  --fs-h2: 1.375rem;  --fs-h3: 1.125rem;
  --fs-body: 1rem;  --fs-sm: .875rem;  --fs-xs: .75rem;
  --lh-tight: 1.3;  --lh-body: 1.7;
  --sp-1: .25rem;  --sp-2: .5rem;  --sp-3: .75rem;  --sp-4: 1rem;
  --sp-5: 1.5rem;  --sp-6: 2.5rem;  --sp-7: 4rem;
  --r-sm: .375rem;  --r-md: .75rem;  --r-full: 999px;
  --ctl-lg: 3.375rem;  --ctl-md: 2.75rem;  --ctl-sm: 2.125rem;
  /* 動態時間與緩動見 MOTION_GUIDELINES.md 第 2 節 */
  --z-sticky: 10;  --z-overlay: 100;  --z-dialog: 200;  --z-toast: 300;
}
@media (max-width: 47.99em) { :root { --fs-h1: 1.625rem;  --ctl-sm: 2.75rem; } }
```

---

## 4. RWD：桌機與手機

### 4.1 必測尺寸

| 尺寸 | 用途 | 等級 |
|---|---|---|
| 390×844 | 主要手機 | 強制，要截圖（只影響桌機的修改可只跑腳本） |
| 1440×900 | 主要桌機 | 強制，要截圖（只影響手機的修改可只跑腳本） |
| 360×800 | 小手機 | 強制，至少跑 4.3 腳本 |
| 820×1180 | 平板 | 強制，至少跑 4.3 腳本 |
| 1288×702 | 矮筆電 | 建議；有固定高度版面時強制 |
| 844×390 | 手機橫放 | 專案自訂 |

### 4.2 規則

**強制**

| 編號 | 執行標準 | 驗收條件 | 來源 |
|---|---|---|---|
| RWD-M1 | 任何必測尺寸都沒有非預期的橫向捲動 | 4.3 腳本 `overflow` 為 0、`offenders` 為空 | 紀錄 |
| RWD-M2 | 手機主要控制項的點擊區至少 44×44px；內文連結至少 24×24px 或有足夠間距 | 4.3 腳本 `smallTargets` 為空或都有說明 | 紀錄、標準 |
| RWD-M3 | 所有功能不靠 hover 也能完成；hover 樣式包在 `@media (hover:hover)` 內 | 用觸控模擬完成主要流程 | 紀錄 |
| RWD-M4 | 手機輸入框字級至少 16px，避免 iOS 自動放大 | 4.3 腳本 `zoomInputs` 為空 | 紀錄（內文級距）、新訂（門檻） |
| RWD-M5 | 固定在底部的元素加 `env(safe-area-inset-bottom)`，且不遮住最後一項內容 | 捲到最底，最後一個按鈕完整可點 | 紀錄（固定按鈕）、新訂（安全區） |
| RWD-M6 | 改手機版時桌機不變，反之亦然 | 另一尺寸前後截圖無差異，或差異都有說明 | 紀錄 |
| RWD-M7 | 開啟彈窗時背景不捲動；關閉後回到原位置；重新開啟從頂部開始 | 開、捲、關、再開，連續兩次 | 紀錄 |
| RWD-M8 | 沒有在真機測過，就要寫「真機未測」 | 回報欄位不得省略 | 紀錄 |

**建議**

- RWD-S1 斷點只用兩個：48em（768px）、64em（1024px），以手機優先寫法。
- RWD-S2 滿版高度用 `100dvh`，並保留 `100vh` 後備。
- RWD-S3 手機左右滑動區一次停在一個完整項目，並顯示「第幾張／共幾張」。
- RWD-S4 不停用全站縮放；只有圖片檢視器等特殊畫面可以限制手勢。

**專案自訂**

- RWD-P1 主要裝置（手機優先或桌機優先）
- RWD-P2 是否支援 iPhone Safari、手機橫放

### 4.3 瀏覽器檢查腳本

貼到開發者工具 Console，或用 Playwright 的 `page.evaluate` 執行。

```js
(() => {
  const vw = document.documentElement.clientWidth;
  const $$ = s => [...document.querySelectorAll(s)];
  const box = e => e.getBoundingClientRect();
  const seen = e => { const r = box(e), c = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.opacity !== '0'; };
  const name = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') +
    (e.classList.length ? '.' + [...e.classList].join('.') : '');
  const scrolls = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement)
    if (['auto', 'scroll'].includes(getComputedStyle(p).overflowX)) return true; return false; };
  const hasText = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const size = e => parseFloat(getComputedStyle(e).fontSize);
  const all = $$('body *').filter(seen);
  const ctl = $$('button,[role=button],select,textarea,input:not([type=hidden])').filter(seen);
  return {
    width: vw,
    overflow: Math.max(0, document.documentElement.scrollWidth - vw),
    offenders: all.filter(e => box(e).right > vw + 1 && !scrolls(e)).slice(0, 10).map(name),
    smallTargets: ctl.filter(e => { const r = box(e.closest('label') || e);
      return r.width < 43.5 || r.height < 43.5; }).map(name),
    zoomInputs: $$('select,textarea,input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range])')
      .filter(seen).filter(e => size(e) < 16).map(name),
    smallText: all.filter(e => hasText(e) && size(e) < 12 && !e.closest('[aria-hidden=true]')).map(name),
    unnamed: $$('button,a[href]').filter(seen).filter(e => !(e.innerText.trim() || e.ariaLabel ||
      e.getAttribute('aria-labelledby') || e.title || e.querySelector('img[alt]:not([alt=""]),svg title'))).map(name),
    fontSizes: [...new Set(all.filter(hasText).map(size))].sort((a, b) => a - b)
  };
})()
```
