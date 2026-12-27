/* ---------- 手機訊息 ----------
   D.messages：每則有 from、year:[從,到]、at、lines、choices（text、eff、reply、key）、late、seen。
   S.ph.got[id]={y,k,at:'new'|'read'|'done'|'seen'|'miss',c:選了第幾個,late:1}；選了什麼也記進 S.done，之後的劇情用 pick.訊息id 判斷 */
const phS=()=>{const p=S.ph=S.ph&&typeof S.ph==='object'?S.ph:{};p.got=p.got||{};p.order=p.order||[];p.q=p.q||[];return p};
const phMsg=k=>{const base=k.replace(/~$/,''),m=(D.messages||[]).find(x=>x.id===base);return !m?null:base===k?m:{id:k,from:m.from,at:'21:30',lines:m.seen,choices:[]}};
const phOpen=g=>g&&(g.at==='new'||g.at==='read');
const phNew=()=>S?phS().order.filter(k=>phMsg(k)&&S.ph.got[k].at==='new'):[];
const phWait=()=>S?phS().order.filter(k=>phMsg(k)&&phOpen(S.ph.got[k])&&(phMsg(k).choices||[]).length):[];
function phPut(k){const p=phS();p.got[k]={y:yr(S.ch),mo:monthNow(),k:S.ch+'-'+S.step,at:'new'};p.order.push(k)}
// 每次輪到自由行動時收訊息：先送「已讀不回」的後續，再送新的，最多兩則
function phIn(){if(SIM||S.test||!(D.messages||[]).length)return;const p=phS(),k=S.ch+'-'+S.step;if(p.last===k)return;p.last=k;let n=0;
 while(p.q.length&&n<1){const id=p.q.shift();if(phMsg(id)&&!p.got[id]){phPut(id);n++}}
 const y=yr(S.ch),busy=new Set(p.order.filter(x=>p.got[x].y===y&&p.got[x].at!=='done').map(x=>phMsg(x)&&phMsg(x).from));
 const ok=shuf(D.messages.filter(m=>m.from!==S.me&&C[m.from]&&!p.got[m.id]&&!busy.has(m.from)&&y>=m.year[0]&&y<=m.year[1]&&meets(m.cond))).sort((a,b)=>(b.cond?1:0)-(a.cond?1:0));
 const from=new Set();for(const m of ok){if(n>=2)break;if(from.has(m.from))continue;from.add(m.from);phPut(m.id);n++}}
// 一年結束：已讀沒回的，明年她會再提起；沒點開的，只少一點親密度
function phClose(){if(SIM||S.test||!S.ph)return;const p=phS();p.order.forEach(k=>{const g=p.got[k],m=phMsg(k);if(!m||!phOpen(g)||!(m.choices||[]).length)return;if(g.at==='read'){g.at='seen';apply({['aff.'+m.from]:-3});if(m.seen)p.q.push(k+'~')}else{g.at='miss';apply({['aff.'+m.from]:-1})}});FX=[]}
let PV=null,phT=0;
const phKeep=()=>{if(S&&!S.test&&U&&U.m!=='end')LS.set(autoK(),{S,U})};
const phIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3.500" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M10.500 18.500H13.500" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>'.replace(/00"/g,'"');
// 自由行動畫面最上面：有新訊息就顯示預覽，沒有就是一顆小按鈕
function phBar(){if(!(D.messages||[]).length||!phS().order.length)return'';const n=phNew(),w=phWait();
 if(n.length)return `<button class="phb on" data-a="phone"><span class="phs">${n.map(k=>pf(phMsg(k).from,42)).join('')}</span><span class="phx"><b>${n.map(k=>esc(C[phMsg(k).from].name)).join('、')}傳來訊息</b><small>${tpl(phMsg(n[0]).lines[0])}</small></span><i>${n.length}</i></button>`;
 return `<button class="phb" data-a="phone"><span class="phi">${phIcon}</span><span class="phx"><b>手機</b><small>${w.length?`還有 ${w.length} 則沒有回`:'沒有新訊息'}</small></span></button>`}
function phList(){const p=phS(),by=[...new Set([...p.order].reverse().filter(phMsg).map(k=>phMsg(k).from))];
 return `<div class="phh"><b>訊息</b><small>${yr(S.ch)} 年</small></div><div class="phl">${by.map(id=>{const L=p.order.filter(k=>phMsg(k)&&phMsg(k).from===id),k=L[L.length-1],m=phMsg(k),g=p.got[k],nw=L.some(x=>p.got[x].at==='new'),r=g.c!=null&&m.choices[g.c],t=r?(r.reply||[]).slice(-1)[0]:m.lines[m.lines.length-1];return `<button data-a="phchat" data-id="${id}" class="${nw?'nw':''}">${pf(id,48)}<span class="phx"><b>${esc(C[id].name)}</b><small>${tpl(t)}</small></span><span class="phr"><small>${esc(m.at)}</small>${nw?'<i></i>':g.at==='read'&&(m.choices||[]).length?'<em>未回</em>':''}</span></button>`}).join('')}</div>`}
