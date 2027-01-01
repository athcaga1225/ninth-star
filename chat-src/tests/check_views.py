"""版面檢查共用：把手機真的拿出來，並確認要檢查的畫面在最上層。"""
# begin() 會先放章節開頭，蓋住手機；這裡直接收掉，才看得到手機裡的畫面
PHONE = "['card','open','meet','peek'].forEach(i=>$(i).hidden=true);mode='phone';$('app').classList.remove('down');"
# 回傳空字串代表正確；否則回傳擋在上面的元素
TOP = """n=>{const id={首頁:'start',開始遊戲:'who',換名字圖案:'who',設定:'set',劇本工具:'imp',聊天列表:'vList',聊天室:'vRoom',關係:'rel',行事曆:'cal'}[n];
const e=document.getElementById(id),t=document.elementFromPoint(innerWidth/2,innerHeight*.7);
return e&&!e.hidden&&t&&e.contains(t)?'':(t?t.tagName+'#'+((t.closest('[id]')||{}).id||''):'無')}"""
