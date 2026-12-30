# 《第九封訊息》劇本 JSON 格式說明

你負責寫劇本，請照這份格式輸出 JSON，匯入後就能直接玩。角色、主角、章節、結局全部由 JSON 決定。

## 交件規則

1. 只輸出一個 JSON，放在程式碼區塊裡。不要加註解，不要用「…」省略內容，不要多逗號。
2. 每次都交一份完整的劇本：title、player、cast、rooms、chapters、endings 都要有。只改一章時，也要連同其他章一起給。
3. 代號（角色、聊天室、紀錄名稱）用英文小寫，顯示給玩家的文字用繁體中文。
4. 旁白和對話裡要用引號時，請用「」，不要用英文雙引號。

## 這次更新（舊劇本不用改，都能照常匯入）

| 項目 | 新做法 | 舊寫法 |
|---|---|---|
| 關係 | 新增 relations、add、relation，數值可以比大小（選用） | 沒寫就完全沒有，也不會出現關係頁 |
| 行事曆 | 新增 calendar、event、chapter 的 date | 沒寫就是空的行事曆 |
| place | 只換背景，手機、聊天室、訊息都留在原位 | 不用改 |
| lock | 隔了兩小時、換日期、或章節第一次才顯示鎖定畫面；其餘時候改成從上方跳通知 | 不用改 |
| unsent | 改成切到對方的手機，用 phone 指定是誰，放在哪裡都可以 | owner 仍可用，但看不到大頭和聊天內容 |
| 角色訊息通知 | 不寫 title | 有寫會提醒，並改用自動名稱 |
| 通知和第一句重複 | 自動略過，只顯示一次 | 建議刪掉重複那句 |

## 整體結構

```
{
 "title":"遊戲標題", "subtitle":"標題下的小字", "group":"團名", "heading":"故事名", "intro":"首頁介紹",
 "player":"a1",
 "cast":{ "a1":{"name":"角色名","icon":"orange","color":"#f5d3a7"} },
 "rooms":[
   {"id":"all","name":"群組名","members":9},
   {"id":"a2","name":"對方在手機裡的名字","who":"a2","hidden":true}
 ],
 "chapters":[ {"id":"2015","title":"2015 年","short":"2015","date":"2015-04","defaults":{"help":"no"},"steps":[ … ]} ],
 "calendar":{ "events":[ … ] },
 "endings":[ {"id":"e1","tag":"結局一","title":"結局名","text":"結局文字","hint":"還沒解鎖時的提示"} ],
 "routes":[ {"label":"2024 年之後走哪條路","options":[{"text":"路線一","set":{"route":"one"}}]} ]
}
```

- player：玩家扮演的角色代號。遊戲開始前會先選角色，**一份 JSON 只寫一個主角**。要讓另一位也能選，就另外做一份，player 換成她。所有劇本的角色代號要一致。
- with：可以不寫。這條路線的對象，寫角色代號。同一個主角有好幾位對象時一定要寫，每位對象一份 JSON，玩家選完主角會再選故事，按鈕上的字是 heading。
- cast 裡每位成員可以加 `"role":"隊長"`，會顯示在選角色的卡片上。不確定就不要寫。
- icon：ribbon 蝴蝶結、flower 花、orange 橘子、rabbit 兔子、chocolate 巧克力、eagle 老鷹、dog 小狗、bear 小熊、unicorn 獨角獸、mic 麥克風、penguin 企鵝、deer 鹿、strawberry 草莓、tiger 老虎、blueberry 藍莓、raspberry 覆盆莓、peach 桃子、hamster 倉鼠。寫英文或中文都可以，每個人用不同的。成員一定要從這 18 個裡面選，寫別的會自動配一個。只有標了 npc 的家人、經紀人，寫其他一到兩個字會變成文字頭像。
- color：代表色，圖案和對話框會跟著變。icon 和 color 可以不寫，之後也能在劇本工具裡改。
- rooms：群組寫 members（人數），私訊寫 who（角色代號）。hidden 代表一開始不出現，有人傳訊息時會自動出現。
- 不是成員的人（家人、經紀人）也寫在 cast，加上 `"npc":true`，就不會出現在選擇角色和群組圖示裡（一定要標），例如 `"mom":{"name":"媽媽","icon":"媽","npc":true}`。
- history：可以不寫。放在 rooms 裡，代表開場前就有的舊訊息，讓聊天列表像真的手機，例如 `{"id":"mom","name":"媽媽","who":"mom","history":[["mom","湯要放冰箱第二層","昨天"]]}`。
- 聊天列表會自動排序，最新的在最上面，沒有訊息的聊天室不會出現，換年後舊的會顯示成上一年。不用自己整理。
- defaults：直接從這一章開始玩時，用來補上前面章節的選擇。
- 每一章開頭會先出現地點、date 和 title，玩家按「開始」才進入劇情。想多寫一兩句開場白，就加 `"opening":["第一句。","第二句。"]`，可以不寫。
- routes：可以不寫。會放在劇本工具裡，方便測試不同路線，玩家看不到。

