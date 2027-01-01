/* ===== 劇本執行：把 JSON 的步驟一個一個演出來 ===== */
const nod=k=>{R[k].d=null};
const sys=(k,t)=>{R[k].m.push({k:'sys',t});draw(cur===k)};
const has=(v,x)=>Array.isArray(x)?x.map(String).includes(v):x&&typeof x==='object'?(x.min==null||+v>=x.min)&&(x.max==null||+v<=x.max)&&(x.not==null||!has(v,x.not))&&(x.min==null&&x.max==null||v!==''):v===String(x);
const ok=w=>!w||Object.entries(w).every(([k,x])=>has(k.startsWith('event:')?evState(k.slice(6)):F[k]==null?'':String(F[k]),x));
const L=a=>(a||[]).filter(x=>Array.isArray(x)||ok(x.when)||(missed(x,'台詞「'+x.text+'」'),false)).map(x=>Array.isArray(x)?x:[x.who,x.text]);
/* 見面時選了選項，先把它演出來：「」裡是說出口的話，放進玩家的對話框；其他是動作，用一句描述帶過。
   劇本後面已經自己寫了同一句就不重複 */
const TALK=/^[我妳]|[？！?!]$|[啊啦喔哦欸吧嗎呢耶嘛唷呀][。…~～]*$/;
function actedParts(t){const out=[],say=x=>out.push([ME,x]),act=x=>{x=x.replace(/^[\s，、：:]+|[\s，、：:]+$/g,'');if(!x||/^[。…！？!?.]+$/.test(x))return;/「|」/.test(x)||!TALK.test(x)?out.push(['n',(/^你/.test(x)?'':'你')+x+(/[。！？…!?～~]$/.test(x)?'':'。')]):say(x)};
  String(t).split(/(「[^」]*」)/).forEach(x=>/^「[^」]+」$/.test(x)?say(x.slice(1,-1)):act(x));return out}
function acted(o){const f=[];for(const s of o.then||[]){if(!ok(s.when))continue;if(s.type==='talk')f.push(...L(s.lines).slice(0,2));else if(/^(set|time|event|relation)$/.test(s.type))continue;break}
  const N=x=>x.replace(/[\s，。、！？…!?～~「」]/g,'');return actedParts(o.text).filter(([w,t])=>!f.some(([k,x])=>w===ME?k===ME&&N(x)===N(t):k==='note'&&/^你/.test(x)&&N(x).slice(0,3)===N(t).slice(0,3)))}
const END={};let nextTitle='';
/* 拿出手機：從現場拿起來要玩家自己按；show 可以先放好鎖定畫面或來電，讓手機一次滑上來 */
async function toPhone(show){const a=$('app');if(mode!=='meet'&&!a.classList.contains('down'))return;await gate('拿起手機');mode='phone';a.classList.remove('down');if(show)show();fadeOut($('meet'),420);fadeOut($('open'),700);slide(true);await sleep(520,1)}
/* 收手機：手機往下滑走，露出現場 */
async function away(){if(turbo||!$('meet').hidden||!$('end').hidden)return;if($('app').classList.contains('down')){fadeOut($('open'),600);return}const id=run,s=slide(false);try{await sleep(400,1)}finally{setTimeout(()=>s.forEach(x=>x.cancel()),id===run?900:0)}}
const leave=async t=>{await gate(t||(mode==='meet'?'繼續':'放下手機'));await away()};
/* 到現場。who 是這一段會說話的人：換了地點就整個換場（背景、名稱、頭像一起換），同一場只補上新出現的人 */
async function toMeet(who){const c=[...new Set(who||[])].filter(k=>P[k]),new2=()=>face2(loc,LN[loc],c.length?c:[ME]);
  if(mode!=='meet'){await leave();mode='meet';const s=stageNow;if(s&&s.at===loc)face2(loc,s.title,[...s.who,...c.filter(k=>k!==ME&&!s.who.includes(k))]);else new2()}
  else if(meetLoc!==loc){await leave();new2()}
  else{const add=c.filter(k=>k!==ME&&!stageNow.who.includes(k));if(add.length)castRow([...stageNow.who,...add])}
  meetLoc=loc}
let meetLoc='';
async function chat(k,lines){await toPhone();used=true;R[k].hide=0;let first=true;
  const got=R[k].m.filter(m=>m.nt);
  for(const[w,t]of lines){mark();
    if(got.length&&got[0].w===w&&got[0].t===t){got.shift();first=false;if(cur!==k){if(cur)banner(k,t,true);await need(k)}continue}got.length=0;
    if(first){first=false;if(cur!==k){if(w!==ME&&P[w]){if(cur)await settle();push(k,{w,t});if(cur&&!turbo)banner(k,t,true);await need(k);await pause(t);continue}await goRoom(k)}await sleep(350)}
    if(w==='note'){sys(k,t);await sleep(1300)}else if(w==='typing')await dots(k,t,1700);
    else if(w==='recall'){const m=[...R[k].m].reverse().find(x=>x.w);if(m)m.k='gone';draw();await sleep(1000)}
    else if(w===ME){await sendMine(k,t);await sleep(1300)}else await say(k,w,t)}R[k].m.forEach(m=>delete m.nt)}
/* 換到別的聊天室一定由玩家按，遊戲不自己跳走 */
async function goRoom(k){R[k].hide=0;await need(k);yes=false}
/* 在別的聊天室時，上方跳出通知，可點可不點 */
/* 通知依字數停留。popLeft：還差多久才算看得完；settle：下一則要等這一則看得完才能蓋過去 */
let bt,popAt=0,popMin=0;const popLeft=()=>$('bn').hidden?0:Math.max(0,popAt+popMin-Date.now());
async function settle(){if(!$('bn').classList.contains('stay')&&popLeft())await sleep(popLeft(),1)}
function banner(k,t,stay){pop(faces(k),R[k].n,(R[k].c&&P[(R[k].m[R[k].m.length-1]||{}).w]?P[R[k].m[R[k].m.length-1].w][0]+'：':'')+t,stay,()=>open(k))}
function pop(ic,h,t,stay,go){if(turbo)return;dot();const b=$('bn');b.innerHTML=`${ic}<span><b>${esc(h)}</b>${esc(t)}</span>`;b.hidden=true;void b.offsetWidth;b.hidden=false;b.style.cssText='';b.onclick=()=>{if(b.moved)return;b.hidden=true;if(go)go()};clearTimeout(bt);b.classList.toggle('stay',!!stay);const n=String(t).length,slow=SP/1.25;popAt=Date.now();popMin=Math.min(4500,2000+n*75)*slow;bt=setTimeout(()=>{b.hidden=true;if(stay&&cur&&!backHint)hint(true)},(Math.min(9000,5000+n*100)+(stay?3000:0))*Math.max(1,slow))}/* 沒點通知也會收起來，改由返回鍵提示有人找 */
/* 現場的台詞。最後一句依下一段決定：接按鈕步驟就用它的字，接來電就等電話響，要用手機才寫「拿起手機」，換場寫「繼續」，同一場就自動往下 */
async function lines(l,label){for(let i=0;i<l.length;i++){mark();const w=l[i][0]==='note'?'n':l[i][0],k=i===l.length-1?ahead(true):null,ring=k==='call';
  await beat(w,l[i][1],k===null||ring||k==='button'?'':label||(PHONE.test(k)?'拿起手機':/^(meet|ending|)$/.test(k)?'繼續':''),ring,k==='button')}}
async function answer(k,s){R[k].hide=0;const o=s.options.filter(x=>ok(x.when)||(missed(x,'選項「'+x.text+'」'),false));if(cur!==k){R[k].d=null;await goRoom(k)}
  const v=await ask(k,o.map(x=>x.text),!!s.meet,s.free?'free':false);R[k].d=null;if(v!=='down'&&!(s.free&&v==='leave')){draw();await sleep(700)}
  const r=v==='leave'?s.hold:v==='down'?s.meet:o[+v[1]];gain(r);await play(r.then);return v}
const DO={
  time:s=>{if(s.date)setDate(s.date);if(s.value)setNow(s.value);if(!(mode==='phone'&&/^(meet|talk|choice)$/.test(ahead(true))))draw()},
  place:s=>{loc=s.id;strips()},
  set:s=>{put(s.values);bump(s.add)},
  relation:s=>{relate(s);draw()},
  rename:s=>{R[s.room].n=s.name;draw()},
  room:s=>{R[s.id].hide=!!s.hidden;draw()},
  /* 鎖定畫面：隔了兩小時以上、換了日期、或這一章第一次拿出手機才顯示；其餘時候手機不動，通知從上方跳出來 */
  lock:async s=>{if(cur)await settle();const t0=now,ch=s.date!==lastDate,dd=s.day||toDate(s.date),nd=dd?setDate(dd):ch;lastDate=s.date;if(s.time)setNow(s.time);
    const gap=t0&&now?(mins(now)-mins(t0)+1440)%1440:1440,big=!used||nd||gap>=120&&gap<1380,full=s.show==='always'||s.show!=='never'&&big;
    const n=s.notes.filter(x=>ok(x.when)),z=n[n.length-1];if(!n.length)return;const kOf=x=>P[x.from]&&(x===z&&s.room||x.room);
    const add=x=>{const k=kOf(x);if(!k)return;R[k].hide=0;touch(k);R[k].m.push({w:x.from,t:x.text,at:now,nt:1});if(cur!==k)R[k].u++};
    if(s.place)loc=s.place
    if(!full){await toPhone();used=true;strips();draw();for(const x of n){const k=kOf(x);add(x);draw(cur===k);if(x===z&&k&&s.room){if(cur!==k){if(cur)banner(k,x.text,true);await need(k)}await sleep(500)}else{if(k)banner(k,x.text);else pop(ico(x.from),x.title,x.text);await sleep(1900);await settle()}}return}
    const still=mode==='phone'&&!$('app').classList.contains('down');used=true;if(still&&!turbo&&!yes)await pill('鎖上螢幕');$('card').classList.toggle('still',still);if(cur)toList();navEnd();
    const from=await lock(loc,s.date,n.map(x=>{const k=kOf(x);return k?['room:'+k,R[k].n,(R[k].c?P[x.from][0]+'：':'')+x.text]:[x.from,x.title,x.text]}));
    n.forEach(add);if(s.room&&kOf(z)){open(s.room,from);await sleep(500)}else{fadeOut($('card'),320);draw()}},
  event:async s=>{const o=EV.o[s.id]||(EV.o[s.id]={});if(s.do==='add'||s.do==='change')o.p={...(o.p||{}),...pickEv(s)};if(s.do==='add')o.s='on';else if(s.do==='unlock')o.s='on';else if(s.do==='cancel')o.s='cancel';else if(s.do==='remove')o.s='none';
    const e=evGet(s.id);if(!s.quiet&&e&&s.do!=='remove'){calNew=true;draw();if(mode==='phone'){await settle();pop(ico('app:cal'),'行事曆',({add:'新增：',unlock:'新增：',change:'已更改：',cancel:'已取消：'})[s.do]+e.title)}}},
  chat:s=>{const l=L(s.lines);return l.length?chat(s.room,l):0},
  notice:async s=>{const k=s.room;R[k].hide=0;if(s.read){if(cur===k)put(s.read);else R[k].read=s.read}for(const[w,t]of L(s.lines)){if(cur===k)await say(k,w,t);else{if(cur)await settle();push(k,{w,t});if(cur)banner(k,t);await pause(t)}}},
  /* 人在現場就直接在場景底部放按鈕；在手機裡才放在聊天列表 */
  button:async s=>{if(mode!=='meet'){if(!$('app').classList.contains('down'))return pill(s.text);if(PHONE.test(ahead())){await toPhone();return pill(s.text)}await toMeet()}await nextBtn(s.text)},
  reply:async s=>{await toPhone();await answer(s.room,s)},
  meet:async s=>{await leave();mode='meet';meetLoc=s.place;if(s.time)setNow(s.time);face2(s.place,s.title,s.cast);await lines(L(s.lines),s.button)},
  talk:async s=>{const l=L(s.lines);if(!l.length)return;await toMeet(l.map(x=>x[0]));await lines(l,s.button)},
  choice:async s=>{await toMeet();const o=s.options.filter(x=>ok(x.when)||(missed(x,'選項「'+x.text+'」'),false)),v=await pick(o.map(x=>x.text)),r=o[+v[1]];gain(r);for(const[w,t]of acted(r))await beat(w,t);await play(r.then)},
  call:async s=>{await call(s.with,s.place||loc,L(s.lines).flat(),s.outgoing)},
  free:async s=>{await toPhone();const who={};let last=null;s.people.filter(p=>ok(p.when)).forEach(p=>who[p.room]=async()=>{freeOn.now=p;const v=await answer(p.room,{...p,hold:p.hold||{},free:!p.hold});if(v==='leave')return false;gain(p);freeOn.now=null;freeOn.more=!p.last&&freeOn.left>1;await play(p.then);if(p.last)last=p.room});
    const used=await free(s.title,s.limit||2,who,s.people.filter(p=>p.last).map(p=>p.room));if(!used.length&&s.none){gain(s.none);await play(s.none.then)}},
  if:s=>play(ok(s.test)?s.then:s.else),
  unsent:s=>unsent(s),
  ending:async s=>{here=false;land();tools();await leave();fin(s.id);throw END}
};
/* 往後看：下一段真正會演的是什麼。照目前的狀態走過 set、if、time 這些不演出的步驟，只看不改。
   stop：碰到 button 就停。回傳步驟種類；換了地點的 talk、choice 算 meet；主動打出去的電話算 dial；這一章沒有了回傳空字串 */
