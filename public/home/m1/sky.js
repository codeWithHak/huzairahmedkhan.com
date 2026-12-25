/* Makes the clouds drift slowly, in the hero. If this cannot run, the still picture stays. */
(function(){
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
const VS="attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}";
const FS=`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 box,pic;uniform float s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 float k=max(box.x/pic.x,box.y/pic.y);vec2 size=pic*k/box;
 vec2 u=vec2((v.x-.5)/size.x+.5,v.y/size.y);
 vec2 q=u*vec2(3.6,2.4)+s*.02;float e=.05;
 vec2 curl=vec2(n(q+vec2(0,e))-n(q-vec2(0,e)),n(q-vec2(e,0))-n(q+vec2(e,0)))/(2.*e);
 vec2 flow=(vec2(.055,.012)+curl*.035)*smoothstep(0.,4.,s);
 float a=fract(s*.055),b=fract(s*.055+.5);
 vec3 c=mix(texture2D(t,u-flow*(a-.5)).rgb,texture2D(t,u-flow*(b-.5)).rgb,abs(a*2.-1.));
 vec3 bg=vec3(11.,12.,9.)/255.;
 float glow=1.+.26*(n(u*2.2+vec2(s*.12,-s*.07))-.5)*smoothstep(0.,4.,s);
 gl_FragColor=vec4(bg+max(c-bg,0.)*glow,1.);
}`;
function start(sky,img){
 const cv=document.createElement("canvas"),gl=cv.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"});
 if(!gl)return;
 const pr=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(type);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))return;gl.attachShader(pr,o)}
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const at=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)}catch(e){return}
 for(const [k,x] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);
 const U=k=>gl.getUniformLocation(pr,k),us=U("s"),ub=U("box");gl.uniform2f(U("pic"),img.naturalWidth,img.naturalHeight);
 sky.append(cv);
 const size=()=>{const w=sky.clientWidth,h=sky.clientHeight,d=Math.min(devicePixelRatio||1,1.25);cv.width=w*d;cv.height=h*d;gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(ub,w,h)};
 size();new ResizeObserver(size).observe(sky);
 let on=false,raf=0,time=0,last=0;
 function frame(now){raf=0;if(!on)return;time+=Math.min(.05,(now-last)/1000);last=now;gl.uniform1f(us,time);gl.drawArrays(gl.TRIANGLES,0,3);
  cv.style.transform=img.style.transform="translate3d(0,"+(Math.max(0,scrollY)*.22).toFixed(1)+"px,0)";
  sky.classList.add("moving");raf=requestAnimationFrame(frame)}
 new IntersectionObserver(e=>{on=e[e.length-1].isIntersecting;if(on&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}}).observe(sky);
 cv.addEventListener("webglcontextlost",()=>{on=false;cv.remove()});
}
document.querySelectorAll(".sky").forEach(sky=>{const img=sky.querySelector("img"),go=()=>start(sky,img);if(img.complete&&img.naturalWidth)go();else img.addEventListener("load",go,{once:true})});
})();
