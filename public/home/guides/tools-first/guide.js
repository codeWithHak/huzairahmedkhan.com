(function(){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.classList.add("in")}}),{threshold:.2,rootMargin:"0px 0px -10% 0px"});
 document.querySelectorAll("[data-in]").forEach(e=>io.observe(e));
 const b=document.getElementById("copy"),t=document.getElementById("ptext");
 b.addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(t.textContent);b.textContent="Copied"}
  catch(e){const r=document.createRange();r.selectNodeContents(t);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Selected"}
  setTimeout(()=>b.textContent="Copy",2000)});
})();
