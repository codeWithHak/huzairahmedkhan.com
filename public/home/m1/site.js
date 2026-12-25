/* Page behaviour: headline reveal, scroll reveal, booking sheet, globe video, demo loading. */
(function(){
// Paste a Cal.com or Calendly link here and every "Book" button opens it instead of the form.
const BOOKING_URL="";
const WA_NUM="923313391666";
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

/* phone bar appears once the hero is gone, and steps aside for the closing section */
const mbar=$(".mbar"),state=new Map();
const bar=new IntersectionObserver(es=>{es.forEach(e=>state.set(e.target,e.isIntersecting));mbar.classList.toggle("show",![...state.values()].some(Boolean))});
[$(".hero"),$(".close")].forEach(s=>bar.observe(s));

/* the globe loads and plays only when it is close to the screen */
const clips=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.play().catch(()=>{});else e.target.pause()}),{rootMargin:"200px 0px"});
if(!reduce)$$("[data-play]").forEach(v=>clips.observe(v));

/* the demo is the heaviest script, so it loads as the visitor approaches it */
const demo=$("#demo"),near=new IntersectionObserver(([e])=>{
 if(!e.isIntersecting)return;
 near.disconnect();const s=document.createElement("script");s.src="/home/m1/beam.js";document.body.append(s);
},{rootMargin:"900px 0px"});
near.observe(demo);

/* booking */
if(BOOKING_URL){$$("[data-book]").forEach(a=>{a.href=BOOKING_URL;a.target="_blank";a.rel="noopener"});return}
document.body.insertAdjacentHTML("beforeend",`<div class="sheet-bg" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><form class="sheet" id="bookf">
 <h3 id="sh-t">Book a free 30-minute call</h3><p>This opens WhatsApp with your message ready to send. I reply with times that suit you.</p>
 <label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name">
 <label for="f-prod">Your product's website</label><input id="f-prod" name="product" inputmode="url" autocomplete="url">
 <label for="f-day">Best day for a call</label><input id="f-day" name="day" placeholder="For example, Tuesday afternoon">
 <div class="row2"><button type="button" class="btn sec" data-close>Cancel</button><a class="btn pri" id="f-go" target="_blank" rel="noopener">Open WhatsApp</a></div>
</form></div>`);
const bg=$("#sheet"),f=$("#bookf"),go=$("#f-go");let last;
const link=()=>{const d=new FormData(f),v=k=>(d.get(k)||"").trim();
 const msg=["Hi Huzair, I'd like to book a 30-minute call about an MCP App for our product.",v("name")&&"Name: "+v("name"),v("product")&&"Product: "+v("product"),v("day")&&"Best day: "+v("day")].filter(Boolean).join("\n");
 go.href="https://wa.me/"+WA_NUM+"?text="+encodeURIComponent(msg)};
const open=()=>{last=document.activeElement;link();bg.classList.add("open");setTimeout(()=>$("#f-name").focus(),60)};
const close=()=>{bg.classList.remove("open");last&&last.focus()};
document.addEventListener("click",e=>{if(e.target.closest("[data-book]")){e.preventDefault();open()}});
f.addEventListener("input",link);
f.addEventListener("submit",e=>{e.preventDefault();go.click()});
go.addEventListener("click",()=>setTimeout(close,0));
bg.addEventListener("click",e=>{if(e.target===bg||e.target.closest("[data-close]"))close()});
document.addEventListener("keydown",e=>{
 if(!bg.classList.contains("open"))return;
 if(e.key==="Escape")return close();
 if(e.key!=="Tab")return;
 const els=$$("input,button,a",f),a=els[0],z=els[els.length-1];
 if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}
 else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}
});
})();