const PHONE=/^(chat|lock|reply|call|dial|free)$/;
let trail=[];
function ahead(stop){const keep=[F,EV,quiet,relNew];F={...F};EV=cp(EV);quiet=true;let at=mode==='meet'?meetLoc:loc,now=loc;const has1=a=>(a||[]).some(x=>Array.isArray(x)||ok(x.when)),near=k=>now===at?k:'meet';
  const scan=(a,i)=>{for(const s of(a||[]).slice(i)){if(!ok(s.when))continue;switch(s.type){
    case'set':put(s.values);bump(s.add);break;case'relation':relate(s);break;case'place':now=s.id;break;
    case'event':{const o=EV.o[s.id]||(EV.o[s.id]={});if(s.do==='add'||s.do==='unlock')o.s='on';else if(s.do==='cancel')o.s='cancel';else if(s.do==='remove')o.s='none';break}
    case'if':{const k=scan(ok(s.test)?s.then:s.else,0);if(k)return k;break}
    case'button':if(stop)return'button';break;
    case'chat':if(has1(s.lines))return'chat';break;case'lock':if(has1(s.notes))return'lock';break;
    case'talk':if(has1(s.lines))return near('talk');break;case'choice':return near('choice');
    case'call':return s.outgoing?'dial':'call';case'reply':case'free':case'meet':case'ending':case'unsent':return s.type}}return''};
  try{for(let d=trail.length-1;d>=0;d--){const{a,i}=trail[d];let k='';
    if(d<trail.length-1&&a[i].type==='free'&&freeOn){const p=freeOn.now;if(p){gain(p);k=scan(p.then,0)}if(k)return k;if(p?!p.last&&freeOn.left>1:freeOn.more)return'free'}
    if(k=scan(a,i+1))return k}return''}finally{[F,EV,quiet,relNew]=keep}}
async function play(a){const T=trail,f={a:a||[],i:0};T.push(f);try{for(const[i,s]of f.a.entries()){f.i=i;if(!ok(s.when))missed(s,NM[s.type]||s.type);else{const id=SID.get(s);if(turbo===1&&s.type!=='if'&&!seen.has(id))land();here=seen.has(id);tools();mark();await DO[s.type](s);if(!seen.has(id)){seen.add(id);keep()}}}}finally{T.pop()}}
/* 進度：記住這一章做過的決定和走到第幾句，回來時照著重走一次 */
let SID=new Map(),seen=new Set(),here=false,beats=0,target=0,chap='',reads=[],back=null;
function number(){SID=new Map();ST.chapters.forEach(c=>{let n=0;const w=o=>{if(!o||typeof o!=='object')return;if(!Array.isArray(o)&&FIELDS[o.type])SID.set(o,c.id+':'+n++);Object.values(o).forEach(w)};w(c.steps)})}
const sig=()=>JSON.stringify(RAW).length;
function keep(){if(!turbo&&chap)save({res:{c:chap,pos:beats,log:log.slice(0,li),reads,sig:sig()},seen:[...seen]})}
function mark(){beats++;if(turbo===2){reads.forEach(([p,k])=>{if(p<=beats&&R[k]&&R[k].read){put(R[k].read);R[k].read=null}});if(beats>=target)land()}else keep()}
function land(){if(!turbo)return;turbo=0;draw();$('ml').scrollTop=1e6;tools()}
function skip(){if(!here||turbo||deciding)return;turbo=1;tools();if(fast)fast();if(needK)open(needK);const v=wants[0];if(AUTO.includes(v)&&!freeOn_wait)fire(v);else if(waiting)turbo=0;tools()}
/* 右上角的小工具 */
const SPD=[['慢',1.8],['一般',1.25],['快',.7]];
function speed(i){const v=SPD[i]||SPD[1];SP=v[1];$('sps').replaceChildren(...SPD.map((x,j)=>btn(x[0],()=>{setSp(j);speed(j)},'btn yr'+(x===v?' sel':''))))}
function tools(){const on=i=>!$(i).hidden,play=!on('start')&&!on('imp')&&!on('who')&&!on('end');$('app').classList.toggle('hh',!on('start'));$('hd').hidden=on('start');$('vList').inert=$('vRoom').inert=!play;$('hl').textContent=GROUP||ST.title;$('hc').textContent=on('imp')?'劇本工具':on('who')?'開始遊戲':on('end')&&!chap?'結局':(ST.chapters.find(c=>c.id===chap)||{}).title||'';
  $('st').hidden=on('imp')||on('end');$('dc').hidden=!on('who')||WL.length<2;$('tk').hidden=!play||!here||!!turbo||deciding;$('dg').hidden=!play||!dbgOn()}

/* 自己的時間 */
async function free(t,n,who,last){const putDown=()=>/^(meet|talk|choice|ending)$/.test(ahead(true));const used=[],keys=Object.keys(who);if(cur&&!yes)await goBack();n=Math.min(n,keys.length);keys.forEach(k=>R[k].hide=0);
  const id=run;freeOn={t,left:n,who:keys,used};toList();
  while(used.length<n){let v=again();if(v){if(v!=='pill')open(v.slice(5))}else{pillFn=putDown()?'不找了，放下手機':'不找了';draw();tools();freeOn_wait=true;try{v=noted(await on('pill',...keys.filter(k=>!used.includes(k)).map(k=>'open:'+k)))}finally{if(id===run)freeOn_wait=false}}pillFn=null;yes=true;
    if(v==='pill')break;const k=v.slice(5);draw();if(await who[k]()===false){toList();continue}
    used.push(k);freeOn.left--;if(last.includes(k))break;const end=used.length>=n;if(mode==='meet'){/* 聊到一半出去見面了：還能找人才回到手機 */if(!end)await toPhone(toList);continue}if(end&&putDown()){await goBack();freeOn=null;toList();await pill('放下手機')}else{await goBack();toList()}}
  freeOn=null;pillFn=null;keys.forEach(k=>{if(!R[k].m.length)R[k].hide=1});draw();return used}
