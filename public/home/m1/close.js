/* Last section. A curved wall of users asks questions around the headline.
   The plug goes into the booking button, a wave of light leaves it, and every question it passes becomes an answer.
   The visitor can type the name of their own product into the headline; the wall then answers with that name. */
(function(){
const sec=document.querySelector(".close"),cv=sec&&sec.querySelector(".wall-cv");if(!cv)return;
const $=s=>sec.querySelector(s),x=cv.getContext("2d"),still=matchMedia("(prefers-reduced-motion: reduce)").matches;
const name=$(".ask-name"),btn=$(".ctas .btn.pri"),plug=$(".end-plug"),cord=$(".end-cord");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const PLAIN="your product";
/* c = Claude, g = ChatGPT */
const TALK=[
["Where's my order?","3 min away","c"],["How were sales this week?","Best week this month","g"],["Which invoices are late?","2 invoices","c"],["Can we meet on Tuesday?","Tuesday, 3:00 pm","c"],
["Is the blue one in stock?","Yes, 4 left","g"],["Move me to the Pro plan","Done, you're on Pro","g"],["Who hasn't replied yet?","3 people, drafts ready","c"],["What's due today?","4 tasks","c"],
["When does my trial end?","In 6 days","g"],["Did the payment go through?","Yes, this morning","c"],["Add Omar to the team","Omar is in","c"],["Any new leads?","7 since Monday","g"],
["Book me a room at 2","Room 4 is yours","c"],["Refund Sara's order","Ready, please approve","c"],["Who is on shift tomorrow?","Ali, Sara and Dana","g"],["Send me last month's report","Here it is","c"],
["What did we agree with Dana?","20 seats from March","c"],["Change my address","Updated","g"],["Which deals went quiet?","5 deals","c"],["Can I bring a guest?","Yes, one guest","g"],
["How many seats are left?","12 seats","c"],["Track my parcel","Out for delivery","g"],["Renew my plan","Renews on Friday","c"],["What broke last night?","One job, now running","c"]];
const icon=id=>new Path2D(document.querySelector("#i-"+id+" path").getAttribute("d")),ICON={c:icon("claude"),g:icon("gpt")};
const FONT='"Space Grotesk",sans-serif',QF=17,AF=15.5,NF=11.5,CH=50,PADX=17;

let W=0,H=0,dpr=1,F=1,U=1,cx=0,cy=0,small=false,rows=[],cards=[],text=[],answers=null,rects=[],port=[0,0],seat=0;
let near=false,raf=0,last=0,turn=0,yaw=0,yawTo=0,came=0,waveAt=-1,waveR=0,waveSet=null,calm=0,plugAt=-1;
const said=()=>{const t=name.textContent.replace(/\s+/g," ").trim();return t&&t.toLowerCase()!==PLAIN?t:""};

/* text pictures, drawn once and then only placed */
function pic(w,h,draw){const k=dpr*U*(small?1.35:1.5),c=document.createElement("canvas");c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);const g=c.getContext("2d");g.scale(k,k);g.textBaseline="alphabetic";draw(g);c.w=w;c.h=h;return c}
const wide=(t,f)=>{x.font=f;return x.measureText(t).width};
function questions(){return TALK.map(([q])=>{const f="500 "+QF+"px "+FONT,w=wide(q,f);return pic(w,CH,g=>{g.font=f;g.fillStyle="#11130C";g.fillText(q,0,CH/2+6)})})}
function makeAnswers(){
 const who=said()||"Your product";
 return TALK.map(([,a,app])=>{const f="600 "+AF+"px "+FONT,n="500 "+NF+"px "+FONT,w=42+Math.max(wide(a,f),wide(who,n));
  return pic(w,CH,g=>{
   g.fillStyle=app==="c"?"#D97757":"#000";g.beginPath();g.roundRect(0,9,32,32,9);g.fill();
   g.save();g.translate(6.5,15.5);g.scale(19/24,19/24);g.fillStyle="#fff";g.fill(ICON[app],"evenodd");g.restore();
   g.font=n;g.fillStyle="#BFE600";g.fillText(who,42,20);g.font=f;g.fillStyle="#F4F5EE";g.fillText(a,42,37)})});
}
function wall(){
 /* same order every time, so the wall never jumps */
 let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 const gap=(small?11:14)*U,line=(CH+(small?13:18))*U,n=Math.ceil(Math.max(cy,H-cy)/line)+1;cards=[];
 for(let r=-n;r<=n;r++){
  const list=[];let len=0,j=0;const full=2*Math.PI*F;
  while(true){const i=((j++)*7+(r+n)*11)%TALK.length;const w=(Math.max(text[i].w,answers[i].w)+PADX*2)*U;if(len+w+gap>full)break;list.push([i,w]);len+=w+gap}
  const spare=(full-len)/list.length;let a=Math.PI+(r&1?.5:0)*200*U/F+rnd()*.06;
  list.forEach(([i,w])=>{cards.push({i,y:r*line,a:a+w/2/F,w,set:null,flip:-1e9,to:null,born:rnd(),again:0});a+=(w+gap+spare)/F});
 }
}
/* where things sit in the section, without the small shift they have while they fade in */
function at(e){const w=e.offsetWidth,h=e.offsetHeight;let l=0,t=0;for(let n=e;n&&n!==sec;n=n.offsetParent){l+=n.offsetLeft;t+=n.offsetTop}return[l,t,l+w,t+h]}
function measure(){rects=[...sec.querySelectorAll("h2,.name-tip,.close-p,.slots,.ctas")].map(at)}
function layout(){
 W=sec.clientWidth;H=sec.clientHeight;small=W<=700;
 dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(5.2e6/(W*H)));
 U=small?.8:clamp(W/1440,.82,1.25);F=small?W*.9:W*.6;
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 measure();
 const h=at($("h2")),b=at(btn);cx=W/2;cy=small?(h[1]+b[3])/2:(h[1]+b[3])/2;
 /* the plug stops with its prongs behind the button */
 const P=small?190:clamp(H*.27,190,250);plug.style.width=P+"px";port=[(b[0]+b[2])/2,b[3]+P*.07];seat=P;
 text=questions();const before=answers;answers=makeAnswers();
 const old=cards;wall();
 cards.forEach((c,i)=>{const p=old[i];if(waveAt>=0||still)c.set=answers;if(p)c.born=p.born});
 if(before)waveSet=null;
 placePlug(still||plugAt===1e9?1:plugAt<0?0:undefined);draw(performance.now());
}

