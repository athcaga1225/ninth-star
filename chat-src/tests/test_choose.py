import asyncio,json
from common import *
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();c=await b.new_context(viewport={'width':393,'height':760});pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));U=URL;n=0;ev=pg.evaluate
        async def snap():
            nonlocal n;await pg.wait_for_timeout(900);await pg.screenshot(path=TMP+f'/o{n}.png');n+=1
        D=json.load(open(DEMO));D['cast']['lu'].update(role='舞蹈擔當',intro='嘴硬，冰箱管理員。');D['cast']['hana'].update(role='忙內',intro='話不多，什麼都看在眼裡。')
        for i,(k,nm) in enumerate([('kai','凱晴'),('mio','美澪'),('yuna','宥娜'),('man','小滿')]): D['cast'][k]={'name':nm}
        # 舊版存法＋舊進度
        await pg.goto(U);await ev("t=>{localStorage.clear();localStorage.setItem('ninth-star-script',t);localStorage.setItem('ninth-star-run',JSON.stringify({now:'2016',at:{'2016':{help:'yes',mgr:'read'}},sp:2}))}",json.dumps(D));await pg.reload();await pg.wait_for_timeout(500)
        print('搬移後',await pg.inner_text('#go'),await ev("[cid,getSp(),localStorage.getItem('ninth-star-script')]"));await snap()
        await pg.click('#fresh');await snap();print('可選',await ev("[...document.querySelectorAll('.pc')].map(x=>x.dataset.k)"),'共',await pg.locator('.pc').count(),await pg.inner_text('#wn'),await pg.is_visible('#wo'))
        await pg.click('.pc[data-k=lu]');await snap();print('沒劇本',await pg.is_enabled('#wn'))
        E2=json.loads(json.dumps(D));E2['player']='lu';E2['heading']='白露篇';E2['with']='hana';E3=json.loads(json.dumps(E2));E3['with']='an';E3['heading']='和安芮的那一年'
        await pg.click('#hm');await ev("location.hash='#tools'");await pg.wait_for_timeout(300)
        for i,x in enumerate((E2,E3)): open(TMP+f'/s{i}.json','w').write(json.dumps(x))
        await pg.set_input_files('#if',[TMP+'/s0.json',TMP+'/s1.json']);await pg.wait_for_timeout(500);print(await pg.inner_text('#ir'),'｜劇本',await pg.locator('.sr').count());await ev("document.getElementById('imp').scrollTop=0");await snap()
        await pg.click('#ih');await pg.click('#go');await pg.click('.pc[data-k=lu]') if await ev("wk")!='lu' else None;await snap();await pg.click('#wc .yr:has-text("白露篇")');print('選故事',await ev("[cid,ME]"));await pg.click('#wn');await pg.wait_for_timeout(300);print('進入遊戲',await ev("[ME,chap,!document.getElementById('card').hidden]"))
        await ev("home()");await pg.click('#fresh') if await pg.is_visible('#fresh') else await pg.click('#go');await pg.click('.pc[data-k=hana]');await pg.click('#ws .swb[aria-label="#ff5f93"]');print('換色',await ev('P.hana[1]'));await pg.click('#hm');print('首頁接著玩',await pg.inner_text('#go'))
        await pg.reload();await pg.wait_for_timeout(400);print('重開',await ev("[cid,Object.keys(lib().list)]"),er)
        W=Image.new('RGB',(n*400,760),'#444')
        for i in range(n): W.paste(Image.open(TMP+f'/o{i}.png').convert('RGB'),(i*400,0))
        W.save(TMP+'/oo.png')
asyncio.run(main())
