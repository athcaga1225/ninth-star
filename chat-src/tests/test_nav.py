"""切換頁面動畫：正常與減少動態都要能操作，動畫結束後不留痕跡。"""
import asyncio, os
from common import *
import play as test
from playwright.async_api import async_playwright
from PIL import Image
SHOT = os.environ.get('SHOT', TMP)
async def run(p, mode):
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':760},device_scale_factor=2,reduced_motion='reduce' if mode=='減少動態' else 'no-preference');pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate
    await pg.goto(URL);await pg.wait_for_timeout(700)
    await test.start(pg)
    for _ in range(900):
        if await ev('!!freeOn&&freeOn_wait&&!cur'): break
        await test.play(pg,dict(o=0,r='send',f=['an','lu']),limit=1)
    await pg.wait_for_timeout(700)
    if mode=='正常':
        strip=[]
        async def film(js):
            await ev("()=>{%s;if(!navA.length)throw Error('沒有動畫');navA.forEach(a=>a.pause())}"%js)
            for t in (.05,.2,.5):
                await ev('t=>navA.forEach(a=>a.currentTime=t*a.effect.getComputedTiming().duration)',t);f=f'{TMP}/f{len(strip)}.png';await pg.screenshot(path=f);strip.append(f)
            assert len({open(f,'rb').read() for f in strip[-3:]})==3,'畫面沒有在動 '+js
            await ev('navA.forEach(a=>a.finish())');await pg.wait_for_timeout(60);assert await ev("!navA.length&&!document.querySelector('.leave,.mv,.slide,.zoom')"),'動畫沒有清乾淨 '+js
        await film('openCal()');await pg.screenshot(path=f'{SHOT}/cal.png');await film('closeCal()');k=await ev("Object.keys(R)[0]")
    for i in range(10):
        await pg.click('#dv');assert await pg.is_visible('#cal');await pg.click('#cx');await pg.wait_for_function("document.getElementById('cal').hidden&&!navA.length")
    # 動畫中途就按下一步
    await ev("openCal();closeCal();openCal();closeCal()");await pg.wait_for_timeout(500);assert await ev("!navA.length&&$('cal').hidden&&!document.querySelector('.leave')")
    # 格子一致
    await pg.click('#dv');await pg.wait_for_function('!navA.length');z=await ev("""()=>{const q=[...document.querySelectorAll('.cg button')].map(b=>{const r=b.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(b.firstChild);const t=g.getBoundingClientRect();return[r.width,r.height,Math.abs((t.top+t.bottom)/2-(r.top+r.bottom)/2)<1.5].join()});return[...new Set(q)]}""");print(mode,'格子',z);assert len(z)==1
    await pg.click('#cx');await pg.wait_for_timeout(600)
    if mode=='正常':
        await film("open('an')");await film('toList()');W=Image.new('RGB',(12*200,390),'white')
        for i,f in enumerate(strip): W.paste(Image.open(f).convert('RGB').resize((196,382)),(i*200,0))
        W.save(f'{SHOT}/nav.png')
    else:
        await ev("open('an')");assert await pg.is_visible('#vRoom') and not await ev('!!navA.length');await ev('toList()');assert await pg.is_visible('#vList')
    if mode=='正常':
        await pg.wait_for_timeout(500);await pg.screenshot(path=f'{SHOT}/list.png');await ev("open('an')");await pg.wait_for_timeout(1500);await pg.screenshot(path=f'{SHOT}/room.png');await ev('toList()')
    # 放得下就要在同一行；放不下只在標點後換行
    ls=await ev("""()=>{const d=document.createElement('div');d.className='nar';d.style.width='340px';$('app').append(d);const n=t=>{d.innerHTML=ln(t);return new Set([...d.children].map(e=>Math.round(e.getBoundingClientRect().top))).size};const r=[n('她蹲著，一層一層地找。'),n('你們找到一包過期的起司。沒有布丁。然後大家都安靜了下來。')];d.remove();return r}""");assert ls==[1,2],('換行不對',ls)
    # 放下手機：手機和狀態列要一起往下，拿起來一起往上
    if mode=='正常':
        for up in (0,1):
            r=await ev("up=>{const l=slide(!!up),r=l.map(a=>a.effect.getKeyframes().map(k=>k.transform));l.forEach(a=>a.cancel());return r}",up);assert len(r)>=2 and len({str(x) for x in r})==1 and ('none' in r[0][0])!=bool(up),('手機和狀態列方向不同',r)
    # 手勢：右滑返回；直向捲動不能誤觸
    S="(id,x0,y0,x1,y1)=>{const v=document.getElementById(id),T=(x,y)=>new Touch({identifier:1,target:v,clientX:x,clientY:y});v.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[T(x0,y0)],changedTouches:[T(x0,y0)]}));v.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[T(x1,y1)]}))}"
    await ev("open('an')");await pg.wait_for_timeout(500);await ev(f"({S})('vRoom',60,300,150,600)");assert await ev('cur')=='an';await ev(f"({S})('vRoom',60,400,220,410)");assert await ev('cur') is None,'右滑沒有返回'
    await pg.wait_for_timeout(500);await ev('openCal()');m=await pg.inner_text('#cy');await ev(f"({S})('cal',300,400,100,410)");assert m!=await pg.inner_text('#cy'),'左滑沒有換月';await ev('closeCal()')
    # 選項收掉、下一句出來時，上面的對話不能移動（矮螢幕也一樣）
    if mode=='正常':
        await pg.set_viewport_size({'width':395,'height':560})
        for _ in range(2500):
            if await ev("document.querySelectorAll('#ml .opt').length"): break
            await test.play(pg,dict(o=0,r='send',f=['an','lu']),limit=1)
        await pg.wait_for_timeout(900);d=await ev("()=>new Promise(r=>{const e=$('ml').querySelector('.m .bb'),y=()=>e.getBoundingClientRect().top,a=y();let d=0;document.querySelector('.opt').click();const t=performance.now(),f=()=>{d=Math.max(d,Math.abs(y()-a));performance.now()-t<1700?requestAnimationFrame(f):r(d)};f()})");assert d<1.5,('對話位移',d)
    assert not er,er;print(mode,'通過');await b.close()
async def main():
    async with async_playwright() as p:
        for m in ('正常','減少動態'): await run(p,m)
if __name__=='__main__': asyncio.run(main())
