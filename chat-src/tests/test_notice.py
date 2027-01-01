"""通知：依字數停留、下一則不會提早蓋掉、輪到玩家返回時不會馬上收走、點了照樣打開。"""
import asyncio
from common import *
from check_views import PHONE
from playwright.async_api import async_playwright

# 每 50 毫秒記下畫面上的通知，算出每一則實際出現多久
WATCH = """()=>{window.LOG=[];window.TM&&clearInterval(TM);let last=null;window.TM=setInterval(()=>{const b=$('bn'),t=b.hidden?'':b.lastElementChild.lastChild.textContent;
if(t!==last){LOG.push([t,Date.now()]);last=t}},50)}"""
SETUP = "()=>{localStorage.clear();run++;home();begin(0,false);run++;speed(1);" + PHONE + "R.all.hide=0;open('all');window.OT=Object.keys(R).find(k=>k!=='all');R[OT].hide=0;window.WW=R[OT].w||Object.keys(P).find(k=>k!==ME)}"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 390, 'height': 844}); ev = pg.evaluate; er = []
        pg.on('pageerror', lambda e: er.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400)
        async def shown(js, wait):
            await ev(SETUP); await ev(WATCH); await ev(js); await pg.wait_for_timeout(wait)
            log = await ev("LOG.concat([['結束',Date.now()]])")
            return {t: (log[i + 1][1] - at) / 1000 for i, (t, at) in enumerate(log[:-1]) if t}
        short, long = '好', '這是一則比較長的通知，要留久一點才看得完'
        d = await shown(f"()=>{{banner(OT,'{short}')}}", 6500); print('短', d); assert 4.8 < list(d.values())[0] < 5.6, d
        d = await shown(f"()=>{{banner(OT,'{long}')}}", 8500); print('長', d); assert 6.6 < list(d.values())[0] < 7.6, d
        d = await shown(f"()=>{{DO.notice({{room:OT,lines:[[WW,'{long}'],[WW,'第二則'],[WW,'第三則']]}}).catch(()=>{{}})}}", 9500)
        v = list(d.values()); print('連續', d); assert len(v) == 3 and v[0] > 3.3 and v[1] > 2.1, d
        d = await shown(f"()=>{{banner(OT,'{long}');goBack().catch(()=>{{}})}}", 5500); print('等玩家返回', d); assert 3.3 < list(d.values())[0] < 4.5, d
        await ev(SETUP); await ev(f"()=>{{banner(OT,'{short}')}}"); await pg.wait_for_timeout(500); await pg.click('#bn')
        assert await ev("cur===OT&&$('bn').hidden"), '點通知沒有打開'
        assert not er, er; print('通過'); await b.close()

asyncio.run(main())
