# INSTALL_GUIDE：導入方式

第三層｜導入時才讀。原則：**合併，不覆蓋；備份後才改；不刪除專案原有的重要設定。**
導入只改文件，不改網站程式，也不變更授權等級。

## 1. 直接貼給 AI 的指令

先附上文件包，再貼對應的一段。更新規範的指令在 `UPDATE_GUIDE.md`。

### 新專案

```text
請依照附件的 INSTALL_GUIDE.md 第 2 節，把這套共用規範 v1.0.0 導入這個新專案。
1. 共用文件放到 docs/ai-standards/，AGENTS.md 與 CLAUDE.md 放在根目錄，不留重複副本。
2. 用 PROJECT_CONFIG_TEMPLATE.md 建立 PROJECT_CONFIG.md，只填我說過或能查證的內容，其他寫「待補」。
3. 授權等級填 B，除非我在這段話裡明確指定其他等級。
4. 只建立文件，不安裝套件、Skill、MCP，也不建立 Cloudflare 專案或部署。
5. 完成後執行第 5 節驗收，列出結果與待補項目。沒測的寫「未測」。
專案名稱與用途：〔填寫〕
```

### 既有專案

```text
請依照附件的 INSTALL_GUIDE.md 第 3 節，把這套共用規範 v1.0.0 合併到這個既有專案。
1. 先記下目前 SHA，並盤點既有的 AGENTS.md、CLAUDE.md、DESIGN.md、HANDOFF.md 與其他規範。
2. 用合併方式處理，不可覆蓋或刪除專案原有的重要設定。每一條舊規則都要有去處。
3. 從程式碼與既有文件查證後填寫 PROJECT_CONFIG.md，查不到寫「待補」。
4. 授權等級沿用既有紀錄；無法確認就填 B，不可自行提升。
5. 只改文件，不改網站程式、不遷移部署平台、不安裝任何工具。
6. 舊規則比安全底線寬鬆時，不刪原文，列為衝突告訴我。
7. 照專案授權等級提交。完成後執行第 5 節驗收，列出：新增檔案、合併內容、衝突、待補項目、未測項目。
```

## 2. 新專案

1. 建立 `docs/ai-standards/`，放入文件包全部 `.md`。`project-configs/` 資料夾不用放。
2. 把 `AGENTS.md`、`CLAUDE.md` 移到專案根目錄（`docs/ai-standards/` 內不留副本，避免 AI 重複讀取）。
3. 把 `PROJECT_CONFIG_TEMPLATE.md` 複製為根目錄的 `PROJECT_CONFIG.md`，填已知內容。
4. 第一次交接或中型任務完成時，才由範本建立 `HANDOVER.md`。
5. 執行第 5 節驗收。

## 3. 既有專案

1. **備份**：記下目前 SHA；有未提交的修改先不要動。授權 A 只在本地做，授權 B 開分支與 PR。
2. 放入 `docs/ai-standards/`，同樣不留 `AGENTS.md`、`CLAUDE.md` 副本。若這個資料夾已有同名內容，先比對，不直接取代。
3. **盤點**：列出 `AGENTS.md`、`AGENTS.override.md`、`CLAUDE.md`、`.claude/`、`DESIGN.md`、`HANDOFF.md`、`README.md` 內的規則。
4. **逐條合併**：

| 既有內容 | 處理 |
|---|---|
| 專案事實（指令、路徑、網址、品牌、分工） | 搬到 `PROJECT_CONFIG.md`，或留在 `AGENTS.md` 共用區塊外；二選一，不重複 |
| 和共用規範相同 | 保留共用版本，並在第 9 節「既有規則」記一行 |
| 比共用規範更嚴格 | 保留，專案規則優先 |
| 設計或技術上不同 | 保留專案做法，寫進「例外」或 `DESIGN.md` |
| 比安全底線更寬鬆 | **不刪除原文**，列為衝突並告知使用者；處理前以安全底線為準 |
| 授權紀錄 | 原樣保留；說法不一致或無法確認時用 B |
| 看不懂用途 | 保留並標「待確認」 |

5. **插入共用區塊**：把新的 `AGENTS.md` 整段（從 `AI-DEV-STANDARDS:BEGIN` 到 `END`）放在既有 `AGENTS.md` 最上方，原內容放在區塊下方。`CLAUDE.md` 同樣處理，並移除重複的 `@AGENTS.md`。
6. 已有 `HANDOFF.md`、`DESIGN.md` 就沿用，不建立第二份，也不為了格式重寫。
7. 執行第 5 節驗收，再提交。

## 4. 各工具怎麼讀

| 工具 | 自動讀取 | 注意 |
|---|---|---|
| Codex | 根目錄到目前資料夾的 `AGENTS.md`，預設合計 32 KiB | 官方文件沒有說明會展開 `@` 匯入，所以 `AGENTS.md` 用文字要求讀 `PROJECT_CONFIG.md`。有 `AGENTS.override.md` 時，同層 `AGENTS.md` 會被忽略 |
| Claude Code | `CLAUDE.md`，並展開其中的 `@` 匯入 | 有 `CLAUDE.md` 時預設不會直接讀 `AGENTS.md`，所以匯入那一行不能刪 |
| ChatGPT、一般 Claude 對話 | 不會自動讀 repo | 附上 `AGENTS.md`、`PROJECT_CONFIG.md`，再加這次任務需要的一份文件 |

沒有安裝時也能用：把上表的檔案附到對話即可。

## 5. 導入驗收

| # | 檢查 | 通過條件 |
|---|---|---|
| 1 | 位置 | 根目錄有 `AGENTS.md`、`CLAUDE.md`、`PROJECT_CONFIG.md`；`docs/ai-standards/` 有其餘文件 |
| 2 | 共用區塊 | `AGENTS.md`、`CLAUDE.md` 各只有一組 BEGIN 與 END，版本與 `VERSION.md` 相同 |
| 3 | 沒有遺失 | 用 `git diff` 比對，原有規則每一條都有去處 |
| 4 | 授權 | 與既有紀錄相同，或為 B |
| 5 | 沒有假設 | 查不到的欄位都是「待補」 |
| 6 | 大小 | `AGENTS.md` 合計小於 32 KiB；太長就把專案細節移到其他文件 |
| 7 | 讀得到 | 問 AI：「這個專案的授權等級是什麼？改按鈕顏色要讀哪些文件？」答案應是設定中的等級，以及 `UI_RULES.md` 相關章 |
| 8 | 網站沒變 | 除文件外沒有其他檔案變更 |
| 9 | 公開範圍 | 由根目錄直接發布的網站，`.md` 也可能被公開讀取；確認沒有機密或私人資訊 |

Claude Code 可用 `/memory` 查看載入的檔案。Codex 可在根目錄執行 `codex --ask-for-approval never "Summarize the current instructions."`。

## 6. 取消導入

還原第 3 節第 1 步記下的版本，或移除共用區塊與 `docs/ai-standards/`。`PROJECT_CONFIG.md` 保留。
