"""見面的選項選完要演出來；場景上不放玩家自己。全部用虛構角色。"""
import asyncio, json
from common import *
import play as test
from playwright.async_api import async_playwright

PARTS = {'蹲下來，跟她一起找': [['n', '你蹲下來，跟她一起找。']], '「我知道是誰。」': [['a', '我知道是誰。']], '你先回房間': [['n', '你先回房間。']],
         '把外套遞過去，「穿著吧」': [['n', '你把外套遞過去。'], ['a', '穿著吧']], '「等一下」，然後拉住她。': [['a', '等一下'], ['n', '你然後拉住她。']],
         '妳還好嗎': [['a', '妳還好嗎']], '沉默……': [['n', '你沉默……']]}


def script():
    o = [{'text': '蹲下來找', 'then': [{'type': 'talk', 'lines': [['b', '謝謝']]}]}, {'text': '「我知道」', 'then': [{'type': 'talk', 'lines': [['b', '誰？']]}]},
         {'text': '「走吧」', 'then': [{'type': 'talk', 'lines': [['a', '走吧。'], ['b', '好']]}]}, {'text': '拉住她', 'then': [{'type': 'talk', 'lines': [['note', '你拉住她的袖子。'], ['b', '怎麼了']]}]}]
    return {'title': '選項', 'player': 'a', 'cast': {'a': {'name': '甲甲'}, 'b': {'name': '乙乙'}}, 'rooms': [{'id': 'r', 'name': '乙乙', 'who': 'b'}],
            'chapters': [{'id': '1', 'title': '一', 'steps': [{'type': 'meet', 'place': 'studio', 'title': '練習室', 'cast': ['a', 'b'], 'lines': [['b', '嗨']]}, {'type': 'choice', 'options': o}, {'type': 'ending', 'id': 'e'}]}],
            'endings': [{'id': 'e', 'title': '完', 'text': '完'}]}


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 393, 'height': 666})
        er = []
        pg.on('pageerror', lambda e: er.append(str(e)))
        ev = pg.evaluate
        await pg.goto(test.U); await pg.wait_for_timeout(300)
        await ev("s=>{localStorage.clear();LB=null;openTools();imp(s)}", json.dumps(script()))
        me = "[...document.querySelectorAll('#ml .m.me')].every(e=>!e.querySelector('.pf,.nm'))"
        for t, w in PARTS.items():
            assert await ev("t=>actedParts(t)", t) == w, (t, await ev("t=>actedParts(t)", t))
        want = [['你蹲下來找。', '謝謝'], ['我知道', '誰？'], ['走吧。', '好'], ['你拉住她的袖子。', '怎麼了']]
        for i, w in enumerate(want):
            await ev("home();SP=1;begin(0,false)")
            await pg.wait_for_timeout(200); await pg.click('#ob')
            await pg.wait_for_selector('#ml .opt', timeout=15000)
            assert await ev("[...document.querySelectorAll('#mc>*')].length") == 1, '場景只放對方'
            await ev("i=>document.querySelectorAll('#ml .opt')[i].click()", i)
            await pg.wait_for_function("n=>document.querySelectorAll('#ml>*').length>=n", arg=3, timeout=15000)
            got = await ev("[...document.querySelectorAll('#ml>.nar,#ml .bb')].slice(1).map(e=>e.innerText)")
            assert got == w, (got, w)
            if i == 1:
                assert await ev("document.querySelectorAll('#ml .m.me').length") == 1 and await ev(me)
                await pg.wait_for_timeout(500); await pg.screenshot(path=TMP + '/acted.png'); print(TMP + '/acted.png')
        s = script(); s['chapters'][0]['steps'][1]['options'][0]['text'] = '我幫妳找吧'
        assert any('說出口的話' in x for x in await ev("s=>check(s).wa", s)) and not any('說出口的話' in x for x in await ev("s=>check(s).wa", script()))
        assert not er, er
        print('通過'); await b.close()


asyncio.run(main())
