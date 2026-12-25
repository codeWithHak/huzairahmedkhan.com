/* Three sections that change in place, so the page stays short:
   1. what you get: a deck of six screens  2. proof: 14,500 dots, drawn to scale  3. questions: a chat */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n};

/* Turns a list into buttons. It moves on by itself while it is on screen, waits while the mouse is on it,
   and stops for good once the visitor picks something. */
function picker(root,btns,ms,show){
 let now=-1,left=ms,last=0,on=false,held=false,done=reduce,raf=0;
 const go=i=>{if(i===now)return;const was=now;now=i;left=ms;btns.forEach((b,k)=>{b.setAttribute("aria-pressed",k===i);b.style.setProperty("--p",0)});show(i,was)};
 const tick=t=>{raf=0;if(!on||done)return;const d=Math.min(60,t-last);last=t;if(!held&&now>=0){left-=d;btns[now].style.setProperty("--p",clamp(1-left/ms).toFixed(3));if(left<=0)go((now+1)%btns.length)}raf=requestAnimationFrame(tick)};
 const pick=i=>{done=true;root.classList.add("picked");go(i)};
 btns.forEach((b,i)=>b.addEventListener("click",()=>pick(i)));
 root.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")held=true});root.addEventListener("pointerleave",()=>{held=false});
 root.addEventListener("focusin",()=>{held=true});root.addEventListener("focusout",()=>{held=false});
 if(reduce)go(0);
 new IntersectionObserver(([e])=>{on=e.isIntersecting;if(on&&now<0)go(0);if(on&&!done&&!raf){last=performance.now();raf=requestAnimationFrame(tick)}},{threshold:.35}).observe(root);
 return pick;
}
const asButton=li=>{const b=el("button");b.type="button";b.append(...li.childNodes);li.append(b);return b};

/* ---- 1. the deck ---- */
(function(){
 const root=$("#get .get-b");if(!root)return;
 const cards=$$(".get-p",root),btns=$$(".get-list>li",root).map(asButton),n=cards.length;root.classList.add("on");
 const pick=picker(root,btns,4200,(i,was)=>{
  cards.forEach((c,k)=>{c.style.setProperty("--d",(k-i+n)%n);c.classList.toggle("front",k===i);c.inert=k!==i});
  if(was>=0&&!reduce)cards[was].animate([{transform:"rotateY(-15deg) rotateX(5deg)",opacity:1,zIndex:9},{transform:"rotateY(-34deg) rotateX(2deg) translate3d(-190px,60px,190px)",opacity:0,zIndex:9}],{duration:420,easing:"cubic-bezier(.5,0,.8,.4)"});
 });
 cards.forEach((c,k)=>c.style.setProperty("--d",k));
 if(matchMedia("(hover: hover) and (pointer: fine)").matches)btns.forEach((b,i)=>{let t;b.addEventListener("pointerenter",()=>{t=setTimeout(()=>pick(i),90)});b.addEventListener("pointerleave",()=>clearTimeout(t))});
 const ok=$("[data-ok]",root);ok.addEventListener("click",()=>{ok.parentNode.replaceChildren(el("p","sent","Sent, because you approved it"))});
})();