## 紀錄與條件

- 記住玩家的選擇：`"set":{"help":"yes"}`，值一律用文字。
- 依照紀錄改變內容：`"when":{"help":"yes"}`。任何步驟、選項、通知、台詞都可以加 when。
- 其中一個就成立：`"when":{"help":["yes","tell"]}`。不是這個才成立：`"when":{"help":{"not":"no"}}`。寫兩個名稱代表兩個都要成立。

## 台詞寫法

`["a2","台詞"]`，要加條件時寫成 `{"who":"a2","text":"台詞","when":{"help":"yes"}}`。

說話的人可以寫：角色代號（寫玩家的代號就是玩家自己說話）、note（旁白）。聊天室裡玩家自己的訊息會先打在輸入框，玩家按送出才會發出去，所以不要連續寫太多句。聊天室裡還可以用 `["typing","a2"]`（正在輸入，又停了）和 `["recall",""]`（收回上一則訊息）。

## 步驟（steps）

手機
- 時間：`{"type":"time","value":"21:10"}`，只要寫每一段的開始時間。之後會隨著對話自動往前走，大約四到五則訊息過一分鐘。
  換日期時寫 `{"type":"time","date":"2015-07-19","value":"08:00"}`。date 不確定就只寫 `2015-07` 或 `2015`。
- 換背景：`{"type":"place","id":"stairs"}`，手機不會收起來，聊天可以直接接著寫。
- 鎖定畫面：`{"type":"lock","place":"dorm6","date":"2015 年 7 月 18 日 星期六","room":"all","notes":[{"from":"app:cal","title":"行事曆","text":"…"},{"from":"a2","text":"…"}]}`
  不用擔心手機一直收起來：離上一段不到兩小時、又是同一天，就不會出現鎖定畫面，通知會從上方跳出來。一定要顯示時加 `"show":"always"`，一定不要時加 `"show":"never"`。date 寫完整年月日時，行事曆會自動跟著換日。
  只有最後一則通知可以點，點了會打開 room，所以有寫 room 時，最後一則一定要是角色傳的訊息，行事曆這類放前面。最後一則如果是角色傳的，會自動變成聊天室的第一則訊息，後面不用再寫一次。一次 2 到 4 則。
  角色傳的訊息通知不用寫 title，會自動顯示：群組是「群組名＋角色名：內容」，私訊是對方的名字。前面幾則如果也是訊息，就加上 room，例如 `{"from":"a2","room":"all","text":"…"}`。改狀態、改暱稱這種不是訊息的通知才寫 title。
  from 可用角色代號，或 app:cal 行事曆、app:sun 天氣、app:time 時間紀錄、app:pen 提醒、app:mom 家人。
- 聊天：`{"type":"chat","room":"a2","lines":[["a2","你好"],["note","旁白"]]}`
- 插進來的訊息：`{"type":"notice","room":"mom","lines":[["mom","吃飯了嗎"]],"read":{"mom":"read"}}`
  不打斷劇情，玩家可以看也可以不看，適合家人、經紀人。點開才會記下 read，後面可以用 when 判斷他有沒有看。
- 玩家回訊息：`{"type":"reply","room":"a2","options":[{"text":"好。","set":{"x":"1"},"then":[ 步驟 ]},{"text":"為什麼？","then":[ 步驟 ]}],"meet":{"then":[ 步驟 ]}}`
  1 到 3 句，玩家按「換一句」切換。meet 是「放下手機」，不需要就不要寫，按鈕不會出現。「先不回」（hold）已經取消，玩家選不到，請改成一句可以送出的話。
