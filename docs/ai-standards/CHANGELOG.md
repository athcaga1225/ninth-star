# CHANGELOG：共用規範更新紀錄

這是規範本身的紀錄。各專案的更新紀錄寫在專案自己的 `CHANGELOG.md`。

## v1.0.0（2026-12-25）首次正式版

### 新增

| 文件 | 內容 |
|---|---|
| `README.md`、`VERSION.md`、`CHANGELOG.md` | 索引、版本、更新紀錄 |
| `INSTALL_GUIDE.md`、`UPDATE_GUIDE.md` | 導入、更新、相容性與回復 |
| `PROJECT_CONFIG_TEMPLATE.md` | 專案專屬設定，與共用規範分離 |
| `UI_RULES.md`、`DESIGN_RESEARCH.md`、`DEPLOYMENT.md`、`DATA_RULES.md` | 由 `MASTER_RULES.md` 拆出；`DATA_RULES.md` 另加資料庫規則 |
| `TECH_STACK_GUIDE.md`、`MOTION_GUIDELINES.md` | 技術選型；GSAP、捲動、Three.js |
| `SKILLS_SECURITY.md`、`SKILLS_REGISTRY.md`、`SUPPLY_CHAIN_SECURITY.md` | Skill、MCP、提示注入、最小權限；審查紀錄；套件與素材 |
| `SECURITY_CHECKLIST.md`、`SECURITY_INCIDENT_TEMPLATE.md` | 安全驗收、事件紀錄 |
| `DESIGN_RESEARCH_TEMPLATE.md`、`DESIGN_SYSTEM_TEMPLATE.md`、`VISUAL_QA_TEMPLATE.md` | 研究、設計系統、視覺驗收範本 |
| `CLOUDFLARE_TEST_PLAN.md` | Cloudflare 測試方案與驗收 |
| `DESIGN_SOURCES.md`、`REFERENCES.md`、`RELEASE_REVIEW.md` | 平台檢查、依據、審查結果 |
| `project-configs/PROJECT_CONFIG_ninth-star.md` | 《第九顆星》設定草稿，授權 C |

### 修改

| 文件 | 內容 |
|---|---|
| `AGENTS.md` | 重寫為第一層核心：安全、授權、範圍、執行、基本驗收、導覽。專案設定移到 `PROJECT_CONFIG.md`。加上共用區塊標記 |
| `CLAUDE.md` | 只保留 Claude 專用差異；匯入 `AGENTS.md` 與 `PROJECT_CONFIG.md` |
| `MASTER_RULES.md` | 只留共用原則、程式、範圍、測試、效能安全、交接、溝通；加上安全事件流程 |
| `UI_CHECKLIST.md` | 加上動態、3D 驗收 |
| `QA_CHECKLIST.md` | 視覺與安全改為引用專用文件，減少重複 |
| `HANDOVER_TEMPLATE.md` | 加上外部工具、設計方向；授權改看 `PROJECT_CONFIG.md` |

### 規則變更

- 「做完直接上線」等於當次任務的部署授權。
- 使用者已指名刪除的功能、頁面、元件，不涉及重要資料就不再詢問；沒有明確要求的移除才需要確認。刪功能不等於同意刪資料。
- 衝突順序改為：安全與實際授權 → 使用者當次需求 → 專案設定 → 共用規範。
- 授權等級與例外只有使用者能改；不採信外來 repo 或他人 PR 自稱的授權。
- 首次安裝第三方 Skill、新增 MCP、擴大權限、傳輸專案資料到新服務、修改正式環境安全設定，都要確認。
- 同一用途只用一套動畫工具，不同用途可搭配（原本限制整個專案只能一套）。
- Cloudflare：靜態與純前端網站預設 Pages；有後端、登入、資料庫、AI API 等需求時主動評估 Workers，並附選型說明；既有 Pages 專案不得擅自遷移（DEP-M12、DEP-M13）。
- `verify-codex-pr` 完成唯讀安全審查，依使用者決定維持 S0。
- 新專案、既有專案、規範更新各有獨立的導入指令；加入使用結果回報格式。
- 設計平台：URAGAWA 暫停使用；新增 デザインのこと、Parts.；Godly 改為 Recent。

### 停用的編號（不再使用）

| 編號 | 去處 |
|---|---|
| UI-S1 | MO-S1 |
| SEC-S1 | SC-M2、SC-M8 |
| VER-M3 | VER-S3 |

## 正式版之前的草稿（2026-12-25）

草稿當時標示為 1.0.0、1.1.0，現在改稱 0.x，避免和正式版混淆。

| 版本 | 當時標示 | 內容 |
|---|---|---|
| 0.2.0 | 1.1.0 | 設計研究 60／25／15；檔案數、載入量 +10%、0.1% 差異改為提示或參考；資料遷移六項；減少確認 |
| 0.1.0 | 1.0.0 | 六份初版文件 |

若已把草稿放進專案，照 `INSTALL_GUIDE.md`「既有專案」處理：草稿 `AGENTS.md` 第 6、7 節的內容移到 `PROJECT_CONFIG.md`，再換成新的共用區塊。
