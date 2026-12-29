/* ===== 檢查結局：不演畫面，只照條件把劇本跑很多遍 ===== */
const HIT={};
function simOnce(pol,seq){/* pol：每個決定固定一個 0~1 的數字；seq：照真的玩過的紀錄重跑 */
  const keep=[F,EV,gdate,quiet,relNew];quiet=true;F={...relStart(),...strs(ST.chapters[0].defaults)};let two=null;EV={o:{}};gdate='';const dec=[],tr=[];let end='',qi=0,ch='';
  const num=k=>pol[k]==null?(pol[k]=Math.random()):pol[k];
  const ask1=(k,opts,label)=>{let i;if(seq){const v=seq[qi++];i=opts.findIndex(o=>o.v===v);if(i<0)i=0}else i=Math.min(opts.length-1,num(k)*opts.length|0);if(opts.length>1)dec.push({k,ch,label,i,n:opts.length,t:opts[i].t,all:opts.map(o=>o.t)});return opts[i]};
  const seen1=(id,o)=>{if(!o||!o.when)return true;const r=ok(o.when);tr.push(id+(r?'+':'-'));return r};
  const lines1=(id,a)=>(a||[]).forEach((l,i)=>{if(!Array.isArray(l))seen1(id+'.'+i,l)});
  const reply=(id,s,extra)=>{const o=s.options.filter((x,i)=>seen1(id+'o'+i,x)),op=o.map((x,i)=>({v:'c'+i,t:x.text,x}));if(s.hold&&s.free)op.push({v:'leave',t:'返回',x:s.hold,h:1});if(s.meet)op.push({v:'down',t:'放下手機',x:s.meet});return ask1(id,op,extra||'')};
  const run1=a=>{for(const s of a||[]){const id=SID.get(s);if(!seen1(id,s))continue;
    switch(s.type){case'set':put(s.values);bump(s.add);break;case'relation':{relate(s);const t=twoLove();if(t.length&&!two)two=t[0]+'|'+ch;break}case'time':if(s.date)gdate=s.date;break;case'lock':{const d=s.day||toDate(s.date);if(d)gdate=d;lines1(id,s.notes);break}
      case'chat':case'meet':case'talk':case'call':case'unsent':lines1(id,s.lines);break;
      case'notice':lines1(id,s.lines);if(s.read&&(seq?HIT[id]:ask1(id,[{v:'r',t:'有點開訊息'},{v:'x',t:'沒點開訊息'}],'').v==='r'))put(s.read);break;
      case'event':{const o=EV.o[s.id]||(EV.o[s.id]={});if(s.do==='add'||s.do==='change')o.p={...(o.p||{}),...pickEv(s)};if(s.do==='add'||s.do==='unlock')o.s='on';else if(s.do==='cancel')o.s='cancel';else if(s.do==='remove')o.s='none';break}
      case'reply':{const r=reply(id,s);gain(r.x);if(run1(r.x.then))return true;break}
      case'choice':{const o=s.options.filter((x,i)=>seen1(id+'o'+i,x)),r=ask1(id,o.map((x,i)=>({v:'c'+i,t:x.text,x})),'');gain(r.x);if(run1(r.x.then))return true;break}
      case'if':{const r=ok(s.test);tr.push(id+(r?'T':'F'));if(run1(r?s.then:s.else))return true;break}
      case'free':{const P1=s.people.filter((p,i)=>seen1(id+'p'+i,p)),used=[],lim=Math.min(s.limit||2,P1.length);let guard=0;
        while(used.length<lim&&guard++<40){const left=P1.filter(p=>!used.includes(p)),r=ask1(id+'f'+used.length+(guard>9?'g'+guard:''),[...left.map(p=>({v:'open:'+p.room,t:'找'+R0(p.room),p})),{v:'pill',t:'不找了'}],s.title);if(!r.p)break;
          const a=reply(id+p1(r.p),{...r.p,free:1,hold:seq?{}:null},'找'+R0(r.p.room));if(a.h)continue;gain(a.x);if(run1(a.x.then))return true;gain(r.p);if(run1(r.p.then))return true;used.push(r.p);if(r.p.last)break}
        if(!used.length&&s.none){gain(s.none);if(run1(s.none.then))return true}break}
      case'ending':end=s.id;return true}}return false};
  const p1=p=>'r'+p.room,R0=k=>(ST.rooms.find(r=>r.id===k)||{}).name||k;
  try{for(const c of ST.chapters){ch=c.title;if(c.date)gdate=c.date;F={...strs(c.defaults),...F};if(run1(c.steps))break}}finally{var out={end,dec,tr:tr.join(' '),F};out.two=two;[F,EV,gdate,quiet,relNew]=keep}
  return out}