/* the plug and its cord: t=0 waiting below, t=1 in the button. Measured on the picture: the body starts 27.8% above its centre line */
function placePlug(t){
 if(t===undefined)return;
 const P=seat,down=(1-t)*(small?70:96),px=port[0],top=port[1]+down,left=px-P/2;
 /* after turning the picture upright, the rim of the body sits 33.5% from the top and the cord leaves at 80% */
 plug.style.transform="translate("+left.toFixed(1)+"px,"+(top-P*RIM).toFixed(1)+"px) rotate(-14.3deg)";
 const y=top+P*(TAIL-RIM),ex=small?W*.5:W/2,ey=H+30,m=(ey-y);
 cord.setAttribute("viewBox","0 0 "+W+" "+H);
 cord.querySelectorAll("path").forEach(p=>p.setAttribute("d","M"+px+" "+y+"C"+px+" "+(y+m*.55)+" "+ex+" "+(ey-m*.6)+" "+ex+" "+ey));
}
const RIM=.33,TAIL=.79;

function free(l,t,r,b){let d=1e9;for(const q of rects){const dx=Math.max(q[0]-r,l-q[2],0),dy=Math.max(q[1]-b,t-q[3],0);d=Math.min(d,Math.hypot(dx,dy))}return d}
function mix(a,b,t){return"rgb("+[0,1,2].map(i=>Math.round(lerp(a[i],b[i],t))).join()+")"}
const WHITE=[242,244,236],DARK=[27,32,18],LIME=[205,240,30];

