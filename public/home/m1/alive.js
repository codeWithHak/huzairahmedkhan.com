/* Small responses: buttons lean toward the mouse. */
(function(){
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const fine=matchMedia("(hover: hover) and (pointer: fine)").matches;
if(fine)document.querySelectorAll(".btn").forEach(b=>{
 b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();
  b.style.translate=((e.clientX-r.left-r.width/2)*.09).toFixed(1)+"px "+((e.clientY-r.top-r.height/2)*.2).toFixed(1)+"px"});
 b.addEventListener("pointerleave",()=>{b.style.translate=""});
});
})();
