/* ===== 關係：數值、狀態、近況都存在同一份紀錄 F 裡，存檔和讀檔不用另外處理 =====
   數值 trust.a2、狀態 state:a2、玩家看到的狀態 seen:a2、近況 note:a2、是否知道配對 known:id */
const RL=()=>ST.relations||{},vOf=k=>{const i=k.indexOf('.');const v=(RL().values||{})[k.slice(0,i)];return i>0&&v&&ST.cast[k.slice(i+1)]?v:null};
const lim=v=>[v.min==null?0:v.min,v.max==null?100:v.max];
function relStart(){const r=ST.relations,o={};if(!r)return o;for(const[id,v]of Object.entries(r.values||{}))for(const k of(v.only||Object.keys(r.people||{}))){const p=(r.people||{})[k]||{};o[id+'.'+k]=String((p.start||{})[id]!=null?p.start[id]:v.start||0)}
  const one=(id,p)=>{if(p.state)o['state:'+id]=o['seen:'+id]=p.state;if(p.note)o['note:'+id]=p.note};Object.entries(r.people||{}).forEach(([k,p])=>k!==ME&&one(k,p));for(const k in o)if(k.endsWith('.'+ME)&&vOf(k))delete o[k];(r.pairs||[]).forEach(p=>{one(p.id,p);o['known:'+p.id]=p.known?'1':'0'});return o}
let DL=[],DM=[],quiet=false;
const dlog=t=>{if(!quiet){DL.unshift({c:(ST.chapters.find(c=>c.id===chap)||{}).title||'',t:now,x:t});DL.length>200&&(DL.length=200)}};
const stName=id=>{const s=(RL().states||{})[id];return s?s.name||s:id||'';};
const kName=k=>{const v=vOf(k);if(v)return`${v.name||k.split('.')[0]}・${P[k.slice(k.indexOf('.')+1)][0]}`;const m=/^(state|seen|note|known):(.+)$/.exec(k);if(m){const p=(RL().pairs||[]).find(x=>x.id===m[2]);return({state:'關係',seen:'玩家看到的關係',note:'近況',known:'玩家知道'})[m[1]]+'・'+(p?p.who.map(w=>P[w][0]).join(' × '):(P[m[2]]||[m[2]])[0])}if(k.startsWith('event:')){const e=evGet(k.slice(6));return'行程・'+(e?e.title:k.slice(6))}return k};
function bump(a){if(!a)return;for(const[k,n]of Object.entries(a)){const v=vOf(k);if(!v||k.endsWith('.'+ME))continue;const[lo,hi]=lim(v),c=+(F[k]==null?v.start||0:F[k]),x=Math.max(lo,Math.min(hi,c+ +n));F[k]=String(x);if(x!==c)dlog(`${kName(k)} ${c} → ${x}`)}}
function put(o){if(!o)return;for(const[k,v]of Object.entries(o)){if(F[k]!==String(v))dlog(`${kName(k)}：${F[k]==null?'（沒有）':F[k]} → ${v}`);F[k]=String(v)}}
/* 選項、對象、步驟共用：set 寫紀錄，add 加減數值 */
const gain=o=>{if(o){put(o.set);bump(o.add)}};
let relNew=false;
function relate(s){const id=s.pair||s.who,old=F['seen:'+id]+'|'+F['note:'+id]+'|'+F['known:'+id];if(s.state){dlog(`${kName('state:'+id)}：${stName(F['state:'+id])||'（沒有）'} → ${stName(s.state)}${s.secret?'（玩家還不知道）':''}`);F['state:'+id]=s.state;if(!s.secret)F['seen:'+id]=s.state}
  if(s.note!=null)F['note:'+id]=s.note;if(s.known!=null)F['known:'+id]=s.known?'1':'0';if(old!==F['seen:'+id]+'|'+F['note:'+id]+'|'+F['known:'+id]&&(!s.pair||F['known:'+id]==='1'))relNew=true}
/* 同一個人同時在兩段正式關係裡 */
function twoLove(){const on=id=>{const s=(RL().states||{})[F['state:'+id]];return s&&s.exclusive},n={},a=k=>n[k]=(n[k]||0)+1;Object.keys(RL().people||{}).forEach(k=>{if(on(k)){a(k);a(ME)}});(RL().pairs||[]).forEach(p=>on(p.id)&&p.who.forEach(a));return Object.keys(n).filter(k=>n[k]>1)}
/* 人際關係：只放玩家已經知道的事，關係頁和結局頁共用 */
function relHtml(h){const r=RL(),row=(f,n,s,t)=>`<li>${f}<div><b>${esc(n)}</b>${s?`<em>${esc(s)}</em>`:''}${t?`<span>${esc(t)}</span>`:''}</div></li>`,pp=Object.keys(r.people||{}).filter(k=>k!==ME&&r.people[k].known!==false||F['known:'+k]==='1'),pr=(r.pairs||[]).filter(p=>F['known:'+p.id]==='1');
  return pp.length?`${h||''}<ul>${pp.map(k=>row(face(k),P[k][0],stName(F['seen:'+k]),F['note:'+k])).join('')}</ul>${pr.length?`<h3>你知道的事</h3><ul>${pr.map(p=>row(`<span class="tw">${p.who.map(face).join('')}</span>`,p.who.map(w=>P[w][0]).join(' × '),stName(F['seen:'+p.id]),F['note:'+p.id])).join('')}</ul>`:''}`:''}
