const $=i=>document.getElementById(i);
let P={},GRP=[],ALL=[],EM={},ME='',GROUP='';
const face=k=>`<span class="pf" style="--c:${P[k][1]}">${EM[k]}</span>`;
const faces=k=>R[k].c||!R[k].w?`<span class="pf" style="--c:#ff7fab">${icSvg([...R[k].n][0],'#ff7fab')}</span>`:face(R[k].w);
const pic=k=>`<svg class="sc" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SC[k].split('{group}').join(esc(GROUP))}</svg>`;
let ST=null,firstPlace='living',mode='phone',freeOn=null,R,F,cur,now,waiting,fast,choice,pillFn,loc,run=0;const DEAD={};
function fresh(){R={};for(const r of ST.rooms)R[r.id]={n:r.name,c:r.members||0,w:r.who,m:(r.history||[]).map(h=>({w:h[0],t:h[1],at:h[2],rd:1})),t:0,u:0,d:null,hide:!!r.hidden};seq=drift=acc=0;clockNew=true;F={};freeOn=null;cur=null;now='';choice=pillFn=waiting=fast=null;loc=firstPlace;crowd=null;mode='phone'}
/* 上半是現場，手機從下面滑上來露出一半 */
/* 目前這一場見面：地點、場景名稱、在場的人 */
let stageNow=null;
let shownLoc='';
const strips=()=>{const sw=shownLoc&&shownLoc!==loc;shownLoc=loc;$('stage').innerHTML=pic(loc)+`<b>${LN[loc]}</b>`;if(sw){const e=$('stage').querySelector('.sc');if(e)e.classList.add('swap')}};
/* 速度與快轉：turbo 1 = 快轉看過的，2 = 接回上次離開的地方 */
let deciding=false,SP=1,turbo=0,wants=[],needK=null,log=[],li=0;
/* 換場前要玩家自己按：剛按過按鈕就不再問一次 */
let yes=false;
const AUTO=['card','next','pill','ans','hang','say'];
function sleep(ms,raw){const r=run;if(turbo)return r===run?Promise.resolve():Promise.reject(DEAD);return new Promise((ok,no)=>{let t;const f=()=>{clearTimeout(t);fast=null;r===run?ok():no(DEAD)};t=setTimeout(()=>hold(f),raw?ms:ms*SP);fast=()=>hold(f)})}
/* 看行事曆時，劇情停住 */
let calOpen=false,held=[];const hold=f=>{calOpen?held.push(f):f()};
const until=()=>{const r=run;return new Promise((ok,no)=>{waiting=v=>{waiting=null;r===run?ok(v):no(DEAD)}})};
const fire=v=>{const w=waiting;if(w)w(v)};
async function on(...vs){if(turbo&&AUTO.includes(vs[0])&&!freeOn_wait)return vs[0];wants=vs;let v;do v=await until();while(!vs.includes(v));wants=[];return v}
let freeOn_wait=false;
/* 等玩家按，時間到自己往下 */
async function onAuto(v,ms){let t;const r=run,g=()=>hold(()=>{if(r===run&&wants.includes(v))fire(v)});t=setTimeout(g,ms*SP);try{return await on(v)}finally{clearTimeout(t)}}
/* 玩家的決定：接回進度時照上次的，否則停下來問 */
const again=()=>turbo===2&&li<log.length?log[li++]:(deciding=true,land(),tools(),null);
const noted=v=>{log=log.slice(0,li);log.push(v);li=log.length;deciding=false;keep();tools();return v};
const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
/* 以標點為單位換行，不把詞切開 */
const ln=t=>(String(t).match(/[^，。？！：；]+[，。？！：；]*[」』）〉]*|[，。？！：；」』）〉]+/g)||[]).map(x=>`<span class="cl">${esc(x).replace(/[ㅋㅎㅠㅡ]{2,}/g,k=>`<span class="kk">${k}</span>`)}</span>`).join('');

