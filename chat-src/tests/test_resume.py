"""離開再接著玩：在「沒有送出的話」淡出的 0.45 秒內離開、馬上接回，不能卡住；換場要等玩家按。"""
import asyncio
from common import *
import play as test
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':760});er=[];pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate
        async def until(q):
            for _ in range(1500):
                if await ev(f"!!({q})"): return
                await test.play(pg,dict(o=0,r='send',f=['an','lu']),limit=1)
            raise Exception('等不到 '+q)
        await pg.goto(URL);await pg.wait_for_timeout(500);await test.start(pg)
        # 開頭要等玩家按
        await pg.wait_for_timeout(2500);assert await pg.is_visible('#ob') and not await ev('beats'),'開頭自己往下了'
        # 回完訊息要留在原本的聊天室，等玩家按才回列表
        await until("choice&&choice.room==='all'&&!R.all.d.busy");await pg.click('#acts .go');await pg.wait_for_function("backHint",timeout=20000);await pg.wait_for_timeout(2500);assert await ev("cur==='all'&&!freeOn"),'自己離開群組了';await pg.click('#back');await pg.wait_for_function("!cur&&!!freeOn")
        # 自由時間：打字途中、打完之後按返回，都回到列表，次數不扣
        for w in (200,3000):
            await ev("open('an')");await pg.wait_for_timeout(w);assert not await pg.query_selector("#acts button:has-text('先不回')");await pg.click('#back');await pg.wait_for_timeout(700);assert await ev("!cur&&!!freeOn&&freeOn_wait&&freeOn.left===2"),('返回後不對',w)
        # 放下手機要等玩家按
        await until("pillFn==='放下手機'");assert await ev('!cur') and await pg.is_visible('#fs .stop'),'放下手機要在聊天列表';n=await ev('beats');await pg.wait_for_timeout(4000);assert n==await ev('beats') and await ev("mode")=='phone','沒有按就放下手機'
        # 掛斷要等玩家按
        await until("!$('call').hidden");await pg.click('#cb .ans') if await pg.query_selector('#cb .ans') else None;await pg.wait_for_selector('.hang:enabled');await pg.wait_for_timeout(2500);assert await pg.is_visible('.hang'),'自己掛斷了';await pg.click('.hang')
        # 看完對方的手機，直接接到下一章的開頭；在收起來的途中離開再接回，也要走得到
        for ms in (0,150,400):
            await until("document.querySelector('#peek .pk')");d=await ev("localStorage.getItem(PKEY())")
            await ev("""ms=>new Promise(r=>{const h=setInterval(()=>{if($('pn')&&$('pn').textContent.includes('這一段會')){clearInterval(h);if(fast)fast();setTimeout(()=>{home();$('go').click();r()},ms)}else if(fast)fast()},2)})""",ms)
            await ev("()=>new Promise((ok,no)=>{const t0=Date.now(),h=setInterval(()=>{if(chap==='2016'&&!$('open').hidden){clearInterval(h);ok()}else if(Date.now()-t0>25000){clearInterval(h);no(Error('走不到下一章'))}else if(fast)fast()},1)})")
            await pg.wait_for_timeout(1200);assert await pg.is_visible('#ob') and await ev("$('peek').hidden"),('下一章開頭沒出現',ms)
            await ev("d=>{home();localStorage.setItem(PKEY(),d);menu()}",d);await test.start(pg)
        # 返回鍵：提示返回時回首頁再重玩，仍然要能按；通知不能一直蓋著它
        await ev("home();localStorage.removeItem(PKEY());menu()");await test.start(pg);await until("backHint");await ev("home();localStorage.removeItem(PKEY());menu()");await test.start(pg)
        await until("cur==='all'&&R.all.m.length>2");await pg.click('#back',timeout=5000);await pg.wait_for_function("!cur",timeout=3000)
        await ev("open('all')");await until("backHint");await pg.wait_for_timeout(1300);await pg.click('#back',timeout=1500);await pg.wait_for_function("!cur",timeout=3000)
        # 中途跑去看別的聊天室，再從列表點回來，劇情要能繼續，不能要求按特定按鈕
        await ev("home();localStorage.removeItem(PKEY());menu()");await test.start(pg);await until("cur==='all'&&R.all.m.length>2");await ev("toList();open('mgr')")
        for _ in range(400):
            if await ev("needK==='all'"): break
            await ev("fast&&fast()");await pg.wait_for_timeout(20)
        assert await ev("!pillFn&&$('back').classList.contains('hint')"),'應該只提示返回'
        await ev("toList();open('mom')");await pg.wait_for_timeout(500);await pg.click('#back');await pg.wait_for_timeout(600);assert await pg.is_visible('.room.want')
        await pg.click('.room.want');await pg.wait_for_function("!!choice&&choice.room==='all'&&!needK",timeout=15000)
        assert not er,er;print('通過')
if __name__=='__main__': asyncio.run(main())
