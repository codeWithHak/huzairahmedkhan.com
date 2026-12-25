/* A small 3D city at night, drawn on a canvas. A van drives the route and the camera goes with it.
   cityMap(W,H) returns {el, draw(progress 0..1, time ms, lookX, lookY)} */
window.cityMap=function(W,H){
const phone=W<520,C=78,R=9,cv=document.createElement("canvas"),dpr=Math.min(2,devicePixelRatio||1),x=cv.getContext("2d");
cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText="position:absolute;inset:0;width:100%;height:100%";cv.setAttribute("aria-hidden","true");
const hash=(a,b,c)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s)};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
/* the route: corners on the street grid, rounded, then cut into small steps */
const G=[[-4,1],[-2,1],[-2,-1],[1,-1],[1,1],[3,1],[3,0],[4.5,0]],way=[];
G.forEach((p,i)=>{const a=G[i-1],b=G[i+1];if(!a||!b){way.push([p[0]*C,p[1]*C]);return}
 const u=[Math.sign(p[0]-a[0]),Math.sign(p[1]-a[1])],w=[Math.sign(b[0]-p[0]),Math.sign(b[1]-p[1])],r=17,A=[p[0]*C-u[0]*r,p[1]*C-u[1]*r],B=[p[0]*C+w[0]*r,p[1]*C+w[1]*r];
 for(let k=0;k<=8;k++){const t=k/8,q=1-t;way.push([q*q*A[0]+2*q*t*p[0]*C+t*t*B[0],q*q*A[1]+2*q*t*p[1]*C+t*t*B[1]])}});
const pts=[way[0]];for(let i=1;i<way.length;i++){const a=way[i-1],b=way[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/9));for(let k=1;k<=n;k++)pts.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}
const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
const L=len[len.length-1];
const at=d=>{d=clamp(d,0,L);let i=1;while(i<len.length-1&&len[i]<d)i++;const t=(d-len[i-1])/(len[i]-len[i-1]||1),a=pts[i-1],b=pts[i];return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),i]};
/* the buildings */
const HOME=[4,-1],blocks=[];
for(let i=-10;i<11;i++)for(let j=-9;j<6;j++){
 const x0=i*C+R,y0=j*C+R,s=C-2*R,h=hash(i,j,1),home=i===HOME[0]&&j===HOME[1],park=(i===-1&&j===0)||(i===2&&j===-2)||(i===-5&&j===0)||h>.95,b={cx:x0+s/2,cy:y0+s/2,x0,y0,s,park,home,parts:[],trees:[]};
 const near=pts.some(p=>p[1]<y0+s&&p[1]>y0-26&&p[0]>x0-14&&p[0]<x0+s+14),top=(k,m)=>(near?.42:1)*(12+m*Math.pow(hash(i,j,k),1.7));
 const add=(a,c,w,d,z)=>b.parts.push({x0:x0+a,y0:y0+c,x1:x0+a+w,y1:y0+c+d,z,seed:i*31+j*17+a+c});
 if(park){for(let k=0;k<9;k++)b.trees.push([x0+7+hash(i,j,k+20)*(s-14),y0+7+hash(i,j,k+40)*(s-14),4+hash(i,j,k+60)*4])}
 else if(home){add(10,10,s-20,s-20,30)}
 else if(h<.3)add(2,2,s-4,s-4,top(2,54));
 else if(h<.62){add(2,2,s/2-4,s-4,top(3,62));add(s/2+2,2,s/2-4,s-4,top(4,44))}
 else{const q=s/2-4;add(2,2,q,q,top(5,74));add(s/2+2,2,q,q,top(6,48));add(2,s/2+2,q,q,top(7,40));add(s/2+2,s/2+2,q,q,top(8,56))}
 blocks.push(b)}
