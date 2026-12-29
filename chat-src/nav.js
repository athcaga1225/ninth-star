/* 手機內的頁面切換動畫。畫面狀態（hidden）一律先切好，動畫只是疊在上面的效果，
   所以 GSAP 沒載到、玩家開了「減少動態」、或動畫中途被打斷，都不會影響遊戲流程。 */
let navTL=null,navDone=null;
const G=()=>window.gsap&&!matchMedia('(prefers-reduced-motion: reduce)').matches?window.gsap:null;
const secs=n=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n));
const inner=v=>[...v.children].filter(e=>!e.hidden&&!e.matches('.sbw,#csb,#rsb,#bn,.pill'));
function navEnd(){if(navTL)navTL.kill();navTL=null;if(navDone)navDone();navDone=null}
function navRun(out,els,build){const g=G();navEnd();if(!g||turbo)return;const a=$('app');a.classList.add('gs','mv');if(out)out.classList.add('leave');
  navDone=()=>{a.classList.remove('mv');if(out)out.classList.remove('leave');g.set(els,{clearProps:'transform,opacity,clipPath'})};
  navTL=g.timeline({onComplete:navEnd});build(navTL)}
const seenNow=v=>!v.hidden&&v.getClientRects().length>0&&getComputedStyle(v).visibility!=='hidden'&&$('start').hidden;
/* 聊天列表 ⇄ 聊天室：左右推移 */
function navPush(room,list,back){const r=inner(room),l=inner(list),w=(back?list:room).clientWidth,full='inset(0px 0px 0px 0px)',shut=`inset(0px 0px 0px ${w}px)`,o={duration:secs(back?'--t-back':'--t-push'),ease:back?'power2.inOut':'power3.out'};
  navRun(back?room:list,[room,...r,...l],t=>{const go=(e,p,a,b)=>t.fromTo(e,{[p]:back?b:a},{[p]:back?a:b,...o},0);go(room,'clipPath',shut,full);go(r,'x',w,0);go(l,'x',0,-w*.25)})}
/* 下方按鈕 ⇄ 行事曆、關係：從圖示放大、縮回圖示 */
function navApp(app,icon,back){const kids=inner(app),b=icon.querySelector('svg').getBoundingClientRect();
  navRun(back?app:null,[app,...kids],t=>{const a=app.getBoundingClientRect(),p=8,shut=`inset(${b.top-a.top-p}px ${a.right-b.right-p}px ${a.bottom-b.bottom-p}px ${b.left-a.left-p}px round 14px)`,full='inset(0px 0px 0px 0px round 44px)',o={duration:secs(back?'--t-back':'--t-app'),ease:back?'power2.inOut':'power3.out'},from={scale:.86,opacity:0,transformOrigin:`${b.left-a.left}px 100%`},to={scale:1,opacity:1};
    t.fromTo(app,{clipPath:back?full:shut},{clipPath:back?shut:full,...o},0);t.fromTo(kids,back?to:from,{...(back?from:to),...o},0);if(back)t.to(app,{opacity:0,duration:.08},'-=.08')})}
/* 手勢：聊天室、關係頁往右滑返回；行事曆左右滑換月 */
function swipe(v,right,left){let s=null;v.addEventListener('touchstart',e=>{const p=e.touches[0];s=e.touches.length>1||e.target.closest('#bn,input,textarea')?null:[p.clientX,p.clientY]},{passive:true});v.addEventListener('touchcancel',()=>s=null);
  v.addEventListener('touchend',e=>{if(!s)return;const p=e.changedTouches[0],x=p.clientX-s[0],y=p.clientY-s[1];s=null;if(Math.abs(x)<70||Math.abs(y)>Math.abs(x)*.6)return;const b=$(x>0?right:left);if(b&&!b.disabled&&!b.hidden)b.click()})}
swipe($('vRoom'),'back');swipe($('rel'),'rx');swipe($('cal'),'cp2','cn');
