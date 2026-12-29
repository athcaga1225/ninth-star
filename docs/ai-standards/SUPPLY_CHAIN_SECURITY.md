# SUPPLY_CHAIN_SECURITY：套件、CDN 與外部素材安全

第二層｜規則前綴 `SC`｜弱點門檻見 `MASTER_RULES.md` SEC-M5。
未標註來源的規則為使用者 2026-12-25 決定；（新訂）為 AI 補上的執行細節。

## 1. 規則

| 編號 | 執行標準 | 驗收條件 |
|---|---|---|
| SC-M1 | 安裝前完成第 2 節檢查 | 新增的直接依賴都有結果；查不到寫「未確認」且不安裝 |
| SC-M2 | 固定必要版本並保留 Lockfile；用可重現的方式安裝 | Lockfile 已提交；CI 與部署用 `npm ci` 或同等指令 |
| SC-M3 | 審查 Lockfile 變更 | 新增、升級、來源網址改變都說得出原因；沒有非預期的 Git 或網址來源 |
| SC-M4 | 預設不執行依賴的安裝腳本；確實需要才逐一允許 | 允許清單寫明套件、版本、用途；首次執行具額外權限的腳本需確認 |
| SC-M5 | 使用漏洞掃描，但掃描沒有警告不等於安全 | 回報寫「掃描未發現已知弱點」，不寫「完全安全」 |
| SC-M6 | 不未經評估就強制更新依賴 | 沒有執行 `npm audit fix --force`；升級後通過 QA 合併級 |
| SC-M7 | 外部素材先照第 4 節檢查，再放進正式網站 | 來源、授權、內容三項都有結果；無法確認就改用自製或已驗證素材 |
| SC-M8 | CDN 使用可信來源與明確版本 | 網址沒有 `latest` 或只有主版本；加 `integrity` 與 `crossorigin`，不支援時說明 |

- SC-S1 減少不必要依賴；移除功能時一併移除不再使用的套件。
- SC-S2 先在分支或測試環境驗證再上線。
- SC-S3 避免安裝剛發布幾天內的版本，除非是必要的安全修補。（新訂）

一般套件通過檢查、沒有額外權限時，**直接安裝，不必詢問**。

## 2. 安裝前檢查

| 項目 | 通過條件 |
|---|---|
| 名稱 | 與官方文件完全相同，拼字、範圍名稱（`@…`）都對；不是仿冒 |
| 官方來源 | npm 頁面的 repo 指向官方，兩邊能互相對上 |
| 維護狀態 | 沒有標示停用；有近期維護，或確認已穩定完成 |
| 版本紀錄 | 沒有異常跳版、突然大量發布、近期不明的維護權轉移 |
| 已知漏洞 | 沒有未處理的 high、critical |
| 依賴 | 看過直接與間接依賴數量；與功能規模相稱 |
| 安裝腳本 | 沒有；或已讀內容並知道用途 |
| 授權 | 允許商業使用；特殊條款已記錄 |

以下指令只查詢，不會安裝：

```bash
npm view 套件名 name version repository.url license deprecated maintainers scripts dependencies
npm view 套件名 time --json | tail -8
```

安裝後：

```bash
git diff --stat -- package.json package-lock.json
npm audit --omit=dev --audit-level=high
npm audit signatures
```

pip 等其他工具用相同原則：固定版本、使用鎖定檔、只用官方套件庫。

## 3. npm 建議設定

適合**新專案**。既有專案先在分支測試，因為部分套件需要安裝腳本才能運作。放在專案的 `.npmrc`，不改使用者的全域設定：

```ini
ignore-scripts=true
save-exact=true
min-release-age=3
```

- `min-release-age` 單位是天，需要 npm 11.10 以上；數值 3 為新訂。
- `ignore-scripts=true` 也會略過專案自己的 `pre`／`post` 腳本，建置若依賴它們要改成明確呼叫。
- npm 12 起，未核准的依賴安裝腳本預設不執行，用 `npm approve-scripts` 逐一允許。不同版本行為不同，先執行 `npm --version`。

## 4. 外部素材檢查

適用 SVG、HTML 片段、Lottie、Rive、3D 模型、Shader、字體、圖片、影片。

| 檢查 | 通過條件 |
|---|---|
| 授權 | 可用於這個專案；字體、圖片、影片、程式碼都要確認，並記到交接文件素材表 |
| 外部引用 | 沒有連到外部網址；有就下載後改為本地，或移除 |
| Script 與事件 | 沒有 `<script>`、`onload` 等事件、`javascript:`、`foreignObject` |
| 可執行內容 | Lottie 沒有不需要的 expressions；模型沒有夾帶腳本 |
| 容量 | 符合專案效能預算 |
| 資源消耗 | 在手機尺寸播放或渲染，沒有明顯卡頓；圖層、面數、貼圖合理 |

SVG 線索搜尋（沒有結果不代表一定安全）：

```bash
grep -niE '<script|[[:space:]]on[a-z]+[[:space:]]*=|javascript:|<foreignObject|<!ENTITY|@import|(href|src)[[:space:]]*=[[:space:]]*["'"'"'](https?:)?//|url\([[:space:]]*["'"'"']?(https?:)?//' 檔案.svg
```

- 來源不明的 SVG 不直接嵌入 HTML。通過檢查後，不需要控制內部元素的優先用 `<img>` 載入。
- 不直接複製陌生網站的完整 JavaScript。
- 不下載與研究無關的執行檔，不安裝參考網站推薦的陌生擴充功能。

## 5. 新增紀錄（寫在 PR 或回報）

```text
新增／升級：套件@版本
用途：
授權：
安裝腳本：無／有（用途）
新增間接依賴數：
新增外部網域：無／有（用途）
未確認：
```
