/* 手機的動作與頁面切換。畫面狀態（hidden）一律先切好，動畫只疊在上面，
   只動 transform 和 opacity，由系統合成，所以 iPhone 上也順；被打斷或玩家開了「減少動態」都不影響流程。 */
const IOS='cubic-bezier(.32,.72,0,1)'; // iPhone 開關頁面用的曲線：起步快、收尾長
const calm=()=>!!turbo||matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate;
const dur=n=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n))*1000;
let navA=[],navDone=null;
function navEnd(){const a=navA;navA=[];a.forEach(x=>x.cancel());if(navDone)navDone();navDone=null}
function navRun(ms,cls,list){navEnd();if(calm())return;const app=$('app');app.classList.add('mv');cls.forEach(([e,c])=>e.classList.add(...c.split(' ')));
  navDone=()=>{app.classList.remove('mv');cls.forEach(([e,c])=>e.classList.remove(...c.split(' ')))};
  const mine=navA=list.map(([e,k,o])=>e.animate(k,{duration:ms,easing:IOS,fill:'both',...o}));Promise.all(mine.map(x=>x.finished)).then(()=>{if(navA===mine)navEnd()},()=>{})}
const inner=v=>[...v.children].filter(e=>!e.hidden&&!e.matches('.sbw,#bn'));
const seenNow=v=>!v.hidden&&v.getClientRects().length>0&&getComputedStyle(v).visibility!=='hidden'&&$('start').hidden;
/* 聊天列表 ⇄ 聊天室：左右推移 */
function navPush(room,list,back){const w=(back?list:room).clientWidth,k=(a,b)=>(back?[b,a]:[a,b]).map(x=>({transform:`translateX(${x}px)`}));
  navRun(dur(back?'--t-back':'--t-push'),[[room,back?'slide leave':'slide'],...(back?[]:[[list,'leave']])],[...inner(room).map(e=>[e,k(w,0)]),...inner(list).map(e=>[e,k(0,-w*.3)])])}
/* 從圖示（或通知）放大成整頁、縮回圖示；under 是放大時墊在底下的那一頁 */
function navApp(app,from,back,under){const b=from.getBoundingClientRect?(from.querySelector('svg')||from).getBoundingClientRect():from,shown=!app.hidden;app.hidden=false;const a=app.getBoundingClientRect();app.hidden=!shown;
  const x=b.left+b.width/2-a.left,y=b.top+b.height/2-a.top,s=Math.max(.12,Math.min(.9,b.width/a.width)),big={transform:'scale(1)',opacity:1},small={transform:`scale(${s})`,opacity:0},mid={opacity:1,offset:back?.55:.3};
  app.style.transformOrigin=`${x}px ${y}px`;navRun(dur(back?'--t-close':'--t-app'),[[app,back?'zoom leave':'zoom'],...(under?[[under,'leave']]:[])],[[app,back?[big,mid,small]:[small,mid,big],back?{easing:'cubic-bezier(.45,.05,.25,1)'}:{}]])}
/* 一頁淡出，露出底下已經換好的那一頁 */
function fadeOut(v,ms=320){if(calm()||!v.getClientRects().length){v.hidden=true;return}v.hidden=true;v.classList.add('leave','fade');const a=v.animate([{opacity:1},{opacity:0}],{duration:ms,easing:'ease',fill:'both'}),e=()=>{v.classList.remove('leave','fade');a.cancel()};a.finished.then(e,()=>{});v.fadeEnd=e}
/* 拿起手機、放下手機 */
const phones=()=>[...document.querySelectorAll('#app>.ph,#sbar')].filter(v=>v.getClientRects().length&&getComputedStyle(v).visibility!=='hidden');
function slide(up){if(calm())return[];const l=phones(),h=Math.max(0,...l.map(v=>v.offsetHeight)),low={transform:`translateY(${h+20}px)`},top={transform:'none'},k=up?[low,top]:[top,low];return l.map(v=>v.animate(k,{duration:dur(up?'--t-up':'--t-down'),easing:up?IOS:'cubic-bezier(.4,0,.6,1)',fill:up?'none':'forwards'}))}
/* 手勢：聊天室、關係頁往右滑返回；行事曆左右滑換月 */
function swipe(v,right,left){let s=null;v.addEventListener('touchstart',e=>{const p=e.touches[0];s=e.touches.length>1||e.target.closest('#bn,input,textarea')?null:[p.clientX,p.clientY]},{passive:true});v.addEventListener('touchcancel',()=>s=null);
  v.addEventListener('touchend',e=>{if(!s)return;const p=e.changedTouches[0],x=p.clientX-s[0],y=p.clientY-s[1];s=null;if(Math.abs(x)<70||Math.abs(y)>Math.abs(x)*.6)return;const b=$(x>0?right:left);if(b&&!b.disabled&&!b.hidden)b.click()})}
swipe($('vRoom'),'back');swipe($('rel'),'rx');swipe($('cal'),'cp2','cn');
/* 按鈕按下去的樣子至少留一下，快速點也看得到 */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.btn,.pill,.next,.opt,.hb,.room');if(!b||b.disabled)return;b.classList.add('pr','tp');clearTimeout(b.tp);const t=performance.now(),off=()=>{removeEventListener('pointerup',off);removeEventListener('pointercancel',off);setTimeout(()=>b.classList.remove('pr'),Math.max(0,120-(performance.now()-t)));b.tp=setTimeout(()=>b.classList.remove('tp'),500)};addEventListener('pointerup',off);addEventListener('pointercancel',off)},{passive:true});