/* 沒有送出的話：淡出，切到對方的手機，看完再回來。主角不知道這一段 */
async function unsent(s){if(turbo===2)return;const id=run;here=false;land();tools();navEnd();
  const last=lastStep===s,who=P[s.phone],nm=who?who[0]:s.owner||'對方',k=s.room&&R[s.room]?s.room:null,me=P[ME][0];
  if(s.hint&&k&&who&&mode==='phone'&&cur===k)await dots(k,s.phone,2000);
  const e=$('peek');e.style.setProperty('--c',who?who[1]:'#ff7fab');e.className='view in';e.innerHTML=`<div class="pt">${who?face(s.phone):''}<small>${esc(s.when_text||'同一時間')}</small><b>${esc(nm)}${who?'的手機':''}</b></div>`;e.hidden=false;tools();
  await sleep(2100);
  const old=k?R[k].m.filter(m=>m.t&&!m.k&&m.w).slice(-3):[];
  e.className='view on';e.innerHTML=`<p class="pl"><b>${esc(nm)}${who?'的手機':''}</b>${esc(me)}不會知道這些</p><div class="ph pk"><div class="sbw">${SB()}</div><header><h2>${esc(s.to||me)}</h2></header><div class="pg${k&&!R[k].c?' dm':''}">${old.map(m=>m.w===s.phone?`<div class="m me"><div class="bd"><div class="bb">${ln(m.t)}</div></div></div>`:`<div class="m">${face(m.w==='me'?ME:m.w)}<div class="bd" style="--c:${P[m.w==='me'?ME:m.w][1]}"><div class="bb">${ln(m.t)}</div></div></div>`).join('')}</div><div class="pi"><small id="pw"></small><div class="field" id="pf"><em>輸入訊息</em></div><p id="pn">${esc(s.title||'')}</p></div></div>`;
  e.onclick=()=>{if(fast)fast()};await sleep(900);const f=$('pf'),c=e.querySelector('.sbw .sb b');
  for(const l of s.lines.filter(x=>ok(x.when))){if(l.time){$('pw').textContent=l.time;const m=/(\d\d:\d\d)$/.exec(l.time);if(m&&c)c.textContent=m[1]}f.className='field on';f.textContent='';
    for(const h of l.text){f.textContent+=h;await sleep(75)}await sleep(1100+l.text.length*90);
    if(l.sent){f.className='field';f.innerHTML='<em>輸入訊息</em>';e.querySelector('.pg').insertAdjacentHTML('beforeend',`<div class="m me pop"><div class="bd"><div class="bb">${ln(l.text)}</div></div></div>`)}
    else{const g=[...l.text];while(g.length){g.pop();f.textContent=g.join('');await sleep(38)}f.className='field';f.innerHTML='<em>輸入訊息</em>'}await sleep(700)}
  if(s.closing)$('pn').textContent=s.closing;if(s.closing)await sleep(1200+s.closing.length*110);e.onclick=null;
  /* 對方把手機收起來 */
  {const h=e.querySelector('.pk'),o={duration:dur('--t-down'),easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'};if(!calm()){h.animate([{transform:'none'},{transform:`translateY(${h.offsetHeight+30}px)`}],o);e.querySelector('.pl').animate([{opacity:1},{opacity:0}],o)}await sleep(calm()?0:620,1)}
  /* 後面還有章節就直接接到下一章的開頭，不多放一頁空畫面 */
  if(last&&nextTitle){e.innerHTML='';shown=true;return}
  if(last){e.innerHTML='<div class="pe"><button class="btn big" id="nx">回首頁</button></div>';$('nx').onclick=()=>fire('nx');await on('nx');shown=true}
  e.className='view out';try{await sleep(450,1)}finally{if(id===run){e.hidden=true;e.innerHTML='';tools()}}}/* 只收自己這一輪的畫面：離開再接回時，上一輪會晚一步才結束 */

/* ===== 日期與行事曆 ===== */
let gdate='',lastDate='',EV={o:{}},calNew=false,lastStep=null,CY=0,CM=0,CD=0;
const pad=n=>String(n).padStart(2,'0');
const toDate=t=>{const m=/(\d{4})\s*年\s*(?:(\d{1,2})\s*月\s*(?:(\d{1,2})\s*日)?)?/.exec(t||'');return m?[m[1],m[2]&&pad(m[2]),m[3]&&pad(m[3])].filter(Boolean).join('-'):''};
function setDate(v){const c=v!==gdate;if(c){gdate=v;clockNew=true}return c}
function nextDay(){if(gdate.length===10){const d=new Date(gdate+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);gdate=d.toISOString().slice(0,10);lastDate=''}}
const KINDS={official:['官方活動','#ff5f93'],personal:['個人活動','#f0a23c'],birthday:['生日','#b18be0'],anniversary:['出道週年','#e8c21f'],private:['私人約定','#3fae8c'],free:['自由時間','#62a8e5']};
const kindOf=k=>{const c=(CAL.kinds||{})[k]||{},d=KINDS[k]||[k,'#a98a99'];return[c.name||d[0],c.color||d[1]]};
const pickEv=s=>Object.fromEntries(['date','time','kind','title','text','place'].filter(k=>s[k]!=null).map(k=>[k,s[k]]));
let CAL={events:[]};
function evGet(id){const b=CAL.events.find(e=>e.id===id),o=EV.o[id]||{};if(!b&&!o.p)return null;return{...(b||{id}),...(o.p||{}),s:o.s}}
/* 有沒有出現在行事曆：on 有、cancel 已取消、none 看不到 */
function evState(id){const e=evGet(id);if(!e||e.s==='none')return'none';if(e.s)return e.s;if(e.when?!ok(e.when):e.kind==='private')return'none';if(e.from&&(!gdate||gdate<e.from.slice(0,gdate.length)))return'none';return'on'}
function events(){return[...new Set([...CAL.events.map(e=>e.id),...Object.keys(EV.o)])].map(id=>({e:evGet(id),s:evState(id)})).filter(x=>x.e&&x.s!=='none'&&x.e.date).map(x=>({...x.e,s:x.s}))}
function inMonth(y,m){const ym=y+'-'+pad(m),out={d:{},m:[],y:[]};for(const e of events()){let d=e.date;if(e.yearly){if(e.since&&y<+e.since)continue;d=y+'-'+d.slice(-5)}if(d.length===10&&d.slice(0,7)===ym)(out.d[+d.slice(8)]=out.d[+d.slice(8)]||[]).push(e);else if(d===ym)out.m.push(e);else if(d===String(y))out.y.push(e)}
  Object.values(out.d).forEach(a=>a.sort((a,b)=>(a.time||'99')<(b.time||'99')?-1:1));return out}
const evRow=e=>{const[k,c]=kindOf(e.kind);return`<li class="${e.s==='cancel'?'x':''}" style="--k:${c}"><i></i><div><small>${esc(k)}・${e.time?esc(e.time):'時間未定'}${e.s==='cancel'?'・已取消':''}</small><b>${esc(e.title)}</b>${e.place?`<span>${esc(LN[e.place]||e.place)}</span>`:''}${e.text?`<span>${esc(e.text)}</span>`:''}</div></li>`};
/* 最多只能往後看到下個月，最早看到故事開始那個月 */
function calBounds(){const g=gdate.length>=7?+gdate.slice(0,4)*12+ +gdate.slice(5,7)-1:gdate?+gdate*12+11:null,a=CAL.ahead==null?1:CAL.ahead,ds=events().filter(e=>!e.yearly&&e.date.length>=7).map(e=>+e.date.slice(0,4)*12+ +e.date.slice(5,7)-1);const f=toDate((ST.chapters[0]||{}).title)||(ST.chapters[0]||{}).date||'';
  if(g==null)return null;const s=f?+f.slice(0,4)*12+(f.length>=7?+f.slice(5,7)-1:0):g;return[Math.min(g,s,...ds.filter(x=>x<=g)),gdate.length>=7?g+a:g]}
function drawCal(){const b=calBounds(),box=$('cb2');if(!b){$('cy').textContent='行事曆';$('cp2').disabled=$('cn').disabled=true;box.innerHTML='<p class="ce">這一段故事沒有寫日期。</p>';return}
  const n=CY*12+CM-1;$('cy').textContent=`${CY} 年 ${CM} 月`;$('cp2').disabled=n<=b[0];$('cn').disabled=n>=b[1];const td=gdate.length===10&&gdate.slice(0,7)===CY+'-'+pad(CM)?+gdate.slice(8):0;
  const ev=inMonth(CY,CM),w=new Date(Date.UTC(CY,CM-1,1)).getUTCDay(),dn=new Date(Date.UTC(CY,CM,0)).getUTCDate();
  box.innerHTML=`<div class="cw">${[...'日一二三四五六'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cg">${'<span></span>'.repeat(w)}${Array.from({length:dn},(_,i)=>{const d=i+1,a=ev.d[d]||[];return`<button data-d="${d}" class="${d===td?'td ':''}${d===CD?'sel':''}" aria-label="${CM} 月 ${d} 日${a.length?'，'+a.length+' 個行程':''}">${d}<em>${a.slice(0,3).map(e=>`<i style="background:${kindOf(e.kind)[1]}${e.s==='cancel'?';opacity:.35':''}"></i>`).join('')}</em></button>`}).join('')}</div><div class="cr">
  ${CD?`${(ev.d[CD]||[]).length?`<ul class="cl">${ev.d[CD].map(evRow).join('')}</ul>`:'<p class="ce">這天沒有行程。</p>'}`:Object.keys(ev.d).length?'<p class="ce">點有色點的日期看行程。</p>':''}
  ${ev.m.length?`<h3>${CM} 月，日期未定</h3><ul class="cl">${ev.m.map(evRow).join('')}</ul>`:''}${ev.y.length?`<h3>${CY} 年，月份未定</h3><ul class="cl">${ev.y.map(evRow).join('')}</ul>`:''}</div>`;box.style.setProperty('--rows',Math.ceil((w+dn)/7));
  box.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{CD=+x.dataset.d;const y=box.scrollTop;drawCal();box.scrollTop=y})}
function calToday(){if(gdate){CY=+gdate.slice(0,4);CM=gdate.length>=7?+gdate.slice(5,7):1;CD=gdate.length===10?+gdate.slice(8):0}drawCal()}
function openCal(){calOpen=true;calNew=false;$('csb').innerHTML=SB();$('cal').hidden=false;calToday();drawList();navApp($('cal'),$('dv'))}
function closeCal(){if(!calOpen)return;calOpen=false;navApp($('cal'),$('dv'),true);$('cal').hidden=true;const h=held;held=[];h.forEach(f=>f())}
const step=n=>{const t=CY*12+CM-1+n;CY=t/12|0;CM=t%12+1;CD=0;drawCal()};
let shown=false,used=false;
const cp=o=>JSON.parse(JSON.stringify(o)),strs=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[k,String(v)]));
async function story(i){try{for(;i<ST.chapters.length;i++){const c=ST.chapters[i];nextTitle=(ST.chapters[i+1]||{}).title||'';
    const v=load(),at=v.at||{};F={...strs(c.defaults),...F};at[c.id]={...F};const rz=back,prevDay=gdate;back=null;if(c.date)setDate(c.date);const evs=v.evs||{},gd=v.gd||{};evs[c.id]=cp(EV);gd[c.id]=gdate;save({now:c.id,at,evs,gd});if(!rz)save({dl:DL.slice(0,120)});lastDate='';lastStep=c.steps[c.steps.length-1];chap=c.id;beats=0;log=[];li=0;reads=[];target=0;
    clockNew=true;const pv=ST.chapters[i-1];if(pv)Object.values(R).forEach(r=>{if(r.m.length){if(!r.day){const m=[...r.m].reverse().find(x=>x.at);r.day=dayOf(m&&m.at,prevDay||pv.date||'')}r.old=[pv.short||pv.title,dateText(c.date).replace(/^\d+ 年 /,'')||c.title];r.u=0}});
    if(rz){if(rz.rooms)for(const k in rz.rooms)if(R[k])Object.assign(R[k],rz.rooms[k]);seq=1e4;log=rz.log;target=rz.pos;reads=rz.reads||[];turbo=2}else save({rooms:JSON.parse(JSON.stringify(R)),res:null});tools();
    shown=false;used=false;mode='phone';$('app').classList.add('down');if(rz)$('open').hidden=true;else await cover(c,i);trail=[];stageNow=null;await play(c.steps);
    land();if(!shown&&nextTitle){await leave();fadeOut($('meet'),500);toList();navEnd()}else if(!shown){await leave();$('meet').hidden=true;mode='phone';const e=$('end');e.innerHTML=`<div class="pad"><div class="paper"><b>${esc(c.title)}</b><h1>這一章結束了</h1></div><button class="btn big" id="nx">${esc(nextTitle||'回首頁')}</button></div>`;e.hidden=false;$('nx').onclick=()=>fire('nx');await on('nx');fadeOut(e,360);toList();navEnd()}}
    home()}catch(e){if(e!==END)throw e}}

/* 開頭：先看到地點、日期和這一章的名字，按了才開始 */
const dateText=d=>{const m=/^(\d{4})(?:-(\d\d))?(?:-(\d\d))?$/.exec(d||'');return m?`${m[1]} 年`+(m[2]?` ${+m[2]} 月`:'')+(m[3]?` ${+m[3]} 日`:''):''};
const placeOf=a=>{for(const s of a||[]){if(s.type==='place')return s.id;if(s.place&&/^(lock|meet)$/.test(s.type))return s.place;if(s.type==='talk'||s.type==='choice')break}return null};
async function cover(c,i){const p=placeOf(c.steps);if(p){loc=p;strips()}const d=dateText(c.date),o=[].concat(c.opening||[]),e=$('open');if(e.fadeEnd)e.fadeEnd();
  e.innerHTML=`${d&&d!==c.title?`<small>${d}</small>`:''}<h1>${esc(c.title)}</h1>${o.map(x=>`<p>${ln(x)}</p>`).join('')}<button class="btn big" id="ob">開始</button>`;e.hidden=false;tools();if(!$('peek').hidden){$('peek').innerHTML='';fadeOut($('peek'),700)}$('ob').onclick=()=>fire('ob');await on('ob');yes=true;$('ob').disabled=true;await sleep(250)}