/* 手機 */
const bubble=m=>m.k==='gone'?'<div class="bb gone">訊息已收回</div>':m.k==='type'?'<div class="bb dots" aria-label="正在輸入"><span></span><span></span><span></span></div>':`<div class="bb">${ln(m.t)}</div>`;
function drawRoom(pop){$('log').classList.toggle('dm',!R[cur].c);dot();const r=R[cur],L=$('log');
  $('rn').innerHTML=esc(r.n)+(r.c?` <span class="gn" aria-label="${r.c} 個人">(${r.c})</span>`:'');
  L.innerHTML=r.m.map((m,i)=>{
    if(m.k==='sys')return`<div class="sys">${ln(m.t)}</div>`;
    const last=pop&&i===r.m.length-1?(m.sw?' swp':' pop'):'',q=r.m[i-1],c=q&&q.w===m.w?' cont':'',nx=r.m.slice(i+1).find(x=>x.k!=='sys'),at=nx&&nx.at===m.at?'':m.at;/* 同一分鐘只在最後一句顯示時間 */
    if(m.w==='me')return`<div class="m me${last}"><div class="bd">${bubble(m)}${(s=>s?`<div class="mt">${s}</div>`:'')([m.rd&&!(nx&&nx.w==='me'&&nx.rd===m.rd&&!at)?'已讀'+(r.c?' '+m.rd:''):'',at].filter(Boolean).join('・'))}</div></div>`;
    return`<div class="m${c}${last}">${face(m.w)}<div class="bd" style="--c:${P[m.w][1]}"><div class="nm">${P[m.w][0]}</div>${bubble(m)}${m.k==='type'||!at?'':`<div class="mt">${at}</div>`}</div></div>`}).join('');
  drawBox();L.scrollTop=L.scrollHeight}
