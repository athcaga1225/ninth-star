#!/usr/bin/env python3
"""把 chat-src/ 組成 chat/ 裡的單一網頁。用法：python3 chat-src/build.py
只用 Python 內建功能，不需要安裝套件。chat/ 裡的檔案是產物，不要直接改。"""
import hashlib, json, pathlib

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent / 'chat'
read = lambda p: (SRC / p).read_text(encoding='utf-8')
data = lambda p: json.loads(read('data/' + p))
js = lambda o: json.dumps(o, ensure_ascii=False).replace('</', '<\\/')

demo_text = read('data/demo.json')
# 說明裡的範例改用代稱，免得寫劇本的人（或 AI）把示範角色一起抄走
sample = demo_text.strip()
for a, b in {'第九封訊息': '（劇本名稱）', '示範劇本': '（副標題）', 'LUMI': '（團名）', '星奈': '角色甲', '白露': '角色乙', '安芮': '角色丙', '夏凜': '角色丁', '南喬': '角色戊'}.items():
    sample = sample.replace(a, b)
spec = read('spec.md') + '\n## 格式範例\n\n**只用來看格式。角色、團名、台詞、行程和劇情都不可以沿用**，要全部換成自己的內容；輸出前請確認沒有留下範例的任何一句話。\n\n```json\n' + sample + '\n```\n'
code = ''.join(read(f) for f in ('core.js', 'nav.js', 'rel.js', 'audit.js', 'speech.js', 'run.js'))
consts = {
    'ICON': data('icons.json'),          # 大頭圖案
    'INAME': data('icon-names.json'),    # 圖案的中文名稱
    'COL': data('icon-colors.json'),     # 圖案的預設顏色
    'SC': data('places.json'),           # 場景插圖
    'LN': data('place-names.json'),      # 場景名稱
    'DEMO': json.loads(demo_text),       # 示範劇本
    'SPEC': spec,                        # 給劇本作者的格式說明
}
page = read('template.html').replace('{{css}}', read('style.css'))
head = ''.join(f'const {k}={js(v)};\n' for k, v in consts.items())
version = hashlib.md5((page + head + code).encode()).hexdigest()[:8]
html = page.replace('{{script}}', head + f'const VER={js(version)};\n' + code + '\n')

OUT.mkdir(exist_ok=True)
(OUT / 'index.html').write_text(html, encoding='utf-8')
(OUT / 'format.md').write_text(spec, encoding='utf-8')
(OUT / 'version.txt').write_text(version, encoding='utf-8')
print('完成', version, len(html) // 1024, 'KB')
