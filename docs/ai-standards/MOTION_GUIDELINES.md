# MOTION_GUIDELINES：動畫、捲動與 3D 規範

第二層｜規則前綴 `MO`｜選哪個工具見 `TECH_STACK_GUIDE.md`。
未標註來源的規則為使用者 2026-12-25 決定；（紀錄）來自過往專案；（新訂）為 AI 補上的執行細節。

## 1. 共同規則

| 編號 | 執行標準 | 驗收條件 |
|---|---|---|
| MO-M1 | 每個動畫至少有一個目的：引導視線、建立層級、強化品牌、操作回饋、說明狀態變化、敘事節奏、空間與沉浸感 | 說得出目的；說不出就移除 |
| MO-M2 | 不預設讓所有區塊用同一種淡入、上移或縮放 | 整頁各區塊依內容決定有無動畫與方式；允許有區塊完全不動 |
| MO-M3 | 時間、延遲、緩動、位移由 Motion Tokens 管理 | 新增動畫沒有直接寫死的數值；GSAP 等 JS 動畫也讀同一組值 |
| MO-M4 | 動態風格符合已確認的設計研究與專案定位 | 對應研究摘要的「互動」結論；沒有研究時符合既有風格 |
| MO-M5 | 支援 `prefers-reduced-motion`（與 UI-M9 相同標準） | 開啟後沒有大幅位移、視差、循環；內容全部看得到 |
| MO-M6 | 動畫不造成版面跳動 | 優先動 `transform`、`opacity`；動畫期間 CLS 不增加 |
| MO-M7 | 動畫程式失敗時內容仍看得到 | 擋掉動畫檔後重新整理，沒有停在透明或畫面外的內容 |
| MO-M8 | 元件移除、換頁、重複開啟時清理動畫、監聽器與計時器 | 進出同一畫面 10 次，動畫實例數不增加 |

- MO-S1 日常重複操作 150–250ms，一次只動被操作的元件；華麗動畫留給開場或特殊時刻。（紀錄；時間為新訂）
- MO-S2 使用者能提早操作，不必等開場動畫播完。（新訂）
- MO-S3 手機減少同時移動的元素與位移距離，不只是縮小桌機版。（新訂）

## 2. Motion Tokens 起始值（新訂，新專案用）

```css
:root {
  --dur-fast: 150ms;      /* hover、按下 */
  --dur-base: 250ms;      /* 開合、切換 */
  --dur-slow: 600ms;      /* 進場 */
  --dur-scene: 1200ms;    /* 開場、轉場 */
  --ease-out: cubic-bezier(.2, .8, .2, 1);
  --ease-in-out: cubic-bezier(.65, 0, .35, 1);
  --stagger: 60ms;
  --move-sm: 8px;
  --move-md: 24px;
}
```

既有專案沿用自己的值。單一動畫的特殊曲線也做成 token，並註解用途。

## 3. GSAP

**主動評估的情境**：品牌網站開場、多元素依序進場、精細時間軸、捲動觸發、視差、頁面轉場、SVG 路徑、複合式微互動、沉浸式敘事。

| 編號 | 執行標準 | 驗收條件 |
|---|---|---|
| MO-M9 | 使用官方套件與固定版本，並確認授權 | 照 `SUPPLY_CHAIN_SECURITY.md` 檢查 |
| MO-M10 | 桌機、手機、減少動態用 `gsap.matchMedia()` 分開設定 | 切換寬度與減少動態設定，舊動畫會還原 |
| MO-M11 | 元件卸載時還原；ScrollTrigger 一併銷毀 | 離開頁面後 `ScrollTrigger.getAll().length` 回到進入前的數量 |
| MO-M12 | 圖片、字型或內容改變高度後，更新觸發位置 | 慢速載入圖片後，觸發點仍正確 |
| MO-M13 | 不把簡單 CSS 動畫改寫成 GSAP | 沒有只為 hover 或單一淡入而用 GSAP 的新程式 |

