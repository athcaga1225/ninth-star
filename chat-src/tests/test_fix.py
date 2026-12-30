"""只換台詞、略過句子、重新匯入後保留進度。全部用虛構角色。"""
import asyncio, copy, json
from common import *
import play as test
from playwright.async_api import async_playwright


def script():
    return {'title': '改台詞測試', 'player': 'a', 'cast': {'a': {'name': '甲甲'}, 'b': {'name': '乙乙'}, 'c': {'name': '丙丙'}},
            'relations': {'values': {'t': {'name': '信任', 'start': 5}}, 'states': {'new': '剛認識', 'ok': '熟了'}, 'people': {'b': {'state': 'new'}, 'c': {'state': 'new'}}},
            'rooms': [{'id': 'r', 'name': '乙乙', 'who': 'b', 'history': [['b', '因此舊訊息', '昨天']]}, {'id': 'g', 'name': '群', 'members': 3}],
            'chapters': [
                {'id': '1', 'title': '第一章', 'steps': [
                    {'type': 'chat', 'room': 'r', 'lines': [['b', '因此我先走了'], {'who': 'b', 'text': '我無法過去', 'when': {'k': {'not': '1'}}}, ['note', '因此我先走了']]},
                    {'type': 'chat', 'room': 'g', 'lines': [['c', '因此我先走了'], ['b', '因此我先走了']]},
                    {'type': 'reply', 'room': 'r', 'options': [{'text': '你是否要來', 'set': {'k': '1'}, 'then': [{'type': 'chat', 'room': 'r', 'lines': [['b', '好啊']]}]}, {'text': '不要', 'set': {'k': '2'}}]}]},
                {'id': '2', 'title': '第二章', 'steps': [
                    {'type': 'meet', 'place': 'studio', 'title': '練習室', 'cast': ['b'], 'lines': [['b', '此刻好累']]},
                    {'type': 'choice', 'options': [{'text': '「你如何來的」'}, {'text': '走開'}]},
                    {'type': 'ending', 'id': 'e'}]}],
            'endings': [{'id': 'e', 'title': '完', 'text': '完'}]}


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 393, 'height': 760})
        er = []
        pg.on('pageerror', lambda e: er.append(str(e)))
        ev = pg.evaluate

        async def go(x):
            await ev("home();openTools()")
            await pg.fill('#it', x if isinstance(x, str) else json.dumps(x, ensure_ascii=False))
            await pg.click('#ig')
            return await pg.inner_text('#ir')
        raw = lambda: ev("JSON.parse(JSON.stringify(RAW))")
        await pg.goto(test.U)
        await pg.wait_for_timeout(300)
        r = await go({'fix': [{'old': 'x', 'new': 'y'}]})
        assert '還沒有劇本' in r, r
        assert '匯入成功' in await go(script())

        # 只換指定的句子，其他一字不動
        fix = [{'who': 'b', 'old': '因此我先走了', 'new': ['我先走囉', '掰']}, {'who': '乙乙', 'old': '我無法過去', 'new': ['我去不了', '抱歉啦']},
               {'who': 'a', 'old': '你是否要來', 'new': '要來嗎'}, {'who': 'a', 'old': '你如何來的', 'new': '你怎麼來的'}, {'old': '因此舊訊息', 'new': '舊訊息'},
               {'who': 'b', 'old': '此刻好累', 'new': '好累'}, {'who': 'b', 'old': '沒有這句', 'new': 'x'}, {'who': 'b', 'old': '好啊', 'new': ''}]
        want = script()
        c1, c2 = (c['steps'] for c in want['chapters'])
        c1[0]['lines'] = [['b', '我先走囉'], ['b', '掰'], {'who': 'b', 'text': '我去不了', 'when': {'k': {'not': '1'}}}, {'who': 'b', 'text': '抱歉啦', 'when': {'k': {'not': '1'}}}, ['note', '因此我先走了']]
        c1[1]['lines'] = [['c', '因此我先走了'], ['b', '我先走囉'], ['b', '掰']]
        c1[2]['options'][0]['text'] = '要來嗎'
        c2[0]['lines'] = [['b', '好累']]
        c2[1]['options'][0]['text'] = '「你怎麼來的」'
        want['rooms'][0]['history'] = [['b', '舊訊息', '昨天']]
        r = await go('好的，改好了：\n```json\n' + json.dumps({'fix': fix}, ensure_ascii=False) + '\n```\n還要改再說')
        assert '換好 6 句' in r and '2 句沒換到' in r and '沒有這句' in r, r
        assert await raw() == want
        await pg.click('#ud')
        assert await raw() == script()
        r = await go(json.dumps(fix[:1], ensure_ascii=False))
        assert '換好 1 句' in r, r
        await pg.reload(); await pg.wait_for_timeout(300)
        assert (await raw())['chapters'][0]['steps'][0]['lines'][0] == ['b', '我先走囉']
        before = await raw()
        r = await go({'fix': [{'old': '完全沒有', 'new': 'x'}]})
        assert '沒有變' in r and await raw() == before, r
        print('通過 只換台詞')

        # 這句沒問題
        await go(script())
        await pg.click('#sa'); await pg.wait_for_timeout(300)
        n = await ev("speech().hit.length")
        assert await ev("speech().hit.find(h=>h.who==='b'&&h.text==='因此我先走了').n") == 2
        await pg.click('#so summary')
        await pg.locator('#so li:has-text("因此我先走了") .okb').first.scroll_into_view_if_needed()
        # 按之前量位置（要先捲到按鈕，否則測試工具自己會捲）；內容變短時最多只能捲到新的底
        top = await ev("document.getElementById('imp').scrollTop")
        await pg.click('#so li:has-text("因此我先走了") .okb')
        assert await ev("speech().hit.length") == n - 1 and await ev("!!document.querySelector('#so details[open]')")
        now, most = await ev("(()=>{const i=document.getElementById('imp');return[i.scrollTop,i.scrollHeight-i.clientHeight]})()")
        print('捲動', top, now, most)
        assert abs(now - min(top, most)) < 3
        await pg.reload(); await pg.wait_for_timeout(300)
        assert await ev("speech().hit.length") == n - 1
        await ev("window.navigator.clipboard.writeText=t=>{window.CP=t;return Promise.resolve()}")
        await pg.click('#sa'); await pg.wait_for_timeout(300); await pg.click('#sc')
        cp = await ev("CP")
        assert '{"fix":[' in cp and 'who：b' in cp and '原句：我無法過去' in cp and '不要輸出整份劇本' in cp, cp
        for w in (320, 393, 1280):
            await pg.set_viewport_size({'width': w, 'height': 760})
            assert await ev("(()=>{const o=document.getElementById('so');o.querySelectorAll('details').forEach(d=>d.open=true);return o.scrollWidth<=o.clientWidth&&[...o.querySelectorAll('.okb')].every(b=>b.offsetHeight>=44)})()"), w
        await pg.set_viewport_size({'width': 393, 'height': 760})
        await ev("document.querySelector('#so details').scrollIntoView()"); await pg.screenshot(path=TMP + '/ok.png'); print(TMP + '/ok.png')
        await pg.click('#so .okb[data-i=all]')
        assert await ev("speech().hit.length") == n
        print('通過 略過句子')

        # 重新匯入：進度留在同一章開頭，新劇本沒有的人清掉
        key = await ev("PKEY()")
        run = {'now': '2', 'at': {'1': {}, '2': {'k': '1', 'state:b': 'ok', 'state:c': 'ok', 't.b': '30', 't.c': '9', 'state:zz': 'new', 't.zz': '1'}}, 'evs': {'2': {'o': {}}}, 'gd': {'2': ''}, 'ends': ['e', 'gone'], 'res': {'c': '2', 'pos': 3, 'log': [], 'sig': 1}, 'seen': ['1:0']}
        await ev("([k,v])=>localStorage.setItem(k,v)", [key, json.dumps(run)])
        s2 = script(); del s2['cast']['c']; del s2['relations']['people']['c']; s2['chapters'][0]['steps'][1]['lines'] = [['b', '嗨']]
        r = await go(s2)
        assert '從「第二章」的開頭接著玩' in r, r
        v = json.loads(await ev("k=>localStorage.getItem(k)", key))
        assert v['now'] == '2' and v['at']['2'] == {'k': '1', 'state:b': 'ok', 't.b': '30'} and v['ends'] == ['e'] and 'res' not in v, v
        await ev("home()"); await pg.click('#go'); await pg.wait_for_timeout(700)
        assert '第二章' in await pg.inner_text('#open') and await ev("[F.k,F['state:b'],F['t.b']]") == ['1', 'ok', '30'], await ev("F")
        # 那一章被刪掉就從頭
        s3 = copy.deepcopy(s2); s3['chapters'][1]['id'] = '9'
        await ev("([k,v])=>localStorage.setItem(k,v)", [key, json.dumps(run)])
        r = await go(s3)
        assert '接著玩' not in r and await ev("resume()") is None, r
        assert not er, er
        print('通過 保留進度')

        # 成對的按鈕左右排、等寬、字不換行；移除一次就好
        for w in (320, 393, 1280):
            await pg.set_viewport_size({'width': w, 'height': 760})
            await go(s2); await go({'fix': [{'old': '嗨', 'new': '嗨嗨'}]}); await pg.click('#sa'); await pg.wait_for_timeout(300)
            for x, y in (('ud', 'ih'), ('sc', 'sm'), ('db', 'cf')):
                a, c = [await pg.locator('#' + k).bounding_box() for k in (x, y)]
                assert abs(a['y'] - c['y']) < 1 and abs(a['width'] - c['width']) < 1 and abs(a['height'] - c['height']) < 1 and 44 <= a['height'] < 64 and c['x'] - a['x'] - a['width'] >= 8, (w, x, a, c)
        await pg.set_viewport_size({'width': 393, 'height': 760})
        await ev("document.getElementById('sm').scrollIntoView({block:'center'})"); await pg.screenshot(path=TMP + '/row.png'); print(TMP + '/row.png')
        await ev("home();openTools()")
        assert await pg.locator('#sl .sd').inner_text() == '移除'
        await pg.click('#sl .sd')
        assert await pg.locator('#sl .sd').count() == 0 and await ev("k=>localStorage.getItem(k)", key) is None and not er, er
        # 移除後不留上一份的提示、按鈕和檢查結果
        await go(s2); await pg.click('#sa'); await pg.wait_for_timeout(300)
        assert await pg.is_visible('#ih') and await pg.is_visible('#so')
        await pg.click('#sl .sd'); await pg.wait_for_timeout(100)
        for k in ('ir', 'ih', 'ud', 'ce', 'so', 'sc', 'ao', 'ac'):
            assert not await pg.is_visible('#' + k), k
        assert not er, er
        print('通過 左右排、移除')
        await b.close()


asyncio.run(main())
