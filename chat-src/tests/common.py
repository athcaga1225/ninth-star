"""測試共用：路徑與暫存位置。"""
import pathlib, tempfile
HERE = pathlib.Path(__file__).resolve().parent
PAGE = HERE.parent.parent / 'chat' / 'index.html'
URL = PAGE.as_uri()
DEMO = HERE.parent / 'data' / 'demo.json'
TMP = tempfile.mkdtemp(prefix='ninth-star-')
