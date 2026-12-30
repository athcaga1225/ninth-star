"""轉場：只有真的要用手機時才拿起手機。全部用虛構角色與通用劇本，每一種流程都實際按到結局。
舊存檔相容：OLD_ENGINE=舊版 index.html 時，用舊版玩到一半的存檔在新版接著玩。"""
import asyncio, json, os
from common import *
from playwright.async_api import async_playwright
A=lambda p,t,*l,**k:dict({'type':'meet','place':p,'title':t,'cast':['p','q'],'lines':[list(x) for x in l] or [['note','到了'+t+'。']]},**k)
T=lambda *l,**k:dict({'type':'talk','lines':[list(x) for x in l]},**k)
BTN=lambda t:{'type':'button','text':t}
CHAT=lambda r,*l:{'type':'chat','room':r,'lines':[list(x) for x in l]}
END={'type':'ending','id':'e'}
def script(steps):
    return {'title':'轉場測試','player':'p','group':'測試團','cast':{'p':{'name':'小一','icon':'dog'},'q':{'name':'小二','icon':'bear'},'s':{'name':'小三','icon':'cat'}},
     'relations':{'values':{'trust':{'name':'信任','start':0}},'states':{'new':{'name':'剛認識'}},'people':{'q':{'state':'new'},'s':{'state':'new'}}},
     'rooms':[{'id':'g','name':'測試群組','members':3},{'id':'dq','name':'小二','who':'q'},{'id':'ds','name':'小三','who':'s'}],
     'chapters':[{'id':'c1','title':'第一段','date':'2030-01-01','steps':steps}],'endings':[{'id':'e','title':'結束','text':'測試結束。'},{'id':'e2','title':'另一個結束','text':'測試結束。'}]}
