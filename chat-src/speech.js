/* ===== 檢查口語：用規則找出太像文章的台詞，全部在瀏覽器裡做，劇本不會送出去 =====
   每條規則：[要找的字, 建議, 不算的詞]。不用 lookbehind，舊版 iPhone 才讀得懂 */
const SAY={
 z:['整句太完整，像寫好的',[]],
 w:['太像文章的用詞',[
  [/因此/,'所以'],[/然而/,'可是、不過'],[/並且/,'而且'],[/是否/,'是不是、有沒有'],[/倘若|假若|若是|若(?=你|我|能|沒|不|有)/,'如果、要是',/若有所思|若有似無|若無其事/],[/即使|縱使|即便/,'就算'],[/儘管/,'雖然'],[/由於/,'因為'],[/此外/,'還有'],[/以及/,'還有、跟'],
  [/無法/,'沒辦法、不能'],[/尚未|尚(?=無|可)/,'還沒'],[/必須/,'一定要、得'],[/進行/,'直接說動作'],[/給予|予以/,'給'],[/獲得/,'拿到、有'],[/擁有/,'有'],
  [/與/,'跟、和',/參與|與其|與眾不同|與會|給與|賦與|與否|與世/],[/皆/,'都',/比比皆是|皆大歡喜/],[/亦/,'也',/亦師亦友|不亦樂乎/],[/此刻/,'現在'],[/如此/,'這樣',/原來如此|不過如此/],[/為何/,'為什麼、幹嘛'],[/如何/,'怎麼',/無論如何|不管如何/],[/何時/,'什麼時候'],[/何處/,'哪裡'],
  [/令人|令我|令你/,'讓人、讓我'],[/十分/,'很、超',/[零一二三四五六七八九幾點\d]十分|十分鐘|十分之|十分後/],[/極為|極其|甚為|頗為/,'超、很'],[/倍感|深感|備感|感到/,'覺得'],[/認為/,'覺得'],
  [/仍然|仍舊|仍/,'還是'],[/便(?=會|能|可以|已經|開始)/,'就',/隨便|方便|順便|以便|不便|即便/],[/即將|將要|將會/,'快要、會'],[/逐漸|漸漸/,'慢慢'],[/隨即|隨後/,'然後、馬上'],
  [/抵達/,'到'],[/返回/,'回去、回來',/返回去/],[/前往/,'去'],[/詢問/,'問'],[/告知/,'跟他說'],[/得知/,'知道'],[/協助/,'幫忙'],[/購買/,'買',/購買(?:連結|紀錄|頁面|證明|資格)/],[/攜帶/,'帶'],[/歸還/,'還'],[/食用|飲用/,'吃、喝'],[/觀看/,'看'],[/聆聽/,'聽'],[/致歉/,'道歉'],[/某些/,'有些'],[/彼此/,'我們、你們，或拿掉'],[/內心/,'心裡'],[/話語/,'話']]],
 t:['像翻譯或 AI 寫的句型',[
  [/不是[^。？！]{1,14}而是/,'直接說後面那一句'],[/不(?:只|僅|單)(?:僅|單)?是[^。？！]{1,14}(?:更是|也是)/,'拆成兩句，或只說一件事'],[/(?:作|身)為一(?:個|名|位)/,'拿掉，或直接說我是…'],[/對我(?:而言|來說)/,'我覺得，或拿掉'],[/做出[^。？！]{0,5}(?:決定|選擇|改變|努力)/,'直接說決定、選、改'],[/有著/,'有'],[/一種[^。？！]{0,8}的感覺/,'直接說感覺怎樣'],[/在[^，。？！]{1,10}的(?:過程中|情況下)/,'改短，例如「練習的時候」'],[/某種(?:程度|意義)上/,'算是、有點'],[/感謝你/,'謝謝你'],[/這意味著|意味著/,'就是說'],[/值得被/,'平常會說的話']]],
 p:['太像金句或在講道理',[
  [/最?重要的(?:是|不是)/,'直接說那件事'],[/真正[的重][^。？！]{0,8}是/,'直接說，不用下結論'],[/[也或]許這就是|這就是所謂/,'拿掉，不用總結'],[/人生(?:就是|本來|總是|中)/,'眼前的事'],[/無論[^。？！]{1,10}(?:都會|都要|都在|我都)/,'一件具體會做的事'],[/(?:一直|永遠|都會)[陪在]在?你的?身邊/,'一件具體會做的事'],[/你已經[做很夠][^。？！]{0,3}[好棒]/,'剛剛看到的小事'],[/相信自己|做自己就好|勇敢地?面對|不(?:用|需要|必)再?(?:逞強|假裝)/,'這個人平常會說的話'],[/獨一無二|無可取代/,'這個人平常會說的話'],[/學會了?(?:如何|怎麼)?(?:面對|放下|接受|珍惜)/,'實際發生的事']]],
 c:['不是台灣常用的說法',[
  [/視頻/,'影片、視訊'],[/信息/,'訊息'],[/短信/,'簡訊'],[/質量/,'品質'],[/屏幕/,'螢幕'],[/網絡/,'網路'],[/軟件/,'軟體'],[/默認/,'預設'],[/打印/,'列印'],[/立馬/,'馬上'],[/靠譜/,'可靠'],[/給力/,'很強、很讚'],[/走心/,'用心'],[/挺(?=好|不錯|喜歡|可愛|有|多|像)/,'滿、蠻'],[/出租車/,'計程車'],[/公交車?/,'公車'],[/打車/,'叫車'],[/外賣/,'外送'],[/酸奶/,'優格'],[/土豆/,'馬鈴薯'],[/菠蘿/,'鳳梨',/菠蘿麵?包|菠蘿油/],[/方便麵/,'泡麵'],[/冰激凌/,'冰淇淋'],[/創可貼/,'OK 繃'],[/空調/,'冷氣'],[/充電寶/,'行動電源'],[/[哪這那]兒|沒事兒|一點兒/,'拿掉「兒」',/[哪這那]兒[子時童歌]/],[/早上好|晚上好/,'早安、晚安'],[/咋/,'怎麼']]],
 m:['標點不像傳訊息，或一次說太長',[]]};
