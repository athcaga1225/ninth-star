# 聊天版原始檔

`chat/` 裡的 `index.html`、`format.md`、`version.txt` 由這裡產生，不要直接改。

```bash
python3 chat-src/build.py                # 建置
pip install playwright pillow && playwright install chromium   # 只有測試需要
cd chat-src/tests
python3 play.py              # 整套流程、匯入、存讀檔
python3 test_nav.py          # 頁面切換動畫、手勢、減少動態、文字換行
python3 test_resume.py       # 離開再接回不卡住、換場等玩家按
python3 test_calendar.py     # 行事曆與暫停
python3 test_choose.py       # 選角色、多份劇本、外觀
python3 test_endings.py      # 檢查結局
python3 test_relations.py    # 關係與數值
python3 test_scene.py        # 見面、手機、群組、私訊、結局之間的轉場與接回
python3 test_speech.py       # 檢查口語
python3 test_tap.py          # 按鈕點一下就有反應
python3 test_acted.py        # 見面選項選完演出、場景不放自己
python3 test_notice.py       # 通知依字數停留、不會提早被蓋掉
python3 test_fix.py          # 只換台詞、略過句子、重新匯入保留進度
python3 check_ui.py          # 四種尺寸的版面檢查
python3 check_mobile.py      # 手機版：320～430 寬、九個人與長訊息、切字、對比、同類按鈕是否一致
```

測試時不要同時重新建置。小改（樣式、文字、圖示）只跑相關的；動到劇情流程、匯入或存檔才全跑。改到畫面時一定要跑兩支 `check_`，流程見 `.claude/skills/taste-ui/SKILL.md`。跑的都要通過才能推送；時好時壞也算沒過，要找出原因。

| 檔案 | 內容 |
|---|---|
| `template.html` | 頁面骨架 |
| `style.css` | 樣式與 token（檔案後段的規則會覆蓋前段） |
| `core.js` | 狀態、聊天列表、聊天室 |
| `nav.js` | 拿起放下手機、頁面切換動畫與滑動手勢 |
| `rel.js` | 關係頁、除錯 |
| `audit.js` | 結局檢查 |
| `speech.js` | 口語檢查，規則都在 `SAY`，不連任何服務 |
| `run.js` | 劇本執行、匯入檢查、首頁與設定 |
| `spec.md` | 給劇本作者的 JSON 格式說明 |
| `data/` | 大頭圖案、場景插圖、示範劇本（虛構測試角色） |

劇本格式有改動時，同時改 `spec.md`、`data/demo.json` 與 `run.js` 的檢查。
