import asyncio,json,sys
from common import *
from playwright.async_api import async_playwright
U=URL
async def start(pg):
    await pg.click('#go')
    if await pg.is_visible('#who'): await pg.click('#wn')
async def play(pg,pl,tag=None,limit=3000):
    o=pl['o'];n=0;last=''
    for step in range(limit):
        st=await pg.evaluate("""()=>{const v=i=>!document.getElementById(i).hidden;return{start:v('start'),end:v('end'),nx:!!document.querySelector('#nx')&&(v('end')||v('peek')),peek:v('peek'),ag:!!document.querySelector('#again')&&v('end'),card:v('card'),call:v('call'),cb:document.querySelectorAll('#cb button:enabled').length,op1:v('open'),nb:!!document.querySelector('#mf .next'),meet:v('meet'),op:document.querySelectorAll('#ml .opt').length,room:cur,ch:choice&&choice.room,busy:cur&&R[cur].d&&R[cur].d.busy,i:choice&&choice.i,n:choice&&choice.alts.length,pill:pillFn||(backHint&&'返回')||null,fr:!!freeOn&&!choice&&pillFn==='不找了，放下手機',who:freeOn?freeOn.who:[],used:freeOn?freeOn.used:[],un:Object.entries(R).filter(([k,r])=>r.u&&!r.hide).map(x=>x[0]),ov:document.documentElement.scrollWidth>innerWidth}}""")
        assert not st['ov']
        n1=await pg.evaluate("[...document.querySelectorAll('.ph:not(.out .ph):not(.leave)')].filter(e=>e.offsetWidth>0&&getComputedStyle(e).visibility!=='hidden').map(e=>e.id||'peek')");assert len(n1)<=1,('兩支手機',n1,st)
        if tag:
            k=str([st[x] for x in('peek','end','card','call','op','ch','fr')])
            if k!=last and (st['end'] or st['peek'] or st['card'] or st['op'] or st['fr'] or st['call'] or (st['ch'] and not st['busy'])): last=k;n+=1;await pg.wait_for_timeout(350);await pg.screenshot(path=TMP+f'/{tag}{n:02d}.png')
        if st['start']: return '首頁'
        if st['ag']: return await pg.inner_text('#end h1')
        if st['op1']: await pg.evaluate("document.querySelector('#ob:enabled')?.click()");await pg.wait_for_timeout(15);continue
        if st['peek']:
            await pg.evaluate("document.querySelector('#peek #nx')?document.querySelector('#peek #nx').click():fast&&fast()");await pg.wait_for_timeout(15);continue
        if st['end']: await (pg.click('#nx') if st['nx'] else pg.evaluate("document.getElementById('end').click()"))
        elif st['card']:
            if await pg.query_selector('.nt.hot'):
                await pg.evaluate("document.querySelector('.nt:not(.hot)')?.click()");await pg.wait_for_timeout(30)
                assert await pg.is_visible('#card'),'calendar opened chat'
                await pg.evaluate("document.querySelector('.nt.hot').click()")
            else: await pg.evaluate("fast&&fast()")
        elif st['call']: await (pg.evaluate("document.querySelector('#cb button:enabled')?.click()") if st['cb'] else pg.evaluate("document.getElementById('cl').click();fast&&fast()"))
        elif st['meet']: await pg.evaluate("i=>{const o=document.querySelectorAll('#ml .opt');o.length?o[Math.min(i,o.length-1)].click():fire('next')}",o)
        elif st['ch'] and st['room']==st['ch'] and not st['busy']:
            t='送出'
            if pl['r']=='hold' and not st['who'] and await pg.query_selector("#acts button:has-text('先不回')"): t='先不回'
            if pl['r']=='down' and await pg.query_selector("#acts .down"): t='放下手機'
            if pl['r']=='swap' and st['i']<st['n']-1: t='換一句'
            await pg.click(f"#acts button:has-text('{t}')")
        elif st['fr'] and not st['room']:
            k=[x for x in pl['f'] if x in st['who'] and x not in st['used']]
            await (pg.evaluate("k=>open(k)",k[0]) if k else pg.click('.stop'))
        elif st['pill']: await pg.evaluate("fire('pill')")
        elif st['un'] and st['room'] and await pg.is_visible('#bn.stay'): await pg.evaluate("$('bn').click()")
        elif await pg.evaluate("!!needK&&cur!==needK&&!R[needK].u"): await pg.evaluate("cur?$('back').click():[...document.querySelectorAll('#rooms .room')].find(e=>e.classList.contains('want')).click()")
        elif st['un'] and st['room'] and await pg.evaluate("!backHint&&!fast&&$('back').classList.contains('hint')"): await pg.evaluate("$('back').click()")
        elif st['un'] and not st['room']: await pg.evaluate("k=>open(k)",st['un'][0])
        else: await pg.evaluate("fast&&fast()")
        await pg.wait_for_timeout(15)
    return 'LIMIT' if limit<3000 else 'STUCK '+str(st)+str(await pg.evaluate("[beats,mode,wants,turbo,calOpen,$('set').hidden,$('cal').hidden]"))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();c=await b.new_context(viewport={'width':390,'height':760});pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(U);await pg.wait_for_timeout(600);assert not await pg.is_visible('#im') and not await pg.is_visible('#years');await pg.evaluate("history.replaceState(null,'','#tools');menu()");await pg.screenshot(path=TMP+'/a00.png')
        for i,pl in enumerate([dict(o=0,r='send',f=['an','lu']),dict(o=1,r='swap',f=['an','qiao']),dict(o=9,r='hold',f=[])]):
            await pg.evaluate("localStorage.removeItem(PKEY());menu()");await start(pg);print(await play(pg,pl,'a' if i==0 else None));await pg.click('#again')
        # 接著玩：中途離開後回來，狀態要一樣
        import random
        for t in range(6):
            await pg.evaluate("localStorage.removeItem(PKEY());menu()");await start(pg);stop=random.randint(40,330)
            r=await play(pg,dict(o=t%3,r=['send','swap','hold'][t%3],f=['an','lu']),limit=stop)
            if r!='LIMIT': await pg.click('#again') if await pg.query_selector('#again') else None;continue
            q="JSON.stringify([F,now,cur,mode,loc,Object.fromEntries(Object.entries(R).map(([k,r])=>[k,r.n,r.m.filter(m=>m.k!=='type').map(m=>[m.w,m.t,m.k])]))])"
            await pg.evaluate("window.pp=beats");a1=json.loads(await pg.evaluate(q));p1=await pg.evaluate("load().res&&load().res.pos");await pg.evaluate("home()");lab=await pg.inner_text('#go')
            if p1 is None: await pg.evaluate("home()");continue
            await start(pg);await pg.wait_for_timeout(60);b1=json.loads(await pg.evaluate(q));p2=await pg.evaluate("[beats,turbo]")
            print('接著玩',lab,p1,p2,'紀錄一致',a1[0]==b1[0],a1[1],b1[1],a1[4],b1[4])
            print('   走到',await play(pg,dict(o=t%3,r='send',f=['an','lu'])));await pg.click('#again')
        # 快轉：重玩看過的，點擊次數
        await pg.evaluate("begin(0,false)");tk=0
        for _ in range(400):
            if await pg.is_visible('#tk'): await pg.click('#tk');tk+=1;await pg.wait_for_timeout(40);print('快轉停在',await pg.evaluate("[choice&&choice.alts[0],document.querySelectorAll('#ml .opt').length,!!freeOn,!document.getElementById('end').hidden,turbo,beats]"))
            if tk>=6 or await pg.is_visible('#end'): break
            if await pg.evaluate("!!choice&&!R[cur].d.busy"): await pg.click("#acts button:has-text('送出')")
            elif await pg.query_selector('#ml .opt'): await pg.click('#ml .opt')
            elif await pg.is_visible('.stop'): await pg.click('.stop')
            await pg.wait_for_timeout(60)
        await pg.evaluate("home()")
        # 匯入
        D=json.load(open(DEMO));imp=lambda t:t
        async def go(t):
            if not await pg.is_visible('#imp'): await pg.evaluate('openTools()')
            await pg.fill('#it',t);await pg.click('#ig');return (await pg.inner_text('#ir')).replace('\n',' | ')
        print(1,await go('{"chapters":[]}'))
        print(2,await go('你好'))
        print(3,await go(json.dumps(D,ensure_ascii=False)[:900]))
        X=json.loads(json.dumps(D));X['chapters'][0]['steps'][1]['place']='kichen';X['chapters'][0]['steps'][2]['lines'][0][0]='bob';X['chapters'][1]['steps'][3]['test']={'helpp':'yes'};X['chapters'][0]['steps'][3]['foo']=1;X['endings'].pop()
        print(4,await go(json.dumps(X)));await pg.screenshot(path=TMP+'/a_err.png')
        Y=json.loads(json.dumps(D));Y['calendar']['events'][0]['title']='x';Y['title']='換一個很長的標題';Y['cast']={('p'+k):{'name':v['name']+'二','icon':'小','npc':v.get('npc',False)} for k,v in Y['cast'].items()}
        def mp(o):
            ks=set(D['cast'])
            if isinstance(o,dict): return {k:(['p'+z for z in v] if k=='cast' and isinstance(v,list) else 'p'+v if k in('with','from','who','phone') and v in ks else mp(v)) for k,v in o.items()}
            if isinstance(o,list): 
                if len(o)==2 and isinstance(o[0],str) and o[0] in ks and isinstance(o[1],str): return ['p'+o[0],o[1]]
                if len(o)==2 and o[0]=='typing': return ['typing','p'+o[1]]
                return [mp(x) for x in o]
            return o
        Y['rooms']=[{**r,'history':[['p'+h[0],h[1],h[2]] for h in r.get('history',[])]} for r in Y['rooms']];Y['chapters']=mp(Y['chapters']);
        import re as _r
        ks='|'.join(D['cast']);fix=lambda t:_r.sub(r'"(trust\.|state:|seen:|note:)('+ks+r')"',r'"\1p\2"',t)
        Y['chapters']=json.loads(fix(json.dumps(Y['chapters'],ensure_ascii=False)));q=Y['relations'];q['people']={'p'+k:v for k,v in q['people'].items()};q['pairs']=[{**x,'who':['p'+w for w in x['who']]} for x in q['pairs']]
        Y['rooms']=mp(Y['rooms']);Y['player']='phana'
        print(5,await go('好的，這是劇本：\n```json\n'+json.dumps(Y,ensure_ascii=False,indent=1)+'\n```\n有問題再說'));await pg.screenshot(path=TMP+'/a_ok.png')
        await pg.reload();await pg.wait_for_timeout(400);assert await pg.is_visible('#imp');await pg.click('#hm');print(6,await pg.inner_text('#ht'),await pg.text_content('#src'));await pg.screenshot(path=TMP+'/a_home2.png')
        await start(pg);print(await play(pg,dict(o=0,r='send',f=['an'])));await pg.click('#again')
        Z={'chapters':[{'id':'2017','title':'第三天','steps':[{'type':'meet','place':'park','title':'公園','cast':['phana'],'lines':[['note','天氣很好。'],{'who':'phana','text':'有人幫過我。','when':{'help':'yes'}}]}]}]}
        print('只有章節',await go(json.dumps(Z,ensure_ascii=False)));Y['chapters']+=Z['chapters'];print(7,await go(json.dumps(Y,ensure_ascii=False)));print([await x.inner_text() for x in await pg.query_selector_all('#years button')]);await pg.click('#years button:nth-child(3)');print(await play(pg,dict(o=0,r='send',f=[])))
        await start(pg);await pg.wait_for_timeout(300);await pg.evaluate("home()")
        await pg.evaluate('openTools()');n=await pg.locator('.sr').count()
        for _ in range(n):
            print('清單',await pg.evaluate("[...document.querySelectorAll('.sd')].map(e=>{const r=e.getBoundingClientRect();return[e.tagName,e.className,Math.round(r.top),Math.round(r.height),e.textContent,document.getElementById('imp').scrollTop]})"));await pg.screenshot(path=TMP+'/sd.png');left=await pg.locator('.sr').count();await pg.click('#sl .sd >> nth=0');assert await pg.locator('.sr').count()==left-1
        await pg.click('#hm');print(8,await pg.inner_text('#ht'),errs);await b.close()
if __name__=='__main__': asyncio.run(main())
