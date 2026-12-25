/* The living background: wires that leave one booking button, run down the edge of the page
   and plug into the next one. Signals travel along them, and they move when touched.
   One canvas, two screens tall, that follows the scroll. No libraries. */
(function(){
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const $=s=>document.querySelector(s), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
const cv=document.createElement("canvas"),ctx=cv.getContext("2d");
if(!ctx)return;
cv.className="wires";cv.setAttribute("aria-hidden","true");document.body.append(cv);
const STEP=12,LIME="191,230,0",INK="242,244,236";
let W=0,H=0,VH=0,docH=0,top=-1,phone=false,wires=[],raf=0,last=0,clock=0;

/* ---------- layout: every stop is something real on the page ---------- */
const box=el=>{const r=el.getBoundingClientRect();return{el,l:r.left,r:r.right,y:r.top+scrollY+r.height/2,h:r.height}};
function stops(){
 const demo=innerWidth>900?($(".bm-stage")||$("[data-x=beam]")):$(".sy-ans");
 return [$(".cap-nav"),$(".hero .btn.pri"),$(".show"),$(".slot-cta .btn"),demo,$(".start .btn"),$(".close .btn.pri")].filter(Boolean).map(box);
}
function bez(out,p0,p1,p2,p3){
 const n=Math.max(6,Math.round((Math.abs(p3[0]-p0[0])+Math.abs(p3[1]-p0[1]))/STEP));
 for(let i=out.length?1:0;i<=n;i++){const t=i/n,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;
  out.push([a*p0[0]+b*p1[0]+c*p2[0]+d*p3[0],a*p0[1]+b*p1[1]+c*p2[1]+d*p3[1]])}
}
function wire(side,k,n,a,b){
 const f=n>1?k/(n-1):0;                       /* 0 is the outermost wire */
 const hero=a.first||false,wrapL=Math.max(20,(W-1124)/2);
 const inner=phone?(hero?34:15):(hero?Math.max(wrapL,W*.17):wrapL-26),outer=phone?4:14;
 const lane=lerp(outer,Math.max(outer+8,inner),f);
 const X=x=>side<0?x:W-x, ax=side<0?a.l:W-a.r, pts=[];
 const fan=(h,g)=>Math.min(h*.36,g*n)/n;
 const y0=a.y+fan(a.h,3)*(k+.5), span=b?b.y-y0:docH-y0;
 const r=clamp(lerp(phone?150:330,phone?90:150,f),20,span*.42);
 bez(pts,[X(ax),y0],[X(lerp(ax,lane,.72)),y0],[X(lane),y0+r*.35],[X(lane),y0+r]);
 if(b){
  const bx=side<0?b.l:W-b.r, y1=b.y-fan(b.h,3)*(k+.5);
  const e=pts[pts.length-1],yEnd=y1-r;
  bez(pts,e,[e[0],lerp(e[1],yEnd,.33)],[e[0],lerp(e[1],yEnd,.66)],[e[0],yEnd]);
  bez(pts,[X(lane),yEnd],[X(lane),y1-r*.35],[X(lerp(bx,lane,.72)),y1],[X(bx),y1]);
 }else{const e=pts[pts.length-1];bez(pts,e,[e[0],lerp(e[1],docH,.33)],[e[0],lerp(e[1],docH,.66)],[e[0],docH])}
 const N=pts.length,x=new Float32Array(N),y=new Float32Array(N),nx=new Float32Array(N),ny=new Float32Array(N),w=new Float32Array(N),s=new Float32Array(N);
 for(let i=0;i<N;i++){
  const p=pts[Math.max(0,i-1)],q=pts[Math.min(N-1,i+1)],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1;
  x[i]=pts[i][0];y[i]=pts[i][1];nx[i]=-(q[1]-p[1])/L;ny[i]=(q[0]-p[0])/L;
  if(i)s[i]=s[i-1]+Math.hypot(x[i]-x[i-1],y[i]-y[i-1]);
 }
 const T=s[N-1];
 for(let i=0;i<N;i++)w[i]=Math.min(1,s[i]/170)*(b?Math.min(1,(T-s[i])/170):1);
 return{x,y,nx,ny,w,s,N,T,k,side,to:b?b.el:null,next:null,dx:new Float32Array(N),dy:new Float32Array(N),
  ph:Math.random()*6.28,lime:k%3!==1,sig:[],wait:Math.random()*2.5,e:0,es:0,amp:(phone?3:lerp(5,13,f))};
}
function layout(){
 W=document.documentElement.clientWidth;VH=innerHeight;docH=document.documentElement.scrollHeight;phone=W<=700;
 const st=stops();if(st.length<2)return;st[0].first=true;
 const old=wires;wires=[];
 const n=phone?4:W<1100?6:9;
 for(const side of[-1,1]){
  /* a stop far from this edge would drag its wires across the text, so the other side takes it */
  const mine=st.filter(b=>{const c=(b.l+b.r)/2;return Math.abs(c-W/2)<W*.12||(c<W/2)===(side<0)});
  for(let k=0;k<n;k++){let prev=null;
   mine.forEach((a,i)=>{const w=wire(side,k,n,a,mine[i+1]);if(prev)prev.next=w;prev=w;wires.push(w)})}
 }
 if(old.length===wires.length)wires.forEach((w,i)=>{w.sig=old[i].sig;w.wait=old[i].wait;w.ph=old[i].ph});
 else wires.forEach(w=>{if(Math.random()<.5)w.sig.push({s:Math.random()*w.T,v:1})});
 const dpr=Math.min(devicePixelRatio||1,2);H=Math.min(docH,Math.round(VH*2));
 cv.width=W*dpr;cv.height=H*dpr;cv.style.width=W+"px";cv.style.height=H+"px";ctx.setTransform(dpr,0,0,dpr,0,0);
 top=-1;place();draw(0);
}
function place(){
 const y=scrollY;
 if(top<0||y<top+VH*.12&&top>0||y+VH>top+H-VH*.12&&top<docH-H){
  top=Math.round(clamp(y-VH*.5,0,docH-H));cv.style.transform="translate3d(0,"+top+"px,0)";
 }
}

/* ---------- touch ---------- */
const ptr={x:-999,y:-999,px:-999,py:-999,on:0,v:0};
function move(x,y){const t=y+scrollY;ptr.v=Math.min(60,ptr.v+Math.hypot(x-ptr.x,t-ptr.y)*(ptr.on>.1?1:0));ptr.x=x;ptr.y=t;ptr.want=1}
addEventListener("pointermove",e=>{if(e.pointerType!=="touch")move(e.clientX,e.clientY)},{passive:true});
addEventListener("touchmove",e=>move(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
document.addEventListener("pointerleave",()=>{ptr.want=0});
addEventListener("touchend",()=>{ptr.want=0},{passive:true});
addEventListener("pointerdown",e=>{
 const y=e.clientY+scrollY;move(e.clientX,e.clientY);if(reduce)return;
 /* a press sends a signal down the nearest wires */
 wires.map(w=>{let b=1e9,at=0;for(let i=0;i<w.N;i+=2){const d=Math.hypot(w.x[i]-e.clientX,w.y[i]-y);if(d<b){b=d;at=i}}return{w,b,at}})
  .sort((a,b)=>a.b-b.b).slice(0,phone?3:4).forEach(({w,at})=>{w.sig.push({s:w.s[at],v:1.7});w.e=9;w.es=w.s[at]});
},{passive:true});
let hot=null;
document.querySelectorAll(".btn").forEach(b=>{b.addEventListener("pointerenter",()=>{hot=b});b.addEventListener("pointerleave",()=>{hot=null})});
let sy=scrollY,sv=0;

/* ---------- drawing ---------- */
const hitAt=new WeakMap();
function hit(el){
 const t=performance.now();if(t-(hitAt.get(el)||0)<2600)return;hitAt.set(el,t);
 el.classList.remove("hit");void el.offsetWidth;el.classList.add("hit");
}
function path(w,a,b){ctx.beginPath();ctx.moveTo(w.dx[a],w.dy[a]);for(let i=a+1;i<=b;i++)ctx.lineTo(w.dx[i],w.dy[i]);ctx.stroke()}
function draw(dt){
 clock+=dt;const t=clock;
 const v=(scrollY-sy);sy=scrollY;sv=lerp(sv,Math.min(60,Math.abs(v)),.12);
 ptr.on=lerp(ptr.on,ptr.want?1:0,.08);ptr.v*=.86;ptr.px=lerp(ptr.px,ptr.x,.25);ptr.py=lerp(ptr.py,ptr.y,.25);
 ctx.clearRect(0,0,W,H);ctx.lineCap="round";ctx.lineJoin="round";
 const lo=top-40,hi=top+H+40,near=[];
 for(const w of wires){
  if(w.y[w.N-1]<lo||w.y[0]>hi)continue;
  let a=0,b=w.N-1;while(a<b&&w.y[a+1]<lo)a++;while(b>a&&w.y[b-1]>hi)b--;
  const amp=w.amp*(1+sv*.05),e=w.e;let best=1e9,bi=a;
  for(let i=a;i<=b;i++){
   const s=w.s[i];
   let d=(Math.sin(s*.0052+t*.55+w.ph)+.55*Math.sin(s*.0117-t*.83+w.ph*1.7))*amp;
   if(e>.05){const q=(s-w.es)/190;d+=e*Math.sin(s*.043+w.ph)*Math.cos(t*27)*Math.exp(-q*q)}
   let X=w.x[i]+w.nx[i]*d*w.w[i],Y=w.y[i]+w.ny[i]*d*w.w[i];
   if(ptr.on>.02){
    const gx=X-ptr.px,gy=Y-ptr.py,g=gx*gx+gy*gy;if(g<best){best=g;bi=i}
    if(g<48400){const f=Math.exp(-g/9000)*20*ptr.on*w.w[i],L=Math.sqrt(g)||1;X+=gx/L*f;Y+=gy/L*f}
   }
   w.dx[i]=X;w.dy[i]=Y-top;
  }
  if(best<900&&ptr.v>4&&w.e<3){w.e=Math.min(11,ptr.v*.35);w.es=w.s[bi]}
  w.e*=Math.exp(-dt*2.1);
  const live=hot&&w.to===hot;w.glow=lerp(w.glow||0,live?1:0,.09);
  ctx.lineWidth=1.25;
  ctx.strokeStyle=w.lime?`rgba(${LIME},${.2+w.glow*.5})`:`rgba(${INK},${.13+w.glow*.2})`;
  path(w,a,b);
  if(best<78000)near.push([w,a,b]);
  /* signals */
  if(!reduce){
   w.wait-=dt*(live?5:1);
   if(w.wait<=0&&w.sig.length<(live?3:1)){w.sig.push({s:0,v:1});w.wait=2+Math.random()*(phone?3.5:5)}
   for(const g of w.sig){
    g.s+=dt*(phone?230:310)*g.v*(live?2.4:1)*(1+sv*.05);
    let j=a;while(j<b&&w.s[j]<g.s)j++;
    const tail=phone?8:13;
    if(w.s[a]<=g.s&&j<=b){
     for(let m=0;m<tail;m++){const i=j-m;if(i<=a)break;const q=1-m/tail;
      ctx.strokeStyle=`rgba(${LIME},${q*q})`;ctx.lineWidth=1.2+q*1.4;
      ctx.beginPath();ctx.moveTo(w.dx[i],w.dy[i]);ctx.lineTo(w.dx[i-1],w.dy[i-1]);ctx.stroke()}
     ctx.fillStyle="#F4FFD0";ctx.beginPath();ctx.arc(w.dx[j],w.dy[j],2.4,0,6.3);ctx.fill();
    }
    if(g.s>=w.T){g.gone=1;if(w.to){hit(w.to);if(w.next&&w.next.sig.length<2)w.next.sig.push({s:0,v:1})}}
   }
   if(w.sig.some(g=>g.gone))w.sig=w.sig.filter(g=>!g.gone);
  }
 }
 /* wires light up around the pointer */
 if(near.length&&ptr.on>.02){
  const g=ctx.createRadialGradient(ptr.px,ptr.py-top,0,ptr.px,ptr.py-top,260);
  g.addColorStop(0,`rgba(${LIME},${.85*ptr.on})`);g.addColorStop(1,`rgba(${LIME},0)`);
  ctx.strokeStyle=g;ctx.lineWidth=1.5;near.forEach(q=>path(...q));
 }
}
function tick(now){
 raf=requestAnimationFrame(tick);
 const dt=Math.min(.05,(now-last)/1000||0);last=now;place();draw(dt);
}
const start=()=>{if(!raf&&!reduce){last=performance.now();raf=requestAnimationFrame(tick)}};
const stop=()=>{cancelAnimationFrame(raf);raf=0};
document.addEventListener("visibilitychange",()=>document.hidden?stop():start());
if(reduce)addEventListener("scroll",()=>{place();draw(0)},{passive:true});
let timer;const again=()=>{clearTimeout(timer);timer=setTimeout(layout,120)};
new ResizeObserver(again).observe(document.body);addEventListener("resize",again);
/* the first screen sends its question through the wires */
window.wires={send(el){if(!reduce)wires.forEach(w=>{if(w.to===el)w.sig.push({s:Math.max(0,w.T-420),v:1.8})})}};
document.fonts.ready.then(()=>{layout();start()});
})();
