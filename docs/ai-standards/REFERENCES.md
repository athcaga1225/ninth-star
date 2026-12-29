# REFERENCES：規則依據

第三層｜只有要追查規則來源時才讀，不影響日常開發。

## 1. 過往專案依據

依過往對話紀錄整理，沒有讀到 repo 原始碼。**這裡是依據，不代表各專案目前的設定。**

| 專案 | 發生過或採用過的事 | 對應規則 |
|---|---|---|
| 作品集網站 | 集中 token 並用腳本檢查；次要文字對比從 3.4–3.8 調整到 4.5 以上 | TK-M1、TK-M2、UI-M5 |
| 作品集網站 | PR 合併後才推送的修改沒有上線，需另開 PR | GIT-M4、GIT-M6 |
| 作品集網站 | 選單剛打開就被前一次的計時器關閉；預覽圖重開停在舊位置 | CODE-M6、RWD-M7 |
| 作品集網站 | 手機深色模式讓頁面變黑；巢狀顏色動畫造成閃爍；中英文對不齊 | VS-M6、TK-S4、VS-S2 |
| 卡牌訓練網站 | 全站一致性稽核；控制項高度過於零散，建議收斂為 54／44／34 | UI-M1、VS-M3、VS-M4 |
| 卡牌訓練網站 | 不同 AI 分工；驗證 PR 時鎖定 SHA，與基準逐項比對，三種寬度檢查 | QA-M7、QA-S1、SCOPE-M7 |
| 媒體壓縮網站 | 正式站曾有測試頁；其中一頁被測試引用，因此改為搬移而非刪除 | SEC-M7、SCOPE-M5 |
| 媒體壓縮網站 | 大型引擎快取、多核心處理、固定手機主要按鈕 | PERF-S3、PERF-S4、RWD-M5 |
| 小卡收藏網站 | 字級、間距、圓角規範；資料版本；完整備份；無法儲存時顯示試用模式 | 第 3 章、CODE-M2–M5 |
| 養成遊戲網站 | 舊存檔相容、損毀資料測試、連續 5 輪記憶體檢查、手機分頁超出 35px | CODE-M3、CODE-M5、QA-S2、RWD-M1 |
| 八字網站 | 選取狀態太不明顯、不合法日期可選、首次進站流程錯誤、未知時間被填成中午 | UI-M4、UI-S4、UI-S2、UI-M8 |
| 遊戲收藏網站 | 能點與不能點分不清；移除可在 5 秒內復原；素材授權確認前不公開 | UI-M2、UI-M7、SEC-M6 |
| 報價單網站 | 工具頁標語占用過多高度 | UI-S3 |

## 2. 外部依據（2026-12-25 查詢或引用）

- Cloudflare Pages 限制：https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare Pages 回滾：https://developers.cloudflare.com/pages/configuration/rollbacks/
- Codex 讀取 AGENTS.md：https://developers.openai.com/codex/guides/agents-md
- Claude Code 讀取 CLAUDE.md：https://code.claude.com/docs/en/memory
- GSAP 授權：https://gsap.com/community/standard-license/
- Motion 套件更名：https://motion.dev/docs/migration
- npm 設定：https://docs.npmjs.com/cli/v12/using-npm/config
- npm 12 安裝腳本變更：https://github.blog/changelog/2026-06-09-upcoming-breaking-changes-for-npm-v12/
- 未重新查詢、依既有知識引用：WCAG 2.2（對比、點擊目標、動態）、Core Web Vitals 門檻、`TECH_STACK_GUIDE.md` 標示「使用前確認」的套件名稱
- Workers 計費：https://developers.cloudflare.com/workers/platform/pricing/
- Cloudflare Pages 首頁（含官方對新專案的建議）：https://developers.cloudflare.com/pages/
- Pages 預覽部署：https://developers.cloudflare.com/pages/configuration/preview-deployments/
- Pages Git 整合：https://developers.cloudflare.com/pages/configuration/git-integration/
- Pages `_headers`：https://developers.cloudflare.com/pages/configuration/headers/
- Pages 提供檔案的方式：https://developers.cloudflare.com/pages/configuration/serving-pages/
- Pages 搬到 Workers：https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/
- Workers 回滾：https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/
- Godly 更名（第三方文章）：https://wbcomdesigns.com/best-websites-design-inspiration/
- 日本設計平台比較（第三方文章）：https://www.xserver.ne.jp/bizhp/homepage-sankou/
