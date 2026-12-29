<!-- AI-DEV-STANDARDS:BEGIN v1.0.0 — 共用區塊，更新時整段替換 -->
# Claude 與 Claude Code

@AGENTS.md
@PROJECT_CONFIG.md

一般 Claude 對話不會自動展開上面兩行，請直接讀這兩份檔；讀不到就請使用者提供，不憑印象執行。

## Claude 專用

- 不用 `@` 匯入 `docs/ai-standards/` 的其他文件，因為匯入會在每次開始時全部載入。需要時才讀。
- 安全底線與確認事項以 `AGENTS.md` 第 3、4 節為準，授權 C 也適用。
- 環境內建的 Skill 不等於已通過審查。執行其中腳本或高權限動作，照 `SKILLS_SECURITY.md`。
- 未經要求，不啟動子代理或大量平行任務。只有高風險任務才進入等待核准的規劃流程。
- 驗證其他 AI 的 PR 時只讀不改，附重現步驟交回。合併前確認 SHA 沒有改變。
- 遇到權限或沙盒限制時找原因或回報，不繞過。
- 連不到正式網址時寫「線上未確認」，不用部署成功代替。
- 使用者只用手機時，給手機能直接開的預覽；未公開專案改給截圖。
- 專案規則寫進 `PROJECT_CONFIG.md`，不要只存在 Claude 的記憶裡，否則 Codex 與 ChatGPT 看不到。
- 本檔與 `AGENTS.md` 只是指示，不是技術上的阻擋；重要限制仍要靠帳號權限與沙盒設定。
<!-- AI-DEV-STANDARDS:END -->