- 見面後接來電：最後一句寫手機響了就好，不用寫 button，三秒後會自動出現來電畫面。
- 聊天列表的時間會自動換算成「昨天」或日期，所以每一章的 date 請寫完整年月日。
- 按鈕，換場前用：`{"type":"button","text":"去廚房"}`。玩家按了才會往下。人在見面場景時，按鈕直接出現在場景下面，不會先拿起手機；在手機裡時，按鈕出現在聊天列表。
  沒寫也沒關係，系統會看下一段是什麼自己放：接另一場見面或結局是「繼續」，接聊天室、私訊是「拿起手機」，從手機去見面是「放下手機」。中間夾 time、set、if 不影響。離開聊天室由玩家按左上角返回。
- 通話：`{"type":"call","with":"a2","place":"stairs","outgoing":true,"lines":[["a2","喂？"]]}`，outgoing 代表玩家打過去。
- 改聊天室名稱：`{"type":"rename","room":"a2","name":"新名字"}`
- 顯示或隱藏聊天室：`{"type":"room","id":"a2","hidden":false}`

主動找人
- `{"type":"free","limit":2,"people":[{"room":"a2","options":[{"text":"玩家先傳的話","then":[ 步驟 ]}],"set":{"asked":"yes"},"then":[ 步驟 ],"last":true}],"none":{"set":{},"then":[ 步驟 ]}}`
  options 是玩家可以先傳的話，1 到 3 句。then 是不管傳哪句都會發生的事。last 代表聊完這個人就結束。none 是誰都沒找時發生的事。

見面
- 開始：`{"type":"meet","place":"kitchen1","title":"廚房","cast":["a1","a2"],"lines":[["note","旁白"],["a2","台詞"]],"button":"最後一顆按鈕的字"}`
- 選擇：`{"type":"choice","options":[{"text":"「說出來的話」","set":{},"then":[ 步驟 ]},{"text":"做一個動作"}]}`，2 到 4 個。
  選完會先演出來再接 then：「」裡的話變成玩家的對話框；動作會變成一句描述，自動在前面加「你」，例如「蹲下來，跟她一起找」會顯示「你蹲下來，跟她一起找。」。所以說出口的話一定要用「」，動作直接寫動詞，不要寫「我」；then 不用再重複一次。兩個可以寫在一起：`把外套遞過去，「穿著吧」`。
- 場景上的頭像不會顯示玩家自己，cast 有沒有寫都可以。
- 同一個場景接著演：`{"type":"talk","lines":[ … ]}`。前面先寫 place 換地點的話，背景、地點名稱和頭像會一起換成新的一場，頭像是這段會說話的人

流程
- 分支：`{"type":"if","test":{"help":"yes"},"then":[ 步驟 ],"else":[ 步驟 ]}`
- 只記錄：`{"type":"set","values":{"x":"1"}}`，加減數值用 add
- 沒有送出的話：`{"type":"unsent","phone":"a2","room":"a2","hint":true,"title":"她打了，又刪掉","lines":[{"time":"21:15","text":"…","when":{"help":"yes"}},{"text":"真的有送出的話","sent":true}],"closing":"收尾的一句話"}`
  畫面會淡出，標示「某某的手機」，切到對方手機打字又刪掉，再回到原本的劇情。玩家看得到，主角不知道，所以後面的台詞不能讓主角提到這些內容。
  phone 是誰的手機（必填）。room 是哪個聊天室，寫了會顯示最近三則訊息。hint 會先在聊天室出現一次「正在輸入」又消失，要停在同一個聊天室才看得到。hint、title、time、closing、when_text（預設「同一時間」）都可以不寫。
  放在任何一段劇情自然結束的地方，需要時才用。**不用每年都有，也不用放在年底**。想更早埋伏筆，就在前面的聊天用 `["typing","a2"]`。
- 結局：`{"type":"ending","id":"e1"}`

## 哪些要點，哪些會自動往下

台詞和訊息會自動往下，電話講完由對方掛斷。換場一定等玩家自己按：章節開頭的「開始」、button、見面最後一句的 button、放下手機、拿起手機、結局前。剛按過就不會再問第二次。其他要點的時候是：打開訊息、接電話、回訊息、做選擇、決定找誰。連續超過 15 句沒有任何一個，玩家會覺得只是在看，請安排一個選擇。

## 關係（選用）