K,S='kitchen','studio'
IF=lambda v:{'type':'if','test':{'x':v},'then':[A(S,'練習室')],'else':[CHAT('g',['q','走這裡是錯的'])]}
OPT=lambda *o:{'type':'choice','options':[{'text':t,**x} for t,x in o]}
# 名稱：(步驟, 依序按到的按鈕, 是否會用到手機)
CASES={
 '見面→見面':([A(K,'廚房'),A(S,'練習室'),END],['繼續','繼續'],0),
 '見面→選項→對話→見面':([A(K,'廚房'),OPT(('幫忙',{'set':{'x':'1'},'then':[T(['q','謝謝你。'])]}),('離開',{})),T(['p','走吧。']),A(S,'練習室'),END],['選項','繼續','繼續'],0),
 '見面→自訂按鈕→見面':([A(K,'廚房'),BTN('去練習室'),A(S,'練習室'),END],['去練習室','繼續'],0),
 '見面自帶按鈕又接按鈕':([A(K,'廚房',button='走了'),BTN('去練習室'),A(S,'練習室'),END],['去練習室','繼續'],0),
 '見面→時間→見面':([A(K,'廚房'),{'type':'time','value':'23:10'},A(S,'練習室'),END],['繼續','繼續'],0),
 '見面→時間設定按鈕→見面':([A(K,'廚房'),{'type':'time','value':'23:10'},{'type':'set','values':{'y':'1'}},BTN('隔天早上'),{'type':'time','value':'07:00'},A(S,'練習室'),END],['隔天早上','繼續'],0),
 '見面→條件分支→見面':([A(K,'廚房'),{'type':'set','values':{'x':'1'}},IF('1'),END],['繼續','繼續'],0),
 '選項的設定影響後面分支':([A(K,'廚房'),OPT(('甲',{'set':{'x':'1'}}),('乙',{})),IF('1'),END],['選項','繼續','繼續'],0),
 '分支裡有按鈕':([A(K,'廚房'),{'type':'set','values':{'x':'9'}},{'type':'set','values':{'x':'1'}},{'type':'if','test':{'x':'9'},'then':[CHAT('g',['q','錯的'])],'else':[BTN('換個地方'),A(S,'練習室')]},END],['換個地方','繼續'],0),
 '數值條件分支':([A(K,'廚房'),{'type':'set','add':{'trust.q':20}},{'type':'if','test':{'trust.q':{'min':10}},'then':[A(S,'練習室')],'else':[CHAT('g',['q','錯的'])]},END],['繼續','繼續'],0),
 '換地點接對話':([A(K,'廚房'),{'type':'place','id':S},T(['s','你們來了。'],['q','嗯。']),END],['繼續','繼續'],0),
 '沒有內容的聊天不切手機':([{'type':'set','values':{'x':'9'}},{'type':'set','values':{'x':'1'}},A(K,'廚房'),{'type':'chat','room':'g','lines':[{'who':'q','text':'看不到','when':{'x':'9'}}]},A(S,'練習室'),END],['繼續','繼續'],0),
 '見面→通知→見面':([A(K,'廚房'),{'type':'notice','room':'dq','lines':[['q','晚點看就好']]},A(S,'練習室'),END],['繼續','繼續'],0),
 '見面→群組':([A(K,'廚房'),CHAT('g',['q','到家說一聲']),END],['拿起手機','放下手機'],1),
 '見面→按鈕→群組':([A(K,'廚房'),BTN('看一下群組'),CHAT('g',['q','到家說一聲']),END],['看一下群組','放下手機'],1),
 '見面→私訊回覆':([A(K,'廚房'),CHAT('dq',['q','睡了嗎']),{'type':'reply','room':'dq','options':[{'text':'還沒。'}]},A(S,'練習室'),END],['拿起手機','回覆','放下手機','繼續'],1),
 '玩家的訊息要自己送':([A(K,'廚房'),CHAT('g',['q','到家說一聲'],['p','好。'],['p','晚安。'],['q','晚安。']),A(S,'練習室'),END],['拿起手機','回覆','回覆','放下手機','繼續'],1),
 '見面→結局':([A(K,'廚房'),END],['繼續'],0),
 '見面→按鈕→結局':([A(K,'廚房'),BTN('回家'),END],['回家'],0),
 '自由時間裡出去見面':([{'type':'free','limit':2,'people':[{'room':'dq','options':[{'text':'出來一下'}],'then':[A(K,'廚房')]},{'room':'ds','options':[{'text':'晚安'}]}]},A(S,'練習室'),END],['找人','回覆','放下手機','拿起手機','找人','回覆','放下手機','繼續'],1),
}
WATCH="""()=>{window.LOG=[];window.BAD=[];let last='',t0=0;setInterval(()=>{const vis=i=>!$(i).hidden,ph=mode==='phone'&&!$('app').classList.contains('down')&&!vis('start')&&!vis('who')&&!vis('end')&&!vis('imp');
 if(ph&&!LOG.includes('手機'))LOG.push('手機');
 if(mode==='meet'&&vis('meet')){const k=$('mt').textContent;if(k!==last){last=k;t0=performance.now()}else if(performance.now()-t0>800){const d=document.createElement('div');d.innerHTML=pic(loc);const a=$('mp').innerHTML,b=d.innerHTML,st=$('stage').querySelector('b').textContent;if(a!==b||st!==LN[loc]||$('mc').innerHTML!==(d.innerHTML=stageNow.who.filter(k=>k!==ME).map(k=>EM[k]).join(''),d.innerHTML))BAD.push([k,st,loc])}}},25)}"""