/* 整句的毛病：用詞都對，但交代得太完整。訊息是邊想邊打的，不會一次把前因後果寫好 */
const HEDGE=/好像|真的|其實|可能|應該|或許|大概|看了一下|好了|的話|這陣子|稍微/g;
/* 交代、叮嚀、客套的字；一則裡有好幾個才算太完整，只是長不算 */
const FULL=/已經|記得|所以|可是|但是|而且|不好意思|謝謝你|沒關係|我們可以|有跟|比較|一份|一些|一點|注意|期待|確認|如果|先不要|再拿|再把|找到[^，。]*了，|(?:了|喔|的|好)。$/g,CASUAL=/ㅋ|ㅎ|哈哈|笑死|[😀-🙏🤀-🧿]|~|～/u;
function whole(t,n){const why=[],S=t.split(/[。！？!?]+/).filter(x=>x.trim().length>1),C=t.split(/[，。！？!?、\s]+/).filter(x=>x.length>1);
  if(n<14||C.length<2)return why;
  if(/的時候|(?:回來|出門|下班|下課|練完|吃完|看完|洗完)(?:之後|以後|後)|看了一下|因為[^。]*所以/.test(t)&&C.length>1)why.push('先交代前因才說重點，直接從重點說起');
  if(S.length>1&&n>=18)why.push(`一則說了 ${S.length} 件事，先說最想說的，其他等對方回了再說`);
  if((t.match(HEDGE)||[]).length>2)why.push('客氣和緩衝的字太多，留一個就好');
  if(/的那(?:種|個|家|件)|裡(?:面)?有|[^，。！？]{2,}的[^，。！？]{1,6}的[^，。！？]/.test(t)&&n>=18)why.push('描述得太仔細，對方知道的不用講');
  if(/雖然[^。]*(?:但|可是)|如果[^。]*的話[^。]*就|不但[^。]*而且/.test(t))why.push('連接詞整組都用了，拿掉一個');
  const full=(t.match(FULL)||[]).length;if(!why.length&&n>=17&&full>1)why.push('交代、叮嚀或客套的字太多，像在留便條');
  /* 有笑、有表情，或整則只是問一件事的，本來就是在聊天：要有兩個毛病才算 */
  if((CASUAL.test(t)||S.length<2&&/[？?]\s*$/.test(t)&&full<2)&&why.length<2)return[];
  return why}