function draw(now){
 x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
 if(waveAt>=0&&waveR<4000&&waveR>0){
  const w=small?150:240,r=waveR,g=x.createRadialGradient(port[0]*dpr,port[1]*dpr,Math.max(0,r-w)*dpr,port[0]*dpr,port[1]*dpr,(r+30)*dpr),k=clamp(1.15-r/(W*.9),0,1);
  g.addColorStop(0,"rgba(191,230,0,0)");g.addColorStop(.8,"rgba(205,240,30,"+(.3*k).toFixed(3)+")");g.addColorStop(1,"rgba(191,230,0,0)");
  x.fillStyle=g;x.fillRect(0,0,cv.width,cv.height);
 }
 const T=2*Math.PI,max=1.12,h=CH*U/2,rad=15*U;
 for(const c of cards){
  let a=(c.a+turn+yaw)%T;if(a>Math.PI)a-=T;if(a<-Math.PI)a+=T;
  if(Math.abs(a)>max)continue;
  const half=c.w/2/F,s=1/Math.cos(a),X=cx+F*Math.tan(a),Y=cy+c.y*s;
  if(Y<-60*s||Y>H+60*s||X<-c.w*2||X>W+c.w*2)continue;
  if(waveAt>=0&&waveSet&&c.to!==waveSet&&c.set!==waveSet&&Math.hypot(X-port[0],Y-port[1])<waveR){c.to=waveSet;c.flip=now}
  const f=still?1:clamp((now-c.flip)/460,0,1);
  let sy=1;if(c.flip>0&&f<1){sy=Math.abs(Math.cos(Math.PI*f));if(f>.5&&c.to!==undefined&&c.set!==c.to)c.set=c.to}else if(c.to!==undefined&&c.flip>0&&c.set!==c.to)c.set=c.to;
  const live=c.set,pt=live?live[c.i]:text[c.i],w2=(pt.w+PADX*2)*U/2/F*(1),al=live?-half+0:half-2*w2,ar=al+2*w2;
  /* questions sit on the right of their place, answers on the left, like a chat */
  const a0=a+al,a1=a+ar;if(a1>1.35||a0<-1.35)continue;
  const s0=1/Math.cos(a0),s1=1/Math.cos(a1),X0=cx+F*Math.tan(a0),X1=cx+F*Math.tan(a1);
  if(X1<0||X0>W)continue;
  const ytop=Math.min((c.y-h)*s0,(c.y-h)*s1)+cy,ybot=Math.max((c.y+h)*s0,(c.y+h)*s1)+cy;
  const open=smooth((free(X0,ytop,X1,ybot)-2)/(small?26:46)),far=lerp(.46,1,smooth((s-1)/(small?.12:.24)));
  const grow=still?1:smooth((came*1.5-c.born)/.5);
  const alpha=open*(small?lerp(.6,1,far):far)*grow;if(alpha<.015)continue;
  const pop=c.flip>0&&f<1?1+.1*Math.sin(Math.PI*f):1,hh=h*sy*pop*lerp(.7,1,grow),y0=c.y;
  const P=(t,v)=>{const q=1/Math.cos(t);return[cx+F*Math.tan(t),cy+y0*q+v*q]};
  const rx=rad/F,big=Math.min(rad,hh),tl=big,tr=big,br=live?big:Math.min(5*U,hh),bl=live?Math.min(5*U,hh):big;
  x.globalAlpha=alpha;x.setTransform(dpr,0,0,dpr,0,0);
  x.beginPath();
  const m=(t,v)=>{const q=P(t,v);x.moveTo(q[0],q[1])},l=(t,v)=>{const q=P(t,v);x.lineTo(q[0],q[1])},u=(t,v,t2,v2)=>{const q=P(t,v),z=P(t2,v2);x.quadraticCurveTo(q[0],q[1],z[0],z[1])};
  m(a0+rx,-hh);l(a1-rx,-hh);u(a1,-hh,a1,-hh+tr);l(a1,hh-br);u(a1,hh,a1-br/F,hh);l(a0+bl/F,hh);u(a0,hh,a0,hh-bl);l(a0,-hh+tl);u(a0,-hh,a0+rx,-hh);x.closePath();
  const hot=c.flip>0?clamp(1-(now-c.flip-120)/900,0,1)*(now-c.flip>120?1:0):0;
  x.fillStyle=live?mix(DARK,LIME,hot*.75):mix(WHITE,LIME,f<.5&&c.flip>0&&c.to?f*2:0);x.fill();
  if(live){x.strokeStyle="rgba(191,230,0,"+lerp(.34,1,hot).toFixed(2)+")";x.lineWidth=1.1*s;x.stroke()}
  if(sy>.12){
   const tm=(a0+a1)/2,sm=1/Math.cos(tm),A=a0+PADX*U/F,B=a1-PADX*U/F,xa=cx+F*Math.tan(A),xb=cx+F*Math.tan(B),qa=1/Math.cos(A),qb=1/Math.cos(B),ww=xb-xa;
   const ky=hh/h,th=CH*U*sm*ky;
   x.setTransform(dpr*ww/pt.width,dpr*(c.y*(qb-qa))/pt.width,0,dpr*th/pt.height,dpr*xa,dpr*(cy+c.y*qa-th/2));
   x.drawImage(pt,0,0);
  }
 }
 x.globalAlpha=1;
}

