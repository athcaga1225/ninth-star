import asyncio,json,random,sys,time
from common import *
import play as test
from playwright.async_api import async_playwright
def big():
    # 7 章假劇本：A 正常三年決定、B 要湊兩個、C 永遠走不到、另有沒影響的選擇
    ch=[]
    for i,y in enumerate(['2015','2016','2019','2020','2022','2024','2026']):
        st=[{'type':'time','value':'20:00'},{'type':'chat','room':'all','lines':[['b','嗨']]*30}]
        st.append({'type':'reply','room':'all','options':[{'text':y+'關心','set':{'k'+y:'1'},'then':[{'type':'chat','room':'all','lines':[['b','謝謝']]}]},{'text':y+'冷淡','set':{'k'+y:'0'}}]})
        st.append({'type':'reply','room':'all','options':[{'text':y+'吃飯'},{'text':y+'睡覺'}]})
        if y=='2019': st.append({'type':'if','test':{'k2015':'1'},'then':[{'type':'chat','room':'all','lines':[['b','你記得']]}]})
        if y=='2026': st+= [{'type':'if','test':{'k2015':'1','k2016':'1','k2019':'1','k2020':'1','k2022':'1','k2024':'1','k2026':'1'},'then':[{'type':'ending','id':'hid'}]},{'type':'if','test':{'k2016':'1','k2022':'1'},'then':[{'type':'ending','id':'good'}]},{'type':'if','test':{'k2016':'1','k2022':'1','k2015':'1'},'then':[{'type':'ending','id':'never'}]},{'type':'if','test':{'k2024':'1'},'then':[{'type':'ending','id':'ok'}]}]
        ch.append({'id':y,'title':y+' 年','steps':st})
    return {'title':'測試','player':'a','cast':{'a':{'name':'甲'},'b':{'name':'乙'}},'rooms':[{'id':'all','name':'群','members':2}],'chapters':ch,'endings':[{'id':'hid','title':'隱藏','text':'x'},{'id':'good','title':'好','text':'x'},{'id':'never','title':'走不到的','text':'x'},{'id':'ok','title':'普通','text':'x'}]}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':393,'height':760});er=[];pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate
        await pg.goto(test.U);await pg.wait_for_timeout(400);good=0
        # 模擬結果要和真的玩一樣
        for t in range(10):
            await ev("localStorage.clear();LB=null;useStory('');home();window.LOG=[];const _k=window.keep0||keep;window.keep0=_k;window.keep=()=>{LOG[ST.chapters.findIndex(c=>c.id===chap)]=log.slice(0,li);window.RD=(window.RD||[]).concat(reads.map(r=>r[1]));_k()};window.RD=[]")
            await test.start(pg);r=await test.play(pg,dict(o=random.randint(0,2),r=random.choice(['send','swap','hold']),f=random.sample(['an','lu','qiao'],random.randint(0,3))))
            s=await ev("(()=>{const f={...F};SID.forEach((id,s)=>{if(s.type==='notice')HIT[id]=RD.includes(s.room)});const q=simOnce({},LOG.flat().filter(Boolean));return[ST.endings.find(e=>e.id===q.end).title,JSON.stringify(Object.entries(q.F).sort())===JSON.stringify(Object.entries(f).sort()),q.F,f]})()")
            assert s[0]==r and s[1],(r,s,await ev("LOG"));good+=1
        print('模擬和真的玩結果相同',good,'次',er)
        for nm,D in (('示範',json.load(open(DEMO))),('假劇本',big())):
            await ev("localStorage.clear();LB=null;useStory('');home();openTools()");await pg.fill('#it',json.dumps(D));await pg.click('#ig');print((await pg.inner_text('#ir')).replace('\n','｜')[:150]);t0=time.time();await pg.click('#au');await pg.wait_for_selector('#ac',state='visible',timeout=60000);print('==',nm,round(time.time()-t0,1),'秒');print((await pg.inner_text('#ao'))[:1100].replace('\n','｜'))
        z=await ev("[...document.querySelectorAll('.ab b')].map(x=>+x.textContent)");print('各章',z);assert all(z)
        await ev("window.navigator.clipboard.writeText=t=>{window.CP=t;return Promise.resolve()}");await pg.click('#ac');print((await ev("CP"))[:700]);await ev("document.getElementById('au').scrollIntoView()");await pg.wait_for_timeout(300);await pg.screenshot(path=TMP+'/au.png');print(er,await ev("[JSON.stringify(F),gdate]"))
asyncio.run(main())