const MOOD=/[啊啦喔哦欸誒吧嗎呢耶哈嘛吼唷呀齁嗚嘿嗯蛤噢啥]|[?!？！~～ㅋㅎ]/,ENDS=/([啊啦喔哦欸吧呢耶嘛唷呀齁])[。！!？?~～…]*$/;
/* 把整份劇本裡「有人說出來的話」都找出來；旁白、標題和官方通知不算 */
function spoken(s=RAW){const T=[],C=s.cast,formal=/官方|公司|主持|新聞|系統|公告|客服/,seen=new Set();let ch='';
  const add=(who,text,at,chat,set)=>{if(!C[who]||typeof text!=='string'||!text.trim()||formal.test(C[who].name))return;T.push({who,text,at,chat,ch,set})};
  const room=k=>{const r=s.rooms.find(r=>r.id===k);return '聊天室'+(r?'「'+r.name+'」':'')},lines=(a,at,chat)=>(a||[]).forEach(l=>{const o=Array.isArray(l)?{who:l[0],text:l[1]}:l||{};add(o.who,o.text,at,chat,N=>a.splice(a.indexOf(l),1,...N.map((t,i)=>{if(Array.isArray(l))return[l[0],t,...l.slice(2)];const c={...l,text:t};if(i)delete c.time;return c})))});
  /* 見面的選項只看引號裡的話，動作不算 */
  const opts=(o,at,chat)=>(o||[]).forEach(x=>{if(chat)add(s.player,x.text,at+'的選項',true,N=>x.text=N.join(' '));else(String(x.text||'').match(/「([^」]+)」/g)||[]).forEach(q=>add(s.player,q.slice(1,-1),at+'的選項',false,N=>x.text=x.text.split(q).join('「'+N.join(' ')+'」')));walk(x.then)});
  const walk=a=>(a||[]).forEach(s=>{if(!s||seen.has(s))return;seen.add(s);const t=s.type;
    if(t==='chat'||t==='notice')lines(s.lines,room(s.room),true);else if(t==='meet'||t==='talk')lines(s.lines,'見面',false);else if(t==='call')lines(s.lines,'通話',false);
    else if(t==='unsent')(s.lines||[]).slice().forEach(l=>l&&add(s.phone||s.owner,l.text,'沒有送出的話',true,N=>s.lines.splice(s.lines.indexOf(l),1,...N.map((t,i)=>{const c={...l,text:t};if(i)delete c.time;return c}))));else if(t==='lock')(s.notes||[]).forEach(n=>n&&add(n.from,n.text,'鎖定畫面',true,N=>n.text=N.join(' ')));
    if(t==='reply'){opts(s.options,room(s.room),true);walk((s.meet||{}).then)}else if(t==='choice')opts(s.options,'見面',false);else if(t==='if'){walk(s.then);walk(s.else)}
    else if(t==='free'){(s.people||[]).forEach(p=>{opts(p.options,room(p.room),true);walk(p.then)});walk((s.none||{}).then)}});
  ch='開始以前';s.rooms.forEach(r=>lines(r.history,room(r.id),true));s.chapters.forEach(c=>{ch=c.title;walk(c.steps)});return T}
