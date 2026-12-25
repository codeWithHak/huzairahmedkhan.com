/* The demo: your product's records as a field. Your MCP server reads them, hides what the person
   may not see, and lifts out the answer. Drawn on one canvas; the words, cards and button are normal HTML. */
(function(){
const root=document.querySelector("#find");if(!root)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const KINDS={
 crm:{tab:"CRM",who:"Sara",role:"sales rep",q:"Which deals over $10k went quiet this week?",
  steps:[["Your MCP server opens your CRM",1248,"deals"],["It checks who is asking",214,"are Sara's. The rest stay hidden."],["It finds the answer",3,"went quiet this week"]],
  a:"Three deals went quiet. Hartwell Dental is the biggest.",
  rows:[["Hartwell Dental","9 days quiet","$42,000"],["Okafor Freight","8 days quiet","$18,500"],["Brightside Clinics","7 days quiet","$12,200"]],
  act:"Draft 3 follow-ups",done:"3 drafts are ready. Nothing is sent until Sara approves.",note:"The other 1,034 deals stay hidden. Billing stays locked.",
  data:"Northpeak Foods|$8,400;Lumen Studio|$21,000;Cedar Dental|$6,900;Marlow Print|$3,200;Tideway Labs|$54,000;Quill Legal|$11,800;Fernhill School|$9,100;Bramble Cafe|$2,700;Osei Builders|$33,500;Pinecrest Vets|$7,600;Harbor Optics|$15,300;Solis Energy|$88,000;Kestrel Media|$12,900;Dunmore Homes|$27,400;Velo Couriers|$5,500;Ashby Tools|$19,700;Juniper Spa|$4,100;Ridge Motors|$46,200;Calder Farms|$8,800;Wren Books|$1,900;Orchard Bank|$72,000;Pike Marine|$24,600;Tully Glass|$6,300;Elm Pharmacy|$13,400"},
 desk:{tab:"Helpdesk",who:"Omar",role:"support lead",q:"Which urgent tickets are still open?",
  steps:[["Your MCP server opens your helpdesk",3906,"tickets"],["It checks who is asking",380,"are in Omar's queues. The rest stay hidden."],["It finds the answer",3,"are urgent and still open"]],
  a:"Three urgent tickets are open. The oldest has waited a day.",
  rows:[["Wrong invoice total","Ticket 2274, billing","1 day"],["Can't sign in","Ticket 2279, accounts","5 hours"],["Refund not received","Ticket 2281, billing","2 hours"]],
  act:"Draft 3 replies",done:"3 replies are ready. Nothing is sent until Omar approves.",note:"The other 3,526 tickets stay hidden. Refunds stay locked.",
  data:"Reset password|Closed;Change plan|Open;Slow export|Waiting;Update card|Closed;Add a user|Open;Broken link|Closed;Tax form|Waiting;Wrong address|Open;Cancel plan|Closed;Missing report|Open;Login loop|Waiting;New invoice|Closed;Import failed|Open;Email bounced|Closed;Time zone|Waiting;Late delivery|Open;Lost code|Closed;Export to PDF|Open;Dark mode|Waiting;Double charge|Open;App crash|Closed;Change owner|Waiting;API limit|Open;Old data|Closed"},
 shop:{tab:"Shop",who:"Lina",role:"store manager",q:"Where is order 4417, and can I still change it?",
  steps:[["Your MCP server opens your shop",9412,"orders"],["It checks who is asking",1760,"are from Lina's store. The rest stay hidden."],["It finds the answer",1,"is order 4417"]],
  a:"It shipped this morning, so it can't be changed. You can start a return.",
  rows:[["Packed","Order 4417","Monday"],["Shipped","Left the warehouse","This morning"],["Arrives","On schedule","Thursday"]],
  act:"Draft a return",done:"The return is ready. Nothing is created until Lina approves.",note:"The other 7,652 orders stay hidden. Refunds stay locked.",
  data:"Order 4388|Shipped;Order 4391|Packed;Order 4402|Paid;Order 4365|Arrived;Order 4410|Packed;Order 4379|Shipped;Order 4421|Paid;Order 4356|Arrived;Order 4399|Shipped;Order 4406|Packed;Order 4372|Arrived;Order 4415|Paid;Order 4383|Shipped;Order 4394|Packed;Order 4361|Arrived;Order 4408|Shipped;Order 4419|Paid;Order 4376|Arrived;Order 4397|Packed;Order 4385|Shipped;Order 4412|Paid;Order 4368|Arrived;Order 4404|Packed;Order 4390|Shipped"},
 proj:{tab:"Projects",who:"Dev",role:"engineering manager",q:"What's blocking the payments launch?",
  steps:[["Your MCP server opens your project tool",640,"tasks"],["It checks who is asking",118,"are Dev's team's. The rest stay hidden."],["It finds the answer",2,"block the launch"]],
  a:"Two things. The page review and the refund tests.",
  rows:[["Payment page review","Waiting on Sara","3 days"],["Refund API tests","Failing","2 days"]],
  act:"Draft a comment for Sara",done:"The comment is ready. Nothing is posted until Dev approves.",note:"The other 522 tasks stay hidden. Launch dates stay locked.",
  data:"Fix login page|Done;Write docs|In review;Update icons|Done;Test on phone|To do;Clean old data|Done;New menu|In review;Speed up search|To do;Email copy|Done;Move server|To do;Add filters|In review;Bug in cart|Done;Alt text|To do;Pricing page|In review;Set up alerts|Done;Backups|To do;User survey|Done;Invite flow|In review;Dark theme|To do;Audit logs|Done;Form errors|In review;Export CSV|To do;Release notes|Done;Test payments|To do;Upgrade API|In review"}
};
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n};
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t;
const rnd=i=>{const s=Math.sin(i*91.7+4.3)*43758.5453;return s-Math.floor(s)},fmt=n=>Math.round(n).toLocaleString("en-US");

/* ---- the HTML ---- */
const tabs=el("div","find-tabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Product type");
const stage=el("div","find-stage"),cv=el("canvas");cv.setAttribute("aria-hidden","true");
const ask=el("div","find-ask"),who=el("p","find-who"),q=el("p","find-q");ask.append(who,q);
const count=el("div","find-count"),line=el("p","find-line"),num=el("b","find-num"),noun=el("p","find-noun");count.setAttribute("aria-hidden","true");count.append(line,num,noun);
const ans=el("div","find-ans"),say=el("p","find-a"),cards=el("ul","find-cards"),foot=el("div","find-foot"),note=el("p","find-note");foot.setAttribute("aria-live","polite");ans.append(say,cards,foot,note);
stage.append(cv,ask,count,ans);root.replaceChildren(tabs,stage);
const x=cv.getContext("2d");
let key="crm",K=KINDS.crm;
function fill(){
 [...tabs.children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.k===key));
 who.replaceChildren(el("b","",K.who),el("span","",K.role));
 q.replaceChildren(...K.q.split(" ").flatMap((w,i)=>{const s=el("span","",w);s.style.setProperty("--i",i);return[s," "]}));
 say.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-claude"/></svg>';say.append(el("span","",K.a));
 cards.replaceChildren(...K.rows.map(([a,b,c])=>{const li=el("li");li.append(el("b","",a),el("span","",b),el("em","",c));return li}));cards.dataset.n=K.rows.length;
 const b=el("button","btn pri find-act",K.act);b.type="button";b.addEventListener("click",()=>{foot.replaceChildren(el("p","find-done",K.done));flash=performance.now()});foot.replaceChildren(b);
 note.textContent=K.note;faces();
}
Object.entries(KINDS).forEach(([k,o])=>{const b=el("button","",o.tab);b.type="button";b.dataset.k=k;b.addEventListener("click",()=>{key=k;K=o;fill();lay();start()});tabs.append(b)});