function drawBox(){sbs();const r=R[cur];if(!r)return;const d=r.d,f=$('field'),L=$('log'),low=L.scrollHeight-L.scrollTop-L.clientHeight<60;
  f.className='field'+(d?' on':'');f.innerHTML=d?esc(d.t):'<em>輸入訊息</em>';
  const a=$('acts');a.innerHTML='';a.className='acts';$('box').classList.toggle('alt',!!(d&&!d.busy&&choice&&choice.room===cur&&choice.alts.length>1));
  const can=!!(d&&!d.busy&&choice&&choice.room===cur),b=(t,v,c)=>{const e=document.createElement('button');if(v==='send'){e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg><span>送出</span>';e.disabled=!can}else e.textContent=t;if(c)e.className=c;e.onclick=()=>act(v);a.append(e)};
  if(can){
    if(choice.alts.length>1)b('換一句','swap','chg');
    if(choice.down)b('放下手機','down','down')}
  b('送出','send','go');
  if(low)L.scrollTop=L.scrollHeight}
let topRoom='';
function drawList(){sbs();$('clock').innerHTML=freeOn?`還可以傳訊息給 ${freeOn.left} 個人`:'';$('rooms').innerHTML='';
  Object.entries(R).filter(([k,r])=>freeOn?freeOn.who.includes(k):!r.hide&&(r.m.some(x=>x.k!=='sys')||r.d)).sort((a,b)=>freeOn?0:b[1].t-a[1].t).forEach(([k,r])=>{
    const m=[...r.m].reverse().find(x=>x.k!=='sys');
    const pv=needK===k&&!r.u?'<i>等你回覆</i>':r.d&&!r.d.busy?`<i>草稿</i> ${esc(r.d.t)}`:freeOn&&freeOn.used.includes(k)?'剛剛聊過了':!m?(freeOn?'還沒傳過訊息':'每天都見面，沒什麼好傳的'):m.k==='gone'?'訊息已收回':m.k==='type'?'正在輸入…':esc((r.c&&m.w!=='me'?P[m.w][0]+'：':'')+m.t);
    const b=document.createElement('button');b.className='room'+(r.u?' new':'')+(needK===k?' want':'')+(freeOn&&freeOn.who.includes(k)&&!freeOn.used.includes(k)?' can':'');
    b.innerHTML=`${faces(k)}<span class="tx"><b>${esc(r.n)}</b><span class="pv">${pv}</span></span><span class="sd">${m?esc(whenOf(r,m)):''}${r.u?`<span class="badge">${r.u}</span>`:''}</span>`;
    b.onclick=()=>open(k);$('rooms').append(b)});
  const top=($('rooms').firstElementChild||{}).textContent;if(top!==topRoom){topRoom=top;$('rooms').scrollTop=0}
  if(pillFn){const e=document.createElement('button');e.className='btn stop';e.textContent=pillFn;e.onclick=()=>fire('pill');$('fs').replaceChildren(e)}else $('fs').replaceChildren();
  $('dv').classList.toggle('new',calNew);$('dr').hidden=!ST.relations;$('dr').classList.toggle('new',relNew);}
const draw=pop=>cur?drawRoom(pop):drawList();
function open(k,from){const mv=!from&&!turbo&&seenNow($('vList'));cur=k;R[k].u=0;if(!backHint)hint(needK&&needK!==k||choice&&choice.room!==k||pillFn&&!freeOn);$('bn').hidden=true;if(R[k].read){put(R[k].read);R[k].read=null;if(turbo!==2){reads.push([beats,k]);keep()}}$('vList').hidden=true;$('vRoom').hidden=false;drawRoom();if(mv)navPush($('vRoom'),$('vList'));if(from)navApp($('vRoom'),from,false,$('card'));fire('open:'+k)}
function toList(){const mv=!turbo&&seenNow($('vRoom'));cur=null;hint(false);$('bn').hidden=true;$('vRoom').hidden=true;$('vList').hidden=false;drawList();$('rooms').scrollTop=0;if(mv)navPush($('vRoom'),$('vList'),true)}
/* 時間：訊息一則一則往前走，大約每 8 秒的對話過一分鐘 */
const dot=()=>{const n=Object.entries(R).reduce((s,[k,r])=>s+(k!==cur&&!r.hide?+r.u||0:0),0),b=$('back');b.classList.toggle('new',n>0);b.dataset.n=n>99?'99+':n;b.setAttribute('aria-label','回聊天列表'+(n?`，${n} 則未讀`:''))};
let seq=0,drift=0,acc=0,clockNew=true;
const mins=t=>+t.slice(0,2)*60+ +t.slice(3);
function setNow(v){const d=now?(mins(now)-mins(v)+1440)%1440:0;if(clockNew||!(d>0&&d<=8))now=v;clockNew=false;drift=acc=0}
function tick(ms){acc+=ms;if(acc<8000||!now||drift>=8)return;acc-=8000;drift++;const t=(mins(now)+1)%1440;if(!t)nextDay();now=String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
/* 有新訊息的聊天室排到最上面；跨年後的第一則前面加上年份 */
/* 列表右邊的時間：今天看幾點、昨天寫昨天、更早寫日期 */
const dayN=d=>Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8))/864e5;
function whenOf(r,m){const d=r.day,g=gdate;if(!d||!g)return r.old?r.old[0]:m.at||'';if(d===g)return m.at||'';const y=d.slice(0,4)===g.slice(0,4)?'':d.slice(0,4)+'/';
  if(d.length===10)return g.length===10&&dayN(g)-dayN(d)===1?'昨天':y+ +d.slice(5,7)+'/'+ +d.slice(8);if(d.length===7)return y+ +d.slice(5,7)+(y?'':' 月');return y?d+' 年':m.at||''}
/* 劇本裡的舊訊息只寫「昨天」「週四」，換章後要換算成日期 */
function dayOf(at,base){if(!base||base.length!==10)return base;const w='日一二三四五六'.indexOf((/^(?:週|星期)(.)$/.exec(at||'')||[])[1]),n=at==='昨天'?1:at==='前天'?2:w>=0?((new Date(dayN(base)*864e5).getUTCDay()-w+6)%7)+1:0;return new Date((dayN(base)-n)*864e5).toISOString().slice(0,10)}
function touch(k){const r=R[k];r.day=gdate;r.t=++seq;if(r.old){r.m.push({k:'sys',t:r.old[1]});r.old=null}}
function push(k,m){if(mode==='phone')yes=false;const r=R[k];touch(k);r.m.push({at:now,...m});if(cur!==k&&!m.k&&m.w!=='me')r.u++;draw(cur===k)}
const untype=k=>{R[k].m=R[k].m.filter(x=>x.k!=='type');draw()};
/* 對方的訊息：字越多，打字越久，出現後也留越久讓人看完 */
const pause=t=>sleep(Math.min(1800,600+t.length*45));
async function say(k,w,t){tick(1000+t.length*60);push(k,{w,k:'type'});await sleep(Math.min(2400,700+t.length*55));R[k].m=R[k].m.filter(x=>x.k!=='type');push(k,{w,t,sw:1});await pause(t)}
async function talk(k,...a){for(let i=0;i<a.length;i+=2)await say(k,a[i],a[i+1])}
async function dots(k,w,ms){tick(ms+2500);push(k,{w,k:'type'});await sleep(ms);untype(k);await sleep(700)}
async function draft(k,t){const d=R[k].d={t:'',busy:1};for(const c of t){if(wantOut)break;d.t+=c;if(cur===k)drawBox();await sleep(80)}d.busy=0;draw()}
function mine(k,t){yes=false;tick(1500+t.length*110);touch(k);const m={w:'me',t,at:now,rd:turbo?(R[k].c?Math.max(1,R[k].c-1):1):0};R[k].m.push(m);draw(true);const r=R[k],id=run,max=r.c?Math.max(1,r.c-1):1;
  if(!turbo)(async()=>{for(let i=1;i<=max;i++){await new Promise(o=>setTimeout(o,220));if(id!==run)return;m.rd=i;if(cur===k){const l=$('log'),s=l.scrollTop,far=l.scrollHeight-s-l.clientHeight>160;drawRoom();if(far)l.scrollTop=s}}})()}
async function act(v){const k=cur,r=R[k];if(!choice||!r.d||r.d.busy)return;
  if(v==='swap'){choice.i=(choice.i+1)%choice.alts.length;draft(k,choice.alts[choice.i]).catch(()=>{});return}
  const i=choice.i,own=choice.own;choice=null;if(v==='send'){const t=r.d.t;r.d=null;mine(k,t);fire(own?'say':'c'+i)}else{if(v==='down')r.d=null;drawRoom();fire(v)}}
/* 自由時間裡想先不聊，按返回就好 */
let asking=null,wantOut=false;
async function ask(k,alts,down,hold){await need(k);const a=again();if(a){if(a[0]==='c')mine(k,alts[+a[1]]);return a}
  wantOut=false;asking=hold==='free'?k:null;await draft(k,alts[0]);if(wantOut){wantOut=false;asking=null;return noted('leave')}choice={room:k,alts,i:0,down,hold};draw();const v=noted(await on('c0','c1','c2','leave','down'));asking=null;return v}
/* 劇本寫好的玩家訊息：先打在輸入框裡，玩家按送出才發出去。這不是選擇，不記進決定，舊存檔照樣能接 */
async function sendMine(k,t){await need(k);if(!turbo){await draft(k,t);if(!turbo){choice={room:k,alts:[t],i:0,own:1};draw();await on('say');if(!choice)return;choice=null}R[k].d=null}mine(k,t)}
/* 看完了等玩家自己按左上角返回（或往右滑），返回鍵會輕輕提示 */
let backHint=false;
const hint=(on,wait)=>{backHint=!!(on&&wait);$('back').classList.toggle('hint',!!on)};
async function goBack(){if(turbo)return;hint(true,true);if(!$('bn').hidden&&!$('bn').classList.contains('stay')){const id=run;const at=popAt;setTimeout(()=>{if(id===run&&backHint&&at===popAt)$('bn').hidden=true},Math.max(900,popLeft()))}/* 通知不要一直蓋著返回鍵，但至少要讓人看完 */await on('pill');hint(false);yes=true}
async function pill(t){if(cur&&!turbo){await goBack();toList()}/* 換場按鈕只放在聊天列表 */pillFn=t;draw();await on('pill');pillFn=null;yes=true;draw()}
async function need(k){if(turbo&&cur!==k)open(k);needK=k;if(cur!==k){draw();if(cur&&$('bn').hidden)hint(true)}while(cur!==k)await until();needK=null}
/* 鎖定畫面：通知一則一則跳出來，點最後一則打開 */
const APP={cal:['#ffe27a','M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'],sun:['#a2d7ed','M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7'],time:['#c7dc93','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2'],pen:['#ffb9d0','M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'],mom:['#f5d3a7','M4 11h16a8 8 0 0 1-16 0zM8 7V4M12 7V3M16 7V4']};
const ico=k=>k.startsWith('room:')?faces(k.slice(5)):EM[k]?face(k):`<span class="pf" style="--c:${APP[k.slice(4)][0]}"><svg viewBox="0 0 24 24" fill="none" stroke="#6b1d42" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${APP[k.slice(4)][1]}"/></svg></span>`;
const SB=()=>`<div class="sb"><b>${now}</b><i></i><span><svg viewBox="0 0 46 14" aria-hidden="true"><path d="M1 10h3v3H1zM6 7h3v6H6zM11 4h3v9h-3zM16 1h3v12h-3z"/><rect x="25" y="1.5" width="17" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="27.5" y="4" width="9" height="6" rx="1"/><path d="M43.5 5v4h1.5V5z"/></svg></span></div>`;
/* 時間、動態島、訊號、電量只有一份，永遠在手機最上層；各頁自己的那條只留底色和高度 */
const sbs=()=>{document.querySelectorAll('.sbw').forEach(e=>e.innerHTML=SB());$('sbar').innerHTML=SB().replace('</b>','</b><b class="lte">LTE</b>')};
async function lock(at,where,notes){loc=at;sbs();if(mode!=='meet')strips();const c=$('card');c.onclick=null;$('nts')&&$('nts').remove();
  c.innerHTML=`${SB().replace(`<b>${now}</b>`,'<b>LTE</b>')}<div class="wp"></div><div class="lk"><div class="lt">${esc(where)}<b>${now}</b></div><div id="nts"></div></div>`;const mt=mode==='meet';await toPhone(()=>{if(mt)strips();c.hidden=false});c.hidden=false;
  for(let i=0;i<notes.length;i++){const n=notes[i],e=document.createElement('button'),last=i===notes.length-1;e.className='nt'+(last?' hot':'');e.innerHTML=`${ico(n[0])}<span><b>${esc(n[1])}</b>${ln(n[2])}</span>`;if(!last)e.tabIndex=-1;$('nts').append(e);
    c.onclick=()=>{if(fast)fast()};if(last)c.onclick=ev=>{if(e.contains(ev.target))return fire('card');e.classList.remove('nudge');void e.offsetWidth;e.classList.add('nudge')};else await sleep(750)}
  await on('card');const h=$('nts').lastChild.getBoundingClientRect();c.hidden=true;yes=false;return h}

/* 見面：點一下看下一句 */
/* 場景上只放玩家看得到的人，不放自己 */
function castRow(who){stageNow.who=who;who=who.filter(k=>k!==ME);$('mc').className='cast '+(who.length>4?'many':'two');$('mc').innerHTML=who.map(k=>EM[k]).join('')}
function face2(at,title,cast,keep){const was=!$('meet').hidden;loc=at;stageNow={at,title,who:cast};{const id=run;turbo||was?strips():setTimeout(()=>{if(id===run)strips()},620)}$('mp').innerHTML=pic(at);$('mt').textContent=title;castRow(cast);
  if(was&&!calm())['mp','mt','mc'].forEach(i=>$(i).animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'}));if(!keep){$('ml').innerHTML='';$('ml').style.paddingBottom=''}$('mf').innerHTML='';if($('meet').fadeEnd)$('meet').fadeEnd();$('meet').hidden=false}
/* 新的一句往上推時平順捲動，不要瞬間跳 */
/* 選項收掉後，上面的對話留在原位：少掉的高度先用空白補著，下一句出來再吃掉 */
const hold2=st=>{const L=$('ml');L.style.paddingBottom='';const base=parseFloat(getComputedStyle(L).paddingBottom),e=L.lastElementChild,n=e&&st>0?st+L.clientHeight-Math.ceil(parseFloat(getComputedStyle(e).marginBottom)+e.getBoundingClientRect().bottom-L.getBoundingClientRect().top+L.scrollTop+base):0;if(n>0)L.style.paddingBottom=base+n+2+'px';L.scrollTop=st};
const down=()=>{const L=$('ml');if(L.scrollHeight-L.clientHeight-L.scrollTop<5)return;L.scrollTo({top:L.scrollHeight,behavior:calm()?'auto':'smooth'})};
async function beat(w,t,label,ring,quick){yes=false;
  const L=$('ml'),e=document.createElement('div');
  if(w==='n'){e.className='nar pop';e.innerHTML=ln(t)}else{const me=w===ME;e.className='m pop'+(me?' me':'');/* 自己的話只有右邊的對話框，和手機裡一樣 */e.innerHTML=`${me?'':face(w)}<div class="bd" style="--c:${P[w][1]}">${me?'':`<div class="nm">${P[w][0]}</div>`}<div class="bb">${ln(t)}</div></div>`}
  {const st=L.scrollTop;L.append(e);hold2(st)}down();$('mf').innerHTML='';const ms=ring?3000/SP:900+t.length*95;
  if(label){await sleep(500);await nextBtn(label);return}
  if(quick){await sleep(500);return}
  $('meet').onclick=()=>fire('next');await onAuto('next',ms);$('meet').onclick=null;if(ring)yes=true}
async function nextBtn(t){const b=document.createElement('button');b.className='next';b.textContent=t;b.onclick=()=>fire('next');$('mf').replaceChildren(b);down();await on('next');b.remove();yes=true}
/* 換場的關口：在見面場景按下面的按鈕，在手機裡按膠囊按鈕 */
async function gate(t){if(turbo||mode!=='meet'&&$('app').classList.contains('down')){yes=false;return}if(!yes){if(mode==='meet')await nextBtn(t);else await pill(t)}yes=false}
async function scene(...a){for(let i=0;i<a.length;i+=2)await beat(a[i],a[i+1])}
async function pick(o){{const a=again();if(a)return a}const L=$('ml'),w=document.createElement('div');w.className='ch pop';L.onclick=null;$('mf').innerHTML='';
  o.forEach((t,i)=>{const b=document.createElement('button');b.className='opt';b.innerHTML=`<i>${i+1}</i><span>${ln(t)}</span>`;b.onclick=e=>{e.stopPropagation();fire('c'+i)};w.append(b)});
  {const st=L.scrollTop;L.append(w);$('meet').classList.add('picking');hold2(st)}down();const v=noted(await on('c0','c1','c2','c3'));[...w.children].forEach((b,i)=>b.classList.add('c'+i===v?'sel':'dim'));await sleep(380);const st=L.scrollTop;if(!calm()){w.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'});await sleep(330,1)}w.remove();$('meet').classList.remove('picking');hold2(st);return v}

/* 通話：來電滑動接聽，接通後逐字打出，講完由玩家掛斷 */
const TEL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.200-2.200c.3-.3.7-.4 1-.2 1.1.4 2.300.6 3.600.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.500c.6 0 1 .4 1 1 0 1.200.2 2.400.6 3.600.1.4 0 .7-.2 1z"/></svg>';
function answerBar(){const b=document.createElement('button');b.className='ans';b.setAttribute('aria-label','接聽');b.innerHTML=`<i>${TEL}</i><span>滑動來接聽</span>`;const k=b.firstChild;let x0=null,d=0,done=false;
  const max=()=>b.clientWidth-k.offsetWidth-10,go=()=>{if(done)return;done=true;k.style.transition='transform .22s ease-out';k.style.transform=`translateX(${max()}px)`;b.classList.add('ok');const id=run,f=()=>{if(id===run)wants.includes('ans')?fire('ans'):setTimeout(f,50)};setTimeout(f,calm()?0:240)};/* 手機還沒滑好就接聽，也要等到能接再接 */
  b.onpointerdown=e=>{x0=e.clientX;d=0;k.style.transition='none';try{b.setPointerCapture(e.pointerId)}catch(_){}};b.onpointermove=e=>{if(x0==null||done)return;d=Math.max(0,Math.min(max(),e.clientX-x0));k.style.transform=`translateX(${d}px)`;b.lastChild.style.opacity=1-d/max()*1.6};
  b.onpointerup=b.onpointercancel=()=>{if(x0==null||done)return;x0=null;if(d>max()*.55)go();else if(d>6){k.style.transition='transform .3s '+IOS;k.style.transform='';b.lastChild.style.opacity=''}};
  b.onclick=()=>{if(d<=6)go()};$('cb').replaceChildren(b)}
async function call(w,at,lines,out){const c=$('call'),id=run;c.classList.remove('on');navEnd();sbs();
  $('cw').textContent=P[w][0];$('cs').textContent=out?'撥號中…':'來電';$('ci').innerHTML=EM[w];c.style.setProperty('--c',P[w][1]);$('cp').innerHTML=pic(at);$('cl').innerHTML='';$('cb').innerHTML='';if(!out)answerBar();
  await toPhone(()=>{c.hidden=false});c.hidden=false;await(out?onAuto('ans',2200):on('ans'));
  c.classList.add('on');$('cb').replaceChildren();
  let sec=0;const clk=()=>$('cs').textContent=pad(sec/60|0)+':'+pad(sec%60);clk();const iv=setInterval(()=>{if(id!==run||c.hidden)return clearInterval(iv);if(!calOpen){sec++;clk()}},1000);
  try{await sleep(500);for(let i=0;i<lines.length;i+=2){const p=document.createElement('p');p.className=lines[i]===ME?'r':'';p.innerHTML=`<b>${P[lines[i]][0]}</b><span></span>`;$('cl').append(p);const s=p.lastChild;let skip=!!turbo;$('cl').onclick=()=>skip=true;
    for(const x of lines[i+1]){s.textContent+=x;$('cl').scrollTop=1e6;if(!skip&&!turbo){await new Promise(o=>setTimeout(()=>hold(o),(/[，。？！…]/.test(x)?200:65)*SP));if(id!==run)throw DEAD}}
    await sleep(700)}
  await onAuto('hang',1500)/* 講完由對方掛斷 */}finally{clearInterval(iv)}
  $('cs').textContent='通話結束';await sleep(1000);fadeOut(c,380);yes=true}