// 把和一個人的所有訊息排成一條：d 日期、h 她、m 我、r 已讀
function phFlow(id){const p=phS(),F=[];p.order.forEach(k=>{const m=phMsg(k),g=p.got[k];if(!m||m.from!==id)return;F.push({d:`${g.y} 年 ${g.mo} 月・${m.at}`,k});(m.lines||[]).forEach(t=>F.push({h:t,k}));const c=g.c!=null&&m.choices[g.c];if(c){F.push({m:c.text.replace(/^「(.*)」$/,'$1'),k});if(g.late&&m.late)F.push({h:m.late,k,re:1});(c.reply||[]).forEach(t=>F.push({h:t,k,re:1}))}else if(g.at==='seen')F.push({r:'已讀，沒有回覆',k});else if(g.at==='miss')F.push({r:'那一年一直沒有點開',k})});return F}
function phChat(){const id=PV.id,F=phFlow(id),n=Math.min(PV.n,F.length),more=n<F.length,p=phS(),w=p.order.find(k=>phMsg(k)&&phMsg(k).from===id&&phOpen(p.got[k])&&phMsg(k).choices.length),m=w&&phMsg(w);
 const row=(x,i)=>x.d?`<div class="phd">${esc(x.d)}</div>`:x.r?`<div class="phd">${esc(x.r)}</div>`:x.m?`<div class="phm me"><span>${tpl(x.m)}</span></div>`:`<div class="phm" style="--c:${C[id].color}">${i&&F[i-1].h?'<u></u>':pf(id,34)}<span>${tpl(x.h)}</span></div>`;
 return `<div class="phh"><button data-a="phone" aria-label="回到訊息列表"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4L7 12L15 20"/></svg></button><b>${esc(C[id].name)}</b><small>${more&&F[n].h?'輸入中…':STG[stg(S.aff[id])]}</small></div><div class="phc" id="phc" role="log">${F.slice(0,n).map(row).join('')}${more&&F[n].h?`<div class="phm ty" style="--c:${C[id].color}">${n&&F[n-1].h?'<u></u>':pf(id,34)}<span><i></i><i></i><i></i></span></div>`:''}${!more&&PV.chips?`<div class="phd ok">${PV.chips.map(esc).join('・')}</div>`:''}</div>${m&&!more?`<div class="pho">${m.choices.map((c,i)=>c.no===S.me?'':`<button data-a="phsay" data-k="${w}" data-i="${i}">${tpl(c.text.replace(/^「(.*)」$/,'$1'))}</button>`).join('')}<button class="no" data-a="phone">先不回</button></div>`:''}`}
function phShow(h){const was=ov.querySelector('.phone');if(was)was.innerHTML=h;else{ov.innerHTML=`<div class="phone" role="dialog" aria-label="手機">${h}</div><button class="btn phq" data-a="phoff">放下手機</button>`;ov.classList.add('on');const g=G();if(g){g.from(ov,{opacity:0,duration:.2});g.from(ov.querySelector('.phone'),{y:60,rotate:3,duration:.4,ease:'back.out(1.4)'})}}const b=document.getElementById('phc');if(b)b.scrollTop=1e6}
function phTick(){clearTimeout(phT);if(!PV||!PV.id)return;phShow(phChat());const F=phFlow(PV.id);if(PV.n>=F.length)return;const x=F[PV.n],ms=RM?0:x.h?Math.min(1500,500+String(x.h).length*45):250;phT=setTimeout(()=>{if(!PV||!PV.id)return;PV.n++;phTick()},ms)}
function phGo(id){const p=phS(),F0=phFlow(id),nw=p.order.filter(k=>phMsg(k)&&phMsg(k).from===id&&p.got[k].at==='new');let n=F0.length;if(nw.length){n=F0.findIndex(x=>x.k===nw[0])+1;nw.forEach(k=>{p.got[k].at=phMsg(k).choices.length?'read':'done'});phKeep()}PV={id,n};phTick()}
function phSay(k,i){const p=phS(),g=p.got[k],m=phMsg(k),c=m&&m.choices[i];if(!c||!phOpen(g)||c.no===S.me)return;const n=phFlow(m.from).length;g.at='done';g.c=i;if(g.k!==S.ch+'-'+S.step)g.late=1;S.done=S.done||{};S.done[k]=c.key||i+1;const out=apply(c.eff);FX=[];phKeep();PV={id:m.from,n:n+1,chips:out.map(x=>x.t)};phTick()}
function phOff(){clearTimeout(phT);PV=null;ovHide();if(U&&(U.m==='free'||U.m==='sum'))draw()}