const nameOf=k=>P[k]?P[k][0]:ST.cast[k].name;
/* 玩家按過「這句沒問題」的，不再列出來 */
const OKEY='ninth-star-okay',okd=()=>{try{const a=JSON.parse(localStorage.getItem(OKEY));return Array.isArray(a)?a:[]}catch(e){return[]}},setOk=a=>{try{localStorage.setItem(OKEY,JSON.stringify(a.slice(-3000)))}catch(e){}};
function speech(){const T=spoken(),skip=new Set(okd()),hits=new Map(),off=new Set(),hit=[],who={},same={},names=[...new Set([...Object.values(RAW.cast),...RAW.rooms].map(x=>x.name).filter(n=>n&&n.length>1))].sort((a,b)=>b.length-a.length),blank=m=>'＿'.repeat(m.length);
  for(const l of T){let t=l.text;names.forEach(n=>t=t.split(n).join(blank(n)));const f=[],n=[...l.text.replace(/\s/g,'')].length;
    for(const k in SAY)for(const[re,fix,ex]of SAY[k][1]){const m=re.exec(ex?t.replace(new RegExp(ex.source,'g'),blank):t);if(m)f.push({k,at:m.index,w:m[0],fix})}
    const p=/；|——|──/.exec(t);if(p)f.push({k:'m',at:p.index,w:p[0],fix:'拆成兩句，或拿掉'});
    const z=l.chat?whole(l.text,n):[];z.forEach(fix=>f.push({k:'z',at:-1,w:'',fix}));l.z=z.length*20+n;if(!l.chat&&n>48)f.push({k:'m',at:-1,w:'',fix:'一口氣說太久，中間讓對方接話'});
    const q=who[l.who]=who[l.who]||{n:0,len:0,mood:0,bad:0,dot:0,chat:0,ei:0,end:{}};q.n++;q.len+=n;if(/^[欸誒](?![欸誒])/.test(l.text.trim()))q.ei++;if(MOOD.test(l.text))q.mood++;if(l.chat){q.chat++;if(n>3&&/[^。]。$/.test(l.text))q.dot++}
    const e=ENDS.exec(l.text);if(e)q.end[e[1]]=(q.end[e[1]]||0)+1;
    if(f.length){const k=l.who+'|'+l.text,h=hits.get(k);if(skip.has(k))off.add(k);else{q.bad++;if(h)h.n++;else{const x={who:l.who,text:l.text,at:l.at,chat:l.chat,ch:l.ch,z:l.z,n:1,f};hits.set(k,x);hit.push(x)}}}
    if(n>=5){const k=l.who+'|'+l.text;same[k]=(same[k]||0)+1}}
  const note=[];for(const k in who){const q=who[k];if(q.ei>2&&q.ei/q.n>.05)note.push(`${nameOf(k)}太常用「欸」開頭，${q.n} 句裡有 ${q.ei} 句。可以改「欸欸」，或直接拿掉`);if(q.n<12)continue;if(q.mood/q.n<.12)note.push(`${nameOf(k)}幾乎沒有語助詞和語氣，${q.n} 句只有 ${q.mood} 句有。個性本來就冷淡的話沒關係`);
    const[e,c]=Object.entries(q.end).sort((a,b)=>b[1]-a[1])[0]||['',0];if(c/q.n>.3)note.push(`${nameOf(k)}太常用「${e}」收尾，${q.n} 句裡有 ${c} 句`);if(q.chat>11&&q.dot/q.chat>.5)note.push(`${nameOf(k)}傳訊息大多用句號收尾，看起來會很嚴肅`)}
  Object.entries(same).filter(([,c])=>c>3).sort((a,b)=>b[1]-a[1]).slice(0,8).forEach(([k,c])=>{const i=k.indexOf('|');note.push(`${nameOf(k.slice(0,i))}的「${k.slice(i+1)}」重複了 ${c} 次`)});
  return{total:T.length,hit,note,off:off.size,who:Object.entries(who).sort((a,b)=>b[1].n-a[1].n).map(([k,q])=>({t:nameOf(k),...q}))}}
