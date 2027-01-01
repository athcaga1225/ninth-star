# 審查表：taste-skill

名稱：taste-skill（原安裝名 design-taste-frontend）　類型：Skill
審查日期與審查者：2027-01-01，Claude
等級：安裝的部分 **S1（純文件）**；原版整包為 S2（含腳本），沒有安裝

**來源**
- 原始 repo：https://github.com/Leonxlnx/taste-skill ，維護者 Leonxlnx，授權 MIT（`upstream/LICENSE`）
- 版本：2.6.0，commit `033b4aa63209158a6a8dd90c8a20bc2e782efbca`（2026-12-26）
- 已知安全問題：沒有另外查詢漏洞紀錄。使用者直接指定這個 repo

**安裝的檔案（全部讀過，沒有零寬字元）**：見文末雜湊。`upstream/` 是未修改的原文；主檔改名，避免工具自動載入裡面的 hook。

**沒有安裝**
| 內容 | 原因 |
|---|---|
| Stop hook（每次回覆結束時自動執行 `gate.mjs`，上限 600 秒） | 自動執行程式，又耗時間 |
| `scripts/`（兩百多支） | 會啟動 Chrome、執行子程序，部分會連 Google Fonts、Wikimedia、picsum 等網站；只搜尋過，沒有逐支讀完 |
| `assets/`、`library/` 與其餘 `references/` | 整包約 122 MB；內容是宣傳網站的版型、配色與字體，和既有設計衝突 |
| `install.sh`、`taste-copywriting` | 會裝到整台電腦；不需要 |

**安裝部分的行為**：執行程式、安裝套件、連線、讀憑證、改 Git 或部署設定、持久執行，皆為否。
**允許用途**：只限本專案 `chat-src/` 的介面開發與驗收。
**使用者確認**：2027-01-01 指名安裝，限本專案。
**更新**：不自動更新。換版本要重新審查，並更新雜湊。

**SHA-256**
```text
4575a543ab88dad12ccea7d97e563d0bce5b448b06072e65d3264497dad326df  upstream/LICENSE
eb02bf1f1b24813f44bcf548d7036327dd0860379e2fc8699a2b1bbfb8c71e78  upstream/SKILL.original.md
dc23e7b502bdbef2ea45736a3b9162feda3fb561c2ee71329ec7f491de592ff4  upstream/craft-checklist.json
69782579e09d318c930b0d0f9d3dc96606ae2d963eaf585478c223e5d1a0725d  upstream/interactions.md
86e1ca5fae6bb8eff0c4f7bf1d889633590ce5930b3e527145c23edb7860314f  upstream/perf.md
02cd2bb47142d31e552a7e36b69a36c6c13ff245f7e1bc4869d2b97ece55c5e5  upstream/workspace.original.md
a9515fed522dd10f750ca37c533b3e6d490365561cbd63fcdc1c0e5700f6b43d  upstream/writing.md
```
