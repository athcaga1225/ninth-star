const fs=require('fs');let s=fs.readFileSync('/home/claude/pink/index.html','utf8');const R=f=>fs.readFileSync('/home/claude/beta/'+f,'utf8');
const r=(a,b)=>{if(s.split(a).length!==2)throw'錨點 '+s.split(a).length+' '+a.slice(0,80);s=s.replace(a,()=>b)};
r(".lkn{display:grid;",R('phone.css')+".lkn{display:grid;");
r("const DEFAULT=JSON.parse(JSON.stringify(D))","D.messages=D.messages||"+R('msgs.js').trim()+";\nconst DEFAULT=JSON.parse(JSON.stringify(D))");
r("/* ---------- 劇本工具畫面 ---------- */",R('phone.js')+"/* ---------- 劇本工具畫面 ---------- */");
r(":{m:'free',loc:rollLoc()}}",":{m:'free',loc:rollLoc()};if(U.m==='free')phIn()}");
r("if(S.step>=seq(S.ch).length){S.ch++;S.step=0;","if(S.step>=seq(S.ch).length){phClose();S.ch++;S.step=0;");
r("去哪裡，就會遇到誰</div></div>\n","去哪裡，就會遇到誰</div></div>\n ${phBar()}\n");
r("return `<div class=\"cal\"><div class=\"hd\">","return `${phWait().length?`<div>${phBar()}<p class=\"mute\" style=\"margin:8px 0 0\">跨年之後，今年的訊息就不能回了。</p></div>`:''}<div class=\"cal\"><div class=\"hd\">");
r(" case 'close':ovHide();break;"," case 'close':ovHide();break;\n case 'phone':clearTimeout(phT);PV={};phShow(phList());break;\n case 'phchat':phGo(d.id);break;\n case 'phsay':phSay(d.k,+d.i);break;\n case 'phoff':phOff();break;\n case 'phtry':{const m=rnd(ALL);setS(fresh('',m));S.bg=D.setup.bg[0].id;S.trait=D.setup.trait[0].id;S.fav=rnd(ORD().filter(x=>x!==m));S.ch=1;S.step=seq(1).findIndex(x=>x.t==='free');S.snap=snapOf(S);FX=[];go();break}");
r("if(e.target===ov)return ovHide();","if(e.target===ov)return PV?phOff():ovHide();");
// 測試版：存檔和正式版分開，首頁標示並提供快速試玩
r("${updHtml()}<button class=\"btn p w\" data-a=\"setup\">","<button class=\"btn w upd\" data-a=\"phtry\"><b>直接試手機訊息</b><small>測試版・隨機一位成員，從 2016 年開始</small></button><button class=\"btn p w\" data-a=\"setup\">");
s=s.split('ninthstar-').join('ninthbeta-').replace(/ENGINE='([\d.]+)'/,"ENGINE='$1-beta2'").replace(/<title>[^<]*/,'<title>第九顆星 測試版');
fs.writeFileSync('/home/claude/beta/index.html',s);console.log('ok',s.length);
