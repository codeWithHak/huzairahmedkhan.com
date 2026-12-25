/* Page behaviour: headline reveal, scroll reveal, phone bar. */
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* split headings into words for the reveal */
$$("[data-words]").forEach(h=>{
 let n=0;
 const walk=node=>[...node.childNodes].forEach(c=>{
  /* a part that must stay whole (the visitor can type in it) is revealed as one word */
  if(c.nodeType===1&&c.hasAttribute("data-whole")){const s=document.createElement("span");s.className="w";s.style.setProperty("--d",(n++*55)+"ms");c.replaceWith(s);s.append(c);return}
  if(c.nodeType===1)return walk(c);
  if(c.nodeType!==3)return;
  const f=document.createDocumentFragment();
  c.textContent.split(/(\s+)/).forEach(w=>{
   if(!w)return;
   if(/^\s+$/.test(w)){f.append(w);return}
   const s=document.createElement("span");s.className="w";s.textContent=w;s.style.setProperty("--d",(n++*55)+"ms");f.append(s);
  });
  c.replaceWith(f);
 });
 walk(h);
});

const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");seen.unobserve(e.target)}}),{threshold:.12,rootMargin:"0px 0px -6% 0px"});
$$(".rv,[data-words]").forEach(el=>reduce?el.classList.add("in"):seen.observe(el));

/* phone bar appears once the hero is gone, and steps aside wherever the page has its own booking button */
const mbar=$(".mbar"),state=new Map();
const bar=new IntersectionObserver(es=>{es.forEach(e=>state.set(e.target,e.isIntersecting));mbar.classList.toggle("show",![...state.values()].some(Boolean))});
/* the fade behind the bar is light while the light section is under it */
new IntersectionObserver(es=>es.forEach(e=>mbar.classList.toggle("on-light",e.isIntersecting)),{rootMargin:"-88% 0px 0px 0px"}).observe($("#proof"));
[$(".hero"),$(".slot-cta"),$("#find"),$(".start"),$(".close"),$(".foot")].forEach(s=>bar.observe(s));

/* one booking button at a time on the first screen */
new IntersectionObserver(([e])=>document.documentElement.classList.toggle("at-top",e.isIntersecting)).observe($(".hero .ctas"));

})();