/* 每個結局前面有哪些條件，用來找很難走到的結局 */
function guards(){const G={},w=(a,g)=>(a||[]).forEach(s=>{const h=s.when?[...g,[s.when,true]]:g;if(s.type==='ending')(G[s.id]=G[s.id]||[]).push(h);else if(s.type==='if'){w(s.then,[...h,[s.test,true]]);w(s.else,[...h,[s.test,false]])}else{(s.options||[]).forEach(o=>w(o.then,o.when?[...h,[o.when,true]]:h));[s.hold,s.meet,s.none].forEach(o=>o&&w(o.then,h));(s.people||[]).forEach(p=>{const q=p.when?[...h,[p.when,true]]:h;p.options.forEach(o=>w(o.then,q));w(p.then,q)})}});ST.chapters.forEach(c=>w(c.steps,[]));return G}
const near=(r,gs)=>{const k=F;F=r.F;let b=0;for(const g of gs){let n=0,t=0;for(const[c,y]of g)for(const[x,v]of Object.entries(c)){t++;if(ok({[x]:v})===y)n++;else if(y&&v&&v.min!=null&&vOf(x))n+=Math.max(0,Math.min(.95,+F[x]/v.min))}b=Math.max(b,t?n/t:.5)}F=k;return b};
async function audit(onp){const N=1500,E=(ST.endings||[]).map(e=>e.id),cnt={},ex={},D=new Map(),rest=()=>new Promise(o=>setTimeout(o,0)),T2=new Set(),add=(r,pol)=>{if(r.two)T2.add(r.two);if(!ex[r.end])ex[r.end]={r,pol};r.dec.forEach(d=>{const x=D.get(d.k)||{...d,o:new Map(),fl:0,en:0,la:0};d.all.forEach(t=>x.o.has(t)||x.o.set(t,1));D.set(d.k,x)})};
  for(let i=0;i<N;i++){const pol={},r=simOnce(pol);cnt[r.end]=(cnt[r.end]||0)+1;add(r,pol);if(i%60===0){onp(i/N*.45);await rest()}}
  /* 亂選碰不到的結局：朝它的條件一步一步靠近 */
  const G=guards();for(const e of E)if(!ex[e]&&G[e]){let best={},bs=-1;for(let t=0;t<2500&&!ex[e];t++){const pol={...best};const ks=Object.keys(pol);if(t%400===0){for(const k in pol)delete pol[k];bs=-1}else for(let q=0;q<1+(Math.random()*3|0);q++)delete pol[ks[Math.random()*ks.length|0]];const r=simOnce(pol),s=near(r,G[e]);add(r,pol);if(s>=bs){bs=s;best=pol}if(t%60===0)await rest()}onp(.5)}
  /* 每個選擇：其他都不變，只改這一個，看後面和結局有沒有不同 */
  const HE=E.filter(e=>ex[e]),lim=Math.max(30,HE.length*6);const ks=[...D.keys()];let n=0;for(const k of ks){const x=D.get(k);for(let t=0,g=0;t<lim&&g<lim*5;g++){const base={...(t%2&&HE.length?ex[HE[(t>>1)%HE.length]].pol:{})};const a=simOnce(base),d=a.dec.find(z=>z.k===k);if(!d)continue;t++;const p2={...base,[k]:((d.i+1+(Math.random()*(d.n-1)|0))%d.n+.5)/d.n},b=simOnce(p2);x.fl++;if(a.end!==b.end){x.en++;x.by=x.by||new Set();x.by.add(a.end);x.by.add(b.end)}const inner=new RegExp('^'+k.replace(/[^\w:]/g,'.')+'(o|\\b)'),cut=s=>s.split(' ').filter(z=>!inner.test(z)).join(' ');if(cut(a.tr)!==cut(b.tr))x.la++}
    if(++n%2===0){onp(.5+n/ks.length*.5);await rest()}}
  return{N,cnt,ex,D,E,T2}}
