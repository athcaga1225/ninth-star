# AI 開發共用規範

給 Claude、Claude Code、ChatGPT、Codex 共用的網站開發標準。獨立維護，各專案採用同一套，差異只寫在專案自己的 `PROJECT_CONFIG.md`。
目前版本見 `VERSION.md`。狀態：**文件已完成，實務尚未驗證**。

## 開始使用

| 你要做的事 | 看 |
|---|---|
| 放進新專案或既有專案 | `INSTALL_GUIDE.md`第 1 節（新專案、既有專案各有可貼給 AI 的指令） |
| 更新到新版 | `UPDATE_GUIDE.md` 第 0 節（可貼給 AI 的指令） |
| 回報使用問題 | `UPDATE_GUIDE.md` 第 7 節 |
| 看改了什麼 | `CHANGELOG.md` |
| 看尚未驗證的事項 | `RELEASE_REVIEW.md` |

## 放在專案裡的樣子

```text
專案根目錄/
├─ AGENTS.md            第一層：核心規範（共用區塊＋專案原有內容）
├─ CLAUDE.md            第一層：匯入上下兩份
├─ PROJECT_CONFIG.md    第一層：專案專屬設定，更新時不覆蓋
├─ HANDOVER.md          專案現況（已有 HANDOFF.md 就沿用）
├─ DESIGN.md            專案設計系統（需要時才建立）
└─ docs/ai-standards/   第二、三層：共用規範，整個資料夾一起更新
```

## 三層讀取

**第一層｜每次必讀**

| 文件 | 內容 |
|---|---|
| `AGENTS.md` | 安全、授權、修改範圍、執行方式、基本驗收、文件導覽 |
| `CLAUDE.md` | Claude 專用差異 |
| `PROJECT_CONFIG.md` | 由 `PROJECT_CONFIG_TEMPLATE.md` 建立 |

**第二層｜依任務載入**

| 文件 | 什麼時候 |
|---|---|
| `MASTER_RULES.md` | 程式品質、修改範圍、測試、效能、前端安全、交接 |
| `UI_RULES.md` | 介面、Design Tokens、字級、RWD |
| `DESIGN_RESEARCH.md` | 新網站、大型視覺改版 |
| `TECH_STACK_GUIDE.md` | 選擇技術或函式庫 |
| `MOTION_GUIDELINES.md` | 動畫、GSAP、捲動、Three.js |
| `DATA_RULES.md` | 使用者資料、匯入匯出、資料庫 |
| `DEPLOYMENT.md` | Git、部署、搬遷、版本、回滾 |
| `SKILLS_SECURITY.md` | Skill、MCP、外部工具 |
| `SUPPLY_CHAIN_SECURITY.md` | 套件、CDN、外部素材 |
| `UI_CHECKLIST.md`、`QA_CHECKLIST.md`、`SECURITY_CHECKLIST.md` | 對應任務的驗收 |

**第三層｜需要時才讀**

| 文件 | 用途 |
|---|---|
| `PROJECT_CONFIG_TEMPLATE.md`、`HANDOVER_TEMPLATE.md` | 建立專案文件 |
| `DESIGN_RESEARCH_TEMPLATE.md`、`DESIGN_SYSTEM_TEMPLATE.md`、`VISUAL_QA_TEMPLATE.md` | 設計研究、設計系統、視覺驗收紀錄 |
| `SECURITY_INCIDENT_TEMPLATE.md` | 安全事件紀錄 |
| `SKILLS_REGISTRY.md` | Skill 與 MCP 審查紀錄 |
| `CLOUDFLARE_TEST_PLAN.md` | Cloudflare 首次部署、搬遷的測試方案 |
| `DESIGN_SOURCES.md` | 設計平台檢查結果 |
| `REFERENCES.md` | 規則依據與官方連結 |
| `README.md`、`VERSION.md`、`CHANGELOG.md`、`INSTALL_GUIDE.md`、`UPDATE_GUIDE.md`、`RELEASE_REVIEW.md` | 維護規範本身 |

## 共用與專案的界線

| 共用規範 | 專案設定 |
|---|---|
| 設計研究方法、UI／UX、Tokens、技術選型、動態、安全、程式品質、測試、部署安全、交接 | 名稱、用途、repo、網址、技術架構、授權等級、品牌色與字體、特殊設計、例外、已核准的 Skills 與服務、部署方式、效能預算 |

衝突時：安全與實際授權 → 使用者當次需求 → 專案設定 → 共用規範。