function runSpeech(stay){const o=$('so'),r=speech(),MAX=40,top=$('imp').scrollTop,was=stay===true?[...o.querySelectorAll('details[open]')].map(d=>d.dataset.k):[];$('sa').textContent='重新檢查';o.hidden=false;
  const li=(h,k)=>{const fs=h.f.filter(f=>f.k===k),f=fs[0],t=h.text;return`<li>${f.at<0?esc(t):esc(t.slice(0,f.at))+'<mark>'+esc(f.w)+'</mark>'+esc(t.slice(f.at+f.w.length))}<small>${fs.map(f=>f.w?`「${esc(f.w)}」→ ${esc(f.fix)}`:esc(f.fix)).join('<br>')}<br>${esc(h.ch)}，${esc(nameOf(h.who))}，${esc(h.at)}${h.n>1?`，出現 ${h.n} 次`:''}</small><button class="hb okb" data-i="${r.hit.indexOf(h)}">這句沒問題</button></li>`};
  const kinds=Object.keys(SAY).map(k=>{const a=r.hit.filter(h=>h.f.some(f=>f.k===k));if(k==='z')a.sort((x,y)=>y.z-x.z);return a.length?`<details data-k="${k}"${was.includes(k)?' open':''}><summary><b>${SAY[k][0]}</b><span>${a.length} 句</span></summary><ul class="sy">${a.slice(0,MAX).map(h=>li(h,k)).join('')}</ul>${a.length>MAX?`<p>還有 ${a.length-MAX} 句，按下面的複製可以拿到全部。</p>`:''}</details>`:''}).join('');
  o.innerHTML=(!r.total?'<p>這份劇本還沒有台詞。</p>':r.hit.length?`<h3>${r.total} 句台詞裡，有 ${r.hit.length} 句可以再口語一點</h3>`:`<p class="gd">${r.total} 句台詞都沒有找到太像文章的句子。</p>`)+kinds+(r.off?`<p>有 ${r.off} 句你說沒問題，已經略過。</p><button class="hb okb" data-i="all">全部重新檢查</button>`:'')+(r.note.length?`<h3>整體說話習慣</h3><ul>${r.note.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'')+(r.who.length?`<details data-k="who"${was.includes('who')?' open':''}><summary><b>每個人</b><span>${r.who.length} 位</span></summary><ul class="sy">${r.who.map(q=>`<li><b>${esc(q.t)}</b><small>${q.n} 句，平均 ${Math.round(q.len/q.n)} 個字，${q.bad?q.bad+' 句可以改':'沒有要改的'}</small></li>`).join('')}</ul></details>`:'');
  o.onclick=e=>{const b=e.target.closest('.okb');if(!b)return;if(b.dataset.i==='all')setOk([]);else{const h=r.hit[b.dataset.i];setOk([...okd(),h.who+'|'+h.text])}runSpeech(true)};
  $('sc').hidden=!(r.hit.length||r.note.length);const out=()=>`這是《${ST.title}》劇本的口語檢查結果。請把台詞改得像朋友平常傳訊息。\n\n【怎麼回覆】\n**只要回有改的句子，不要輸出整份劇本**。格式如下，我會直接貼進劇本工具：\n\`\`\`json\n{"fix":[\n {"who":"角色代號","old":"原句","new":"改好的句子"},\n {"who":"角色代號","old":"原句","new":["第一則","第二則"]}\n]}\n\`\`\`\n・old 要和原句一字不差，標點也一樣，才換得到\n・要分成兩三則時，new 寫成清單\n・你手上的完整劇本也請同步改好，之後才不會改回去\n\n【怎麼改】\n・**整句重說，不要只換詞，也不要只是把原句切成幾則**。先想：這個人現在最想說的是哪幾個字？其他先不說\n・對方知道的、看得到的、猜得到的都省略。主詞、時間、原因通常不用講\n・前因後果不要一次講完，留給對方問\n・不要每句都用「欸」開頭。真的要叫對方可以用「欸欸」，大部分直接講就好\n・形容的詞要是平常真的會說的，例如說「工作爆炸」，不要說「我最近爆滿」\n・下面沒列到但一樣像寫好的句子，也一起改\n・每個人的個性和說話習慣要不一樣，不要全部加上一樣的語助詞\n・這是用規則找的，會有誤判。符合角色個性或刻意寫得正式的句子可以保留\n\n【改法示範，只學方法，不要照抄】\n・「上次那條線我找到購買連結了，傳群組囉」→「線的連結我找到了」「丟群組囉」\n・「姐姐，我看了一下行程，這陣子好像真的排不出時間。先不要約日期好了。」→「姐 我最近工作爆炸」「先不約喔」\n・「我回來的時候看到一家小店，櫥窗裡有妳喜歡的那種小吊飾耶。改天要不要去逛？」→「我剛看到妳會喜歡的吊飾」「要去嗎」\n\n【要改的台詞】\n${r.hit.map(h=>`・${h.ch}，${h.at}，who：${h.who}\n　原句：${h.text}\n　${h.f.map(f=>f.w?`「${f.w}」→ ${f.fix}`:f.fix).join('；')}`).join('\n')||'・沒有'}\n\n【整體說話習慣】\n${r.note.map(x=>'・'+x).join('\n')||'・沒有'}`;$('sc').onclick=()=>copy(out(),$('sc'));$('sm').onclick=()=>saveFile(ST.title.replace(/[^\p{L}\p{N}]/gu,'')+'_口語檢查.md','# '+ST.title+'：口語檢查\n\n'+out().replace(/^【(.+)】$/gm,'## $1').replace(/^・/gm,'- ').replace(/^　/gm,'  - ')+'\n','text/markdown');
  if(stay===true)$('imp').scrollTop=top;else o.scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'})}
/* ===== 只換台詞：改台詞的人或 AI 只回「原句、新句」，其他都不動 ===== */
let UNDO=null;
function applyFix(list){if(cid==='demo')return report('no','還沒有劇本可以改',['請先匯入完整的劇本，再貼上改好的台詞']);
  const s=cp(RAW),T=spoken(s),miss=[],bad=[],used=new Set(),ids=k=>s.cast[k]?k:Object.keys(s.cast).find(i=>s.cast[i].name===k);let n=0;
  list.forEach((x,i)=>{const w=`第 ${i+1} 句`,old=x&&typeof x.old==='string'?x.old.trim():'',N=[].concat(x&&x.new||[]);if(!old||!N.length||N.some(t=>typeof t!=='string'||!t.trim()))return bad.push(w+'：要有 old 和 new，new 是一句話或一份清單');
    const who=x.who&&ids(x.who),hit=T.filter(l=>!used.has(l)&&l.text.trim()===old&&(!who||l.who===who));if(!hit.length)return miss.push(`找不到原句：「${old}」`);hit.forEach(l=>{used.add(l);l.set(N.map(t=>t.trim()))});n++});
  if(!n)return report('no','沒有換到任何台詞，劇本沒有變',[...bad,...miss]);
  const r=check(s);if(r.er.length)return report('no','換上之後劇本會出錯，所以沒有換',r.er);
  const id=cid;UNDO={id,s:RAW};lib().list[id]=s;const kept=setLib(),go=keepRun(id,s,true);refresh(id);report('yes',`換好 ${n} 句台詞${miss.length+bad.length?`，有 ${miss.length+bad.length} 句沒換到`:''}${go}${kept?'':'（這個瀏覽器不能存檔，關掉就會不見）'}`,[...bad,...miss]);$('it').value='';$('ih').hidden=$('ud').hidden=false}
$('ud').onclick=()=>{if(!UNDO)return;const{id,s}=UNDO;UNDO=null;lib().list[id]=s;setLib();keepRun(id,s,true);refresh(id);report('yes','已經改回原本的台詞',[])};
$('sa').onclick=()=>{$('sa').textContent='檢查中…';setTimeout(runSpeech,60)};
