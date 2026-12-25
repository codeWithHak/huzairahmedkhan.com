/* First screen: someone asks Claude or ChatGPT, and the visitor's product answers with its own screen.
   Three products take turns: a delivery map, a sales chart and a booking calendar. */
(function(){
const root=document.querySelector(".show");if(!root)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const reply=root.querySelector(".show-say p"),ask=root.querySelector(".show-ask span"),stage=root.querySelector(".show-stage"),tabs=[...root.querySelectorAll(".show-in button")];
const div=(cls,text,tag)=>{const n=document.createElement(tag||"div");n.className=cls;if(text!=null)n.textContent=text;return n};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
let run=0;                                    /* a new number cancels whatever was playing */
const wait=(ms,id)=>new Promise(r=>setTimeout(()=>{if(id===run)r()},ms));
function over(ms,id,fn){if(reduce)return fn(1);const t0=performance.now();(function f(n){if(id!==run)return;const p=Math.min(1,(n-t0)/ms);fn(p);if(p<1)requestAnimationFrame(f)})(t0)}

/* the big number, a line under it, and the tag that says whose screen this is */
function info(big,sub){const w=div("info"),b=div("big",big),t=div("say",sub);w.append(b,t);return{w,b,t}}

/* a delivery, live on a 3D city map */
function map(W,H,id){
 const city=cityMap(W,H),o=info("14 min","until it's at your door"),rail=div("rail"),fill=div("","","i");rail.append(fill);o.w.append(rail);
 let p=0,lx=0,ly=0,tx=0,ty=0;
 const move=e=>{const r=stage.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*2-1;ty=(e.clientY-r.top)/r.height*2-1};
 city.el.addEventListener("pointermove",move);city.el.addEventListener("pointerleave",()=>{tx=ty=0});
 const show=v=>{p=v;const m=Math.ceil(14*(1-v));o.b.textContent=v>.985?"It's here":m+" min";o.t.textContent=v>.985?"at your front door":"until it's at your door";fill.style.transform="scaleX("+v+")"};
 return[[city.el,o.w],()=>{
  if(reduce){show(.7);city.draw(.7,0,0,0);return}
  const t0=performance.now();
  (function f(n){if(id!==run)return;requestAnimationFrame(f);if(!seen)return;
   const t=Math.max(0,n-t0);show(.08+.92*ease(Math.min(1,t/6400)));lx+=(tx-lx)*.06;ly+=(ty-ly)*.06;city.draw(p,t,lx,ly)})(t0)}];
}
/* a week of sales next to the week before; touch a day to read it */
function chart(W,H,id){
 const v=[5200,6100,4900,7400,8300,9600,6700],was=[4700,5000,5200,6000,6900,7700,5300],days=W<520?["M","T","W","T","F","S","S"]:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],long=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],add=a=>a.reduce((x,y)=>x+y,0),sum=add(v);
 const box=div("bars"),o=info("$0",""),money=x=>"$"+Math.round(x).toLocaleString("en-US");
 const than=(a,b)=>{const c=Math.round((a/b-1)*100);return Math.abs(c)+"% "+(c<0?"less":"more")+" than last week"};
 const all=()=>{o.b.textContent=money(sum);o.t.textContent=than(sum,add(was))};
 v.forEach((x,i)=>{const b=div("bar"+(x===9600?" best":""),null,"button"),c=div("col",null,"span"),f=div("fill",null,"i"),g=div("was",null,"i");b.type="button";b.setAttribute("aria-label",long[i]+", "+money(x));
  f.style.setProperty("--h",x/9600);g.style.setProperty("--h",was[i]/9600);f.style.transitionDelay=g.style.transitionDelay=i*70+"ms";c.append(g,f);b.append(c,div("",days[i],"small"));
  const on=()=>{if(box.classList.contains("up")){o.b.textContent=money(x);o.t.textContent=long[i]+", "+than(x,was[i]);box.querySelectorAll(".pick").forEach(n=>n.classList.remove("pick"));b.classList.add("pick")}};
  b.addEventListener("pointerenter",on);b.addEventListener("click",on);b.addEventListener("focus",on);box.append(b)});
 box.addEventListener("pointerleave",()=>{all();box.querySelectorAll(".pick").forEach(n=>n.classList.remove("pick"))});
 all();o.b.textContent="$0";
 return[[box,o.w],()=>{requestAnimationFrame(()=>box.classList.add("up"));over(1500,id,p=>{if(!box.querySelector(".pick"))o.b.textContent=money(sum*(1-Math.pow(1-p,3)))})}];
}
/* a calendar; any free slot can be booked */
function calendar(W,H,id){
 const box=div("cal"),o=info("Friday","2 free times"),free=["0-2","1-0","2-3","3-1","4-0","4-2"],names=["Mon","Tue","Wed","Thu","Fri"],long=["Monday","Tuesday","Wednesday","Thursday","Friday"],hours=["9:00","11:00","2:00","4:00"];
 const book=(b,x,y)=>{box.querySelectorAll(".booked").forEach(n=>n.classList.remove("booked"));b.classList.add("booked");o.b.textContent=names[x]+" "+hours[y];o.t.textContent="Booked";o.w.classList.add("ok");say("Booked for "+long[x]+" at "+hours[y]+".")};
 let pick;
 names.forEach((n,i)=>box.append(div("day"+(i===4?" on":""),n,"small")));
 for(let y=0;y<4;y++)for(let x=0;x<5;x++){
  const ok=free.includes(x+"-"+y),b=div(ok?"slot-free":"slot-full",ok?hours[y]:null,ok?"button":"i");
  if(ok){b.type="button";b.setAttribute("aria-label","Book "+long[x]+" at "+hours[y]);b.addEventListener("click",()=>book(b,x,y))}
  if(x===4&&y===2)pick=b;box.append(b)}
 return[[box,o.w],async()=>{await wait(reduce?0:2100,id);if(!box.querySelector(".booked"))book(pick,4,2)}];
}
const scenes=[["Where's my order?",map,"It's on the way. Here it is, live."],["How are sales this week?",chart,"A good week. Saturday was best."],["Book me in on Friday",calendar,"Friday has two free times."]];
/* the short answer from Claude or ChatGPT, word by word */
function say(text){reply.replaceChildren(...text.split(" ").flatMap((w,i)=>{const n=div("",w,"span");n.style.animationDelay=i*55+"ms";return i?[" ",n]:[n]}))}
let at=0,app=0,held=false,seen=true;
async function play(first){
 const id=++run,[q,make,line]=scenes[at];
 tabs.forEach((b,i)=>b.setAttribute("aria-pressed",i===app));root.dataset.app=app?"gpt":"claude";
 /* the last answer stays, dimmed, while the next question is typed, so the panel is never empty */
 if(first||reduce)ask.textContent=q;
 else{
  stage.classList.add("old");root.classList.add("think");ask.parentNode.classList.add("typing");ask.textContent="";
  await wait(240,id);
  for(let i=1;i<=q.length;i++){ask.textContent=q.slice(0,i);await wait(34,id)}
  ask.parentNode.classList.remove("typing");
  if(window.wires)window.wires.send(root);
  await wait(520,id);stage.classList.remove("open");await wait(240,id);
 }
 stage.classList.remove("old");say(line);
 const W=stage.clientWidth,H=stage.clientHeight,[nodes,go]=make(W,H,id);
 stage.replaceChildren(...nodes);void stage.offsetWidth;stage.classList.add("open");
 root.classList.remove("hit","think");void root.offsetWidth;root.classList.add("hit");go();
 if(reduce)return;
 do{await wait(at?6200:8600,id)}while(held||!seen||document.hidden);
 at=(at+1)%scenes.length;app=1-app;play();
}
tabs.forEach((b,i)=>b.addEventListener("click",()=>{app=i;play()}));
stage.addEventListener("pointerenter",()=>{held=true});stage.addEventListener("pointerleave",()=>{held=false});
new IntersectionObserver(([e])=>{seen=e.isIntersecting}).observe(root);
let w0=innerWidth,t;addEventListener("resize",()=>{if(innerWidth===w0)return;w0=innerWidth;clearTimeout(t);t=setTimeout(()=>play(true),200)});
play(true);
})();