```js
const mm = gsap.matchMedia();
mm.add({
  desktop: '(min-width: 48em)',
  mobile: '(max-width: 47.99em)',
  reduce: '(prefers-reduced-motion: reduce)'
}, (ctx) => {
  const { desktop, reduce } = ctx.conditions;
  if (reduce) return;                       // 不動，內容維持可見
  gsap.from('.hero-item', { y: desktop ? 24 : 8, opacity: 0, duration: 0.6, stagger: 0.06 });
});
// 元件卸載或換頁時：mm.revert();
```

示範用固定數字；正式專案改讀 Motion Tokens。此範例依官方 API 寫法，未在你的專案實測。

## 4. Three.js、WebGL、GLSL

**主動評估的情境**：3D 商品、互動式 3D 物件、沉浸式品牌、遊戲世界觀、粒子、雲霧、水面流體、動態光影、材質變化、鏡頭運動。

| 編號 | 執行標準 | 驗收條件 |
|---|---|---|
| MO-M14 | 有靜態圖片備援與低效能降級 | 停用 WebGL 時顯示備援圖，主要資訊與操作仍可用 |
| MO-M15 | 不可見時暫停渲染；畫面沒有變化時不必每格重繪 | 捲出畫面或切換分頁後，渲染計數停止增加 |
| MO-M16 | 限制 Device Pixel Ratio | 不直接使用裝置最大值；上限寫在設定中 |
| MO-M17 | 移除場景時釋放幾何、材質、貼圖、渲染目標與渲染器 | 進出 5 次後，`renderer.info.memory` 不持續增加 |
| MO-M18 | 處理 WebGL Context Loss | 用 `WEBGL_lose_context` 模擬，畫面能恢復或改顯示備援 |
| MO-M19 | 第三方 Shader、模型、程式先檢查來源與內容 | 照 SC-M7；Shader 沒有無上限迴圈或來源不明的程式 |
| MO-M20 | 記錄 Draw Calls、三角面數、貼圖容量 | 附 `renderer.info` 數值與測試裝置；超過專案預算要說明 |

**起始參考值（新訂，不是門檻，以實際裝置流暢度為準）**

| 項目 | 手機 | 桌機 |
|---|---|---|
| DPR 上限 | 1.5 | 2 |
| Draw Calls | 100 內 | 300 內 |
| 單張貼圖 | 1024px | 2048px |
| 流暢度目標 | 穩定 30fps 以上 | 接近 60fps |

降級順序：降低 DPR → 關閉後製與陰影 → 減少粒子 → 改用靜態圖。

```js
let visible = true, frame = 0;
const loop = () => { frame = 0; if (!visible || document.hidden) return; render(); frame = requestAnimationFrame(loop); };
const start = () => { if (!frame) frame = requestAnimationFrame(loop); };
const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); });
io.observe(canvas);
document.addEventListener('visibilitychange', start);
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(frame); frame = 0; showFallback(); });
canvas.addEventListener('webglcontextrestored', () => { rebuildScene(); hideFallback(); start(); });
// 移除時：取消 frame、io.disconnect()、移除監聽器、dispose()
```

`render`、`showFallback`、`hideFallback`、`rebuildScene` 由專案實作。

## 5. 捲動

- MO-M21 不劫持捲動：觸控、鍵盤、捲軸、頁內搜尋與錨點都要能正常使用。驗收：五種方式各試一次。（新訂）
- 使用 Lenis 搭配 ScrollTrigger 時，兩者由同一個時間來源更新；減少動態時停用 Lenis。
- 捲動速度跟隨使用者輸入，不用固定節奏強制播放。（紀錄）

## 6. 驗收

使用 `UI_CHECKLIST.md` 第 C 節。沒有實機測試時寫「真機未測」，模擬器不能代表手機 GPU 效能。