/* ---- 2. the dots ---- */
(function(){
 const root=$("#dots");if(!root)return;
 const stage=$(".dots-stage",root),btns=$$(".dots-nav>li",root).map(li=>{const b=el("button");b.type="button";b.append($("b",li));li.prepend(b);return b}),labels=$$(".dots-l",root);
 const cv=el("canvas");cv.setAttribute("aria-hidden","true");stage.prepend(cv);root.classList.add("on");
 const x=cv.getContext("2d"),N=14500,INK="#12140C",PALE="#C9CDBD",ORANGE="#E8590C",LIME="#BFE600";
 const rnd=Float32Array.from({length:N},(_,i)=>{const s=Math.sin(i*127.1+3.7)*43758.5453;return s-Math.floor(s)});
 let W=0,H=0,dpr=1,small=false,sc=[],now=0,t0=-1e9,raf=0,from=null,mx=-999,my=-999;const P=[0,0],L=[0,1,2].map(()=>new Float32Array(N*2)),M=[0,0,0];
 /* a box with exactly n dots: even columns, no holes */
 function box(n,X,Y,w,h){const cols=Math.ceil(Math.sqrt(n*w/h)),px=w/cols,o=[];for(let c=0;c<cols;c++){const r=Math.floor(n*(c+1)/cols)-Math.floor(n*c/cols);for(let k=0;k<r;k++)o.push(X+(c+.5)*px,Y+(k+.5)*h/r)}return{pts:o,p:Math.min(px,h*cols/n)}}
 /* any other shape: the closest even grid, with the few dots left over placed on top of others */
 function fill(n,X,Y,w,h,inside){
  const at=p=>{const o=[];for(let a=p/2;a<w;a+=p)for(let b=p/2;b<h;b+=p)if(inside(a/w,b/h))o.push(X+a,Y+b);return o};
  let lo=.4,hi=Math.sqrt(w*h/n)*1.3;for(let k=0;k<14;k++){const m=(lo+hi)/2;at(m).length/2>n?lo=m:hi=m}
  hi=Math.ceil(hi*dpr)/dpr;X=Math.round(X*dpr)/dpr;Y=Math.round(Y*dpr)/dpr; /* on whole screen pixels, so the grid stays crisp */
  const o=at(hi),c=o.length/2;for(let k=c;k<n;k++){const j=Math.floor(rnd[k]*c)*2;o.push(o[j],o[j+1])}return{pts:o,p:hi};
 }
 const person=(u,v)=>Math.hypot(u-.5,(v-.23)*1.14)<.215||(v>.5&&Math.pow((u-.5)/.47,2)+Math.pow((v-1)/.5,2)<1);
 function make(){
  const share=(k,of)=>Math.floor(N*(k+1)/of)-Math.floor(N*k/of);
  /* 11 people: rows of 4, 3 and 4, or 6 and 5 on a phone */
  const rows=small?[6,5]:[4,3,4],most=rows[0],rh=((small?H*.54:H)-10*(rows.length-1))/rows.length,pw=Math.min(rh/1.14,(small?W:W*.44)/(1+(most-1)*1.1)),A=[];let pa=2,k0=0;
  rows.forEach((c,r)=>{for(let k=0;k<c;k++){const f=fill(share(k0++,11),(small?(W-pw*(1+(most-1)*1.1))/2:0)+(k+(most-c)/2)*pw*1.1,r*(rh+10)+(rh-pw*1.14)/2,pw,pw*1.14,person);A.push(...f.pts);pa=f.p}});
  /* time, to scale: one block is 15 minutes, or one working day of 8 hours */
  const top=small?64:56,blocks=(cnt,rows,gap)=>{const cols=cnt/rows,w=(W-gap*(cols-1))/cols,h=(H-top-gap*(rows-1))/rows;return Array.from({length:cnt},(_,k)=>[(k%cols)*(w+gap),top+Math.floor(k/cols)*(h+gap),w,h])};
  const time=(bs,part)=>{const pts=[],c=[];let p=2;bs.forEach((b,k)=>{const f=box(share(k,bs.length),...b);p=f.p;const n=f.pts.length/2;for(let j=0;j<n;j++){pts.push(f.pts[j*2],f.pts[j*2+1]);const inPart=k===0&&f.pts[j*2+1]<=b[1]+b[3]*part;c.push(inPart?0:1)}});return{pts,c,p,mark:[bs[0][0],bs[0][1],bs[0][2],bs[0][3]*part]}};
  const B=time(blocks(8,small?2:1,small?8:12),1),C=time(blocks(20,small?4:1,small?7:9),3/8);
  const d=box(N,0,top,W,H-top),D=new Uint8Array(N);for(let k=0;k<43;k++)D[Math.floor((k+rnd[k*31])*N/43)]=2;
  const pd=Math.round(pa*dpr);sc=[{pts:A,c:new Uint8Array(N),snap:1,s:(pd>2?pd-1:pd)/dpr},{pts:B.pts,c:B.c,s:B.p*.72,mark:B.mark},{pts:C.pts,c:C.c,s:C.p*.74,mark:C.mark},{pts:d.pts,c:D,s:d.p*.62}];
 }
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 function pos(t,i,S){ /* where dot i is, t milliseconds into the change */
  const e=ease(clamp((t-rnd[i]*380)/900)),a=from[i*2],b=from[i*2+1],X=S.pts[i*2],Y=S.pts[i*2+1],lift=Math.sin(e*Math.PI)*(rnd[(i*3)%N]-.5)*H*.5;
  P[0]=a+(X-a)*e;P[1]=b+(Y-b)*e+lift;return P;
 }
 function draw(t){
  const S=sc[now],R=70;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.setTransform(dpr,0,0,dpr,12*dpr,0);
  const late=clamp((t-1150)/450);
  if(S.mark&&late){const [a,b,w,h]=S.mark,g=7;x.fillStyle=LIME;x.beginPath();x.roundRect(a-g*late,b-g,(w+g*2)*late,h+g*2,small?8:12);x.fill()}
  M[0]=M[1]=M[2]=0;
  for(let i=0;i<N;i++){pos(t,i,S);let a=P[0],b=P[1];const dx=a-mx,dy=b-my,q=dx*dx+dy*dy;if(q<R*R&&t>1300){const l=Math.sqrt(q)||1,f=(1-l/R)*16;a+=dx/l*f;b+=dy/l*f}
   const c=S.c[i],k=c&&t>1150+(c===1?(1-a/W)*600:rnd[i]*300)?c:0,l=L[k];l[M[k]++]=a;l[M[k]++]=b}
  const s=S.s;[INK,PALE,ORANGE].forEach((col,c)=>{const z=c===2?Math.max(small?5:7,s*2.2):s,l=L[c],m=M[c];x.fillStyle=col;if(S.snap)for(let i=0;i<m;i+=2)x.fillRect(Math.floor((l[i]-z/2)*dpr+.01)/dpr,Math.floor((l[i+1]-z/2)*dpr+.01)/dpr,z,z);else for(let i=0;i<m;i+=2)x.fillRect(l[i]-z/2,l[i+1]-z/2,z,z)});
 }
 function frame(n){raf=0;const t=n-t0;draw(t);if(t<2200||mx>-900)raf=requestAnimationFrame(frame)}
 const wake=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 const narrow=matchMedia("(max-width:760px)");
 function size(){W=stage.clientWidth;H=stage.clientHeight;small=narrow.matches;dpr=Math.min(devicePixelRatio||1,2);cv.width=(W+24)*dpr;cv.height=(H+20)*dpr;cv.style.cssText="width:"+(W+24)+"px;height:"+(H+20)+"px";make();
  if(!from){from=new Float32Array(N*2);for(let i=0;i<N;i++){from[i*2]=rnd[i]*W;from[i*2+1]=H+40+rnd[(i*5)%N]*H*.6}}}
 size();
 picker(root,btns,5600,(i,was)=>{
  const t=performance.now()-t0;if(was>=0){const S=sc[now],f=new Float32Array(N*2);for(let k=0;k<N;k++){const p=pos(t,k,S);f[k*2]=p[0];f[k*2+1]=p[1]}from=f}
  now=i;root.dataset.s=i;labels.forEach(l=>l.classList.toggle("on",+l.dataset.s===i));$$(".dots-nav>li",root).forEach((l,k)=>l.classList.toggle("on",k===i));
  if(reduce){t0=-1e6;draw(1e6)}else{t0=performance.now();wake()}
 });
 stage.addEventListener("pointermove",e=>{if(e.pointerType==="touch"||reduce)return;const r=cv.getBoundingClientRect();mx=e.clientX-r.left-12;my=e.clientY-r.top;wake()});
 stage.addEventListener("pointerleave",()=>{mx=my=-999;wake()});
 new ResizeObserver(()=>{if(stage.clientWidth!==W||stage.clientHeight!==H){size();draw(1e6)}}).observe(stage);
 narrow.addEventListener("change",()=>{size();draw(1e6)});
})();

