(function(){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);e.target.classList.add("in")}}),{threshold:.2,rootMargin:"0px 0px -10% 0px"});
 document.querySelectorAll("[data-in]").forEach(e=>io.observe(e));
 const b=document.getElementById("copy"),t=document.getElementById("ptext");
 b.addEventListener("click",async()=>{
  try{await navigator.clipboard.writeText(t.textContent);b.textContent="Copied"}
  catch(e){const r=document.createRange();r.selectNodeContents(t);const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent="Selected"}
  setTimeout(()=>b.textContent="Copy",2000)});
})();
/* the sum: customers needed in one year */
(function(){
 const g=i=>document.getElementById(i),a=g("c1"),m=g("c2"),p=g("c3"),o=g("c4"),s=g("c5");if(!a)return;
 const one=s.firstElementChild.outerHTML;
 function sum(){
  const price=+p.value;
  if(!(price>0)||a.value===""||m.value===""||+a.value<0||+m.value<0){o.textContent="Fill in all three";s.innerHTML="";return}
  const n=Math.max(0,Math.ceil((+a.value+12*+m.value)/(12*price)-1e-9));
  o.textContent=n.toLocaleString("en-US")+(n===1?" customer":" customers");
  s.classList.toggle("many",n>16);s.innerHTML=one.repeat(Math.min(n,40))+(n>40?'<span>+ '+(n-40).toLocaleString("en-US")+'</span>':'')}
 [a,m,p].forEach(e=>e.addEventListener("input",sum));sum();
})();
