/* First screen: someone asks Claude or ChatGPT, and the visitor's product answers with its own screen.
   Three products take turns: a delivery map, a sales chart and a booking calendar. */
(function(){
const root=document.querySelector(".show");if(!root)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const ask=root.querySelector(".show-ask span"),stage=root.querySelector(".show-stage"),tabs=[...root.querySelectorAll(".show-in button")];
const NS="http://www.w3.org/2000/svg";
const svg=(tag,at,kids)=>{const n=document.createElementNS(NS,tag);for(const k in at)n.setAttribute(k,at[k]);(kids||[]).forEach(c=>n.append(c));return n};
const div=(cls,text,tag)=>{const n=document.createElement(tag||"div");n.className=cls;if(text!=null)n.textContent=text;return n};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
let run=0;                                    /* a new number cancels whatever was playing */
const wait=(ms,id)=>new Promise(r=>setTimeout(()=>{if(id===run)r()},ms));
function over(ms,id,fn){if(reduce)return fn(1);const t0=performance.now();(function f(n){if(id!==run)return;const p=Math.min(1,(n-t0)/ms);fn(p);if(p<1)requestAnimationFrame(f)})(t0)}

/* a delivery on a city map */
function map(W,H,id){
 const c=W<520?62:78,g=svg("g",{transform:`translate(${W/2} ${H/2}) rotate(-13)`}),n=Math.ceil(W/c/2)+3,m=Math.ceil(H/c/2)+3;
 for(let i=-n;i<n;i++)for(let j=-m;j<m;j++){
  const park=(i===-1&&j===0)||(i===3&&j===-2)||(i===-4&&j===1),h=((i*7+j*13)%5+5)%5;
  if(h===4&&!park){g.append(svg("rect",{x:i*c+5,y:j*c+5,width:c/2-8,height:c-10,rx:7,class:"m-block"}),svg("rect",{x:i*c+c/2+3,y:j*c+5,width:c/2-8,height:c-10,rx:7,class:"m-block"}))}
  else g.append(svg("rect",{x:i*c+5,y:j*c+5,width:c-10,height:c-10,rx:7,class:park?"m-park":"m-block"}));
 }
 const pts=W<520?[[-2,1],[-1,1],[-1,0],[1,0],[1,1],[2,1]]:[[-4,1],[-2,1],[-2,-1],[1,-1],[1,1],[3,1],[3,0],[4,0]];
 let d="M"+pts[0].map(v=>v*c);
 for(let i=1;i<pts.length;i++){const p=pts[i],a=pts[i-1],b=pts[i+1],r=16;
  if(!b){d+="L"+p.map(v=>v*c);break}
  const u=[Math.sign(p[0]-a[0]),Math.sign(p[1]-a[1])],w=[Math.sign(b[0]-p[0]),Math.sign(b[1]-p[1])];
  d+=`L${p[0]*c-u[0]*r},${p[1]*c-u[1]*r}Q${p[0]*c},${p[1]*c} ${p[0]*c+w[0]*r},${p[1]*c+w[1]*r}`}
 const rest=svg("path",{d,class:"m-rest"}),done=svg("path",{d,class:"m-done"}),end=pts[pts.length-1];
 const home=svg("g",{transform:`translate(${end[0]*c} ${end[1]*c}) rotate(13)`,class:"m-home"},[svg("circle",{r:17}),svg("path",{d:"M-7 1 0-6 7 1V7H-7Z"})]);
 const van=svg("g",{class:"m-van"},[svg("circle",{r:20,class:"m-ring"}),svg("circle",{r:9})]);
 g.append(rest,done,home,van);
 const s=svg("svg",{width:W,height:H,"aria-hidden":"true"},[g]);
 const big=div("big","14 min"),out=[s,big];
 return[out,()=>{const L=done.getTotalLength();done.style.strokeDasharray=L;
  over(4600,id,p=>{const e=.12+.76*ease(p),q=done.getPointAtLength(L*e);done.style.strokeDashoffset=L*(1-e);van.setAttribute("transform",`translate(${q.x} ${q.y})`);big.textContent=Math.round(14-11*ease(p))+" min"})}];
}
/* a week of sales; touch a day to read it */
function chart(W,H,id){
 const v=[5200,6100,4900,7400,8300,9600,6700],days="MTWTFSS",sum=48200,box=div("bars"),big=div("big","$0");
 const money=x=>"$"+Math.round(x).toLocaleString("en-US");
 v.forEach((x,i)=>{const b=div("bar",null,"button"),f=div("fill",null,"i");b.type="button";b.setAttribute("aria-label",money(x));f.style.setProperty("--h",x/9600);f.style.transitionDelay=i*70+"ms";b.append(f,div("",days[i],"small"));
  const on=()=>{if(box.classList.contains("up")){big.textContent=money(x);box.querySelectorAll(".pick").forEach(n=>n.classList.remove("pick"));b.classList.add("pick")}};
  b.addEventListener("pointerenter",on);b.addEventListener("click",on);box.append(b)});
 box.addEventListener("pointerleave",()=>{big.textContent=money(sum);box.querySelectorAll(".pick").forEach(n=>n.classList.remove("pick"))});
 return[[big,box],()=>{requestAnimationFrame(()=>box.classList.add("up"));over(1500,id,p=>{if(!box.querySelector(".pick"))big.textContent=money(sum*(1-Math.pow(1-p,3)))})}];
}
/* a calendar; any free slot can be booked */
function calendar(W,H,id){
 const box=div("cal"),big=div("big","Friday"),free=["0-2","1-0","2-3","3-1","4-0","4-2"],names=["Mon","Tue","Wed","Thu","Fri"],long=["Monday","Tuesday","Wednesday","Thursday","Friday"],hours=["9:00","11:00","2:00","4:00"];
 const book=(b,x,y)=>{box.querySelectorAll(".booked").forEach(n=>n.classList.remove("booked"));b.classList.add("booked");big.textContent=long[x]+" "+hours[y]};
 let pick;
 names.forEach(n=>box.append(div("day",n,"small")));
 for(let y=0;y<4;y++)for(let x=0;x<5;x++){
  const ok=free.includes(x+"-"+y),b=div(ok?"slot-free":"slot-full",ok?hours[y]:null,ok?"button":"i");
  if(ok){b.type="button";b.addEventListener("click",()=>book(b,x,y))}
  if(x===4&&y===2)pick=b;box.append(b)}
 return[[big,box],async()=>{await wait(reduce?0:1300,id);if(!box.querySelector(".booked"))book(pick,4,2)}];
}
const scenes=[["Where's my order?",map],["How are sales this week?",chart],["Book me in on Friday",calendar]];
let at=0,app=0,held=false,seen=true;
async function play(first){
 const id=++run,[q,make]=scenes[at];
 tabs.forEach((b,i)=>b.setAttribute("aria-pressed",i===app));
 /* the last answer stays, dimmed, while the next question is typed, so the panel is never empty */
 if(first||reduce)ask.textContent=q;
 else{
  stage.classList.add("old");ask.parentNode.classList.add("typing");ask.textContent="";
  await wait(240,id);
  for(let i=1;i<=q.length;i++){ask.textContent=q.slice(0,i);await wait(34,id)}
  ask.parentNode.classList.remove("typing");
  if(window.wires)window.wires.send(root);
  await wait(520,id);stage.classList.remove("open");await wait(240,id);
 }
 stage.classList.remove("old");
 const W=stage.clientWidth,H=stage.clientHeight,[nodes,go]=make(W,H,id);
 stage.replaceChildren(...nodes);void stage.offsetWidth;stage.classList.add("open");
 root.classList.remove("hit");void root.offsetWidth;root.classList.add("hit");go();
 if(reduce)return;
 do{await wait(6200,id)}while(held||!seen||document.hidden);
 at=(at+1)%scenes.length;app=1-app;play();
}
tabs.forEach((b,i)=>b.addEventListener("click",()=>{app=i;at=(at+1)%scenes.length;play()}));
stage.addEventListener("pointerenter",()=>{held=true});stage.addEventListener("pointerleave",()=>{held=false});
new IntersectionObserver(([e])=>{seen=e.isIntersecting}).observe(root);
let w0=innerWidth,t;addEventListener("resize",()=>{if(innerWidth===w0)return;w0=innerWidth;clearTimeout(t);t=setTimeout(()=>play(true),200)});
play(true);
})();