不寫 relations 的劇本照常能玩，也不會出現「關係」頁。原則：**數值在背後運作，感情透過劇情呈現**。

寫在最外層：

```
"relations":{
 "values":{
  "trust":{"name":"信任","start":20,"min":0,"max":100},
  "heart":{"name":"心動","start":0,"only":["a2"]}
 },
 "states":{"friend":"普通朋友","close":"親近朋友","unsure":"曖昧","dating":{"name":"正式交往","exclusive":true},"cool":"關係冷卻","ex":"分手"},
 "people":{
  "a2":{"state":"friend","note":"還不太熟。","start":{"trust":10}},
  "a3":{"state":"friend"}
 },
 "pairs":[{"id":"p1","who":["a3","a4"],"state":"friend"}]
}
```

- values：數值是「這位角色對主角」的程度。只寫 name 也可以，預設從 0 開始，範圍 0 到 100。only 是只有哪些角色有這個數值，心動請只寫戀愛對象。數值之間不會互相影響。
- states：關係狀態的代號和顯示文字，可以自己取。exclusive 代表正式關係，同一個人同時有兩段時，「檢查結局」會提醒。
- people：會出現在關係頁的角色。start 可以設定她自己的初始數值。`"known":false` 代表先不要出現在關係頁，等之後的 relation 步驟寫 `"known":true` 才出現。
- pairs：副線配對，只有狀態，沒有數值。預設玩家不知道，不會出現在關係頁。

**加減數值**：在選項、meet、people、none 加上 `"add":{"trust.a2":5}`，可以是負數，可以一次寫好幾個。也能單獨成一步：`{"type":"set","add":{"trust.a2":5}}`。直接指定：`"set":{"trust.a2":"50"}`。
不用每個選項都加減，只改變對話或事件的選項一樣有意義。

**比大小**：`"when":{"trust.a2":{"min":40}}`、`{"max":60}`、`{"min":40,"max":60}`。可以和其他紀錄寫在一起，全部成立才算：`"when":{"trust.a2":{"min":40},"told_secret":"yes","state:a2":"close"}`。

**改變關係**：`{"type":"relation","who":"a2","state":"close","note":"最近開始主動找你聊天。"}`
- 只會在劇情走到這一步時改變，**不會因為數值夠了就自動交往或分手**。
- note 是關係頁上的一句近況，可以只改 note 不改 state。
- `"secret":true`：真正的關係變了，但關係頁先不顯示，避免提前爆雷。之後再寫一次同樣的 state、不加 secret，頁面才會更新。
- 副線：`{"type":"relation","pair":"p1","state":"unsure"}`。玩家在劇情裡得知之後，加上 `"known":true`，才會出現在關係頁的「你知道的事」。
- 判斷狀態：`"when":{"state:a2":"dating"}`、`"when":{"state:p1":["unsure","dating"]}`。

**角色知不知道某件事**：用一般紀錄寫，建議取名 `know.角色.事情`，例如 `"set":{"know.a3.secret":"yes"}`，之後 `"when":{"know.a3.secret":"yes"}`。角色沒看到、沒聽到、沒被告知的事，不能靠信任夠高就知道。
**接受或拒絕過邀約**：也用紀錄寫，例如 `"set":{"invite_movie":"refused"}`。

從某一章開始測試時，數值和狀態可以寫在那一章的 defaults：`"defaults":{"trust.a2":"45","state:a2":"close","seen:a2":"close"}`。seen 是玩家在關係頁看到的狀態。

**結局規則**：每個結局至少由三個不同年份的選擇一起決定，不能只靠最後一章，也不能只靠一個數值。劇本工具的「檢查結局」會自動檢查這兩點。

## 行事曆

玩家在聊天列表下方可以隨時打開。看行事曆時劇情會暫停，不會消耗自由時間。

行程寫在最外層的 calendar：

```
"calendar":{
 "ahead":1,
 "events":[
  {"id":"show1","date":"2015-07-19","time":"08:00","kind":"official","title":"行程名稱","text":"補充說明","place":"studio"},
  {"id":"fan1","date":"2015-08","kind":"official","title":"只知道月份的行程"},
  {"id":"bday1","date":"07-25","yearly":true,"kind":"birthday","title":"某某生日"},
  {"id":"debut","date":"07-18","yearly":true,"since":2016,"kind":"anniversary","title":"出道週年"},
  {"id":"date1","date":"2015-07-19","time":"21:00","kind":"private","title":"私人約定"}
 ]
}
```

