import asyncio,sys,json
from common import *
import play as test
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':760});er=[];pg.on('pageerror',lambda e:er.append(str(e)));sh=[]
        async def snap(n): await pg.wait_for_timeout(420);await pg.screenshot(path=TMP+f'/c_{n}.png');sh.append(n)
        ev=pg.evaluate
        await pg.goto(test.U);await pg.wait_for_timeout(500);await test.start(pg)
        async def until(js,n=900,pl=dict(o=0,r='send',f=['an','lu'])):
            for _ in range(n):
                if await ev(js): return True
                await test.play(pg,pl,limit=1)
            raise Exception('等不到 '+js)
        await until("!!freeOn&&freeOn_wait&&!cur");await snap('list')
        q="JSON.stringify([beats,now,F,EV,freeOn&&freeOn.left,Object.values(R).map(r=>r.m.length)])"
        a=await ev(q);await pg.click('#dv');await snap('cal');print('月份',await pg.inner_text('#cy'),'色點日期',await ev("[...document.querySelectorAll('.cg button')].filter(x=>x.querySelector('i')).map(x=>x.dataset.d)"))
        await pg.click('[data-d="19"]');print('19 日',(await pg.inner_text('#cb2 ul')).replace('\n','｜'));assert '布丁' not in await pg.inner_text('#cb2')
        await pg.click('[data-d="22"]');print('22 日',(await pg.inner_text('#cb2 ul')).replace('\n','｜'));await pg.click('#cn');print('下個月',await pg.inner_text('#cy'),'再往後可按',not await pg.is_disabled('#cn'),(await pg.inner_text('#cb2 ul')).replace('\n','｜'));await snap('next')
        await pg.click('#cy');print('回今天',await pg.inner_text('#cy'),await pg.inner_text('.cg .sel'));await pg.wait_for_timeout(3000);await pg.click('#cx');assert a==await ev(q),'看行事曆推進了劇情';print('看行事曆後狀態不變')
        # 對話進行中打開，劇情要停住
        await ev("open('an')");await until("!!choice&&!R[cur].d.busy");await pg.click('#acts .go');await pg.wait_for_timeout(700);await ev("toList();openCal()");n1=await ev(q);await pg.wait_for_timeout(5000);assert n1==await ev(q),'沒有暫停';await pg.click('#cx');await ev("open('an')");await pg.wait_for_timeout(2500);assert n1!=await ev(q);print('對話中打開會暫停，關掉後繼續')
        # 換場景時手機不動
        await until("evState('pudding')==='on'");await snap('unlock')
        await until("loc==='dorm6'&&mode==='phone'&&!!cur");print('約定解鎖',await ev("[loc,mode,cur]"))
        await ev("toList();openCal()");await pg.click('[data-d="19"]');await snap('cal2');assert '布丁' in await pg.inner_text('#cb2');await ev("closeCal();open('lu')")
        # 存檔、讀檔
        s1=json.loads(await ev("JSON.stringify([gdate,EV,beats])"));await ev("home()");await test.start(pg);await pg.wait_for_timeout(80);s2=json.loads(await ev("JSON.stringify([gdate,EV,beats])"));print('讀檔一致',s1[:2]==s2[:2])
        await until("!document.getElementById('peek').hidden",pl=dict(o=0,r='send',f=[]));await pg.wait_for_timeout(800);await snap('peek1');await pg.wait_for_timeout(1500);await snap('peek2')
        for _ in range(60):
            if (await pg.inner_text('#pf') if await pg.query_selector('#pf') else '').startswith('其實我只'): break
            await pg.wait_for_timeout(100)
        await snap('peek3')
        await until("ST.chapters[1].id===chap");await until("now>='20:40'&&now<'21:00'&&!document.getElementById('card').hidden&&!!document.querySelector('.nt.hot')");await snap('lock2');print('第二章',await ev("gdate"),await ev("document.getElementById('card').className"))
        await until("loc==='store'&&cur==='all'");await pg.wait_for_timeout(2500);m=await ev("R.all.m.slice(-3).map(x=>x.t)");print('通知不重複',m,m.count('誰要一起去便利商店')==1);await snap('store')
        # 章節測試：直接從第二章
        await ev("home();begin(1,true)");print('直接開第二章',await ev("[gdate,evState('pudding')]"))
        # 短時間內的 lock 不收手機
        await ev("home();begin(0,false)");await until("cur==='all'");await ev("run++;closeCal();used=true;mode='phone';now='21:10';setDate('2015-07-18');lastDate='2015 年 7 月 18 日 星期六';clockNew=false;play([{type:'lock',date:'2015 年 7 月 18 日 星期六',time:'21:30',place:'rooftop',room:'lu',notes:[{from:'app:cal',title:'行事曆',text:'明天早上八點練習'},{from:'lu',text:'你在哪'}]}]).catch(()=>{});0");await pg.wait_for_timeout(900);print('隔 20 分鐘，鎖定畫面沒出現',await ev("document.getElementById('card').hidden"),await ev("loc"));await snap('short')
        # 共用行事曆
        await ev("home();location.hash='#tools'");await pg.wait_for_timeout(200)
        for t in ['{"calendar":{"events":[{"id":"z1","date":"2015-7-1","kind":"official","title":"測試"}]}}','{"calendar":{"kinds":{"trip":{"name":"旅行","color":"#3fae8c"}},"events":[{"id":"z1","date":"2015-07-03","kind":"trip","title":"共用行程"},{"id":"eval1","date":"2015-07-11","kind":"official","title":"被劇本蓋過"}]}}']:
            await pg.fill('#it',t);await pg.click('#ig');print((await pg.inner_text('#ir')).replace('\n','｜'))
        print(await ev("[CAL.events.length,evGet('z1').title,evGet('eval1').title]"));await pg.reload();await pg.wait_for_timeout(300);print('重開後還在',await ev("!!evGet('z1')"),'錯誤',er)
        W=Image.new('RGB',(6*300,2*590),'#444')
        for i,n in enumerate(sh[:12]): W.paste(Image.open(TMP+f'/c_{n}.png').convert('RGB').resize((294,573)),(i%6*300,i//6*590))
        W.save(TMP+'/c.png');print(sh)
asyncio.run(main())
