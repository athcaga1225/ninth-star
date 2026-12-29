import asyncio,json,re,sys
from common import *
import play as test
from playwright.async_api import async_playwright
from PIL import Image
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':393,'height':720});er=[];pg.on('pageerror',lambda e:er.append(str(e)));ev=pg.evaluate;n=0
        async def snap(ms=500):
            nonlocal n;await pg.wait_for_timeout(ms);await pg.screenshot(path=TMP+f'/r{n}.png');n+=1
        D=json.load(open(DEMO));await pg.goto(test.U);await pg.wait_for_timeout(400)
        # 舊劇本：沒有 relations
        O=json.loads(json.dumps(D));O.pop('relations')
        def strip(o):
            if isinstance(o,list): return [strip(x) for x in o if not(isinstance(x,dict) and x.get('type')=='relation')]
            if isinstance(o,dict):
                o={k:strip(v) for k,v in o.items() if k!='add'}
                if isinstance(o.get('when'),dict): o['when']={k:v for k,v in o['when'].items() if '.' not in k and not k.startswith('state:')}
                return o
            return o
        O['chapters']=strip(O['chapters'])
        await ev("openTools()");await pg.fill('#it',json.dumps(O));await pg.click('#ig');print('舊劇本',(await pg.inner_text('#ir')).replace('\n','｜'));await ev("home()");await test.start(pg);print(await test.play(pg,dict(o=0,r='send',f=['lu','an'])),'關係頁按鈕隱藏',await ev("document.getElementById('dr').hidden"),'紀錄沒有關係欄位',await ev("!Object.keys(F).some(k=>/[.:]/.test(k))"))
        # 舊存檔：同一位主角先玩到第二章，之後劇本加上關係
        await ev("home();begin(1,true)");await pg.wait_for_timeout(200);await ev("home()");old=await ev("localStorage.getItem(PKEY())")
        await ev("t=>{lib().list.hana=JSON.parse(t);setLib();useStory('hana')}",json.dumps(D));await ev("([k,v])=>localStorage.setItem(k,v)",[await ev("PKEY()"),old]);await ev("menu()");print('舊存檔按鈕',await pg.inner_text('#go'));await pg.click('#go');await pg.wait_for_timeout(300);print('補上預設值',await ev("[chap,F['trust.lu'],F['state:lu'],F.help]"));await ev("home()")
        # 新劇本
        await ev("localStorage.clear();LB=null;useStory('');home();localStorage.setItem('ninth-star-debug','1')")
        for w,f in (('有陪',dict(o=0,r='swap',f=['lu','an'])),('沒陪',dict(o=9,r='send',f=[]))):
            await ev("localStorage.removeItem(PKEY());menu()");await test.start(pg);t=[]
            for _ in range(2500):
                r=await test.play(pg,f,limit=1);v=await ev("F['trust.lu']+'/'+F['state:lu']")
                if not t or t[-1]!=v: t.append(v)
                if w=='有陪' and n==0 and await ev("chap==='2016'&&!!cur&&mode==='phone'&&!$('app').classList.contains('down')"):
                    await ev("toList()");await snap();q="JSON.stringify([beats,now,F])";a=await ev(q);await pg.click('#dr');await snap();x=await pg.inner_text('#rb');print('關係頁',x.replace('\n','｜'));assert '×' not in x and not re.search(r'\d',x);await pg.wait_for_timeout(2500);assert a==await ev(q);await pg.click('#rx');await pg.click('#dg');await ev("document.querySelectorAll('#dbb details').forEach(d=>d.open=true)");await snap();print('除錯',(await pg.inner_text('#dbb')).replace('\n','｜')[:900]);assert a==await ev(q);await pg.click('#dx')
                if r!='LIMIT': break
            print(w,r,t,'副線已知',await ev("F['known:rin_an']"))
            await ev("openRel()");print('　',(await pg.inner_text('#rb')).replace('\n','｜')[-60:]);await ev("closeRel();home()")
        # 讀檔一致
        await ev("localStorage.removeItem(PKEY());menu()");await test.start(pg)
        for _ in range(800):
            if await ev("F['state:lu']==='close'"): break
            await test.play(pg,dict(o=0,r='swap',f=['lu','an']),limit=1)
        a=await ev("JSON.stringify([F,DL.length])");await ev("home()");await pg.click('#go');await pg.wait_for_timeout(80);print('讀檔一致',a==await ev("JSON.stringify([F,DL.length])"));await ev("home();begin(0,false)");await pg.wait_for_timeout(50);print('重新開始',await ev("[F['trust.lu'],F['state:lu']]"));await ev("home();openTools()")
        # 錯誤檢查
        X=json.loads(json.dumps(D));S=X['chapters'][0]['steps'];S.insert(1,{'type':'set','add':{'trust.bob':5,'love.lu':3,'trust.lu':'5'}});S.insert(1,{'type':'relation','who':'lu','state':'marry'});S.insert(1,{'type':'chat','room':'all','lines':[['lu','x']],'when':{'trust.lu':'40','state:lu':'marry','trust.lu':{'not':'3'}}})
        await pg.fill('#it',json.dumps(X));await pg.click('#ig');print((await pg.inner_text('#ir')).replace('\n','｜'))
        # 結局檢查：單一數值、兩段關係
        ys=['2015','2016','2019','2020'];Z={'title':'假','player':'a','cast':{'a':{'name':'甲甲'},'b':{'name':'乙乙'},'c':{'name':'丙丙'}},'rooms':[{'id':'g','name':'群','members':3}],'relations':{'values':{'trust':{'name':'信任'}},'states':{'f':'朋友','d':{'name':'交往','exclusive':True}},'people':{'b':{'state':'f'},'c':{'state':'f'}}},'endings':[{'id':'e1','title':'高信任','text':'x'},{'id':'e2','title':'其他','text':'x'}],'chapters':[{'id':y,'title':y+' 年','steps':[{'type':'reply','room':'g','options':[{'text':y+'好','add':{'trust.b':25}},{'text':y+'不好','add':{'trust.b':-5}}]}]} for y in ys]}
        Z['chapters'][1]['steps'].append({'type':'reply','room':'g','options':[{'text':'乙乙','then':[{'type':'relation','who':'b','state':'d'}]},{'text':'都要','then':[{'type':'relation','who':'b','state':'d'},{'type':'relation','who':'c','state':'d'}]}]})
        Z['chapters'][3]['steps']+=[{'type':'if','test':{'trust.b':{'min':90}},'then':[{'type':'ending','id':'e1'}]},{'type':'ending','id':'e2'}]
        await pg.fill('#it',json.dumps(Z));await pg.click('#ig');print((await pg.inner_text('#ir')).replace('\n','｜'));await pg.click('#au');await pg.wait_for_selector('#ac',state='visible');print((await pg.inner_text('#ao')).replace('\n','｜')[:420],er)
        W=Image.new('RGB',(n*400,720),'#444')
        for i in range(n): W.paste(Image.open(TMP+f'/r{i}.png').convert('RGB'),(i*400,0))
        W.save(TMP+'/rr.png')
asyncio.run(main())