function auditText(a){const T=[],name=id=>{const e=(ST.endings||[]).find(x=>x.id===id);return e?e.title:id},Q=x=>`${x.ch}${x.label?'，'+x.label:''}：${[...x.o.keys()].map(t=>/^「/.test(t)?t:`「${t}」`).join('／')}`;
  const ds=[...a.D.values()].filter(x=>x.fl),end=ds.filter(x=>x.en),later=ds.filter(x=>!x.en&&x.la),none=ds.filter(x=>!x.en&&!x.la),chs=ST.chapters.map(c=>[c.title,end.filter(x=>x.ch===c.title).length]),act=chs.filter(c=>c[1]);
  const ends=a.E.map(id=>({id,t:name(id),n:(a.cnt[id]||0)/a.N,hit:!!a.ex[id]})),bad=[];
  if(!a.E.length)bad.push('劇本裡沒有寫任何結局');ends.filter(e=>!e.hit).forEach(e=>bad.push(`結局〈${e.t}〉試了幾千種選法都走不到，條件可能互相衝突，或前面沒有地方設定`));ends.filter(e=>e.hit&&e.n<.01).forEach(e=>bad.push(`結局〈${e.t}〉很難走到，隨便玩不到 1%。如果是隱藏結局就沒關係`));
  if(ends.length>1)ends.filter(e=>e.n>.75).forEach(e=>bad.push(`結局〈${e.t}〉太容易走到，隨便玩有 ${Math.round(e.n*100)}% 會到這裡`));
  if(a.cnt[''])bad.push(`有 ${Math.round(a.cnt['']/a.N*100)||'不到 1'}% 的玩法走到最後沒有任何結局`);
  if(ends.length>1&&!end.length)bad.push('沒有任何選擇會影響結局');
  ends.forEach(e=>e.ys=ST.chapters.filter(c=>end.some(x=>x.ch===c.title&&x.by.has(e.id))).map(c=>c.title));
  if(ends.length>1&&end.length&&ST.chapters.length>2)ends.filter(e=>e.hit&&e.ys.length<3).forEach(e=>bad.push(`結局〈${e.t}〉${e.ys.length?'只受「'+e.ys.join('」「')+'」影響':'不受任何選擇影響'}，不到三個年份`));
  {const G=guards();for(const e of ends)if((G[e.id]||[]).length&&G[e.id].every(g=>{const k=g.flatMap(([c])=>Object.keys(c));return k.length===1&&vOf(k[0])}))bad.push(`結局〈${e.t}〉只靠一個數值決定，請再加上事件或選擇的條件`)}
  a.T2.forEach(t=>{const[k,c]=t.split('|');bad.push(`${c}：有些玩法會讓${P[k][0]}同時在兩段正式關係裡`)});
  return{ends,bad,end:end.sort((x,y)=>y.en/y.fl-x.en/x.fl),later,none,chs,Q,path:id=>{const e=a.ex[id];if(!e)return[];const m=new Set(end.map(x=>x.k));return e.r.dec.filter(d=>m.has(d.k)).map(d=>`${d.ch}：${d.t}`)}}}
async function runAudit(){const b=$('au'),o=$('ao');b.disabled=true;o.hidden=false;$('ac').hidden=true;const t0=b.textContent;const a=await audit(p=>b.textContent='檢查中 '+Math.round(p*100)+'%'),r=auditText(a);b.disabled=false;b.textContent='重新檢查';
  const li=(h,a,c)=>a.length?`<h3>${h}</h3><ul${c?` class="${c}"`:''}>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`:'',pc=n=>n<.01?'不到 1%':Math.round(n*100)+'%';
  o.innerHTML=(r.bad.length?li(`有 ${r.bad.length} 個地方要注意`,r.bad.map(esc),'bad'):'<p class="gd">結局都走得到，也有跟著選擇改變。</p>')+`<h3>每個結局</h3><p>百分比是隨便亂選時走到的機會。</p>${r.ends.map(e=>`<details><summary><b>${esc(e.t)}</b><span>${e.hit?pc(e.n):'走不到'}</span></summary>${e.hit?`<p>受這些年份的選擇影響：${esc(e.ys.join('、')||'沒有')}</p><p>其中一種走法：</p><ul>${r.path(e.id).map(x=>`<li>${esc(x)}</li>`).join('')||'<li>不用特別選</li>'}</ul>`:'<p>沒有找到任何走法。</p>'}</details>`).join('')}<h3>各章有幾個選擇會影響結局</h3><div class="ab">${r.chs.map(([t,n])=>`<span${n?'':' class="z"'}><b>${n}</b>${esc(t)}</span>`).join('')}</div>`+[[`會影響結局的選擇（${r.end.length}）`,r.end],[`只影響後面劇情的選擇（${r.later.length}）`,r.later],[`只有當下反應不同，後面沒影響（${r.none.length}）`,r.none]].map(([h,x])=>x.length?`<details><summary><b>${h}</b></summary><ul>${x.map(y=>`<li>${esc(r.Q(y))}</li>`).join('')}</ul></details>`:'').join('');
  $('ac').hidden=false;$('ac').onclick=()=>copy(`這是《${ST.title}》劇本的結局檢查結果，主角是${P[ME][0]}。請依照結果修正，完成後輸出完整 JSON。\n\n【要注意的地方】\n${r.bad.map(x=>'・'+x).join('\n')||'・沒有'}\n\n【每個結局，隨便亂選走到的機會】\n${r.ends.map(e=>`・${e.t}：${e.hit?pc(e.n)+'，受 '+(e.ys.join('、')||'無')+' 影響':'走不到'}`).join('\n')}\n\n【各章有幾個選擇會影響結局】\n${r.chs.map(([t,n])=>`・${t}：${n}`).join('\n')}\n\n【會影響結局的選擇】\n${r.end.map(x=>'・'+r.Q(x)).join('\n')||'・沒有'}\n\n【只有當下反應不同，後面完全沒影響的選擇】\n${r.none.map(x=>'・'+r.Q(x)).join('\n')||'・沒有'}\n\n【修正方向】\n・每個結局至少由三個不同年份的選擇一起決定\n・後面沒影響的選擇，重要的請在後面用 when 兌現，日常小事可以保留`,$('ac'));
  o.scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'})}