const col=(a,b,t,f)=>{const c=k=>Math.round(lerp(lerp(a[k],b[k],t),FOG[k],f));return"rgb("+c(0)+","+c(1)+","+c(2)+")"};
const FOG=[11,13,8],ROOF=[60,67,46],LEFT=[33,38,25],FRONT=[44,50,33],LAWN=[45,61,20],PAD=[25,29,18],LIME=[191,230,0],HOT=[150,182,20];
let cam;
function P(a,b,z){const dx=a-cam.x,dy=b-cam.y,X=dx*cam.c-dy*cam.s,Y=dx*cam.s+dy*cam.c,D=Math.max(60,cam.d-(Y*cam.cp+z*cam.sp));return[cam.ox+cam.f*X/D,cam.oy-cam.f*(z*cam.cp-Y*cam.sp)/D,D]}
function poly(q,fill){x.beginPath();q.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle=fill;x.fill()}
function line(from,to,w,color){x.beginPath();let on=false;for(let d=from;;d=Math.min(to,d+9)){const q=at(d),p=P(q[0],q[1],0);on?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]);on=true;if(d>=to)break}x.lineWidth=w*cam.k;x.strokeStyle=color;x.stroke()}
function draw(p,time,lx,ly){
 const go=L*p,van=at(go),back=at(go-10),end=pts[pts.length-1],there=clamp((p-.97)/.03,0,1);
 const yaw=-.42+lx*.16,pitch=.86+ly*.1,zoom=phone?1.06:1.3;
 cam={x:lerp(phone?40:30,van[0],phone?.88:.66),y:lerp(-10,van[1],.6)-(phone?6:10),c:Math.cos(yaw),s:Math.sin(yaw),cp:Math.cos(pitch),sp:Math.sin(pitch),d:760,f:760*zoom,k:zoom,ox:W*(phone?.54:.6),oy:H*(phone?lerp(.64,.86,p*p):lerp(.5,.68,p*p))};
 const back2=cam.d*cam.cp,ex=cam.x+back2*cam.s,ey=cam.y+back2*cam.c;
 x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle="#0E110A";x.fillRect(0,0,W,H);x.lineCap=x.lineJoin="round";
 const seen=[];
 for(const b of blocks){const q=P(b.cx,b.cy,0),m=110*cam.f/q[2];if(q[0]<-m||q[0]>W+m||q[1]<-m*.6||q[1]>H+m*1.3)continue;b.q=q;b.fog=clamp((q[2]-820)/520,0,.92);seen.push(b)}
 for(const b of seen){const a=b.x0,c=b.y0,s=b.s;poly([P(a,c,0),P(a+s,c,0),P(a+s,c+s,0),P(a,c+s,0)],b.park?col(LAWN,LIME,0,b.fog):col(PAD,LIME,0,b.fog))}
 /* light on the street, then the route */
 const v=P(van[0],van[1],0),glow=(q,r,a)=>{const g=x.createRadialGradient(q[0],q[1],0,q[0],q[1],r);g.addColorStop(0,"rgba(191,230,0,"+a+")");g.addColorStop(1,"rgba(191,230,0,0)");x.fillStyle=g;x.fillRect(q[0]-r,q[1]-r,2*r,2*r)};
 glow(v,150*cam.k,.3);const e=P(end[0],end[1],0);glow(e,(90+70*there)*cam.k,.16+.26*there);
 line(go,L,4.5,"rgba(205,222,140,.42)");
 line(0,go,20,"rgba(191,230,0,.1)");line(0,go,11,"rgba(191,230,0,.22)");line(0,go,5,"#CDF01E");
 /* buildings, far ones first */
 seen.sort((a,b)=>b.q[2]-a.q[2]);
 for(const b of seen){
  for(const t of b.trees){const q=P(t[0],t[1],t[2]),r=t[2]*cam.f/q[2];x.beginPath();x.arc(q[0],q[1],r,0,7);x.fillStyle=col([72,96,30],LIME,0,b.fog);x.fill();x.beginPath();x.arc(q[0]-r*.25,q[1]-r*.3,r*.6,0,7);x.fillStyle=col([98,126,44],LIME,0,b.fog);x.fill()}
  if(b.parts.length>1)b.parts.sort((m,n)=>P(n.x0+n.x1>>1,n.y0+n.y1>>1,0)[2]-P(m.x0+m.x1>>1,m.y0+m.y1>>1,0)[2]);
  for(const o of b.parts){
   const mx=(o.x0+o.x1)/2,my=(o.y0+o.y1)/2,lit=b.home?.55+.45*there:.62*Math.pow(clamp(1-Math.hypot(mx-van[0],my-van[1])/150,0,1),1.4),z=o.z,f=b.fog;
   const t=[P(o.x0,o.y0,z),P(o.x1,o.y0,z),P(o.x1,o.y1,z),P(o.x0,o.y1,z)];
   const face=(a,b2,c,d,base,k)=>{const g0=P(a,b2,0),g1=P(c,d,0),t0=P(a,b2,z),t1=P(c,d,z);poly([g0,g1,t1,t0],col(base,b.home?LIME:HOT,lit*k,f));
    if(f>.6)return;const w=Math.hypot(c-a,d-b2),nx=Math.max(2,Math.floor(w/8)),nz=Math.floor((z-4)/8);x.beginPath();
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){if(hash(o.seed+i*3.1,j,k*9)>(b.home?.75:.3))continue;const u0=(i+.28)/nx,u1=(i+.72)/nx,h0=4+j*8,h1=h0+4,A=P(lerp(a,c,u0),lerp(b2,d,u0),h0),B=P(lerp(a,c,u1),lerp(b2,d,u1),h0),D=P(lerp(a,c,u1),lerp(b2,d,u1),h1),E=P(lerp(a,c,u0),lerp(b2,d,u0),h1);x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1]);x.lineTo(D[0],D[1]);x.lineTo(E[0],E[1])}
    x.fillStyle="rgba(246,240,190,"+(.62*(1-f)).toFixed(2)+")";x.fill()};
   if(ex<o.x0)face(o.x0,o.y0,o.x0,o.y1,LEFT,.55);if(ex>o.x1)face(o.x1,o.y1,o.x1,o.y0,LEFT,.55);if(ey>o.y1)face(o.x0,o.y1,o.x1,o.y1,FRONT,.8);
   poly(t,col(ROOF,b.home?LIME:HOT,lit*(b.home?1:.5),f));
   x.beginPath();x.moveTo(t[3][0],t[3][1]);x.lineTo(t[2][0],t[2][1]);x.lineWidth=1;x.strokeStyle="rgba(232,244,190,"+(.2*(1-f)).toFixed(2)+")";x.stroke();
  }}
 /* where a building stands in front of the route, let the route show through */
 line(go,L,3,"rgba(205,222,140,.3)");line(0,go,5,"#CDF01E");
 /* pin above the home */
 const hx=(HOME[0]+.5)*C,hy=(HOME[1]+.5)*C,lift=58+Math.sin(time/520)*2.5+6*there,q0=P(hx,hy,30),q1=P(hx,hy,lift),r=15*(phone?1:1.12);
 x.beginPath();x.moveTo(q0[0],q0[1]);x.lineTo(q1[0],q1[1]);x.lineWidth=2;x.strokeStyle="#D6F53C";x.stroke();
 if(there){const w=(time/1500)%1;x.beginPath();x.arc(q1[0],q1[1]-r*.6,r*(1+w*1.5),0,7);x.lineWidth=2;x.strokeStyle="rgba(214,245,60,"+(.8*(1-w)*there).toFixed(2)+")";x.stroke()}
 x.save();x.translate(q1[0],q1[1]-r*.6);x.shadowColor="rgba(0,0,0,.55)";x.shadowBlur=12;x.beginPath();x.arc(0,0,r,0,7);x.fillStyle="#CDF01E";x.fill();x.shadowBlur=0;x.beginPath();x.moveTo(-7,0);x.lineTo(0,-6.6);x.lineTo(7,0);x.lineTo(5,0);x.lineTo(5,6);x.lineTo(-5,6);x.lineTo(-5,0);x.closePath();x.fillStyle="#0B0C09";x.fill();x.restore();
 /* the van */
 let ax=van[0]-back[0],ay=van[1]-back[1],m=Math.hypot(ax,ay);if(m<.01){ax=1;ay=0;m=1}ax/=m;ay/=m;
 const V=(l,w,z)=>P(van[0]+ax*l-ay*w,van[1]+ay*l+ax*w,z);
 const beam=[V(12,-4,2),V(62,-17,0),V(62,17,0),V(12,4,2)],h0=V(12,0,2),h1=V(62,0,0),bg=x.createLinearGradient(h0[0],h0[1],h1[0],h1[1]);bg.addColorStop(0,"rgba(255,250,205,"+.6*(1-there)+")");bg.addColorStop(1,"rgba(255,250,205,0)");poly(beam,bg);
 const box=(l0,l1,w,z0,z1,side,roof)=>{const c=[[l0,-w],[l1,-w],[l1,w],[l0,w]];c.map((a,i)=>[a,c[(i+1)%4]]).map(s=>[s,V((s[0][0]+s[1][0])/2,(s[0][1]+s[1][1])/2,0)[2]]).sort((a,b)=>b[1]-a[1]).forEach(([s],i)=>poly([V(...s[0],z0),V(...s[1],z0),V(...s[1],z1),V(...s[0],z1)],side[i>2?1:0]));poly(c.map(a=>V(a[0],a[1],z1)),roof)};
 x.save();x.shadowColor="rgba(0,0,0,.6)";x.shadowBlur=10;poly([V(-13,-7,0),V(13,-7,0),V(13,7,0),V(-13,7,0)],"rgba(8,9,6,.9)");x.restore();
 box(6,13,5.6,1.5,8,["#AEB4A2","#C9CEBE"],"#E3E7DA");box(-13,6,6,1.5,14,["#B9BFAD","#DDE2D2"],"#FFFFFF");
 poly([V(-9,-3,14.1),V(2,-3,14.1),V(2,3,14.1),V(-9,3,14.1)],"#BFE600");
}
return{el:cv,draw}};