/* ---- the field ---- */
const TW=232,TH=132,PX=1.9,PZ=1.18,CH=4.2,CD=4.5,TILT=.42,CT=Math.cos(TILT),ST=Math.sin(TILT);
let atlas=[],W=0,H=0,dpr=1,f=700,cy=0,tiles=[],picks=[],t0=0,on=false,raf=0,flash=-9999,mx=0,my=0,tx=0,ty=0,landed=false;
/* three looks for each record: normal, lit, and hidden (blank) */
function faces(){
 const list=K.data.split(";").map(r=>r.split("|"));
 atlas=[["#14170E","rgba(242,244,236,.2)","#DDE1D2","#8F967F"],["#222B07","#CDF01E","#F7FFD2","#CDF01E"],["#0C0E08","rgba(242,244,236,.11)"]].map((c,n)=>{
  const a=document.createElement("canvas");a.width=TW*6;a.height=TH*4;const g=a.getContext("2d");
  list.forEach(([p,v],i)=>{const X=(i%6)*TW+4,Y=(i/6|0)*TH+4;g.beginPath();g.roundRect(X,Y,TW-8,TH-8,16);g.fillStyle=c[0];g.fill();g.lineWidth=n===1?4:3;g.strokeStyle=c[1];g.stroke();
   if(n===2)return;g.textBaseline="alphabetic";g.fillStyle=c[2];g.font="600 25px 'Space Grotesk',sans-serif";g.fillText(p,X+18,Y+46,TW-44);g.fillStyle=c[3];g.font="500 24px 'Space Grotesk',sans-serif";g.fillText(v,X+18,Y+96)});return a});
}
const swayX=()=>mx*.5;
function at(X,Y,Z){X-=swayX();const dy=Y-CH-my*.25,dz=Z+CD,yc=dy*CT+dz*ST,zc=-dy*ST+dz*CT;return[W/2+f*X/zc,cy-f*yc/zc,f/zc]}
function lay(){
 W=stage.clientWidth;H=stage.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;
 f=clamp(W*.49,430,800);cy=H-f*(W<760?.44:.17);tiles=[];
 const rows=18,half=Math.ceil(W/2*25/f/PX);
 for(let r=rows-1;r>=0;r--)for(let c=-half;c<=half;c++){const X=c*PX+(r%2?PX/2:0),Z=r*PZ;const p=at(X,0,Z);if(p[0]<-140||p[0]>W+140)continue;const s=r*61+c+40;tiles.push({X,Z,d:Math.hypot(X*.62,Z),face:(r*7+(c+60)*5)%24,own:rnd(s+.37)<.2,j:rnd(s+.71),pick:-1})}
 /* the records under the cards are the ones that rise */
 const n=K.rows.length,one=K.steps[2][1]===1,taken=new Set();picks=[];
 for(let i=0;i<n;i++){const gx=W/2+(W<900||one?(one?0:(i-(n-1)/2)*W*.3):(i-(n-1)/2)*326),gy=H*(W<900?.9:.86);let best=null,bd=1e9;for(const t of tiles){if(taken.has(t)&&!one)continue;const p=at(t.X,0,t.Z),d=Math.hypot(p[0]-gx,(p[1]-gy)*1.6);if(d<bd){bd=d;best=t}}if(best){taken.add(best);best.pick=i;best.own=true;picks.push(best)}}
}
/* a soft column of light, no hard edges */
const ray=document.createElement("canvas");ray.width=64;ray.height=128;{const g=ray.getContext("2d"),v=g.createLinearGradient(0,0,0,128);v.addColorStop(0,"rgba(191,230,0,0)");v.addColorStop(.86,"rgba(191,230,0,.55)");v.addColorStop(1,"rgba(191,230,0,0)");g.fillStyle=v;g.fillRect(0,0,64,128);g.globalCompositeOperation="destination-in";const u=g.createLinearGradient(0,0,64,0);u.addColorStop(0,"transparent");u.addColorStop(.5,"#000");u.addColorStop(1,"transparent");g.fillStyle=u;g.fillRect(0,0,64,128)}
/* the clock: question, three passes, answer */
const T={pass:[900,2700,4900],end:6500},SPEED=17;
const front=(t,i)=>(t-T.pass[i])/1000*SPEED;
function draw(now){
 const t=reduce?1e6:now-t0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
 const F=[front(t,0),front(t,1),front(t,2)],fl=(now-flash)/1000*SPEED,up=smooth((t-T.pass[2]-350)/900),gone=smooth((t-T.end)/350);
 for(const o of tiles){
  let pulse=0;for(const v of F)pulse=Math.max(pulse,Math.exp(-Math.pow((v-o.d-1)/1.35,2)));
  const again=Math.exp(-Math.pow((fl-o.d-1)/1.5,2))*(o.own?1:.25);
  const seen=smooth((F[0]-o.d)/2.4),asked=smooth((F[1]-o.d)/2.2),done=smooth((F[2]-o.d)/2.2),pick=o.pick>=0;
  const hide=o.own?0:asked,lit=clamp(pulse*(o.own||F[1]<o.d?.95:.55)+(o.own?asked*(1-done*.74)*.8:0)+again+(pick?done:0));
  const idle=Math.sin(now/1400+o.X*.5+o.Z*.4)*.035;
  const y=pulse*.62+again*.35+idle+(o.own?asked*.16*(1-done):-asked*.28)+(pick?up*1.15:0);
  const p=at(o.X,y,o.Z),s=p[2];if(p[1]>H+90)continue;
  const l=at(o.X-.86,y,o.Z),R=at(o.X+.86,y,o.Z),a=at(o.X,y,o.Z+.5),b=at(o.X,y,o.Z-.5);
  const fog=clamp((21.5-o.Z)/13),al=fog*(.42+.58*seen)*(pick?1-gone*.85:1)*(1-.25*done*(pick?0:1));if(al<.02)continue;
  const sx=(o.face%6)*TW,sy=(o.face/6|0)*TH,ux=(R[0]-l[0])/TW,uy=(R[1]-l[1])/TW,vx=(b[0]-a[0])/TH,vy=(b[1]-a[1])/TH;
  /* the lit edge under a lifted record gives it weight */
  if(y>.12&&!(pick&&gone)){const e0=at(o.X-.82,y,o.Z-.5),e1=at(o.X+.82,y,o.Z-.5),h=Math.min(.16,y*.3)*s;x.setTransform(dpr,0,0,dpr,0,0);x.globalAlpha=al*.85;x.fillStyle=lit>.4?"#7E9A08":"#23281A";x.beginPath();x.moveTo(e0[0],e0[1]);x.lineTo(e1[0],e1[1]);x.lineTo(e1[0],e1[1]+h);x.lineTo(e0[0],e0[1]+h);x.fill()}
  x.setTransform(ux*dpr,uy*dpr,vx*dpr,vy*dpr,((l[0]+R[0])/2-ux*TW/2-vx*TH/2)*dpr,((a[1]+b[1])/2-uy*TW/2-vy*TH/2)*dpr);
  const put=(n,v)=>{if(v>.02){x.globalAlpha=v;x.drawImage(atlas[n],sx,sy,TW,TH,0,0,TW,TH)}};
  put(0,al*(1-hide));put(2,al*hide);put(1,al*lit);
 }
 /* light rises from the picked records to the answer */
 if(up){x.setTransform(dpr,0,0,dpr,0,0);x.globalCompositeOperation="lighter";
  for(const o of picks){const b=at(o.X,.1,o.Z),w=1.5*b[2],h=H*.5*up;x.globalAlpha=.8-gone*.4;x.drawImage(ray,b[0]-w,b[1]-h,w*2,h*1.12)}
  x.globalCompositeOperation="source-over"}
 x.globalAlpha=1;
}
/* ---- the words ---- */
let step=-1;
function words(t){
 const s=t<T.pass[0]?0:t<T.pass[1]?1:t<T.pass[2]?2:t<T.end?3:4;
 if(s!==step){step=s;root.dataset.step=s;
  if(s>0&&s<4){const [a,,c]=K.steps[s-1];line.textContent=a;noun.textContent=c;for(const n of[line,noun])n.getAnimations().forEach(v=>v.cancel()),n.animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],{duration:380,easing:"cubic-bezier(.22,1,.36,1)"})}
  if(s===4&&!landed)land()}
 if(s>0&&s<4){const from=s===1?0:K.steps[s-2][1],k=1-Math.pow(1-clamp((t-T.pass[s-1])/900),3);num.textContent=fmt(lerp(from,K.steps[s-1][1],k))}
}
/* each picked record flies up and turns into its card */
function land(){
 landed=true;if(reduce)return;const S=stage.getBoundingClientRect();
 [...cards.children].forEach((c,i)=>{const o=picks[Math.min(i,picks.length-1)],r=c.getBoundingClientRect();if(!o||!r.width)return;const p=at(o.X,1.15,o.Z),k=1.72*p[2]/r.width;
  c.animate([{transform:`translate(${p[0]-(r.left-S.left+r.width/2)}px,${p[1]-(r.top-S.top+r.height/2)}px) rotateX(58deg) scale(${k})`,opacity:.9},{transform:"none",opacity:1}],{duration:900,delay:i*110,easing:"cubic-bezier(.2,.85,.2,1)",fill:"backwards"})});
}
function start(){landed=false;step=-1;t0=performance.now();flash=-9999;if(reduce){words(1e6);draw(0)}else if(!raf&&on)raf=requestAnimationFrame(frame)}
function frame(now){raf=0;if(!on)return;mx+=(tx-mx)*.05;my+=(ty-my)*.05;words(now-t0);draw(now);raf=requestAnimationFrame(frame)}
fill();lay();
if(reduce){start();document.fonts.ready.then(()=>{faces();draw(0)})}
else{
 root.dataset.step=0;t0=1e12;document.fonts.ready.then(faces);let begun=false;
 new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on&&!raf)raf=requestAnimationFrame(frame)},{rootMargin:"100px 0px"}).observe(stage);
 const io=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!begun){begun=true;io.disconnect();start()}},{threshold:.55});io.observe(stage);
 stage.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const r=stage.getBoundingClientRect();tx=(e.clientX-r.left)/W*2-1;ty=(e.clientY-r.top)/H*2-1});stage.addEventListener("pointerleave",()=>{tx=ty=0});
}
new ResizeObserver(()=>{if(stage.clientWidth!==W||stage.clientHeight!==H){lay();if(reduce)draw(0)}}).observe(stage);
})();
