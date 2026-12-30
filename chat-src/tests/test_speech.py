"""檢查口語：該抓的要抓到、平常的話不能誤判、旁白與官方通知不算。全部用虛構角色。"""
import asyncio, json
from common import *
import play as test
from playwright.async_api import async_playwright

BAD = {  # 台詞: 應該歸在哪一類
    # 使用者挑出的句子：用詞沒錯，但整句太完整
    '姐姐，我看了一下行程，這陣子好像真的排不出時間。先不要約日期好了。': 'z', '我回來的時候看到一家小店，櫥窗裡有妳喜歡的那種小吊飾耶。改天要不要去逛？': 'z',
    '我無法告訴你': 'w', '因此我先走了': 'w', '你是否看到我的外套': 'w', '我與他聊過了': 'w', '你若沒空就算了': 'w', '今天十分累': 'w',
    '這不是巧合，而是你記得': 't', '對我來說很難': 't', '我做出了一個決定': 't',
    '最重要的是你自己': 'p', '你要相信自己': 'p',
    '你看那個視頻了嗎': 'c', '這家挺好吃的，挺不錯': 'c', '你在哪兒': 'c',
    '我先去買水；你等我': 'm',
}
GOOD = ['妳是不是又把我的耳機拿走了，我找超久', '我頭髮剪壞了啦，明天要戴帽子出門了', '她剛剛偷笑被老師看到，超好笑', '我這張也糊了 今天大家手都在抖嗎ㅋㅋ', '今天最後那個轉身，我是不是轉太快了？', '妳剛剛傳的照片只有姐姐的頭ㅋㅋ', '姐姐，剛剛在車上玩的遊戲叫什麼啊？',
        '線的連結我找到了', '丟群組囉', '姐 我最近工作爆炸', '先不約喔', '我剛看到妳會喜歡的吊飾', '購買連結在群組', '等我一會兒', '七點十分集合', '我還有十分鐘', '這次我也參與了', '無論如何先吃飯', '原來如此', '隨便都可以', '你幹嘛若無其事', '方便面試的時候叫我嗎', '這兒童餐是誰的',
        '與其等他不如先走', '菠蘿麵包還有嗎', '你吃了沒', '欸我手機咧', '他不是在睡覺嗎', '好', '乙無法說今天請假']


