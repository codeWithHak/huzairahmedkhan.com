/* Small responses: buttons lean toward the mouse, and the timeline fills as you scroll. */
(function(){
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const fine=matchMedia("(hover: hover) and (pointer: fine)").matches;
if(fine)document.querySelectorAll(".btn").forEach(b=>{
 b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();
  b.style.translate=((e.clientX-r.left-r.width/2)*.09).toFixed(1)+"px "+((e.clientY-r.top-r.height/2)*.2).toFixed(1)+"px"});
 b.addEventListener("pointerleave",()=>{b.style.translate=""});
});
const steps=document.querySelector(".route-steps"),items=[...steps.children];
let queued=false;
function fill(){
 queued=false;const r=steps.getBoundingClientRect();
 if(r.bottom<0||r.top>innerHeight)return;
 const at=innerHeight*.62,p=Math.max(0,Math.min(1,(at-r.top)/r.height));
 steps.style.setProperty("--p",p.toFixed(3));
 items.forEach(li=>li.classList.toggle("lit",li.getBoundingClientRect().top+10<at));
}
addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(fill)}},{passive:true});
fill();
})();