- kind：official 官方活動、personal 個人活動、birthday 生日、anniversary 出道週年、private 私人約定、free 自由時間。要改名稱、顏色或增加種類，寫 `"kinds":{"trip":{"name":"旅行","color":"#3fae8c"}}`。
- **日期或時間不確定就不要編**：date 可以只寫 `2015-08`（顯示「日期未定」）或 `2015`（顯示「月份未定」），time 直接不寫（顯示「時間未定」）。
- private 一開始看不到，要用下面的 event 解鎖。其他種類直接顯示。
- from：到了這個日期才看得到，例如 `"from":"2015-07-10"`，適合還沒公布的活動。
- when：符合條件才顯示，寫法和其他地方一樣。
- ahead：最多能往後看幾個月，預設 1。過去的月份都能看。
- 每一章請寫 date，直接從那一章開始玩時，行事曆才知道是哪一天。

劇情中新增或更動行程，用步驟：

- 解鎖寫好的約定：`{"type":"event","do":"unlock","id":"date1"}`
- 新增：`{"type":"event","do":"add","id":"date2","date":"2015-08-01","time":"19:00","kind":"private","title":"看電影"}`
- 改時間或內容：`{"type":"event","do":"change","id":"date1","time":"22:00"}`
- 取消（留在行事曆上，畫線標示）：`{"type":"event","do":"cancel","id":"date1"}`
- 移除（完全看不到）：`{"type":"event","do":"remove","id":"date1"}`

手機在畫面上時會跳通知，不要通知就加 `"quiet":true`。要依玩家選擇執行，就加 when。

後面的劇情可以判斷行程狀態：`"when":{"event:date1":"on"}`。on 是有這個約定，cancel 是取消了，none 是看不到。

章節測試：直接從某一章開始、又沒有玩過前面時，用 `"startEvents":[{"do":"unlock","id":"date1"}]` 寫在那一章，補上前面該有的約定。

**所有路線共用的行程**：另外做一份只有 calendar 的 JSON，`{"calendar":{"events":[ … ]}}`，在劇本工具單獨匯入一次。之後換其他劇本會保留，同一個 id 再匯入就會更新。劇本自己的 calendar 只放這條路線的約定；id 相同時以劇本的為準。要整份換掉就加 `"replace":true`。

## 寫作提醒

- 一則訊息最好 20 個字以內，超過 45 個字會被提醒。
- 台詞要像朋友在傳訊息：先說最想說的，對方猜得到的就省略，前因後果不要一次講完。
- 不要每句都用「欸」開頭。要叫對方可以用「欸欸」，大部分直接講就好。
- 每個選項後面都要有不同反應，態度也要明顯不同。
- 前面用 set 記下的事，後面至少用 when 兌現一次。

## 只改台詞的時候

如果只是修改台詞的文字，不用輸出整份劇本，只要輸出有改的句子：

```json
{"fix":[
 {"who":"a2","old":"原句","new":"改好的句子"},
 {"who":"a2","old":"原句","new":["第一則","第二則"]}
]}
```

- old 要和原句一字不差，標點也一樣。同一個人說的同一句話，出現幾次就會一起換。
- 選項也可以改；見面的選項只寫「」裡面的話。
- 旁白、標題、步驟、條件要改的話，還是輸出整份。

## 可以用的場景（place）

