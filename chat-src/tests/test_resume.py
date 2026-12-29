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
        await until("pillFn==='放下手機'");n=await ev('beats');await pg.wait_for_timeout(4000);assert n==await ev('beats') and await ev("mode")=='phone','沒有按就放下手機'
        # 掛斷要等玩家按
        await until("!$('call').hidden");await pg.click('#cb .ans') if await pg.query_selector('#cb .ans') else None;await pg.wait_for_selector('.hang:enabled');await pg.wait_for_timeout(2500);assert await pg.is_visible('.hang'),'自己掛斷了';await pg.click('.hang')
        for ms in (20,80,160):
            await until("document.querySelector('#peek #nx')");d=await ev("localStorage.getItem(PKEY())")
            # 上一輪還在等的動作，會在接回之後才結束
            await ev("()=>{$('nx').click();return new Promise(r=>setTimeout(()=>{home();$('go').click();r()},%d))}"%ms)
            await ev("()=>new Promise((ok,no)=>{const t0=Date.now(),h=setInterval(()=>{if(document.querySelector('#peek #nx')){clearInterval(h);ok()}else if(Date.now()-t0>20000){clearInterval(h);no(Error('走不到'))}else if(fast)fast()},1)})");await pg.wait_for_timeout(900);assert await ev("!!document.querySelector('#peek #nx')&&!$('peek').hidden"),('按鈕被清掉，卡住了',ms)
            await ev("d=>{home();localStorage.setItem(PKEY(),d);menu()}",d);await test.start(pg)
        assert not er,er;print('通過')
if __name__=='__main__': asyncio.run(main())
