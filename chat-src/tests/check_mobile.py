"""手機版檢查：窄螢幕、九個人與長內容、切字、對比、同類按鈕是否一致。
用模擬的手機（觸控、3 倍解析度），不能代替 iPhone 真機。用法：python3 check_mobile.py"""
import asyncio, json, sys
from common import *
from playwright.async_api import async_playwright

UI, MORE = [(HERE / f).read_text(encoding='utf-8') for f in ('check_ui.js', 'check_mobile.js')]
from check_views import PHONE, TOP
# 只改測試頁面記憶體裡的資料，不動劇本檔
CROWD = """ST=JSON.parse(JSON.stringify(ST));const k=Object.keys(P).find(x=>x!==ME);
for(let i=1;i<=8;i++){const id='zz'+i;P[id]=[i%2?'測試用很長的名字'+i:'測'+i,...P[k].slice(1)];EM[id]=EM[k];
R[id]={n:P[id][0],c:0,w:id,m:[],t:0,u:0,d:null,hide:false};push(id,{w:id,t:i%2?'這是一則很長的測試訊息，用來確認列表會不會被撐開或切到字':'好'})}"""
VIEWS = {
    '首頁': "home()", '開始遊戲': "home();openWho()", '換名字圖案': "home();openWho();document.getElementById('wx').click()",
    '設定': "home();openSet()", '劇本工具': "home();openTools()",
    '聊天列表・九人': "run++;used=true;home();begin(0,false);run++;" + PHONE + "R.all.hide=0;" + CROWD + "toList();tools()",
    '聊天室・長訊息': "R.all.hide=0;push('all',{w:'lu',t:'這是一則很長的測試訊息，'.repeat(6)});push('all',{w:'lu',t:'https://example.com/'+'a'.repeat(60)});open('all')",
    '關係': "toList();openRel()", '行事曆': "closeRel();setDate('2015-07-18');openCal()",
}
# 既有設計的已知項目：照樣列出，但不算失敗。新增前要先問使用者
KNOWN = {
    'span.gn': '聊天室標題的人數，對比略低（2027-01-01 待使用者決定）',
    'em「輸入訊息」': '輸入框的提示字，對比略低（2027-01-01 待使用者決定）',
}
KNOWN_320 = {'button 30x30': '320 寬時七欄月曆放不下 44px', 'button.td.sel 30x30': '同上'}
KNOWN_BUTTONS = {
    'btn.yr': '章節按鈕是平的圓角方塊，設定裡是圓長條（使用者決定，見 HANDOVER.md）',
    'big.btn': '首頁與設定 18px，其他頁 16px（既有設計）',
}
SIZES = ((320, 568), (375, 667), (390, 844), (430, 932))

async def main():
    bad, kinds = [], {}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, h in SIZES:
            c = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=3, is_mobile=True, has_touch=True)
            pg = await c.new_page(); errors = []
            pg.on('pageerror', lambda e: errors.append(str(e)))
            await pg.goto(URL); await pg.wait_for_timeout(500); print('###', w, h)
            for n, js in VIEWS.items():
                await pg.evaluate("()=>{" + js + "}"); await pg.wait_for_timeout(700)
                top = await pg.evaluate(TOP, n.split('・')[0])
                if top: print(n, '畫面沒有打開，最上層是', top); bad.append((w, n)); continue
                a, m = await pg.evaluate(UI), await pg.evaluate(MORE)
                for k, v in m.pop('buttons').items():
                    for s in v: kinds.setdefault(k, {}).setdefault(s, set()).add(n)
                r = {k: v for k, v in {**a, **m}.items() if v}
                skip = {**KNOWN, **(KNOWN_320 if w == 320 else {})}
                old = [x for v in r.values() if isinstance(v, list) for x in v if any(x == k or x.startswith(k) for k in skip)]
                r = {k: v for k, v in ((k, [x for x in v if x not in old] if isinstance(v, list) else v) for k, v in r.items()) if v}
                print(n, json.dumps(r, ensure_ascii=False) if r else '通過', '（已知：' + '、'.join(old) + '）' if old else '')
                if r: bad.append((w, n))
                if w in (320, 390): await pg.screenshot(path=f'{TMP}/m{w}-{n}.png')
            if errors: print('錯誤', errors); bad.append((w, '錯誤'))
            await c.close()
        await b.close()
    mixed = {k: {s: sorted(x) for s, x in v.items()} for k, v in kinds.items() if len(v) > 1}
    for k in KNOWN_BUTTONS:
        if len(mixed.get(k, {})) == 2: del mixed[k]; print('已知', k, KNOWN_BUTTONS[k])
    print('按鈕樣式不一致', json.dumps(mixed, ensure_ascii=False) if mixed else '無'); print('截圖', TMP)
    if bad or mixed: print('未通過', len(bad), '處'); sys.exit(1)
    print('通過')

asyncio.run(main())
