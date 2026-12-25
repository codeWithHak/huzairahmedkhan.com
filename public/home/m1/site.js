/* Page behaviour: headline reveal, scroll reveal, phone bar, globe video, demo loading. */
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* split headings into words for the reveal */
$$("[data-words]").forEach(h=>{
 let n=0;
 const walk=node=>[...node.childNodes].forEach(c=>{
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
[$(".hero"),$(".slot-cta"),$("[data-x=story]"),$(".start"),$(".close"),$(".foot")].forEach(s=>bar.observe(s));

/* one booking button at a time on the first screen */
new IntersectionObserver(([e])=>document.documentElement.classList.toggle("at-top",e.isIntersecting)).observe($(".hero .ctas"));

/* the globe loads and plays only when it is close to the screen */
const clips=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.play().catch(()=>{});else e.target.pause()}),{rootMargin:"200px 0px"});
if(!reduce)$$("[data-play]").forEach(v=>clips.observe(v));

/* the animated diagram is the heaviest script: wide screens only, as the visitor approaches it.
   Phones and tablets get the chat in story.js. */
const wide=matchMedia("(min-width: 901px)");
const near=new IntersectionObserver(([e])=>{
 if(!e.isIntersecting||!wide.matches)return;
 near.disconnect();const s=document.createElement("script");s.src="/home/m1/beam.js";document.body.append(s);
},{rootMargin:"900px 0px"});
near.observe($("#demo"));
wide.addEventListener("change",()=>{near.unobserve($("#demo"));near.observe($("#demo"))});
})();