/* 進度 */
/* ===== 劇本庫：每個主角一份，同一個主角重新匯入就換掉；有寫 with 的話，同主角不同對象可以並存 ===== */
const LIB='ninth-star-lib',SKEY='ninth-star-script';let cid='demo';
const PKEY=()=>'ninth-star-run:'+cid;
const load=()=>{try{return JSON.parse(localStorage.getItem(PKEY()))||{}}catch(e){return{}}};
const save=o=>{try{localStorage.setItem(PKEY(),JSON.stringify({...load(),...o}))}catch(e){}};
const getSp=()=>{try{const v=localStorage.getItem('ninth-star-speed');return v==null?1:+v}catch(e){return 1}},setSp=i=>{try{localStorage.setItem('ninth-star-speed',i)}catch(e){}};
let LB=null;
function lib(){if(!LB)try{LB=JSON.parse(localStorage.getItem(LIB))}catch(e){}if(!LB||!LB.list)LB={cur:'',list:{}};return LB}
function setLib(){try{localStorage.setItem(LIB,JSON.stringify(LB));return true}catch(e){return false}}
const sidOf=s=>s.player+(s.with?'+'+s.with:'');
const mineScript=()=>Object.keys(lib().list).length>0;
function useStory(id){const s=lib().list[id];cid=s?id:'demo';if(s&&LB.cur!==id){LB.cur=id;setLib()}use(s||DEMO);menu();fit()}
/* 舊版只存一份：搬進劇本庫，進度一起帶走 */
function migrate(){try{const t=localStorage.getItem(SKEY);if(t){const s=JSON.parse(t),id=sidOf(s);lib().list[id]=s;LB.cur=id;if(setLib()){const r=localStorage.getItem('ninth-star-run');if(r){localStorage.setItem('ninth-star-run:'+id,r);const sp=JSON.parse(r).sp;if(sp!=null)setSp(sp)}localStorage.removeItem(SKEY);localStorage.removeItem('ninth-star-run')}}}catch(e){}}
const resume=()=>{const v=load(),i=ST.chapters.findIndex(c=>c.id===v.now),rz=v.res&&v.res.c===v.now&&v.res.sig===sig()&&(v.res.pos>1||(v.res.log||[]).length)?v.res:null;return i>0||i===0&&rz?{i,rz}:null};
/* ===== 選擇角色 ===== */
let wk='',WL=[];
function openWho(){warmFont();fadeOut($('start'),180);const l=lib().list,src=mineScript()?[[cid,RAW],...Object.entries(l).filter(([i])=>i!==cid)]:[['demo',DEMO]];WL=src.map(([id,s])=>({id,d:dress(s)}));wk=ST.player;lk='';$('we').innerHTML='';$('wg').hidden=true;$('ws').replaceChildren();$('who').hidden=false;$('who').scrollTop=0;$('wl').dataset.k='';drawWho(true);tools()}
function drawWho(first){if(first)WL=WL.map(x=>({id:x.id,d:dress(x.id==='demo'?DEMO:lib().list[x.id])}));const M=new Map();WL.forEach(({d})=>Object.entries(d.cast).forEach(([k,c])=>{if(!c.npc&&!M.has(k))M.set(k,c)}));const of=k=>WL.filter(x=>x.d.player===k);
  /* 換顏色、圖案、名字時只更新內容，卡片不重畫，才不會重播進場動畫 */
  const ks=[...M.keys()].join(),same=first&&$('wl').dataset.k===ks;if(first)$('wl').dataset.k=ks;
  if(same)[...$('wl').children].forEach(b=>{const c=M.get(b.dataset.k),t=document.createElement('div'),e=b.querySelector('.em');b.style.setProperty('--c',c.color);b.querySelector('b').textContent=c.name;t.innerHTML=icSvg(c.icon,c.color);const n=t.firstChild;if(e.innerHTML!==n.innerHTML){e.setAttribute('viewBox',n.getAttribute('viewBox'));e.innerHTML=n.innerHTML}});
  else if(first)$('wl').replaceChildren(...[...M].map(([k,c])=>{const b=document.createElement('button');b.className='pc';b.dataset.k=k;b.style.setProperty('--c',c.color);b.innerHTML=`${icSvg(c.icon,c.color)}<span><b>${esc(c.name)}</b>${[...M.values()].some(x=>x.role)?`<small>${esc(c.role||'')||'&nbsp;'}</small>`:''}</span>`;b.onclick=()=>{if(rolling)return;pickWho(k);cheer(b,c.color)};return b}));
  $('wl').querySelectorAll('.pc').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===wk));
  const c=M.get(wk),o=of(wk),w=$('wc'),wi=$('wi');wi.innerHTML='';
  if(o.length>1){const h=document.createElement('p');h.textContent='選一個故事';const d=document.createElement('div');d.className='yrs';o.forEach(x=>d.append(btn(x.d.heading||(x.d.cast[x.d.with]?'和'+x.d.cast[x.d.with].name:'故事'),()=>{useStory(x.id);drawWho()},'btn yr'+(x.id===cid?' sel':''))));wi.append(h,d)}
  $('wx').hidden=!ST.cast[wk];$('wx').textContent=lk===wk?'收起':'換名字和圖案';$('wx').onclick=()=>{lk=lk===wk?'':wk;lkBox=$('we');drawLook();drawWho();if(lk)$('we').scrollIntoView({behavior:RM?'auto':'smooth',block:'start'});else $('who').scrollTo({top:0,behavior:RM?'auto':'smooth'})};
  const sw=$('ws');sw.hidden=!ST.cast[wk];if(!sw.hidden&&(sw.dataset.id!==wk||!sw.children.length)){swatch(sw,wk);sw.scrollLeft=0}
  $('wn').disabled=!o.length;$('wn').textContent=o.length?'進入遊戲':`還沒有${c.name}的劇本`;$('wo').hidden=!(o.length&&resume());
  $('dc').hidden=WL.length<2}