- `dorm` 宿舍房間、`dorm@day` 宿舍房間（白天）、`dorm@off` 宿舍房間（關燈）
- `dorm1` 單人房、`dorm1@night` 單人房（晚上）、`dorm1@off` 單人房（關燈）
- `dorm2` 雙人房、`dorm2@night` 雙人房（晚上）、`dorm2@off` 雙人房（關燈）
- `dorm3` 三人房、`dorm3@night` 三人房（晚上）、`dorm3@off` 三人房（關燈）
- `dorm4` 四人房、`dorm4@night` 四人房（晚上）、`dorm4@off` 四人房（關燈）
- `dorm6` 練習生宿舍、`dorm6@day` 練習生宿舍（白天）、`dorm6@off` 練習生宿舍（關燈）
- `dorm1b` 隔間單人房（從客廳隔出來的小空間）、`dorm1b@night` 隔間單人房（晚上）、`dorm1b@off` 隔間單人房（關燈）
- `dorm1c` 單人房（亮色：奶白配薄荷綠）、`dorm1c@night` 單人房（亮色，晚上）、`dorm1c@off` 單人房（亮色，關燈）
- `dorm2old` 舊宿舍雙人房、`dorm2old@night` 舊宿舍雙人房（晚上）、`dorm2old@off` 舊宿舍雙人房（關燈）
- `dorm3old` 舊宿舍三人房、`dorm3old@night` 舊宿舍三人房（晚上）、`dorm3old@off` 舊宿舍三人房（關燈）
- `dormstairs` 房門口
- `living` 客廳、`living@night` 客廳（晚上）、`living@off` 客廳（關燈）
- `living1` 小客廳、`living1@night` 小客廳（晚上）、`living1@off` 小客廳（關燈）
- `living3` 新家客廳、`living3@night` 新家客廳（晚上）、`living3@off` 新家客廳（關燈）
- `kitchen` 廚房
- `kitchen1` 舊宿舍廚房
- `kitchen3` 新家廚房
- `studio` 練習室、`studio@night` 練習室（晚上）
- `mystudio` 個人工作室
- `vocal` 練唱室
- `recording` 錄音室
- `office` 公司辦公室
- `stairs` 公司樓梯間
- `rooftop` 頂樓、`rooftop@day` 頂樓（白天）、`rooftop@dusk` 頂樓（傍晚）
- `backstage` 後台
- `waiting` 待機室
- `stage` 舞台、`stage@rehearsal` 舞台（彩排）
- `concert` 演唱會、`concert@rehearsal` 演唱會（彩排）
- `musicshow` 音樂節目
- `awards` 頒獎典禮
- `final` 決賽舞台
- `judge` 評審席
- `tvshow` 綜藝節目
- `talkshow` 談話節目
- `photo` 攝影棚
- `fansign` 簽名會
- `van` 保母車上、`van@day` 保母車上（白天）
- `airport` 機場
- `hotel` 飯店
- `hotel1` 飯店單人房
- `hotel2` 飯店雙人房
- `hotel4` 飯店四人房
- `hotelhall` 飯店走廊
- `abroad` 國外街頭
- `street` 街上、`street@day` 街上（白天）、`street@rain` 街上（雨夜）、`street@day-rain` 街上（雨天）
- `store` 便利商店
- `restaurant` 餐廳、`restaurant@night` 餐廳（晚上）
- `bistro` 小酒館
- `cafe` 咖啡廳
- `dogcafe` 狗狗咖啡廳
- `park` 公園
- `amusement` 遊樂園
- `cinema` 電影院
- `karaoke` KTV
- `beach` 海邊
- `outdoor` 戶外
- `birthday` 生日派對

## 格式範例

**只用來看格式。角色、團名、台詞、行程和劇情都不可以沿用**，要全部換成自己的內容；輸出前請確認沒有留下範例的任何一句話。