function openRel(){calOpen=true;relNew=false;$('rsb').innerHTML=SB();$('rb').innerHTML=relHtml();$('rel').hidden=false;$('rb').scrollTop=0;drawList();navApp($('rel'),$('dr'))}
function closeRel(){if($('rel').hidden)return;navApp($('rel'),$('dr'),true);$('rel').hidden=true;calOpen=false;const h=held;held=[];h.forEach(f=>f())}
/* 除錯：只在劇本工具打開後才看得到 */
const dbgOn=()=>{try{return localStorage.getItem('ninth-star-debug')==='1'}catch(e){return false}};
const atomNeed=v=>Array.isArray(v)?v.map(x=>stName(x)).join(' 或 '):v&&typeof v==='object'?[v.min!=null&&'至少 '+v.min,v.max!=null&&'最多 '+v.max,v.not!=null&&'不是 '+atomNeed(v.not)].filter(Boolean).join('、'):stName(String(v));
const atomNow=k=>k.startsWith('event:')?evState(k.slice(6)):F[k]==null?'沒有紀錄':/^(state|seen):/.test(k)?stName(F[k]):F[k];
const atoms=(c,y=true)=>Object.entries(c||{}).map(([k,v])=>{const r=ok({[k]:v})===y;return`<span class="${r?'y':'n'}">${esc(kName(k))} ${y?'要':'不能'} ${esc(atomNeed(v))}，現在 ${esc(String(atomNow(k)))}</span>`}).join('');
function missed(s,w){if(quiet||turbo||!s.when)return;DM.unshift({w,c:s.when,ch:(ST.chapters.find(c=>c.id===chap)||{}).title||''});DM.length>40&&(DM.length=40)}
const NM={chat:'聊天',reply:'回訊息',meet:'見面',talk:'見面台詞',choice:'選擇',call:'通話',lock:'鎖定畫面',notice:'插進來的訊息',event:'行程',relation:'關係改變',free:'主動找人',unsent:'沒送出的話',ending:'結局',set:'紀錄',if:'分支',place:'換場景',time:'時間',button:'按鈕',rename:'改名稱',room:'聊天室'};
function openDbg(){setHeld=!calOpen;calOpen=true;const r=RL(),sec=(h,x,o)=>`<details${o?' open':''}><summary><b>${h}</b></summary>${x||'<p>沒有</p>'}</details>`,tb=a=>a.length?`<table>${a.map(([a,b])=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>`:'',ks=Object.keys(F),val=ks.filter(vOf),two=twoLove(),G=guards();
  const st=[...Object.keys(r.people||{}).filter(k=>k!==ME).map(k=>[k,P[k][0]]),...(r.pairs||[]).map(p=>[p.id,p.who.map(w=>P[w][0]).join(' × ')])].map(([id,n])=>[n,stName(F['state:'+id])+(F['state:'+id]!==F['seen:'+id]?`（玩家看到：${stName(F['seen:'+id])||'沒有'}）`:'')+((r.pairs||[]).some(p=>p.id===id)&&F['known:'+id]!=='1'?'（玩家不知道）':'')]);
  $('dbb').innerHTML=(two.length?`<p class="n">${esc(two.map(k=>P[k][0]).join('、'))}同時在兩段正式關係裡，請檢查劇本。</p>`:'')+sec('數值',tb(val.map(k=>[kName(k),F[k]])),1)+sec('關係狀態',tb(st),1)+sec('結局條件',(ST.endings||[]).map(e=>`<h4>${esc(e.title)}</h4>${(G[e.id]||[]).map(g=>`<p>${g.map(([c,y])=>atoms(c,y)).join('')||'沒有條件'}</p>`).join('<i>或</i>')}`).join(''))+sec('剛剛沒有出現的內容',DM.map(m=>`<p><b>${esc(m.ch)}，${esc(m.w)}</b>${atoms(m.c)}</p>`).join(''))+sec('變動紀錄',tb(DL.map(d=>[d.c+' '+d.t,d.x])))+sec('事件紀錄',tb(ks.filter(k=>!vOf(k)&&!/^(state|seen|note|known):/.test(k)).map(k=>[k,F[k]])));
  $('dbg').hidden=false}
function closeDbg(){if($('dbg').hidden)return;$('dbg').hidden=true;if(setHeld&&$('cal').hidden&&$('rel').hidden){calOpen=false;const h=held;held=[];h.forEach(f=>f())}setHeld=false}
