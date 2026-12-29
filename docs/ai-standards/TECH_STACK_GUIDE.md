# TECH_STACK_GUIDE：技術選型與使用情境

第二層｜規則前綴 `TS`｜本檔只管「選什麼技術」。動畫與 3D 怎麼做見 `MOTION_GUIDELINES.md`，安裝前檢查見 `SUPPLY_CHAIN_SECURITY.md`。
未標註來源的規則為使用者 2026-12-25 決定；（新訂）為 AI 補上的執行細節。

**這是可選工具庫，不是安裝清單。** 專案已在用的工具優先。

## 1. 規則

| 編號 | 執行標準 | 驗收條件 |
|---|---|---|
| TS-M1 | 最小必要依賴：原生技術能達到相同品質時，不加函式庫 | 新增函式庫時附第 3 節選型紀錄 |
| TS-M2 | 不因 AI 慣用某技術而限制設計，也不為展示技術而加依賴 | 選型理由對應到設計或功能需求，不是「比較熟」或「比較新」 |
| TS-M3 | 不為導入新技術擅自重構既有專案 | 新技術只用在本次功能；全面替換屬 MASTER 6.2 第 6 項 |
| TS-M4 | 同一用途只保留一套工具 | 沒有兩套圖示庫、圖表庫或動畫庫做同一件事 |
| TS-M5 | 以目前官方文件的用法實作 | 套件名、匯入方式、版本與官方文件一致；查不到寫「未確認」 |

- TS-S1 情境符合第 2 節「主動評估」時，要評估進階技術，不要直接退回簡單淡入。
- TS-S2 大型函式庫只在需要的頁面載入。（新訂）

## 2. 四層選型

由上往下評估，**第一個能達到設計品質的就用**。已確認的設計需要第三層時，直接用，不必先做一個較差的版本。

| 層 | 工具 | 適合 | 不適合 |
|---|---|---|---|
| 一、原生 | CSS Transitions／Animations、Web Animations API、SVG | hover、按鈕回饋、開合、單一元素進場、簡單路徑 | 多段時間軸、複雜捲動連動 |
| 二、專業動畫 | GSAP、ScrollTrigger、Motion、Lenis | 開場、依序進場、時間軸、捲動敘事、轉場 | 只有一兩個簡單過場 |
| 三、即時渲染 | Three.js、React Three Fiber、Drei、WebGL、GLSL、WebGPU、Canvas、PixiJS | 3D 商品、粒子、雲霧水面、材質光影、大量 2D 物件 | 用影片或圖片就能達到的靜態效果 |
| 四、專用 | Lottie、Rive、D3.js、ECharts、Chart.js、Recharts | 設計師輸出的動畫、互動圖形、資料圖表 | 單一數字、簡單長條（HTML／CSS 即可） |

### 二選一時

| 情況 | 選擇 |
|---|---|
| React 元件的進出場與版面動畫 | Motion |
| 跨元素時間軸、捲動敘事、SVG 路徑，或非 React | GSAP |
| 一般 3D | Three.js；專案已是 React 時用 React Three Fiber，需要現成輔助元件才加 Drei |
| 大量 2D 精靈與粒子 | PixiJS；數量少就用 Canvas |
| WebGPU | 只當增強，必須有 WebGL 或靜態備援（新訂） |
| AE 做好的播放型動畫 | Lottie |
| 需要狀態切換與互動的動畫 | Rive |
| 一般圖表 | Chart.js；React 專案用 Recharts |
| 大量資料、複雜互動圖表 | ECharts |
| 完全自訂的資料圖形 | D3.js |
| 平滑捲動 | 預設用原生；設計確實需要才用 Lenis |

最後一欄為新訂的預設建議，專案可依需求改變。

### 其他工具

| 用途 | 工具 | 使用時機 |
|---|---|---|
| 圖示 | Lucide | 一般介面圖示；品牌插圖另做 |
| 無樣式互動元件 | Radix UI、Headless UI | React 專案需要選單、彈窗、分頁等無障礙行為 |
| 元件展示 | Storybook | 共用元件多、多人維護；小型網站不需要 |
| 流程與畫面測試 | Playwright、Visual Regression Testing | 主要流程、視覺回歸 |
| 單元與元件測試 | Vitest、Testing Library | 計算規則、資料轉換、元件行為 |
| 品質量測 | Lighthouse、axe-core | 效能、無障礙自動檢查 |
| 設計與素材來源 | Figma、After Effects、SVG、Lottie、Rive | 有設計稿時以設計稿為準；素材先照 SC-M7 檢查 |

axe-core 等自動檢查只能找出部分問題，通過不等於完全無障礙。

## 3. 選型紀錄（只有新增函式庫時寫）

```text
需求：要做到什麼效果
原生做法：為什麼不夠
選擇：工具、版本、授權
代價：增加的載入量、在哪些頁面載入
備援：載入失敗或裝置不支援時
```

寫在 PR 或回報即可，長期決定記到交接文件「已決定」。

## 4. 官方名稱與注意事項

| 工具 | npm 套件名 | 注意 | 查證 |
|---|---|---|---|
| GSAP | `gsap` | 外掛由同一套件匯入。目前標準授權涵蓋商業使用，但有「禁止用途」，製作動畫編輯工具類產品前先讀條款 | 2026-12-25 查過官方授權頁 |
| Motion | `motion` | React 從 `motion/react` 匯入；舊名 `framer-motion`，既有專案不必為改名而動 | 2026-12-25 查過官方文件 |
| Lenis | `lenis` | 舊的 `@studio-freight/lenis` 已停用 | 2026-12-25 查過 npm 頁面 |
| Three.js | `three` | 版本間 API 可能改變，固定版本 | 使用前確認 |
| React Three Fiber／Drei | `@react-three/fiber`、`@react-three/drei` | 版本要和 React、three 相容 | 使用前確認 |
| PixiJS | `pixi.js` | | 使用前確認 |
| Lottie | `lottie-web` | JSON 可能引用外部圖片 | 使用前確認 |
| Rive | `@rive-app/canvas` 等 | 依渲染方式有不同套件 | 使用前確認 |
| D3／ECharts／Chart.js／Recharts | `d3`、`echarts`、`chart.js`、`recharts` | D3 可只裝需要的模組 | 使用前確認 |
| Lucide | `lucide-react` 等 | 只匯入用到的圖示 | 使用前確認 |

「使用前確認」代表名稱來自既有知識，這次沒有查證，安裝前照 `SUPPLY_CHAIN_SECURITY.md` 核對。