```json
{
 "title":"（劇本名稱）","subtitle":"（副標題）","group":"（團名）","heading":"示範：誰吃了布丁","intro":"大約三分鐘。這份只是用來看有哪些玩法，角色和劇情都可以全部換掉。",
 "player":"hana",
 "cast":{
  "hana":{"name":"角色甲","icon":"raspberry"},"rin":{"name":"角色丁","icon":"tiger","color":"#f08584"},"lu":{"name":"角色乙","icon":"rabbit"},"an":{"name":"角色丙","icon":"penguin"},"qiao":{"name":"角色戊","icon":"eagle"},
  "mom":{"name":"媽媽","icon":"媽","color":"#f5d3a7","npc":true},"mgr":{"name":"經紀人","icon":"經","color":"#c7dc93","npc":true}
 },
 "rooms":[{"id":"all","name":"（團名）","members":5},{"id":"lu","name":"角色乙","who":"lu","hidden":true},{"id":"an","name":"角色丙","who":"an","hidden":true},{"id":"qiao","name":"角色戊","who":"qiao","hidden":true},{"id":"mom","name":"媽媽","who":"mom","history":[["mom","湯要放冰箱第二層","昨天"]]},{"id":"mgr","name":"經紀人","who":"mgr","history":[["mgr","明天的車七點到","週四"]]}],
 "routes":[{"label":"測試：假設已經問到線索","options":[{"text":"有","set":{"clue":"yes"}},{"text":"沒有","set":{"clue":"no"}}]}],
 "relations":{
  "values":{"trust":{"name":"信任","start":20}},
  "states":{"new":"剛認識","friend":"普通朋友","close":"親近朋友"},
  "people":{
   "rin":{"state":"friend","note":"話不多，但會幫大家留門。"},
   "lu":{"state":"friend","note":"常常在找東西。","start":{"trust":25}},
   "an":{"state":"friend","note":"什麼都會記下來。"},
   "qiao":{"state":"new","note":"大部分時間在睡覺。"}
  },
  "pairs":[{"id":"rin_an","who":["rin","an"],"state":"friend"}]
 },
 "calendar":{"ahead":1,"events":[
  {"id":"eval1","date":"2015-07-10","time":"14:00","kind":"official","title":"月底評價","place":"studio"},
  {"id":"show1","date":"2015-07-19","time":"08:00","kind":"official","title":"團體練習","text":"遲到的人請大家喝飲料"},
  {"id":"solo1","date":"2015-07-22","kind":"personal","title":"角色丙的錄音"},
  {"id":"fan1","date":"2015-08","kind":"official","title":"第一次見面會"},
  {"id":"bday_lu","date":"07-25","yearly":true,"kind":"birthday","title":"角色乙生日"},
  {"id":"debut","date":"07-18","yearly":true,"since":2016,"kind":"anniversary","title":"出道週年"},
  {"id":"pudding","date":"2015-07-19","time":"21:00","kind":"private","title":"和角色乙去買布丁"},
  {"id":"show2","date":"2016-07-18","time":"19:00","kind":"official","title":"一週年見面會","place":"stage"}
 ]},
 "chapters":[
  {"id":"2015","title":"第一天","short":"第一天","date":"2015-07-18","opening":["冰箱裡少了一個布丁。"],"defaults":{"clue":"no","mood":"calm"},"steps":[
   {"type":"time","value":"21:10"},
   {"type":"lock","place":"dorm6","date":"2015 年 7 月 18 日 星期六","room":"all","notes":[{"from":"app:cal","title":"行事曆","text":"明天早上八點練習"},{"from":"lu","text":"誰吃了我的布丁"}]},
   {"type":"chat","room":"all","lines":[["rin","先不要吵。"],["an","冰箱今天被打開 14 次"],["note","你剛好知道其中一次是誰。"]]},
   {"type":"notice","room":"mgr","lines":[["mgr","明天改成六點半"]],"read":{"mgr":"read"}},
   {"type":"reply","room":"all","options":[
     {"text":"不是我。","set":{"mood":"calm"},"then":[{"type":"chat","room":"all","lines":[["lu","我又沒有說是你"]]}]},
     {"text":"是什麼口味？","set":{"mood":"curious"},"then":[{"type":"chat","room":"all","lines":[["lu","重點是口味嗎 ㅡㅡ"],["lu","焦糖"]]}]}]},
   {"type":"free","title":"熄燈前，沒有人找你","limit":2,"people":[
     {"room":"an","options":[{"text":"第 14 次是誰開的？","then":[{"type":"chat","room":"an","lines":[["an","九點零二分"],["an","腳步聲很慢，像在睡覺"]]}]}],"set":{"clue":"yes"}},
     {"room":"lu","options":[{"text":"我可以買一個賠你。","add":{"trust.lu":5},"then":[{"type":"chat","room":"lu","lines":[["lu","不是你吃的，你賠什麼"]]}]},{"text":"你還好嗎？","add":{"trust.lu":10},"then":[{"type":"chat","room":"lu","lines":[["typing","lu"],["lu","我沒有在難過喔"]]}]}],"then":[{"type":"chat","room":"lu","lines":[["lu","早點睡"]]}]},
     {"room":"qiao","options":[{"text":"角色戊，你睡了嗎？"}],"then":[{"type":"chat","room":"qiao","lines":[["qiao","( ˘ω˘ ) zzZ"],["qiao","焦糖…"],["recall",""]]}]}],
    "none":{"set":{"mood":"quiet"}}},
   {"type":"time","value":"21:40"},
   {"type":"meet","place":"kitchen1","title":"廚房","cast":["hana","lu"],"lines":[["note","角色乙蹲在冰箱前面，一層一層地找。"],["lu","說不定是我自己放錯了。"]]},
   {"type":"choice","options":[
     {"text":"蹲下來，跟她一起找","set":{"help":"yes"},"add":{"trust.lu":15},"then":[{"type":"talk","lines":[["note","你們找到一包過期的起司。沒有布丁。"],["lu","……謝謝。"]]}]},
     {"text":"「我知道是誰。」","when":{"clue":"yes"},"set":{"help":"tell"},"then":[{"type":"talk","lines":[["lu","誰？"],["hana","她睡著了，不知道自己吃了。"]]}]},
     {"text":"倒一杯水就走","set":{"help":"no"},"add":{"trust.lu":-5},"then":[{"type":"talk","lines":[["note","背後的冰箱門，關得很輕。"]]}]}]},
   {"type":"talk","lines":[["note","口袋裡的手機響了。"]],"button":"接電話"},
   {"type":"call","with":"rin","place":"stairs","lines":[["rin","便利商店還有十分鐘關門。"],["hana","隊長，你要去買嗎？"],["rin","我只是說，還有十分鐘。"]]},
   {"type":"relation","who":"lu","state":"close","note":"找東西的時候，會先問你。","when":{"help":["yes","tell"],"trust.lu":{"min":25}}},
   {"type":"event","do":"unlock","id":"pudding","when":{"help":["yes","tell"]}},
   {"type":"place","id":"dorm6"},
   {"type":"chat","room":"lu","lines":[{"who":"lu","text":"明天九點，去買布丁","when":{"event:pudding":"on"}},{"who":"lu","text":"晚安","when":{"event:pudding":"none"}}]},
   {"type":"unsent","phone":"lu","room":"lu","hint":true,"title":"她打了，又刪掉","lines":[{"time":"21:15","text":"其實我只是想有人問我一下"},{"time":"21:50","text":"謝謝你陪我找","when":{"help":"yes"}},{"time":"21:50","text":"原來你知道喔","when":{"help":"tell"}},{"time":"21:50","text":"算了，早點睡","when":{"help":"no"}}],"closing":"這一段會跟著你的選擇改變。"}
  ]},
  {"id":"2016","title":"第二天","short":"第二天","date":"2015-07-19","defaults":{"help":"no","mgr":"no"},"steps":[
   {"type":"time","value":"06:20"},{"type":"place","id":"kitchen"},
   {"type":"chat","room":"mgr","lines":[{"who":"mgr","text":"只有你記得改時間","when":{"mgr":"read"}},{"who":"mgr","text":"昨天的訊息你沒看嗎","when":{"mgr":{"not":"read"}}}]},
   {"type":"chat","room":"all","lines":[{"who":"lu","text":"冰箱裡有五個布丁"},{"who":"lu","text":"五個"},{"who":"an","text":"昨晚九點五十五分，有人買的","when":{"help":{"not":"no"}}}]},
   {"type":"lock","date":"2015 年 7 月 19 日 星期日","time":"20:40","place":"living@night","room":"all","notes":[{"from":"app:cal","title":"行事曆","text":"晚上九點，和角色乙去買布丁","when":{"event:pudding":"on"}},{"from":"an","text":"誰要一起去便利商店"}]},
   {"type":"place","id":"store"},
   {"type":"chat","room":"all","lines":[["an","誰要一起去便利商店"],["rin","早點回來。"]]},
   {"type":"relation","pair":"rin_an","state":"close","known":true,"note":"每次都是兩個人一起去便利商店。"},
   {"type":"if","test":{"help":["yes","tell"]},"then":[{"type":"chat","room":"lu","lines":[["lu","你的那個我寫了名字"],{"who":"lu","text":"還有畫兔子","when":{"state:lu":"close"}}]},{"type":"ending","id":"together"}],"else":[{"type":"chat","room":"all","lines":[["lu","我先吃了"]]},{"type":"ending","id":"alone"}]}
  ]}
 ],
 "endings":[{"id":"together","tag":"結局一","title":"寫了名字的布丁","text":"第二天，每個人的布丁上面都有名字。","hint":"陪她一起找，或告訴她你知道的事"},{"id":"alone","tag":"結局二","title":"五個布丁","text":"沒有人說是誰買的。也沒有人問。","hint":"倒一杯水就走"}]
}
```