function pickWho(k){if(wk===k)return;wk=k;lk='';$('we').innerHTML='';$('wg').hidden=true;const o=WL.filter(x=>x.d.player===k);if(o.length&&!o.some(x=>x.id===cid))useStory(o[0].id);drawWho()}
/* 選到時跳一下、噴愛心（照第一版） */
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FLY=['M12 21C4 15 2 11 2 8A5.2 5.2 0 0 1 12 6A5.2 5.2 0 0 1 22 8C22 11 20 15 12 21Z','M12 2l3 7 7 .6-5.4 4.7L18.300 22 12 18l-6.300 4 1.700-7.700L2 9.600 9 9z'];
function cheer(el,color){if(RM||!el.animate)return;el.animate([{transform:'none'},{transform:'translateY(-16px) scale(1.06,1.1)',offset:.35},{transform:'translateY(3px) scale(1.06,.94)',offset:.7},{transform:'none'}],{duration:420,easing:'ease-out'});
  const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;for(let i=0;i<10;i++){const s=document.createElement('div'),a=i/10*6.283+Math.random()*.4,d=r.width*.55+Math.random()*34;s.className='fly';s.style.left=x+'px';s.style.top=y+'px';s.innerHTML=`<svg viewBox="0 0 24 24" fill="${i%3?color:'#ffd34f'}" stroke="#fff" stroke-width="2"><path d="${FLY[i%2]}"/></svg>`;document.body.append(s);
    s.animate([{transform:'scale(.2)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${i*50}deg) scale(1.1)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*d*1.15}px,${Math.sin(a)*d*1.15+26}px) rotate(${i*70}deg) scale(.4)`,opacity:0}],{duration:680,easing:'ease-out'}).onfinish=()=>s.remove()}}
/* 隨機：一張一張亮過去，停在有劇本的人 */
let rolling=0;
async function dice(){if(rolling)return;rolling=1;const b=[...$('wl').children],can=b.map((e,i)=>WL.some(x=>x.d.player===e.dataset.k)?i:-1).filter(i=>i>=0),end=b.length+can[Math.random()*can.length|0];if(!RM)for(let i=0;i<=end;i++){if($('who').hidden)break;b.forEach((e,j)=>e.setAttribute('aria-pressed',j===i%b.length));await new Promise(o=>setTimeout(o,55+Math.max(0,i-end+6)*38))}
  rolling=0;if($('who').hidden)return;wk='';pickWho(b[end%b.length].dataset.k);cheer(b[end%b.length],P[ME][1])}
/* 劇本工具裡的清單 */
function drawLib(){const l=lib().list,k=Object.keys(l);$('sl').replaceChildren(...k.map(id=>{const d=dress(l[id]),c=d.cast[d.player],e=document.createElement('div');e.className='sr';e.innerHTML=`<span class="pf" style="--c:${c.color}">${icSvg(c.icon,c.color)}</span><div><b>${esc((d.title||'').trim()||c.name)}</b><small>${k.filter(z=>l[z].title===l[id].title).length>1?esc(c.name)+'・':''}${d.chapters.length} 章${id===cid?'・使用中':''}</small></div>`;
  if(id!==cid)e.append(btn('使用',()=>{$('ir').className='ir';$('ir').textContent='';$('ce').hidden=$('ud').hidden=$('ih').hidden=true;lk='';refresh(id);tools()},'btn sb2'));
  const x=btn('移除',()=>{delete l[id];if(LB.cur===id)LB.cur=Object.keys(l)[0]||'';setLib();try{localStorage.removeItem('ninth-star-run:'+id)}catch(z){}/* 上一份的提示、檢查結果都不留 */$('ir').className='ir';$('ir').textContent='';$('ce').hidden=$('ud').hidden=$('ih').hidden=true;UNDO=null;lk='';refresh(LB.cur)},'btn sb2 sd low');e.append(x);return e}))}


function home(){run++;if(location.hash==='#tools')history.replaceState(null,'',location.pathname+location.search);navEnd();hint(false);asking=null;wantOut=false;turbo=0;here=false;chap='';freeOn_wait=false;calOpen=false;held=[];clearTimeout(bt);$('bn').hidden=true;$('peek').innerHTML='';['end','call','card','meet','imp','peek','cal','who','set','rel','dbg','open'].forEach(i=>$(i).hidden=true);menu();$('start').hidden=false;$('start').scrollTop=0;fit();tools()}
function fin(id){$('meet').hidden=true;const E=ST.endings,e=E.find(x=>x.id===id),seen=[...new Set([...(load().ends||[]),id])];save({ends:seen,now:'',res:null});chap='';
  $('end').innerHTML=`<div class="pad"><div class="paper"><b>${esc(e.tag||'結局')}</b><h1>${esc(e.title)}</h1><p class="txt">${esc(e.text)}</p></div>${ST.relations?`<div class="er">${relHtml('<h2>這一次的你們</h2>')}</div>`:''}<h2>看過的結局 ${seen.filter(i=>E.some(x=>x.id===i)).length} / ${E.length}</h2><ul>${E.map(x=>`<li><div>${seen.includes(x.id)?esc(x.title):'？？？'}<small>${esc(seen.includes(x.id)?x.tag||'':x.hint||'')}</small></div></li>`).join('')}</ul><button class="btn big" id="again">回首頁</button></div>`;
  $('end').hidden=false;$('end').scrollTop=0;tools();$('again').onclick=home}
/* 標題永遠一行：放不下就縮小字，字型載入後再量一次 */
function fit(){const h=$('ht');h.style.fontSize='';const b=h.parentNode,cs=getComputedStyle(b),w=b.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);if(w<=0)return;const n=[...h.children].reduce((x,e)=>x+e.offsetWidth,0)+(h.textContent.match(/ /g)||[]).length*12;if(n>w)h.style.fontSize=Math.max(12,parseFloat(getComputedStyle(h).fontSize)*w/n*.98)+'px'}
document.fonts&&document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',fit);addEventListener('resize',fit);
const btn=(t,f,c)=>{const b=document.createElement('button');b.className=c||'btn yr';b.textContent=t;b.onclick=f;return b};
function menu(){const v=load(),n=Math.max(0,ST.chapters.findIndex(c=>c.id===v.now));
  $('hg').textContent=GROUP;$('ht').innerHTML=[...ST.title.trim().replace(/\s+/g,' ')].map(c=>c===' '?' ':`<span>${esc(c)}</span>`).join('');$('hs').textContent=ST.subtitle||'';$('hn').textContent=ST.heading||'';$('hi').textContent=ST.intro||'';
  $('years').replaceChildren(...ST.chapters.map((c,i)=>btn(c.short||c.title,()=>begin(i,true))));
  $('ways').replaceChildren();(ST.routes||[]).forEach((r,ri)=>{const p=document.createElement('p');p.className='yl';p.textContent=r.label;const d=document.createElement('div');d.className='yrs';const pickd=(v.way||{})[ri];
    r.options.forEach((o,oi)=>d.append(btn(o.text,()=>{const w={...(load().way||{})};if(w[ri]===oi)delete w[ri];else w[ri]=oi;save({way:w});menu()},'btn yr'+(pickd===oi?' sel':''))));$('ways').append(p,d)});
  const r=resume();$('go').textContent=r?'接著玩 '+ST.chapters[r.i].title:'開始遊戲';$('go').onclick=()=>r?begin(r.i,false,r.rz):openWho();$('fresh').hidden=!r;speed(getSp());
  $('src').textContent=mineScript()?'現在是你匯入的劇本':'現在是示範劇本'}
/* 從某一年開始：用上次走到那裡的紀錄，沒有就用劇本的預設值 */
/* 字體是分批下載的：先把這份劇本用到的字載好，免得字出來後寬度改變、換行跳動 */
let fontKey='';
function warmFont(){if(!document.fonts||!document.fonts.load||fontKey===sig())return;fontKey=sig();const t=[...new Set(JSON.stringify(RAW)+document.body.textContent.slice(0,4000))].join('');[500,700,900].forEach(w=>document.fonts.load(w+' 16px "Chiron GoRound TC"',t).catch(()=>{}))}
function begin(i,jump,rz){warmFont();run++;needK=null;hint(false);asking=null;wantOut=false;$('peek').innerHTML='';used=false;turbo=0;deciding=here=false;back=rz?{...rz,rooms:load().rooms}:null;seen=new Set(load().seen||[]);['start','who','end'].forEach(x=>{if(!$(x).hidden)fadeOut($(x),360)});$('bn').hidden=true;fresh();yes=false;relNew=false;DM=[];const v=load();DL=i||rz?v.dl||[]:[];F=relStart();for(let k=0;k<=i;k++)F={...F,...strs(ST.chapters[k].defaults)};
  F={...F,...(i?(v.at||{})[ST.chapters[i].id]:{})};if(jump&&i)(ST.routes||[]).forEach((r,ri)=>{const o=r.options[(v.way||{})[ri]];if(o){quiet=true;gain(o);quiet=false}});
  {const id=ST.chapters[i].id,e=(v.evs||{})[id];EV=i&&e?cp(e):{o:{}};/* 章節一開頭就離開：前一章還沒讀的訊息紀錄要留著 */if(i&&!jump&&!rz&&v.now===id&&v.rooms)for(const k in v.rooms)if(R[k]&&v.rooms[k].read)R[k].read=v.rooms[k].read;gdate=i&&(v.gd||{})[id]||'';calNew=calOpen=false;held=[];if(i&&!e)turbo=2,(ST.chapters[i].startEvents||[]).forEach(x=>DO.event({...x,quiet:true})),turbo=0}
  strips();['start','end','call','card','meet','imp','peek','cal','who','rel','dbg','open'].forEach(x=>$(x).hidden=true);toList();navEnd();story(i).catch(e=>{if(e!==DEAD)throw e})}

/* ===== 匯入 ===== */

const APPS=Object.keys(APP).map(x=>'app:'+x);
const FIELDS={relation:'who pair state note secret known',time:'value date',event:'do id date time kind title text place quiet',place:'id',set:'values add',rename:'room name',room:'id hidden',lock:'date day time place notes room show',chat:'room lines',notice:'room lines read',button:'text',reply:'room options hold meet',meet:'place title cast lines button time',talk:'lines button',choice:'options',call:'with place outgoing lines',free:'title limit people none',if:'test then else',unsent:'phone room to hint when_text owner title lines closing',ending:'id'};
function check(s){const er=[],wa=[],E=(w,t)=>er.push(w+'：'+t),W=(w,t)=>wa.push(w+'：'+t),arr=Array.isArray,obj=x=>x&&typeof x==='object'&&!arr(x),str=x=>typeof x==='string'&&x!=='';
  if(!obj(s)){return{er:['整份檔案：最外層要是 { }'],wa}}
  if(!str(s.title))E('title','要有遊戲標題');
  if(!obj(s.cast)||!Object.keys(s.cast).length)E('cast','沒有角色');if(!arr(s.rooms)||!s.rooms.length)E('rooms','沒有聊天室');if(!arr(s.chapters)||!s.chapters.length)E('chapters','沒有任何章節');
  if(er.length)return{er,wa};
  const bad=/[<>&"'`]/,cast=s.cast,rooms={},ids=new Set(),ends=new Set((s.endings||[]).map(e=>e.id)),sets={},uses=[];
  for(const[k,c]of Object.entries(cast)){const w='角色 '+k;if(!/^[a-z][a-z0-9_]*$/i.test(k)||['n','note','typing','recall','me'].includes(k))E(w,'代號只能用英文和數字，也不能用 n、note、typing、recall、me');if(!obj(c)||!str(c.name)||bad.test(c.name))E(w,'要有 name，不能含 < > & 引號');else if(c.icon&&!icKey(c.icon)&&(!c.npc||[...c.icon].length>2))W(w,`圖案「${c.icon}」不存在，先自動配一個，可以在角色外觀裡換`);if(c&&c.color&&!/^#[0-9a-f]{6}$/i.test(c.color))E(w,'color 要像 #f5d3a7')}
  if(!cast[s.player])E('player',`「${s.player}」不在 cast 裡`);
  s.rooms.forEach((r,i)=>{const w='第 '+(i+1)+' 個聊天室';if(!obj(r)||!str(r.id)||!str(r.name))return E(w,'要有 id 和 name');if(rooms[r.id])E(w,`id「${r.id}」重複`);if(!r.members&&!cast[r.who])E(w,'私訊要寫 who（角色代號），群組要寫 members（人數）');rooms[r.id]=1;if(r.history&&(!arr(r.history)||r.history.some(h=>!arr(h)||!cast[h[0]]||!str(h[1])||!str(h[2]))))E(w,'history 要像 [["角色代號","訊息","昨天"]]')});
  if(s.with!=null&&!cast[s.with])E('with',`「${s.with}」不在 cast 裡`);
  const room=(w,k)=>{if(!rooms[k])E(w,`聊天室「${k}」不存在`)},plc=(w,k)=>{if(!SC[k])E(w,`場景「${k}」不存在`)},set=(w,o)=>{if(o==null)return;if(!obj(o))return E(w,'set 要是 { }');for(const[k,v]of Object.entries(o)){if(typeof v==='object')E(w,`「${k}」的值要是文字`);(sets[k]=sets[k]||new Set()).add(String(v))}};
  const R9=obj(s.relations)?s.relations:null,sts=(R9&&R9.states)||{},prs=new Set(((R9&&R9.pairs)||[]).map(p=>p&&p.id)),vk=k=>{const i=k.indexOf('.');if(i<1||!R9||!(R9.values||{})[k.slice(0,i)])return null;const v=R9.values[k.slice(0,i)],p=k.slice(i+1);return!cast[p]||!(v.only?v.only.includes(p):(R9.people||{})[p])?'bad':v};
  const addv=(w,o)=>{if(o==null)return;if(!obj(o))return E(w,'add 要是 { }');for(const[k,n]of Object.entries(o)){const v=vk(k);if(!v)E(w,`add 的「${k}」不是數值，要寫成 數值代號.角色代號，並先在 relations.values 定義`);else if(v==='bad')E(w,`「${k}」：這位角色沒有這個數值`);if(typeof n!=='number'||!n)E(w,`「${k}」要加減的量要是數字`)}};
  if(s.relations!=null){if(!R9)E('relations','要是 { }');else{for(const[k,v]of Object.entries(R9.values||{})){const w='數值 '+k;if(!/^[a-z][a-z0-9_]*$/i.test(k)||!obj(v)||!str(v.name))E(w,'代號用英文，並要有 name');else{if(['start','min','max'].some(x=>v[x]!=null&&typeof v[x]!=='number'))E(w,'start、min、max 要是數字');if(v.only&&(!arr(v.only)||v.only.some(x=>!cast[x])))E(w,'only 要是角色代號清單')}}
    for(const[k,v]of Object.entries(sts))if(!str(v)&&!(obj(v)&&str(v.name)))E('關係狀態 '+k,'要有顯示文字');const one=(w,p)=>{if(!obj(p))return E(w,'要是 { }');if(p.state!=null&&!sts[p.state])E(w,`關係狀態「${p.state}」不在 relations.states 裡`)};
    for(const[k,p]of Object.entries(R9.people||{})){const w='relations.people '+k;if(!cast[k])E(w,'不在 cast 裡');else if(k===s.player)W(w,'這是主角自己，會自動略過');one(w,p);if(obj(p)){if(p.state)(sets['state:'+k]=sets['state:'+k]||new Set()).add(p.state);for(const v in p.start||{})if(!vk(v+'.'+k)||vk(v+'.'+k)==='bad'||typeof p.start[v]!=='number')E(w,`start 的「${v}」不對`)}}
    if(R9.pairs&&!arr(R9.pairs))E('relations.pairs','要是清單');else(R9.pairs||[]).forEach((p,i)=>{const w='第 '+(i+1)+' 組配對';if(!obj(p)||!str(p.id)||!arr(p.who)||p.who.length!==2||p.who.some(x=>!cast[x]))return E(w,'要有 id，who 要寫兩位角色代號');if(cast[p.id])E(w,'id 不能和角色代號一樣');one(w,p);if(p.state)(sets['state:'+p.id]=sets['state:'+p.id]||new Set()).add(p.state)})}}
  const when=(w,o)=>{if(o==null)return;if(!obj(o))return E(w,'條件要是 { }');for(const[k,v]of Object.entries(o)){const V=vk(k);if(V==='bad'){E(w,`條件「${k}」：這位角色沒有這個數值`);continue}if(V){if(!obj(v)||v.min==null&&v.max==null||['min','max'].some(q=>v[q]!=null&&typeof v[q]!=='number'))E(w,`條件「${k}」是數值，要寫 {"min":40} 或 {"max":60}`);continue}if(k.startsWith('state:')&&!prs.has(k.slice(6))&&!((R9&&R9.people)||{})[k.slice(6)]){E(w,`條件「${k}」的對象不在 relations 裡`);continue}const x=obj(v)?v.not:v;if(x==null)E(w,`條件「${k}」只能寫文字、文字清單或 {"not": …}`);else(arr(x)?x:[x]).forEach(y=>uses.push([w,k,String(y)]))}};
  const lin=(w,a,chat)=>{if(!arr(a)||!a.length)return E(w,'lines 是空的');a.forEach((l,i)=>{const q=w+' 第 '+(i+1)+' 句',x=arr(l)?{who:l[0],text:l[1]}:l;if(!obj(x))return E(q,'格式不對');when(q,x.when);
    if(!cast[x.who]&&x.who!=='note'&&!(chat&&['typing','recall'].includes(x.who)))return E(q,`說話的人「${x.who}」不存在`);if(x.who==='typing'){if(!cast[x.text])E(q,'typing 後面要寫角色代號')}else if(x.who!=='recall'&&!str(x.text))E(q,'沒有文字');else if(chat&&cast[x.who]&&x.text.length>45)W(q,`有 ${x.text.length} 個字，傳訊息太長了，建議拆成兩則`)})};
  const opt=(w,a,min,max)=>{if(!arr(a)||a.length<min||a.length>max)return E(w,`options 要有 ${min} 到 ${max} 個`);a.forEach((o,i)=>{const q=w+' 選項 '+(i+1);if(!obj(o)||!str(o.text))return E(q,'要有 text');when(q,o.when);set(q,o.set);addv(q,o.add);steps(q,o.then)});
    if(a.filter(o=>obj(o)&&!o.when).length<1)E(w,'至少要有一個選項沒有條件');if(a.length>1&&a.every(o=>obj(o)&&!o.set&&!o.add&&!(o.then||[]).length))W(w,'每個選項後面都一樣，選了沒有差別')};
  const side=(w,o)=>{if(o==null)return;if(!obj(o))return E(w,'要是 { }');set(w,o.set);addv(w,o.add);steps(w,o.then)};
  const eids=new Set(),euse=[],dt=(w,d)=>{if(typeof d!=='string'||!/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/.test(d)||d.length===10&&new Date(d+'T12:00:00Z').toISOString().slice(0,10)!==d)E(w,`日期「${d}」要像 2015-07-18，不確定就只寫 2015-07 或 2015`)};
  const knd=(w,k)=>{if(!KINDS[k]&&!((s.calendar||{}).kinds||{})[k])E(w,`行程種類「${k}」不存在`)};
  const evt=(w,e)=>{if(!str(e.title))E(w,'要有 title');if(!e.kind)E(w,'要有 kind');else knd(w,e.kind);if(e.yearly){if(!/^(\d{4}-)?(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(e.date))E(w,'每年重複的 date 要像 07-18')}else dt(w,e.date);if(e.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time))E(w,'time 要像 19:00，不確定就不要寫');if(e.from)dt(w,e.from)};
  (CALS.events||[]).forEach(e=>eids.add(e.id));
  if(s.calendar!=null){const c=s.calendar;if(!obj(c)||c.events&&!arr(c.events))E('calendar','要是 {"events":[ ]}');else{const me=new Set();for(const[k,v]of Object.entries(c.kinds||{}))if(!obj(v)||v.color&&!/^#[0-9a-f]{6}$/i.test(v.color))E('calendar 種類 '+k,'要有 name 和 color');(c.events||[]).forEach((e,i)=>{const w='行事曆第 '+(i+1)+' 筆';if(!obj(e)||!str(e.id))return E(w,'要有 id');if(me.has(e.id))E(w,`id「${e.id}」重複`);me.add(e.id);eids.add(e.id);evt(w+'（'+e.id+'）',e);when(w,e.when)})}}
  function steps(w0,a){if(a==null)return;if(!arr(a))return E(w0,'步驟要放在 [ ] 裡');a.forEach((t,i)=>{const w=w0+' 第 '+(i+1)+' 步';if(!obj(t)||!FIELDS[t.type])return E(w,`type「${t&&t.type}」不存在`);const n=w+'（'+t.type+'）';
    Object.keys(t).forEach(k=>{if(!['type','when','memo',...FIELDS[t.type].split(' ')].includes(k))E(n,`不認得「${k}」這個欄位`)});when(n,t.when);
    switch(t.type){case'time':if(t.value==null&&!t.date||t.value!=null&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(t.value))E(n,'value 要像 21:10');if(t.date)dt(n,t.date);break;case'event':if(!['add','change','cancel','unlock','remove'].includes(t.do))E(n,'do 只能是 add、change、cancel、unlock、remove');if(!str(t.id))E(n,'要有 id');else if(t.do==='add'){eids.add(t.id);evt(n,t)}else{euse.push([n,t.id]);if(t.date)dt(n,t.date);if(t.kind)knd(n,t.kind)}break;case'place':plc(n,t.id);break;case'set':if(!t.values&&!t.add)E(n,'要有 values 或 add');set(n,t.values);addv(n,t.add);break;case'relation':{const id=t.pair||t.who;if(!R9)E(n,'要先在最外層寫 relations');else if(t.pair?!prs.has(t.pair):!(R9.people||{})[t.who])E(n,t.pair?`配對「${t.pair}」不在 relations.pairs 裡`:`「${t.who}」不在 relations.people 裡`);if(t.state!=null&&!sts[t.state])E(n,`關係狀態「${t.state}」不在 relations.states 裡`);if(t.state==null&&t.note==null&&t.known==null)E(n,'要有 state、note 或 known');if(t.state!=null)(sets['state:'+id]=sets['state:'+id]||new Set()).add(t.state);break}case'rename':room(n,t.room);if(!str(t.name))E(n,'要有 name');break;case'room':room(n,t.id);break;
      case'lock':if(!str(t.date))E(n,'要有 date');else{const y=toDate(t.date),q=/星期([一二三四五六日])/.exec(t.date);if(y.length===10&&q&&'日一二三四五六'[new Date(y+'T12:00:00Z').getUTCDay()]!==q[1])W(n,`${t.date} 的星期不對`)}if(t.day)dt(n,t.day);if(t.show&&!['always','never','auto'].includes(t.show))E(n,'show 只能是 auto、always、never');if(t.place)plc(n,t.place);if(t.room)room(n,t.room);if(!arr(t.notes)||!t.notes.length)E(n,'要有 notes');else{t.notes.forEach((x,j)=>{const q=n+' 通知 '+(j+1);if(!obj(x)||!str(x.text))return E(q,'要有 text');if(x.room)room(q,x.room);if(str(x.title)&&cast[x.from]&&(x.room||t.room&&j===t.notes.length-1))W(q,'角色傳的訊息不用寫 title，會自動顯示');if(!str(x.title)&&!(cast[x.from]&&(x.room||t.room&&j===t.notes.length-1)))E(q,'要有 title');if(!cast[x.from]&&!APPS.includes(x.from))E(q,`from「${x.from}」不存在`);when(q,x.when)});if(t.room&&!cast[(t.notes[t.notes.length-1]||{}).from])E(n,'最後一則通知要是角色傳的，因為點它會打開聊天室');{const z=t.notes[t.notes.length-1],nx=a[i+1];if(z&&t.room&&nx&&nx.type==='chat'&&nx.room===t.room&&arr(nx.lines)){const l=nx.lines[0],x=arr(l)?l[1]:l&&l.text;if(x===z.text)W(n,'下一步的第一則訊息和通知重複，匯入後會自動略過，建議刪掉')}}if(t.notes.length>4)W(n,'通知超過 4 則，手機畫面會很擠')}break;
      case'chat':room(n,t.room);lin(n,t.lines,1);break;case'notice':room(n,t.room);lin(n,t.lines,1);set(n+' read',t.read);if(arr(t.lines)&&t.lines.some(l=>['typing','recall','note'].includes(arr(l)?l[0]:l&&l.who)))E(n,'notice 只能放角色傳的訊息');break;case'button':if(!str(t.text))E(n,'要有 text');break;
      case'reply':room(n,t.room);opt(n,t.options,1,3);side(n+' hold',t.hold);side(n+' meet',t.meet);break;
      case'meet':plc(n,t.place);if(!str(t.title))E(n,'要有 title');if(!arr(t.cast)||t.cast.some(c=>!cast[c]))E(n,'cast 要是角色代號清單');lin(n,t.lines);break;case'talk':lin(n,t.lines);break;
      case'choice':opt(n,t.options,2,4);(arr(t.options)?t.options:[]).forEach(o=>{if(obj(o)&&str(o.text)&&!/「/.test(o.text)&&TALK.test(o.text))W(n,`選項「${o.text}」看起來是說出口的話，要用「」包起來；如果是動作，不要用「我」開頭`)});break;case'call':if(!cast[t.with])E(n,`with「${t.with}」不存在`);if(t.place)plc(n,t.place);lin(n,t.lines);break;
      case'free':if(t.title!=null&&!str(t.title))E(n,'title 要是文字');if(!arr(t.people)||!t.people.length)E(n,'要有 people');else t.people.forEach((p,j)=>{const q=n+' 第 '+(j+1)+' 個人';if(!obj(p))return E(q,'格式不對');room(q,p.room);when(q,p.when);opt(q,p.options,1,3);side(q,p)});side(n+' none',t.none);break;
      case'if':if(!obj(t.test))E(n,'要有 test');when(n,t.test);steps(n+' then',t.then);steps(n+' else',t.else);break;
      case'unsent':if(t.phone?!cast[t.phone]:!str(t.owner))E(n,'要有 phone（誰的手機，寫角色代號）');if(t.room)room(n,t.room);if(!arr(t.lines)||!t.lines.length)E(n,'要有 lines');else t.lines.forEach((x,j)=>{const q=n+' 第 '+(j+1)+' 句';if(!obj(x)||!str(x.text))return E(q,'要有 text');when(q,x.when)});break;
      case'ending':if(!ends.has(t.id))E(n,`結局「${t.id}」不在 endings 裡`)}
    if(t.type==='ending'&&i<a.length-1)W(n,'結局後面還有步驟，不會被看到');
})}
  s.chapters.forEach((c,i)=>{const w='第 '+(i+1)+' 章';if(!obj(c)||!str(c.id)||!str(c.title))return E(w,'要有 id 和 title');if(ids.has(c.id))E(w,`id「${c.id}」重複`);ids.add(c.id);{const d={};for(const[k,v]of Object.entries(c.defaults||{})){const q=vk(k);if(q==='bad')E(w,`defaults 的「${k}」：這位角色沒有這個數值`);else if(!q)d[k]=v}set(w,c.defaults&&d)}if(c.date)dt(w,c.date);if(c.opening!=null&&![].concat(c.opening).every(str))E(w,'opening 要是一句話，或好幾句話的清單');if(c.startEvents!=null){if(!arr(c.startEvents)||c.startEvents.some(x=>!obj(x)||x.type&&x.type!=='event'))E(w,'startEvents 只能放 event');else steps(w+' startEvents',c.startEvents.map(x=>({type:'event',...x})))}if(!arr(c.steps)||!c.steps.length)E(w,'沒有 steps');else steps(w,c.steps)});
  (s.endings||[]).forEach((e,i)=>{if(!obj(e)||!str(e.id)||!str(e.title)||!str(e.text))E('第 '+(i+1)+' 個結局','要有 id、title、text')});
  (s.routes||[]).forEach((r,i)=>{if(!obj(r)||!str(r.label)||!arr(r.options)||r.options.some(o=>!obj(o)||!str(o.text)))E('routes 第 '+(i+1)+' 組','要有 label 和 options')});
  euse.forEach(([w,k])=>{if(!eids.has(k))E(w,`行程「${k}」不存在`)});
  uses.forEach(([w,k,v])=>{if(k.startsWith('event:')){if(!eids.has(k.slice(6)))E(w,`條件用到的行程「${k.slice(6)}」不存在`);else if(!['on','cancel','none'].includes(v))E(w,'行程的狀態只能是 on、cancel、none');return}if(!sets[k])E(w,`條件用到「${k}」，但沒有任何地方設定它`);else if(v&&!sets[k].has(v))E(w,`條件「${k} = ${v}」永遠不會成立，沒有地方設定成這個值`)});
  return{er,wa}}
/* 共用行事曆：和劇本分開存，換劇本時保留 */
const CKEY='ninth-star-calendar';let CALS={};try{CALS=JSON.parse(localStorage.getItem(CKEY))||{}}catch(e){}
function mix(){const a=CALS,b=ST.calendar||{},m=new Map();[...(a.events||[]),...(b.events||[])].forEach(e=>m.set(e.id,e));CAL={kinds:{...(a.kinds||{}),...(b.kinds||{})},ahead:b.ahead==null?a.ahead:b.ahead,events:[...m.values()]}}
/* 角色外觀：在劇本工具改的名字、顏色、圖案，蓋在劇本上面，劇本本身不動 */
const SWATCH=['#a2d7ed','#f08584','#83aadf','#f5aab8','#b4a2cd','#c7dc93','#f5d3a7','#9dd5ca','#f7eef3','#ff7fab','#ff5f93','#ff9d6b','#ffb01f','#f2c94c','#62c98a','#3fbfb0','#7ccff5','#4a9fe8','#a58cf0','#c77dde','#b08968','#8a8a9e','#f3f3f3'];
/* 圖案寫中文、英文、表情符號都認得 */
const ALIAS={ribbon:'蝴結緞🎀',flower:'花🌸🌼🌺🌷💐',orange:'橘橙柑🍊',rabbit:'兔🐰🐇',chocolate:'巧可🍫',eagle:'鷹🦅',dog:'狗犬🐶🐕',bear:'熊🐻🧸',unicorn:'獨🦄',mic:'麥🎤',penguin:'企🐧',deer:'鹿🦌',strawberry:'草🍓',tiger:'虎🐯🐅',blueberry:'藍🫐',raspberry:'覆樹',peach:'桃🍑',hamster:'鼠🐹'};
const icKey=v=>{v=String(v||'').trim();const l=v.toLowerCase();if(ICON[l])return l;return Object.keys(INAME).find(k=>INAME[k]===v)||(v==='櫻花'?'flower':[...v].length<5&&Object.keys(ALIAS).find(k=>[...ALIAS[k]].some(c=>c!=='\ufe0f'&&v.includes(c)))||'')};
const icSvg=(v,c)=>{const k=icKey(v);return k?ICON[k].split('#AB12CD').join(c):`<svg class="em" viewBox="0 0 100 100" aria-hidden="true"><text x="50" y="54" text-anchor="middle" dominant-baseline="middle" font-size="${[...v].length>1?38:56}" font-weight="900" fill="#6b1d42">${esc(v)}</text></svg>`};
const LKEY='ninth-star-look';let RAW=null,lk='';
const looks=()=>{try{return JSON.parse(localStorage.getItem(LKEY))||{}}catch(e){return{}}},lkKey=()=>RAW===DEMO?'demo':'mine';
const look=()=>{const l=looks()[lkKey()]||{};return{group:l.group,c:l.c||{}}};
function saveLook(l){const a=looks();if(l)a[lkKey()]=l;else delete a[lkKey()];try{localStorage.setItem(LKEY,JSON.stringify(a))}catch(e){}}
/* 名字和團名改了，劇情文字裡的也一起換；代號不動 */
const TX=['text','title','name','subtitle','heading','intro','closing','hint','label','button','to','owner','tag','role','when_text','short','date','note'];
/* 家人、經紀人、工作人員：劇本忘了標 npc 也認得出來；劇本工具裡可以自己指定 */
const NPC=/媽|爸|母親|父親|奶奶|爺爺|外婆|外公|阿嬤|阿公|家人|經紀|製作人|老師|導演|主持人|工作人員|公司|室長|代表|理事|作家|攝影師|化妝師|造型師|記者|粉絲|店員|司機|官方|系統|\bPD\b|manager|staff/i,KIN=/^(哥哥|弟弟|妹妹|姊姊|姐姐|朋友|同學)$/,NID=/^(mom|mother|dad|father|mama|papa|mgr|manager|staff|pd|producer|teacher|company|family|brother|sister|friend|npc.*)\d*$/i;
const isNpc=(k,c,m,s)=>k!==s.player&&(m&&m.npc!=null?m.npc:c.npc!=null?!!c.npc:NID.test(k)||NPC.test(c.name)||KIN.test(c.name));
function dress(raw){const o=cp(raw),l=look();Object.entries(o.cast).forEach(([k,c])=>c.npc=isNpc(k,c,l.c[k],raw));const ks=Object.keys(ICON),used=new Set(Object.values(o.cast).map(c=>icKey(c.icon||''))),sp=ks.filter(k=>!used.has(k)),names=[];
  Object.entries(o.cast).forEach(([k,c],i)=>{const m=l.c[k]||{};if(!c.npc&&!icKey(c.icon)||!c.icon)c.icon=c.npc?[...c.name][0]:sp.shift()||ks[i%ks.length];c.color=c.color||COL[icKey(c.icon)]||SWATCH[i%SWATCH.length];if(m.name&&m.name!==c.name){names.push([c.name,m.name]);c.name=m.name}if(m.icon&&icKey(m.icon))c.icon=m.icon;if(m.color)c.color=m.color});
  if(l.group&&o.group&&l.group!==o.group){names.push([o.group,l.group]);o.group=l.group}
  const N=names.filter(n=>n[0].length>1).sort((a,b)=>b[0].length-a[0].length);if(!N.length)return o;
  const T=t=>{N.forEach(([a],i)=>t=t.split(a).join('\u0001'+i+'\u0002'));N.forEach(([,b],i)=>t=t.split('\u0001'+i+'\u0002').join(b));return t};
  const w=x=>{if(Array.isArray(x)){if(typeof x[0]==='string'&&typeof x[1]==='string'&&(o.cast[x[0]]||x[0]==='note'))x[1]=T(x[1]);else x.forEach(w)}else if(x&&typeof x==='object')for(const k in x)if(typeof x[k]==='string'){if(TX.includes(k))x[k]=T(x[k])}else w(x[k])};
  ['title','subtitle','heading','intro'].forEach(k=>{if(o[k])o[k]=T(o[k])});[o.rooms,o.chapters,o.endings,o.routes,o.calendar,o.relations].forEach(w);return o}
function use(s){RAW=s;ST=dress(s);mix();P={};EM={};ME=ST.player;GROUP=ST.group||'';ALL=Object.keys(ST.cast);GRP=ALL.filter(k=>!ST.cast[k].npc);
  ALL.forEach(k=>{const c=ST.cast[k];P[k]=[c.name,c.color];EM[k]=icSvg(c.icon,c.color)});
  /* 首頁貼紙跟著成員的大頭，不到九位就用沒人用的圖案補滿 */
  const u=GRP.map(k=>EM[k]),left=Object.keys(ICON).filter(k=>!GRP.some(m=>icKey(ST.cast[m].icon)===k));document.querySelectorAll('.poster .deco').forEach((d,i)=>{const k=left[i-u.length];d.innerHTML=u[i]||icSvg(k,COL[k]||SWATCH[i])});
  firstPlace='living';number();fresh();strips()}
function setLook(id,o){const l=look();if(id)l.c[id]={...(l.c[id]||{}),...o};else Object.assign(l,o);saveLook(l);use(RAW);menu()}
function lookFaces(){if(!$('who').hidden)drawWho(true);const l=look();$('lr').hidden=!l.group&&!Object.keys(l.c).length;$('wg').hidden=!lk}
let lkBox=null;
function lookIcons(){const g=lkBox.querySelector('.icg');if(!g)return;const me=icKey(ST.cast[lk].icon),col=ST.cast[lk].color;g.replaceChildren(...Object.keys(INAME).map(k=>{const who=ALL.filter(x=>x!==lk&&icKey(ST.cast[x].icon)===k).map(x=>P[x][0]),b=document.createElement('button');b.className='icb'+(k===me?' on':'');b.innerHTML=`${icSvg(k,col)}<span>${INAME[k]}${who.length?`<i>${esc(who.join('、'))}</i>`:''}</span>`;b.setAttribute('aria-pressed',k===me);if(who.length&&k!==me)b.setAttribute('aria-disabled','true');else b.onclick=()=>{setLook(lk,{icon:k});lookFaces();lookIcons()};return b}))}
function swatch(w,id){const c=ST.cast[id].color.toLowerCase(),cs=[...new Set([(RAW.cast[id].color||c).toLowerCase(),...SWATCH])],done=()=>{lookFaces();if(lk===id)lookIcons()};w.dataset.id=id;
  w.replaceChildren(...cs.map(x=>{const b=document.createElement('button');b.className='swb'+(x===c?' on':'');b.style.setProperty('--c',x);b.setAttribute('aria-label',x);b.onclick=()=>{setLook(id,{color:x});w.querySelectorAll('.swb').forEach(e=>e.classList.toggle('on',e===b));done()};return b}));
  const l=document.createElement('label');l.className='swb'+(cs.includes(c)?'':' on');l.style.setProperty('--c',cs.includes(c)?'#fff':c);l.innerHTML=`<input type="color" value="${c}" aria-label="自訂顏色">＋`;l.firstChild.oninput=e=>{setLook(id,{color:e.target.value});l.style.setProperty('--c',e.target.value);w.querySelectorAll('.swb').forEach(x=>x.classList.toggle('on',x===l));done()};w.append(l)}
function drawLook(){if(!lkBox)return;$('lg').value=GROUP;$('lg').placeholder=RAW.group||'';if(!P[lk])lk='';lookFaces();const p=lkBox;if(!lk){p.innerHTML='';return}
  const id=lk,base=RAW.cast[id].name;p.innerHTML=`<label class="lkn"><span>名字</span><input maxlength="10" id="ln" autocomplete="off"></label><p role="status" id="lw"></p><div class="sw" role="group" aria-label="顏色"></div><div class="icg"></div><p>變淡的圖案已經有人用了，不能重複選。</p>${id===ST.player?'':'<button class="btn" id="lq"></button>'}`;
  if($('lq')){$('lq').textContent=ST.cast[id].npc?'改成成員，可以被選擇':'不是成員，不要出現在選擇角色';$('lq').onclick=()=>{const v=!ST.cast[id].npc;wk=ST.player;lk='';$('we').innerHTML='';setLook(id,{npc:v});lookFaces();$('who').scrollTo({top:0})}}
  const n=$('ln');n.value=P[id][0];n.placeholder=base;n.oninput=()=>{const v=n.value.replace(/[<>&"'`]/g,'').trim().slice(0,10)||base,dup=ALL.some(k=>k!==id&&P[k][0]===v);$('lw').textContent=dup?'已經有人叫這個名字，先不換。':'';if(dup||v===P[id][0])return;setLook(id,{name:v});lookFaces()};
  p.querySelector('.sw').remove();lookIcons()}
function parse(t){t=t.replace(/^\ufeff/,'').trim();const m=t.match(/```(?:json)?\s*([\s\S]*?)```/);if(m)t=m[1];const q=t.indexOf('[');if(q>=0&&(t.indexOf('{')<0||q<t.indexOf('{')))try{return{fix:JSON.parse(t.slice(q,t.lastIndexOf(']')+1))}}catch(e){}const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0)throw Error('找不到 { }，這看起來不是 JSON');return JSON.parse(t.slice(a,b+1))}
function where(t,e){const m=/position (\d+)/.exec(e.message);if(!m)return'可能是少了逗號、括號，或是內容沒有貼完整';const k=t.indexOf('{')+ +m[1];return'可能少了逗號或括號，或內容沒有貼完整。大概在這附近：'+t.slice(Math.max(0,k-30),k+20).replace(/\s+/g,' ')}
function report(cls,head,list){$('ud').hidden=true;$('ir').className='ir '+cls;$('ir').innerHTML=`<b>${esc(head)}</b>${list.length?`<ul>${list.slice(0,30).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${list.length>30?`<p>還有 ${list.length-30} 個</p>`:''}`:''}`;$('ce').hidden=!list.length;$('ce').onclick=()=>copy('匯入《第九封訊息》劇本時，檢查出下面的問題，請修正後重新給我 JSON：\n'+list.map(x=>'・'+x).join('\n'),$('ce'));$('ir').scrollIntoView({block:'nearest'})}
/* 匯入的劇本裡有沒有混進示範劇本的角色或句子 */
function leftover(s){const words=o=>{const w=new Set(),f=x=>{if(typeof x==='string')w.add(x);else if(x&&typeof x==='object')Object.values(x).forEach(f)};f([o.cast,o.chapters,o.endings,o.calendar]);return w},a=words(s),npc=new Set(['媽媽','經紀人','媽','經']),names=Object.values(DEMO.cast).map(c=>c.name).filter(n=>!npc.has(n)),out=new Set();
  names.forEach(n=>{if([...a].some(x=>x.includes(n)))out.add(n)});words(DEMO).forEach(x=>{if(x.length>=5&&/[\u4e00-\u9fff]/.test(x)&&!/^\d{4} 年/.test(x)&&a.has(x))out.add(x)});return[...out]}
const refresh=id=>{useStory(id);drawLib();$('ao').hidden=$('ac').hidden=$('so').hidden=$('sc').hidden=true;$('sa').textContent='檢查所有台詞';$('ao').innerHTML='';$('au').textContent='檢查所有結局'};
/* 劇本換新版時，進度留到那一章的開頭；章節裡的位置對不上了，所以不留。新劇本沒有的人和關係一起清掉 */
function keepRun(id,s,same){const K='ninth-star-run:'+id;let v;try{v=JSON.parse(localStorage.getItem(K))}catch(e){}if(!v||typeof v!=='object')return'';const has=new Set(s.chapters.map(c=>c.id)),R9=s.relations||{},rel=new Set([...Object.keys(R9.people||{}),...(R9.pairs||[]).map(p=>p.id)]),only=o=>Object.fromEntries(Object.entries(o||{}).filter(([k])=>has.has(k)));
  const clean=f=>Object.fromEntries(Object.entries(f||{}).filter(([k,x])=>{const m=/^(state|seen|note|known):(.+)$/.exec(k);if(m)return rel.has(m[2])&&(!/^(state|seen)$/.test(m[1])||(R9.states||{})[x]);const d=k.indexOf('.');return d<1||!!((R9.values||{})[k.slice(0,d)]&&s.cast[k.slice(d+1)])}));
  const at=only(v.at);for(const k in at)at[k]=clean(at[k]);const i=s.chapters.findIndex(c=>c.id===v.now),now=i>0&&at[v.now]?v.now:'';
  const o={now,at:now?at:{},evs:now?only(v.evs):{},gd:now?only(v.gd):{},ends:(v.ends||[]).filter(e=>(s.endings||[]).some(x=>x.id===e)),way:v.way||{}};if(same&&v.seen)o.seen=v.seen;try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}
  return now?`，進度會從「${s.chapters[i].title}」的開頭接著玩`:''}
function imp(t){let s;try{s=parse(t)}catch(e){return report('no','讀不懂這份 JSON',[/JSON|position|token|Unexpected|Expected/i.test(e.message)&&!/找不到/.test(e.message)?where(t,e):e.message])}
  if(s&&!s.cast&&!s.chapters&&Array.isArray(s.fix))return applyFix(s.fix);
  if(s&&!s.cast&&!s.chapters&&s.calendar){const o=CALS,m=new Map((CALS.events||[]).map(e=>[e.id,e]));if(s.replace!==true)(s.calendar.events||[]).forEach(e=>m.set(e&&e.id,e));else m.clear(),(s.calendar.events||[]).forEach(e=>m.set(e&&e.id,e));
    CALS={};let r;try{r=check({...RAW,calendar:s.calendar})}catch(e){r={er:['行事曆格式看不懂：'+e.message],wa:[]}}CALS=o;const er=r.er.filter(x=>/^(行事曆|calendar)/.test(x));if(er.length)return report('no',`有 ${er.length} 個問題，還沒有匯入`,er);
    CALS={...o,...s.calendar,kinds:{...(o.kinds||{}),...(s.calendar.kinds||{})},events:[...m.values()]};let kept=true;try{localStorage.setItem(CKEY,JSON.stringify(CALS))}catch(e){kept=false}mix();report('yes','共用行事曆已更新，共 '+CALS.events.length+' 筆行程'+(kept?'':'（這個瀏覽器不能存檔）'),[]);$('it').value='';$('ih').hidden=false;return}
  if(s&&!s.cast&&s.chapters)return report('no','這份不完整',['只有章節，沒有角色和聊天室。請給一份完整的劇本']);
  let r;try{r=check(s)}catch(e){r={er:['有一段格式太亂，檢查到一半停住了：'+e.message],wa:[]}}
  if(r.er.length)return report('no',`有 ${r.er.length} 個問題，還沒有匯入`,r.er);
  const id=sidOf(s);lib().list[id]=s;LB.cur=id;const kept=setLib();
  const go=keepRun(id,s);UNDO=null;
  {const l=leftover(s);if(l.length)r.wa.unshift(`還留著 ${l.length} 處示範劇本的內容，可能是照抄範例，要換掉：${l.slice(0,6).map(x=>'「'+x+'」').join('、')}${l.length>6?'…':''}`)}refresh(id);report('yes','匯入成功：'+P[ME][0]+'，共 '+s.chapters.length+' 章'+(kept?'':'（這個瀏覽器不能存檔，關掉就要重新匯入）')+go,r.wa);$('it').value='';$('ih').hidden=false}
async function copy(t,b){const o=b.dataset.o||(b.dataset.o=b.textContent);clearTimeout(b.ct);let y=true;try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();y=document.execCommand('copy');a.remove()}b.textContent=y?'已複製':'複製失敗';b.ct=setTimeout(()=>{b.textContent=o;delete b.dataset.o},1600)}
/* 設定：打開時劇情停住 */
let setHeld=false;
let setFrom=null;
function openSet(){setFrom=document.activeElement;setHeld=!calOpen;calOpen=true;speed(getSp());$('set').hidden=false;$('sx').focus({preventScroll:true})}
function closeSet(){if($('set').hidden)return;$('set').hidden=true;if(setFrom&&setFrom.focus)setFrom.focus({preventScroll:true});if(setHeld&&$('cal').hidden&&$('rel').hidden){calOpen=false;const h=held;held=[];h.forEach(f=>f())}setHeld=false}
addEventListener('keydown',e=>{if(e.key==='Escape'){closeSet();closeDbg()}});
const openTools=()=>{if(location.hash!=='#tools')history.replaceState(null,'','#tools');$('ir').className='ir';$('ir').textContent='';$('ce').hidden=$('ih').hidden=true;$('start').hidden=true;$('imp').hidden=false;$('imp').scrollTop=0;drawLib();lk='';$('ao').hidden=$('ac').hidden=$('so').hidden=$('sc').hidden=true;$('sa').textContent='檢查所有台詞';$('au').textContent='檢查所有結局';tools()};
$('im').onclick=()=>{closeSet();home();openTools()};$('ih').onclick=home;addEventListener('hashchange',()=>{if(location.hash==='#tools'){home();openTools()}else if(!$('start').hidden)menu()});$('ig').onclick=()=>$('it').value.trim()?imp($('it').value):report('no','還沒有貼上內容',[]);
$('if').onchange=async e=>{const fs=[...e.target.files];e.target.value='';for(const f of fs){imp(await f.text());if($('ir').classList.contains('no'))break}};$('ic').onclick=()=>$('if').click();
$('cf').onclick=()=>copy(SPEC,$('cf'));
function saveFile(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('back').onclick=()=>{if(backHint&&wants.includes('pill'))return fire('pill');if(asking===cur&&cur){if(choice&&!R[cur].d.busy)return act('leave');wantOut=true}toList()};$('log').onclick=()=>{if(fast)fast()};/* 通知往上滑掉 */
{const b=$('bn');let y0=null,dy=0;b.onpointerdown=e=>{y0=e.clientY;dy=0;b.moved=false;try{b.setPointerCapture(e.pointerId)}catch(x){}};
b.onpointermove=e=>{if(y0==null)return;dy=e.clientY-y0;if(Math.abs(dy)>6)b.moved=true;if(b.moved)b.style.cssText=`animation:none;transform:translateY(${dy<0?dy:dy*.2}px)`};
b.onpointerup=b.onpointercancel=()=>{if(y0==null)return;y0=null;if(!b.moved)return;const m=b.innerHTML;if(dy<-22){b.style.cssText='animation:none;transition:transform .2s,opacity .2s;transform:translateY(-130px);opacity:0';setTimeout(()=>{if(b.innerHTML===m)b.hidden=true;b.style.cssText=''},200)}else b.style.cssText='animation:none;transition:transform .2s;transform:none'}}
$('hm').onclick=home;$('dr').onclick=openRel;$('rx').onclick=closeRel;$('dg').onclick=openDbg;$('dx').onclick=closeDbg;$('dbg').onclick=e=>{if(e.target===$('dbg'))closeDbg()};const dbt=()=>{$('db').textContent='除錯模式：'+(dbgOn()?'開':'關');$('db').classList.toggle('on',dbgOn());$('db').setAttribute('aria-pressed',dbgOn())};dbt();$('db').onclick=()=>{try{localStorage.setItem('ninth-star-debug',dbgOn()?'0':'1')}catch(e){}dbt()};$('au').onclick=runAudit;$('lg').oninput=()=>setLook('',{group:$('lg').value.replace(/[<>&"'`]/g,'').trim().slice(0,14)||undefined});$('lr').onclick=()=>{saveLook(null);use(RAW);menu();$('ws').replaceChildren();drawLook()};$('dv').onclick=openCal;$('cx').onclick=closeCal;$('cy').onclick=calToday;$('cp2').onclick=()=>step(-1);$('cn').onclick=()=>step(1);$('tk').onclick=skip;$('st').onclick=$('sh').onclick=openSet;$('sx').onclick=closeSet;$('set').onclick=e=>{if(e.target===$('set'))closeSet()};$('fresh').onclick=openWho;$('wn').onclick=()=>begin(0,false);$('dc').onclick=dice;
{migrate();const l=lib().list;for(const k in l){let bad=true;try{bad=check(l[k]).er.length}catch(e){}if(bad)delete l[k]}useStory(l[LB.cur]?LB.cur:Object.keys(l)[0]||'');tools();if(location.hash==='#tools')openTools()}
/* 有新版就自動換 */
if(/^http/.test(location.protocol))fetch('version.txt?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(v=>{v=v.trim();if(v&&v!==VER&&!location.search.includes(v)&&(!$('start').hidden||!$('imp').hidden&&!$('it').value&&!$('ir').textContent))location.replace(location.pathname+'?v='+v+location.hash)}).catch(()=>{})
