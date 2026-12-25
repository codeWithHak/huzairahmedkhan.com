/* The plug ride: the visitor's product (the plug) travels sideways along the ten days and plugs into Claude and ChatGPT.
   The section stays in place and the normal page scroll moves it, on every screen size.
   Only when the visitor has turned motion off does it become a row to swipe.
   Everything is worked out from one number, X: how far along the world the plug's centre has come. */
(function(){
const ride=document.querySelector(".ride");if(!ride)return;
const $=s=>ride.querySelector(s),pin=$(".ride-pin"),view=$(".ride-view"),world=$(".ride-world"),svg=$(".ride-svg"),plug=$(".ride-plug"),box=$(".ride-box"),tag=$(".ride-tag"),title=$("h2");
const stops=[...ride.querySelectorAll(".ride-stops li")],dots=[...ride.querySelectorAll(".ride-dot")],nav=[...ride.querySelectorAll(".ride-nav button")];
const reduce=matchMedia("(prefers-reduced-motion: reduce)");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
/* measured on route-plug.webp: where the cord leaves, how long the body and the prongs are, how the plug leans */
const CORD=[.403,.805],BODY=.457,FULL=.671,HALF=.26,LEAN=75.7,MID=.3;
const GAP=4;
/* after launch the wire climbs like a stock line: how far along, how high */
const CLIMB=[[.2,0],[.3,.24],[.37,.13],[.49,.44],[.57,.31],[.7,.68],[.77,.55],[.91,.9],[.95,.81],[1,1]];
const NS="http://www.w3.org/2000/svg",crowd=$(".crowd"),area=$(".area"),tip=$(".tip"),clip=$("#growclip rect");
let g=null,pinned=false,small=false,cur=0,goal=0,raf=0,W=0;

const hill=(x,x0,y0,x1,y1)=>y0+(y1-y0)*(1-Math.cos(Math.PI*clamp((x-x0)/(x1-x0),0,1)))/2;
function height(x){
 const n=g.n;
 if(x<n[1].x)return hill(x,n[0].x,n[0].y,n[1].x,n[1].y);
 if(x<g.boxR)return hill(x,n[1].x,n[1].y,g.flat,n[2].y);
 const t=(x-g.boxR)/(g.end-g.boxR);
 if(t<.2)return hill(x,g.boxR,n[2].y,g.boxR+(g.end-g.boxR)*.2,g.base);
 let i=0;while(i<CLIMB.length-2&&t>CLIMB[i+1][0])i++;
 const [a,u]=CLIMB[i],[b,v]=CLIMB[i+1];return lerp(g.base,g.top,lerp(u,v,clamp((t-a)/(b-a),0,1)));
}
/* draws a wire and remembers its length at every step, so it can light up to an exact point */
function wire(from,to,name){
 let d="",len=0,px,py;const at=[];
 for(let x=from;;x=Math.min(to,x+GAP)){
  const y=height(x);if(d)len+=Math.hypot(x-px,y-py);
  d+=(d?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);at.push(len);px=x;py=y;
  if(x>=to)break;
 }
 const lit=svg.querySelectorAll("."+name+".lit");
 svg.querySelectorAll("."+name).forEach(p=>p.setAttribute("d",d));
 lit.forEach(p=>{p.style.strokeDasharray=len+" "+(len+40)});
 return x=>{const i=clamp((x-from)/GAP,0,at.length-1),k=Math.floor(i),v=lerp(at[k],at[Math.min(k+1,at.length-1)],i-k);lit.forEach(p=>{p.style.strokeDashoffset=len-v;p.style.opacity=v<1?0:1})};
}
/* the climb: a soft fill, an arrow at the end, and a crowd of customers that gets taller with the line */
function grow(px){
 const from=g.boxR+(g.end-g.boxR)*.2;let d="M"+from+" "+g.base;
 for(let x=from;x<g.end;x+=GAP)d+="L"+x.toFixed(1)+" "+height(x).toFixed(1);
 area.setAttribute("d",d+"L"+g.end+" "+g.top+"V"+g.base+"Z");
 const w=(g.end-g.boxR)*.05,rise=(g.base-g.top)*.19,a=Math.atan2(-rise,w)*180/Math.PI,z=px*.8;
 tip.setAttribute("d","M"+z+" 0L"+(-z*.7)+" "+(-z*.85)+"L"+(-z*.7)+" "+z*.85+"Z");
 tip.setAttribute("transform","translate("+g.end+" "+g.top+") rotate("+a.toFixed(1)+")");
 crowd.textContent="";g.people=[];
 const cw=px*1.45,ch=px*1.5;
 for(let x=g.end-cw*.7;x>from;x-=cw){
  const room=g.base-Math.max(height(x-cw/2),height(x),height(Math.min(g.end,x+cw/2)))-px*.7,c=Math.floor(room/ch);
  if(c<1)break;
  const col=document.createElementNS(NS,"g");
  for(let j=0;j<c;j++){const m=document.createElementNS(NS,"path"),u=px/20;
   m.setAttribute("d","M0-9a4.4 4.4 0 1 0 .01 0ZM-7.5 9.5a7.5 7.5 0 0 1 15 0Z");
   m.setAttribute("transform","translate("+x.toFixed(1)+" "+(g.base-ch*(j+.5)).toFixed(1)+") scale("+u.toFixed(2)+")");
   m.style.transitionDelay=j*45+"ms";col.append(m)}
  crowd.append(col);g.people.push([x,col]);
 }
}
function layout(){
 pinned=!reduce.matches;
 ride.classList.add("on");ride.classList.toggle("pinned",pinned);view.tabIndex=pinned?-1:0;
 ride.classList.toggle("tight",pinned&&pin.offsetHeight<(innerWidth>700?600:720));
 W=view.clientWidth;
 const H=view.clientHeight;
 small=!pinned||W<=900||H<390;ride.classList.toggle("small",small);
 /* small layout: the art shrinks or grows to fit the height that is left above the text */
 const k=pinned?clamp((H-136)/208,.55,1.3):1,pad=title.getBoundingClientRect().left;
 const size=small?175*k:clamp(H*.52,180,330),step=small?clamp(W*.92,300,520):clamp(W*.5,500,780);
 const b=small?146*k:clamp(size*.82,150,260),bw=Math.min(b*1.62,W*.66),off=HALF*size+(small?24:40);
 /* small screens: the wire only dips a little, so all the text can sit below it */
 const hi=small?104*k:Math.max(H*.3,b/2+12),lo=small?hi+34*k:H*.76,x0=pad+size*.36;
 const n=[0,1,2,3].map(i=>({x:x0+step*i,y:i%2?lo:hi}));
 g={n,size,b,boxL:n[2].x-bw/2,boxR:n[2].x+bw/2};
 g.end=n[3].x+(small?Math.min(W*.33,170):130);g.base=n[2].y+b/2-6;g.top=small?16:30;
 g.flat=g.boxL-size*.62;
 g.seat=g.boxL-BODY*size;                       /* where the cord end stops when the plug is in */
 g.x0=n[0].x;g.x1=n[3].x;g.in=g.seat+MID*size;   /* X when the plug goes in */
 g.w=n[3].x+(small?W/2:Math.max(W*.3,260));
 g.max=Math.max(1,g.w-W);
 world.style.width=g.w+"px";svg.setAttribute("width",g.w);svg.setAttribute("height",H);
 g.a=wire(-20,g.boxL+6,"wa");g.c=wire(g.boxR-2,g.end,"wb");grow(small?Math.max(13,17*k):20);
 plug.style.width=size+"px";
 box.style.cssText="--b:"+Math.min(b,bw/1.62)+"px;width:"+bw+"px;height:"+b+"px;left:"+g.boxL+"px;top:"+(n[2].y-b/2)+"px";
 tag.style.left=pad+"px";tag.style.top=(n[0].y-HALF*size-(small?34:44))+"px";
 [n[0],n[1]].forEach((p,i)=>{dots[i].style.left=p.x+"px";dots[i].style.top=p.y+"px"});
 stops.forEach((li,i)=>{
  const up=!small&&i===1;li.classList.toggle("up",!!up);
  /* the text above the dip sits a little left and higher, so the plug never touches it */
  li.style.left=(i?n[i].x-(up?size*.26:0):pad)+"px";li.style.top=(small?lo+off:i>1?n[2].y+b/2+24:n[i].y+(up?-off-size*.28:off))+"px";
 });
 /* swiping: each day in the middle of the screen is the moment the plug gets there */
 g.keys=[[0,g.x0],[clamp(n[1].x-W/2,1,g.max),n[1].x],[clamp(n[2].x-W/2,2,g.max),g.in+4],[g.max,g.x1]];
 ride.style.height=pinned?pin.offsetHeight+(g.x1-g.x0)*(small?.7:.5)+110+"px":"";
 if(pinned)view.scrollLeft=0;else world.style.transform="";
 read();cur=goal;draw();
}
function read(){
 if(pinned){const r=ride.getBoundingClientRect(),run=r.height-pin.offsetHeight-110;const t=clamp((-r.top-30)/run,0,1);
  if(!small){goal=lerp(g.x0,g.x1,t);return}
  /* one third of the way per stop, slowing a little at each one so it can be read */
  const i=Math.min(2,Math.floor(t*3)),f=t*3-i;goal=lerp(g.keys[i][1],g.keys[i+1][1],lerp(f,f*f*(3-2*f),.7));return}
 const s=view.scrollLeft,k=g.keys;let i=0;while(i<2&&s>k[i+1][0])i++;
 goal=lerp(k[i][1],k[i+1][1],clamp((s-k[i][0])/(k[i+1][0]-k[i][0]),0,1));
}
function draw(){
 const X=cur,base=Math.min(X-MID*g.size,g.seat),live=X>=g.in-.5,s=g.size,L=FULL*s;
 const y=height(base),a=Math.atan2(height(Math.min(base+L,g.boxL+20))-y,L)*180/Math.PI;
 plug.style.transform="translate("+(base-CORD[0]*s).toFixed(1)+"px,"+(y-CORD[1]*s).toFixed(1)+"px) rotate("+(LEAN+a).toFixed(2)+"deg)";
 g.a(base+4);
 const end=live?lerp(g.boxR,g.end,clamp((X-g.in)/(g.x1-g.in),0,1)):g.boxR-2;
 g.c(end);clip.setAttribute("width",Math.max(0,end));tip.classList.toggle("lit",end>=g.end-1);g.people.forEach(([x,col])=>col.classList.toggle("lit",end>=x));
 ride.classList.toggle("plugged",live);
 const past=[true,X>=g.n[1].x-s*.3,live,live&&end>=lerp(g.boxR,g.end,.45)];
 stops.forEach((li,i)=>li.classList.toggle("lit",past[i]));
 dots.forEach((d,i)=>d.classList.toggle("lit",past[i]));
 const now=past.lastIndexOf(true);nav.forEach((b,i)=>b.setAttribute("aria-pressed",i===now));
 tag.style.opacity=clamp(1-(X-g.x0)/(s*.5),0,1);
 if(pinned&&small){const k=g.keys;let i=0;while(i<2&&X>k[i+1][1])i++;world.style.transform="translate3d("+(-lerp(k[i][0],k[i+1][0],clamp((X-k[i][1])/(k[i+1][1]-k[i][1]),0,1))).toFixed(1)+"px,0,0)"}
 else if(pinned){const t=(X-g.x0)/(g.x1-g.x0);world.style.transform="translate3d("+(-clamp(X-W*lerp(.36,.7,t),0,g.max)).toFixed(1)+"px,0,0)"}
}
function tick(){
 raf=0;read();
 if(!pinned||Math.abs(goal-cur)<.4)cur=goal;else cur+=(goal-cur)*.17;
 draw();if(cur!==goal)raf=requestAnimationFrame(tick);
}
const wake=()=>{if(!raf)raf=requestAnimationFrame(tick)};
addEventListener("scroll",()=>{if(pinned)wake()},{passive:true});
view.addEventListener("scroll",()=>{if(!pinned)wake()},{passive:true});
nav.forEach((b,i)=>b.addEventListener("click",()=>view.scrollTo({left:g.keys[i][0],behavior:reduce.matches?"auto":"smooth"})));
let lw=0,lh=0;
const again=()=>{layout();lw=innerWidth;lh=pin.offsetHeight};
/* a phone hides its address bar while you scroll; the section keeps its height then, so nothing is drawn again */
addEventListener("resize",()=>{if(innerWidth!==lw||pin.offsetHeight!==lh)again()});
reduce.addEventListener("change",again);
again();
if(document.fonts)document.fonts.ready.then(again);
})();