def script():
    line = [['b', t] for t in list(BAD) + GOOD[:-1]]
    return {'title': '口語測試', 'player': 'a', 'cast': {'a': {'name': '甲甲'}, 'b': {'name': '乙乙'}, 'x': {'name': '乙無法', 'npc': True}, 'g': {'name': '官方帳號', 'npc': True}},
            'rooms': [{'id': 'r', 'name': '乙乙', 'who': 'b'}, {'id': 'gg', 'name': '官方帳號', 'who': 'g'}],
            'chapters': [{'id': '1', 'title': '第一章', 'steps': [
                {'type': 'chat', 'room': 'r', 'lines': line + [['x', '乙無法今天請假'], ['note', '她無法入睡，因此起身']]},
                {'type': 'notice', 'room': 'gg', 'lines': [['g', '因此活動將會延期']]},
                {'type': 'reply', 'room': 'r', 'options': [{'text': '選項裡的視頻', 'then': [{'type': 'chat', 'room': 'r', 'lines': [['b', '巢狀裡的倘若']]}]}, {'text': '好'}]},
                {'type': 'meet', 'place': 'studio', 'cast': ['b'], 'lines': [['b', '見面的此外']]},
                {'type': 'choice', 'options': [{'text': '「引號裡的尚未」'}, {'text': '默默返回座位'}]},
                {'type': 'if', 'test': {'k': '1'}, 'then': [{'type': 'talk', 'lines': [['b', '分支裡的購買']]}], 'else': []},
                {'type': 'chat', 'room': 'r', 'lines': [['b', '收到啦知道啦']] * 5},
                {'type': 'ending', 'id': 'e'}]}],
            'endings': [{'id': 'e', 'title': '完', 'text': '完'}]}


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 393, 'height': 760})
        er, out = [], []
        pg.on('pageerror', lambda e: er.append(str(e)))
        await pg.goto(test.U)
        await pg.wait_for_timeout(300)
        pg.on('request', lambda r: out.append(r.url))
        ev = pg.evaluate
        await ev("s=>{localStorage.clear();LB=null;use(s)}", script())
        hits = {h['text']: [f['k'] for f in h['f']] for h in await ev("speech().hit")}
        for t, k in BAD.items():
            assert k in hits.get(t, []), ('沒抓到', t, hits.get(t))
        for t in GOOD:
            assert t not in hits, ('誤判', t, hits[t])
        for t in ('選項裡的視頻', '巢狀裡的倘若', '見面的此外', '引號裡的尚未', '分支裡的購買'):
            assert t in hits, ('漏掉的位置', t)
        for t in ('她無法入睡，因此起身', '因此活動將會延期', '默默返回座位', '乙無法今天請假'):
            assert t not in hits, ('不該檢查', t)
        assert not [f for h in await ev("speech().hit") for f in h['f'] if f['w'] == '購買' and '連結' in h['text']], '購買連結是固定說法'
        note = await ev("speech().note")
        assert any('重複了 5 次' in n for n in note), note
        ei = lambda w: ev("s=>{use(s);const n=speech().note;return n.filter(x=>x.includes('「欸」開頭')).length}", {**script(), 'chapters': [{'id': '1', 'title': '一', 'steps': [{'type': 'chat', 'room': 'r', 'lines': [['b', w + '你看' + str(i)] for i in range(4)] + [['b', '好喔']] * 10}]}]})
        assert await ei('欸') == 1 and await ei('欸欸 ') == 0 and await ei('') == 0
        await ev("s=>use(s)", script())
        print('通過 規則', len(hits), '句', note)

        # 畫面：示範劇本與測試劇本都能按、能複製、不會撐破版面
        await ev("window.navigator.clipboard.writeText=t=>{window.CP=t;return Promise.resolve()}")
        for name, code in (('示範', "useStory('')"), ('測試', None)):
            await ev("home()")
            if code:
                await ev(code)
            else:
                await ev("s=>use(s)", script())
            await ev("openTools()")
            await pg.click('#sa')
            await pg.wait_for_timeout(500)
            print(name, (await pg.inner_text('#so')).replace('\n', '｜')[:420])
            await ev("document.querySelectorAll('#so details').forEach(d=>d.open=true)")
            for w in (320, 393, 768, 1280):
                await pg.set_viewport_size({'width': w, 'height': 760})
                assert await ev("[...document.querySelectorAll('#so,#so *')].every(e=>e.scrollWidth<=e.clientWidth+1||getComputedStyle(e).display==='inline')"), (name, w, '超出版面')
            await pg.set_viewport_size({'width': 393, 'height': 760})
        await pg.click('#sc')
        cp = await ev("CP")
        assert '我無法告訴你' in cp and '第一章' in cp and '只要回有改的句子' in cp, cp[:300]
        async with pg.expect_download() as d:
            await pg.click('#sm')
        f = await d.value
        md = open(await f.path(), encoding='utf-8').read()
        assert f.suggested_filename == '口語測試_口語檢查.md' and md.startswith('# 口語測試') and '\n## 怎麼改\n' in md and '  - 原句：我無法告訴你' in md and '```json' in md, (f.suggested_filename, md[:400])
        # 收合列連點也不會選到文字；每個人也能收合
        for s in await pg.query_selector_all('#so summary'):
            await s.dblclick(); await s.click(click_count=3)
            assert await ev("String(getSelection())") == ''
        who = '#so details[data-k=who]'
        await ev("w=>{document.querySelector(w).open=false}", who)
        assert not await pg.is_visible(who + ' ul')
        await pg.click(who + ' summary')
        assert await pg.is_visible(who + ' ul')
        await ev("document.getElementById('sa').scrollIntoView()")
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=TMP + '/speech.png')
        # 內容有角括號也不能變成網頁
        s = script(); s['chapters'][0]['steps'][0]['lines'] = [['b', '因此<img src=x onerror=window.XX=1>']]
        await ev("s=>{home();use(s);openTools();runSpeech()}", s)
        await pg.wait_for_timeout(200)
        assert await ev("!window.XX&&!document.querySelector('#so img')")
        assert not [u for u in out if u.startswith('http') and '//fonts.g' not in u], out
        assert not er, er
        print('通過 畫面、複製、沒有連線')
        await b.close()


asyncio.run(main())