/* ---- 3. the chat ---- */
(function(){
 const root=$("#qa");if(!root)return;
 const all=$$("details",root).map(d=>({q:$("summary",d).firstChild.textContent.trim(),a:$("p",d).textContent}));
 const list=el("ul","qa-list"),chat=el("div","qa-chat"),talk=el("div","qa-talk"),you=el("p","qa-you"),me=el("div","qa-me"),ans=el("p","qa-a"),face=el("img");
 face.src="/home/img/route-plug.webp";face.alt="";face.width=face.height=56;face.loading="lazy";talk.setAttribute("aria-live","polite");me.append(face,ans);talk.append(you,me);
 const form=el("form","qa-ask"),inp=el("input"),send=el("button","btn pri");send.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-wa"/></svg><span>Send<i> on WhatsApp</i></span>';inp.type="text";inp.placeholder="Type your question";inp.setAttribute("aria-label","Ask your own question");inp.maxLength=400;send.type="submit";form.append(inp,send);
 chat.append(talk,form);
 let timer=0;
 const btns=all.map((o,i)=>{const li=el("li"),b=el("button","",o.q);b.type="button";b.addEventListener("click",()=>show(i,true));li.append(b);list.append(li);return b});
 function show(i,move){
  btns.forEach((b,k)=>b.setAttribute("aria-pressed",k===i));clearTimeout(timer);you.textContent=all[i].q;
  const say=()=>{chat.classList.remove("wait");ans.replaceChildren(...all[i].a.split(" ").flatMap((w,k)=>{const s=el("span","",w);s.style.setProperty("--i",k);return[s," "]}))};
  if(!move||reduce)return say();
  you.animate([{transform:"translateY(70px) scale(.94)",opacity:0},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(.2,.9,.2,1)"});
  ans.replaceChildren();chat.classList.add("wait");timer=setTimeout(say,520);
 }
 form.addEventListener("submit",e=>{e.preventDefault();const v=inp.value.trim();if(!v){inp.focus();return}
  const base=$("a[data-wa]").href.split("?")[0];window.open(base+"?text="+encodeURIComponent("Hi Huzair, I have a question: "+v),"_blank","noopener")});
 root.append(list,chat);root.classList.add("on");show(0,false);
})();
})();
