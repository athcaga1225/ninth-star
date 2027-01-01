# PROJECT_CONFIG：第九封訊息

採用的共用規範版本：v1.0.0　｜　本檔更新日期：2027-01-01　｜　設定格式：1

## 1. 基本資料

| 項目 | 內容 |
|---|---|
| 專案名稱 | 第九封訊息（舊名：第九顆星，repo 與 v1 仍用舊名） |
| 專案用途與對象 | 手機聊天形式的敘事遊戲引擎，匯入 JSON 劇本即可遊玩；引擎不寫死角色與劇情 |
| Repository | athcaga1225/ninth-star |
| 正式網址 | 聊天版 https://athcaga1225.github.io/ninth-star/chat/ ；v1 https://athcaga1225.github.io/ninth-star/ |
| 測試或預覽網址 | 無固定預覽；引擎測試入口為聊天版網址加 `#tools` |
| 公開狀態（DEP-P2） | 公開；repo 內的 `.md` 也讀得到 |

## 2. 授權

| 項目 | 內容 |
|---|---|
| 授權等級（SCOPE-P3） | **C** |
| 依據與日期 | 使用者原已同意直接推送更新；2026-12-25 確認維持 |
| C 的範圍 | 遊戲機制、介面、體驗、平衡、穩定性；不重做整個遊戲 |
| 禁止修改的路徑（SCOPE-P1） | `chat/index.html`、`chat/format.md`、`chat/version.txt` 是建置產物，改 `chat-src/` 再建置 |
| 各 AI 負責範圍（SCOPE-P2） | GPT：劇本 JSON（含場景選用）。Claude：引擎、流程、玩法、介面、匯入。Codex：待補 |

## 3. 技術

| 項目 | 內容 |
|---|---|
| 技術架構與 Node 版本（CODE-P1） | 純 HTML／CSS／JavaScript 單一檔案，沒有框架；建置只用 Python 3 內建功能；不需要 Node |
| 安裝／啟動／測試／建置（CODE-P2） | 安裝：無。建置：`python3 chat-src/build.py`。啟動：直接開 `chat/index.html`。測試：見 `chat-src/README.md` |
| 資料儲存與資料版本（CODE-P3） | localStorage。聊天版：`ninth-star-lib`（劇本）、`ninth-star-run:<劇本代號>`（進度）、`ninth-star-calendar`、`ninth-star-look`、`ninth-star-speed`、`ninth-star-debug`、`ninth-star-okay`（口語檢查略過的句子）；舊鍵 `ninth-star-script`、`ninth-star-run` 會自動搬移。v1：`ninthstar-` 開頭，`SCHEMA=1`、`ENGINE=1.35.0` |
| 部署平台與方式（DEP-P1） | GitHub Pages，推送 `main` 根目錄即發布；聊天版以 `chat/version.txt` 提示玩家更新 |
| 個資與後端（SEC-P1） | 沒有後端、帳號或分析工具；劇本與進度只存在玩家的瀏覽器 |

## 4. 設計

| 項目 | 內容 |
|---|---|
| 美術定位與研究比例調整（UI-P4） | 明亮、偏粉、可愛；手機內的版面與操作貼近真實手機（2026-12-29 使用者要求）；研究比例未調整 |
| 風格關鍵字／不要的風格（UI-P1） | 明亮粉色、可愛／不放角色人物圖、不顯示數值量表 |
| 品牌色 | `--pink #d6265f`、`--candy #ff7fab`、`--soft #ffd0df`、`--bg #ffe1eb`、`--cream #fffaf1`、`--ink #5c1738`、`--gold #ffe27a` |
| 字體 | Chiron GoRound TC、Huninn（Google Fonts），備援 PingFang TC、Noto Sans TC |
| 深色模式（UI-P3） | 目前只有淺色；是否要做：待補 |
| 動畫與進階視覺工具（UI-P2） | 聊天版用瀏覽器內建動畫（只動 transform、opacity，iPhone 上較順）；v1 用 GSAP 3.12.5 |
| Token 位置（TK-P1） | 聊天版 `chat-src/style.css` 的 `:root`；v1 `index.html` 的 `:root` |
| 額外禁止的 CSS 寫法（TK-P2） | 無 |
| 主要裝置（RWD-P1）／iPhone Safari、橫放（RWD-P2） | iPhone 為主要裝置；橫放待補 |
| 特殊設計規範 | 首頁維持現狀，不重新設計（使用者決定，見 `HANDOVER.md` 第 10 節） |

## 5. 品質

| 項目 | 內容 |
|---|---|
| 主要流程 3–7 條（QA-P1） | ① 首頁→開始遊戲（選角色）→結局 ② 離開後接著玩 ③ 匯入劇本→開始玩 ④ 檢查結局 ⑤ 手機內切換聊天、行事曆、關係 |
| 視覺回歸頁面與遮罩區（QA-P2） | 首頁、開始遊戲、換名字圖案、設定、劇本工具、聊天列表、聊天室、關係、行事曆；四種尺寸由 `check_ui.py` 檢查，手機版另由 `check_mobile.py` 檢查；遮罩區待補 |
| 效能預算（PERF-P1） | 預設 |

## 6. 已核准的 Skills 與 MCP

| 名稱 | 等級 | 版本或雜湊 | 允許用途 | 核准日期 |
|---|---|---|---|---|
| taste-ui（改寫自 taste-skill 2.6.0） | S1，只有文件 | commit `033b4aa`；雜湊見 `.claude/skills/taste-ui/REVIEW.md` | 只限本專案 `chat-src/` 的介面開發與驗收；不碰劇本 JSON、人物設定、結局邏輯；不執行原版腳本與 hook | 2027-01-01 |

**所有 AI**：改 `chat-src/` 的畫面前，先讀 `.claude/skills/taste-ui/SKILL.md`。和使用者要求或既有規範衝突時，以使用者與既有規範為準。

## 7. 已核准的第三方服務

| 服務 | 用途 | 會傳送的資料 | 費用 | 核准日期 |
|---|---|---|---|---|
| GitHub Pages | 網站託管 | 一般連線資訊 | 免費 | 既有 |
| Google Fonts | 字體 | 一般連線資訊 | 免費 | 既有 |
| cdnjs（GSAP 3.12.5） | 只有 v1 使用 | 一般連線資訊 | 免費 | v1 既有 |

## 8. 例外

| 規則編號 | 例外內容 | 原因 | 使用者同意日期 |
|---|---|---|---|
| 無 | | | |

## 9. 導入時保留的既有規則

| 原本位置 | 內容 | 處理方式 |
|---|---|---|
| `README.md` | 只有專案名稱，沒有規則 | 保留 |
| `docs/ai-standards/` | 沒有放入 `SKILLS_REGISTRY.md` | 內容涉及使用者其他專案，而本 repo 公開；需要時請使用者提供 |
