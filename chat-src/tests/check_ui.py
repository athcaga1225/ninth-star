import asyncio,sys,json
from common import *
from check_views import PHONE,TOP
from playwright.async_api import async_playwright
J=open(HERE/'check_ui.js',encoding='utf-8').read()
S={'首頁':"home()",'開始遊戲':"home();openWho()",'換名字圖案':"home();openWho();document.getElementById('wx').click()",'設定':"home();openSet()",'劇本工具':"home();openTools()",'聊天列表':"run++;used=true;home();begin(0,false);run++;"+PHONE+"R.all.hide=0;push('all',{w:'lu',t:'誰吃了我的布丁'});toList();tools()",'聊天室':"R.all.hide=0;open('all')",'關係':"toList();openRel()",'行事曆':"closeRel();setDate('2015-07-18');openCal()"}
async def main(p0=sys.argv[1] if len(sys.argv)>1 else str(PAGE)):
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w,h in((390,844),(360,800),(820,1180),(1440,900)):
            pg=await b.new_page(viewport={'width':w,'height':h});er=[];pg.on('pageerror',lambda e:er.append(str(e)));pg.on('console',lambda m:er.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None);await pg.goto('file://'+p0);await pg.wait_for_timeout(500);print('###',w,h)
            for n,js in S.items():
                try: await pg.evaluate("()=>{"+js+"}")
                except Exception as e: print(n,'ERR',str(e)[:120]);continue
                await pg.wait_for_timeout(700);top=await pg.evaluate(TOP,n);assert not top,f'{n} 沒有打開，最上層是 {top}';r=await pg.evaluate(J);r={k:v for k,v in r.items() if v};print(n,json.dumps(r,ensure_ascii=False) if r else '通過')
                if n=='首頁': await pg.wait_for_timeout(1800);await pg.screenshot(path=TMP+f'/u{w}.png')
            print('console',er);await pg.close()
asyncio.run(main())
