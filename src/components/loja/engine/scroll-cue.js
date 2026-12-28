// Goes with the visitor while the scene stays pinned: small with the scroll, and it grows and says its word when they stop.
// From the skill landing-motion-flow (assets/motion/scroll-cue.js); here it also returns how to stop it.
export function scrollCue() {
const el=document.querySelector('.cue');if(!el)return ()=>{};
const word=el.querySelector('b'),first=word.textContent,FIRST=1200,LATER=2500; // ms without scrolling
const off=new AbortController();let timer=0,from=0;
/** Screens from the top of the pinned part, and screens left in it; null outside. Blocks that touch count as one. */
function where(){
 const H=innerHeight;let top=null,end=null;
 for(const e of document.querySelectorAll(el.dataset.track)){const r=e.getBoundingClientRect();
  if(end!==null&&r.top<=end+2){end=r.bottom;continue}
  if(end!==null&&end>H)break;
  top=r.top;end=r.bottom}
 return end===null||top>2||end-H<H*.5?null:{gone:-top/H,left:end/H-1};
}
function place(at){el.classList.toggle('first',at.gone<.3);el.style.setProperty('--p',(at.gone/(at.gone+at.left)).toFixed(3))}
function wait(at){clearTimeout(timer);timer=setTimeout(call,at&&at.gone<.3?FIRST:LATER)}
function call(){
 const at=where();if(!at)return scrollY<2?wait():0; // at the top the page may still be getting ready
 place(at);word.textContent=at.gone<.3?first:el.dataset.more||first;from=scrollY;el.classList.add('here','on')}
function follow(){
 const at=where();el.classList.toggle('here',!!at);if(at)place(at);
 if(at&&el.classList.contains('on')&&Math.abs(scrollY-from)<8)return;
 el.classList.remove('on');wait(at)}
addEventListener('scroll',follow,{passive:true,signal:off.signal});
el.addEventListener('click',()=>scrollBy({top:innerHeight*.8,behavior:'smooth'}),{signal:off.signal});
wait(where());
return ()=>{off.abort();clearTimeout(timer)};
}