function wave(){waveSet=answers;waveAt=performance.now();waveR=0;btn.classList.remove("hit");void btn.offsetWidth;btn.classList.add("hit");kick()}
function kick(){if(!raf&&near&&!still){last=performance.now();raf=requestAnimationFrame(tick)}}
function tick(now){
 raf=0;const dt=Math.min(50,now-last);last=now;
 const r=sec.getBoundingClientRect(),p=clamp((innerHeight-r.top)/Math.min(innerHeight,r.height),0,1);
 came=Math.max(came,p);
 turn+=dt*.000022;yaw+=((p-1)*.42+yawTo-yaw)*(1-Math.exp(-dt/140));
 if(plugAt<0&&p>.8)plugAt=now+250;
 if(plugAt>0&&plugAt<1e9){const t=clamp((now-plugAt)/620,0,1);placePlug(t<.35?-.16*Math.sin(t/.35*Math.PI):Math.pow((t-.35)/.65,2.4));if(t>=1){plugAt=1e9;sec.classList.add("live");placePlug(1);wave();calm=now+3200}}
 if(waveAt>=0){const t=(now-waveAt)/1000;waveR=t*(small?560:900)*(1+t*.7)}
 /* afterwards users keep asking, and each one gets an answer */
 if(waveAt>=0&&now>calm&&waveR>2000){calm=now+(small?650:230);
  for(let k=0;k<14;k++){const c=cards[Math.random()*cards.length|0];let a=(c.a+turn+yaw)%(2*Math.PI);if(a>Math.PI)a-=2*Math.PI;
   if(Math.abs(a)<(small?.5:.68)&&Math.abs(a)>(small?0:.26)&&c.set&&!c.again){c.to=null;c.flip=now;c.again=now+1700+Math.random()*1300;break}}}
 if(waveR>2000)for(const c of cards)if(c.again&&now>c.again){c.again=0;c.to=answers;c.flip=now}
 draw(now);if(near)raf=requestAnimationFrame(tick);
}

/* the headline is also a field: type a name and the whole wall answers with it */
name.setAttribute("role","textbox");name.setAttribute("aria-label","Your product's name");name.setAttribute("spellcheck","false");name.setAttribute("autocapitalize","words");name.setAttribute("enterkeyhint","done");
name.contentEditable="plaintext-only";if(name.contentEditable!=="plaintext-only")name.contentEditable="true";
sec.classList.add("on");
$(".name-tip").addEventListener("click",()=>name.focus());
let wait=0;
const links=[...document.querySelectorAll("[data-wa],[data-book]")].map(a=>[a,a.href]);
function named(){
 const who=said();
 links.forEach(([a,h])=>{a.href=!who?h:a.hasAttribute("data-wa")?h.replace("our%20product",encodeURIComponent(who)):h+"?notes="+encodeURIComponent("Product: "+who)});
 answers=makeAnswers();
 if(still){cards.forEach(c=>c.set=answers);draw(0)}else if(waveAt>=0){cards.forEach(c=>c.again=0);wave();calm=performance.now()+3000}
 measure();
}
name.addEventListener("focus",()=>{const s=getSelection(),r=document.createRange();r.selectNodeContents(name);requestAnimationFrame(()=>{s.removeAllRanges();s.addRange(r)})});
name.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();name.blur()}});
name.addEventListener("beforeinput",e=>{const s=getSelection().toString().length;if(e.data&&name.textContent.length-s+e.data.length>22)e.preventDefault()});
name.addEventListener("paste",e=>{e.preventDefault();const s=getSelection(),t=e.clipboardData.getData("text/plain").replace(/\s+/g," ").slice(0,22-(name.textContent.length-s.toString().length));document.execCommand("insertText",false,t)});
name.addEventListener("input",()=>{clearTimeout(wait);wait=setTimeout(named,420)});
name.addEventListener("blur",()=>{if(!name.textContent.trim())name.textContent=PLAIN;getSelection().removeAllRanges()});

sec.addEventListener("pointermove",e=>{if(e.pointerType==="mouse")yawTo=(e.clientX/innerWidth-.5)*-.16});
new IntersectionObserver(e=>{near=e[e.length-1].isIntersecting;kick()},{rootMargin:"60px"}).observe(sec);
let lw=0,lh=0;
new ResizeObserver(()=>{if(sec.clientWidth!==lw||sec.clientHeight!==lh){lw=sec.clientWidth;lh=sec.clientHeight;layout()}}).observe(sec);
if(still)sec.classList.add("live");
if(document.fonts)document.fonts.ready.then(layout);
})();
