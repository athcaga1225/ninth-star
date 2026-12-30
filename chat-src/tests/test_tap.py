"""工具頁每顆按鈕：用觸控點上緣、中間、下緣，一下就要有反應。"""
import asyncio
from common import *
import play as test
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':393,'height':760},has_touch=True,is_mobile=True,device_scale_factor=2);pg=await c.new_page();await pg.goto(test.U.split('#')[0]+'#tools');await pg.wait_for_timeout(500);cdp=await c.new_cdp_session(pg)
    await pg.evaluate("window.N={};document.querySelectorAll('#imp .btn').forEach((x,i)=>{x.dataset.t=x.id||('b'+i)});document.addEventListener('click',e=>{const x=e.target.closest('.btn');e.stopImmediatePropagation();e.preventDefault();N.last=x?x.dataset.t:''},true)")
    ids=await pg.evaluate("[...document.querySelectorAll('#imp .btn')].filter(x=>x.offsetWidth).map(x=>x.dataset.t)");bad={}
    for i in ids:
      h=await pg.evaluate("i=>{const x=document.querySelector(`[data-t='${i}']`);x.scrollIntoView({block:'center'});return x.offsetHeight}",i);await pg.wait_for_timeout(60)
      for f in (1,2,3,4,5,h/2,h-2):
        await pg.wait_for_timeout(330)
        r=await pg.evaluate("i=>{const r=document.querySelector(`[data-t='${i}']`).getBoundingClientRect();N.last=null;return[r.x+r.width/2,r.y]}",i)
        pt=[{'x':r[0],'y':r[1]+f}]
        await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':pt});await pg.wait_for_timeout(110);await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});await pg.wait_for_timeout(60)
        if await pg.evaluate("N.last")!=i: bad.setdefault(i,[]).append(f)
    print(len(ids),'顆；沒反應的位置（距離上緣 px）',bad)
    assert len(ids)>8 and not bad
    # 回首頁後網址不留 #tools，再點一次工具網址才會有反應
    pg2=await b.new_page();await pg2.goto(test.U.split('#')[0]+'#tools');await pg2.wait_for_timeout(300);await pg2.evaluate('home()');assert '#tools' not in pg2.url
    await pg2.evaluate("location.hash='tools'");await pg2.wait_for_timeout(200);assert await pg2.is_visible('#imp')
    print('通過');await b.close()
asyncio.run(m())
