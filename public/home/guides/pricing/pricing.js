/* Pricing page. One 3D week of bookings. The package you pick changes what it can do:
   0 Starter: it counts. 1 Server: it lifts a booking and waits for a yes. 2 MCP App: it turns into a flat screen you can use. */
(function(){
 var d=document,H=d.documentElement,$=function(s){return d.querySelector(s)},all=function(s){return [].slice.call(d.querySelectorAll(s))};
 var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 H.classList.add('js');
 var box=$('.box'),cmp=$('.cmp'),radios=all('.opt input'),bks=all('.bk'),sara=$('.sara'),num=$('.n'),say=$('.say'),scene=$('.scene'),stage=$('.stage'),
  DAY=['Monday','Tuesday','Wednesday','Thursday','Friday'],PACK=[['Starter','$999',10],['Server','from $1,990',21],['MCP App','from $3,490',30]],T=[],on=1;
 function later(f,ms){T.push(setTimeout(f,calm?0:ms))}
 function time(r){var h=8+r;return (h>12?h-12:h)+':00 '+(h<12?'am':'pm')}
 function put(b){b.style.setProperty('--c',b.dataset.c-1);b.style.setProperty('--r',b.dataset.r-1);
  b.setAttribute('aria-label',b.textContent+', '+b.dataset.w+', '+DAY[b.dataset.c-1]+' '+time(+b.dataset.r))}
 function pick(i){var p=PACK[i];
  T.forEach(clearTimeout);T=[];on=i;box.dataset.on=cmp.dataset.on=i;box.style.setProperty('--i',i);box.classList.remove('flying');radios[i].checked=true;
  bks.forEach(function(b){b.classList.remove('lit');b.tabIndex=i===2?0:-1});
  /* the choice goes with the visitor: button text, booking form, dates */
  $('.pk').textContent=p[0];$('.dy').textContent=p[2];$('.d5').hidden=i===0;$('.fb').textContent=i?'users\u2019':'team\u2019s';
  all('[data-cal]').forEach(function(a){a.href=a.href.split('?')[0]+'?notes='+encodeURIComponent('I am interested in the '+p[0]+' package ('+p[1]+').')});
  if(i===0){num.textContent=calm?bks.length:0;
   bks.slice().sort(function(a,b){return a.dataset.c-b.dataset.c||a.dataset.r-b.dataset.r}).forEach(function(b,k){later(function(){b.classList.add('lit');num.textContent=k+1},350+k*110)})}
  if(i===2)say.textContent='Here it is. Drag a booking to another day.'}
 radios.forEach(function(r,i){r.addEventListener('change',function(){pick(i)})});
 /* Server: nothing moves before the yes */
 var act=$('#yes').parentNode,ask=act.innerHTML;
 function wire(){$('#yes').addEventListener('click',function(){
  box.classList.add('flying');sara.dataset.c=5;sara.dataset.r=7;put(sara);
  later(function(){box.classList.remove('flying');box.classList.add('moved')},480);
  act.querySelector('.ask').innerHTML='Done. <span>Sara is booked for Friday.</span>';
  var b=$('#yes');b.remove();var a=d.createElement('button');a.type='button';a.className='btn sec sm';a.textContent='Play again';act.appendChild(a);a.focus({preventScroll:true});
  a.addEventListener('click',function(){reset();$('#yes').focus({preventScroll:true})})})}
 function reset(){box.classList.remove('moved','flying');bks.forEach(function(b){b.dataset.c=b.c0;b.dataset.r=b.r0;put(b)});act.innerHTML=ask;wire()}
 bks.forEach(function(b){b.c0=b.dataset.c;b.r0=b.dataset.r;put(b)});act.setAttribute('aria-live','polite');say.setAttribute('aria-live','polite');wire();
 /* MCP App: drag a booking, or use the arrow keys */
 function fits(b,c,r){var l=+b.dataset.l;if(c<1||c>5||r<1||r+l>9)return false;
  return bks.every(function(o){return o===b||+o.dataset.c!==c||r+l<=+o.dataset.r||r>=+o.dataset.r+ +o.dataset.l})}
 function drop(b,c,r){if(fits(b,c,r)&&(c!=b.dataset.c||r!=b.dataset.r)){b.dataset.c=c;b.dataset.r=r;say.textContent=b.textContent+' is now on '+DAY[c-1]+' at '+time(r)+'.'}
  else if(c!=b.dataset.c||r!=b.dataset.r)say.textContent='That time is taken. Try another one.';
  else say.textContent=b.textContent+', '+b.dataset.w+'. '+DAY[c-1]+' at '+time(r)+'.';
  if(b===sara)box.classList.toggle('moved',b.dataset.c==5&&b.dataset.r==7);put(b)}
 bks.forEach(function(b){var g=null;
  b.addEventListener('pointerdown',function(e){if(on!==2||e.button)return;var s=b.getBoundingClientRect().width/88;g={x:e.clientX,y:e.clientY,s:s,c:+b.dataset.c,r:+b.dataset.r,nc:+b.dataset.c,nr:+b.dataset.r};b.setPointerCapture(e.pointerId);b.classList.add('drag')});
  b.addEventListener('pointermove',function(e){if(!g)return;var l=+b.dataset.l,c=Math.max(0,Math.min(4,g.c-1+(e.clientX-g.x)/g.s/96)),r=Math.max(0,Math.min(8-l,g.r-1+(e.clientY-g.y)/g.s/40));
   b.style.setProperty('--c',c);b.style.setProperty('--r',r);g.nc=Math.round(c)+1;g.nr=Math.round(r)+1});
  function end(){if(!g)return;var q=g;g=null;b.classList.remove('drag');drop(b,q.nc,q.nr)}
  b.addEventListener('pointerup',end);b.addEventListener('pointercancel',function(){if(g){g=null;b.classList.remove('drag');put(b)}});
  b.addEventListener('keydown',function(e){var m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(on===2&&m){e.preventDefault();var c=+b.dataset.c+m[0],r=+b.dataset.r+m[1];if(c>0&&c<6&&r>0&&r+ +b.dataset.l<10)drop(b,c,r)}})});
 /* size the week to the space between the question and the answer */
 function size(){var w=stage.clientWidth,h=stage.clientHeight,p=w<440,free=h-(p?146:172),S=function(k,v){scene.style.setProperty(k,v)},iso=Math.min((w-(p?26:44))/548,free/318),f=Math.min((w-(p?24:40))/512,free/424);
  S('--iso',iso.toFixed(3));S('--flat',f.toFixed(3));S('--iy',(p?0:4)+'px');S('--fy',(36*f-(p?3:2))+'px')}
 new ResizeObserver(size).observe(stage);size();
 pick(1);requestAnimationFrame(function(){H.classList.add('motion')});
})();