async def go(pg,steps,want,phone,name):
    ev=pg.evaluate;er=[];h=lambda e:er.append(str(e));pg.on('pageerror',h)
    await pg.goto(URL);await pg.wait_for_timeout(250);await ev("s=>{openTools();imp(s)}",json.dumps(script(steps),ensure_ascii=False));assert 'yes' in await ev("$('ir').className"),await pg.inner_text('#ir')
    await ev(WATCH);await ev("()=>{home();SP=.12;openWho();$('wn').click()}");press=[];scenes=[]
    for _ in range(1500):
        st=await ev("""()=>{const v=i=>!$(i).hidden,b=$('mf').querySelector('.next'),o=document.querySelectorAll('#ml .opt').length;return{ob:v('open')&&!!document.querySelector('#ob:enabled')&&wants.includes('ob'),end:v('end'),card:v('card'),b:mode==='meet'&&b&&wants.includes('next')?b.textContent:null,o:wants.includes('c0')&&mode==='meet'&&o,pill:wants.includes('pill')&&!backHint&&!freeOn_wait?pillFn:null,back:backHint,need:needK&&cur!==needK?needK:null,send:choice&&cur===choice.room&&!R[cur].d.busy,free:freeOn_wait&&freeOn?freeOn.who.filter(k=>!freeOn.used.includes(k))[0]:null,t:mode==='meet'?[$('mt').textContent,$('mc').children.length]:null}}""")
        if st['t'] and (not scenes or scenes[-1]!=st['t']): scenes.append(st['t'])
        if st['end']: break
        if st['ob']: await ev("$('ob').click()")
        elif st['card']: await ev("document.querySelector('.nt.hot')&&document.querySelector('.nt.hot').click()")
        elif st['b']: press.append(st['b']);await pg.click('#mf .next')
        elif st['o']: press.append('選項');await ev("document.querySelector('.opt').click()")
        elif st['back']: await ev("$('back').click()")
        elif st['pill']: press.append(st['pill']);await ev("document.querySelector('#fs .stop').click()")
        elif st['free']: press.append('找人');await ev("k=>open(k)",st['free'])
        elif st['send']: press.append('回覆');await ev("document.querySelector('#acts .go').click()")
        elif st['need']: await ev("k=>{if(cur)toList();open(k)}",st['need'])
        await pg.wait_for_timeout(25)
    else: raise AssertionError((name,'走不到結局',press,await ev("[mode,cur,wants,needK]")))
    log=await ev("LOG");bad=await ev("BAD");assert press==want,(name,'按鈕',press,'應該是',want);assert ('手機' in log)==bool(phone),(name,'手機出現',log);assert not bad,(name,'背景、名稱或頭像沒同步',bad[:3]);assert not er,(name,er);pg.remove_listener('pageerror',h);print('通過',name,press);return scenes
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();it=iter(CASES.items());out={}
        async def w():
            pg=await b.new_page(viewport={'width':395,'height':666})
            for n,(s,want,ph) in it: out[n]=await go(pg,s,want,ph,n)
        await asyncio.gather(*[w() for _ in range(4)])
        assert out['換地點接對話'][-1][1]==2 and out['換地點接對話'][-1][0]!='廚房',out['換地點接對話']
        # 不按送出，玩家的訊息就不會發出去；離開聊天室再回來也還在
        pg=await b.new_page(viewport={'width':395,'height':666});ev=pg.evaluate;await pg.goto(URL);await ev("s=>{openTools();imp(s)}",json.dumps(script([CHAT('g',['q','到家說一聲'],['p','好。'],['q','晚安。']),END]),ensure_ascii=False));await ev("()=>{home();SP=.12;begin(0,false)}");await pg.click('#ob')
        await pg.wait_for_function("needK==='g'");await ev("open('g')");await pg.wait_for_function("!!choice&&choice.own&&!R.g.d.busy");await pg.wait_for_timeout(2500);assert not await ev("R.g.m.some(m=>m.w==='me')"),'沒有按送出就發出去了'
        await pg.click('#back');await pg.wait_for_timeout(300);await ev("open('dq')");assert await ev("$('back').classList.contains('hint')");await ev("toList();open('g')");await pg.click('#acts .go');assert await ev("R.g.m.filter(m=>m.w==='me').length===1");await pg.wait_for_function("R.g.m.some(m=>m.t==='晚安。')");print('通過 玩家訊息要自己送');await pg.close()
        # 每一個存檔點離開再接回，都走得到結局
        pg=await b.new_page(viewport={'width':395,'height':666});ev=pg.evaluate;er=[];pg.on('pageerror',lambda e:er.append(str(e)))
        AUTO="""()=>new Promise((ok,no)=>{const t0=Date.now(),h=setInterval(()=>{const q=s=>document.querySelector(s);if(!$('end').hidden){clearInterval(h);return ok(JSON.stringify([F,load().ends]))}if(Date.now()-t0>25000){clearInterval(h);return no(Error('卡住 '+JSON.stringify([mode,cur,wants,needK,beats])))}
          if(q('#ob:enabled')&&wants.includes('ob'))q('#ob').click();else if(!$('card').hidden)q('.nt.hot')&&q('.nt.hot').click();else if(wants.includes('c0')&&mode==='meet')q('.opt').click();else if(wants.includes('next'))fire('next');else if(backHint)$('back').click();else if(freeOn_wait&&freeOn)open(freeOn.who.filter(k=>!freeOn.used.includes(k))[0]);else if(wants.includes('pill'))fire('pill');else if(choice&&cur===choice.room&&!R[cur].d.busy)q('#acts .go').click();else if(needK&&cur!==needK)open(needK);else if(wants.includes('ans'))fire('ans');else if(fast)fast()},8)})"""
        n=0
        for name in ('玩家的訊息要自己送','見面→選項→對話→見面','見面→時間設定按鈕→見面','選項的設定影響後面分支','見面→私訊回覆','自由時間裡出去見面'):
            await pg.goto(URL);await pg.wait_for_timeout(200);await ev("s=>{openTools();imp(s)}",json.dumps(script(CASES[name][0]),ensure_ascii=False))
            await ev("()=>{window.SN={};const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){o.call(this,k,v);if(k===PKEY()){const d=JSON.parse(v);if(d.res)SN[JSON.stringify([d.res.pos,d.res.log])]=v}};home();SP=.12;begin(0,false)}")
            want=await ev(AUTO);sn=await ev("SN")
            for d in sn.values(): await ev("d=>{home();localStorage.setItem(PKEY(),d);menu();SP=.12;$('go').click();if(!$('who').hidden)$('wn').click()}",d);got=await ev(AUTO);n+=1;assert json.loads(got)[0]==json.loads(want)[0],(name,'接回後狀態不同',got,want)
        print('通過 接回',n,'個存檔點')
        if os.environ.get('OLD_ENGINE'):
            demo=open(DEMO,encoding='utf-8').read();old=await b.new_page();await old.goto('file://'+os.environ['OLD_ENGINE']);await old.wait_for_timeout(300)
            await old.evaluate("()=>{window.SN={};const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){o.call(this,k,v);if(k===PKEY()){const d=JSON.parse(v);if(d.res)SN[JSON.stringify([d.res.c,d.res.pos])]=v}};home();SP=.12;begin(0,false)}")
            want=await old.evaluate(AUTO.replace('25000','90000'));sn=list((await old.evaluate("SN")).values())
            await ev('localStorage.clear()');await pg.goto(URL);await pg.wait_for_timeout(300)
            sn=[d for d in sn if json.loads(d)['res']['c']==json.loads(d)['now']]  # 換章存檔的瞬間分兩次寫入，中間那份玩家遇不到
            for d in sn[::max(1,len(sn)//25)]: await ev("d=>{home();localStorage.setItem(PKEY(),d);menu();SP=.12;$('go').click();if(!$('who').hidden)$('wn').click()}",d);got=await ev(AUTO.replace('25000','60000'));assert json.loads(got)[0]==json.loads(want)[0],('舊存檔接回後狀態不同',got,want)
            print('通過 舊版存檔',len(sn[::max(1,len(sn)//25)]),'個')
        assert not er,er
if __name__=='__main__': asyncio.run(main())
