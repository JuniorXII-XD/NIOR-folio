'use strict';
(()=>{
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');let reduce=motionPreference.matches;motionPreference.addEventListener('change',e=>{reduce=e.matches;});
const fine=matchMedia('(hover: hover) and (pointer: fine)').matches,body=document.body;
const ready=()=>body.classList.contains('ready');
const SUITS=['♠','♥','♦','♣'];

/* 1. Star field with twinkle, scroll parallax and shooting stars */
if(!reduce){
 const c=document.createElement('canvas');c.id='star-field';c.setAttribute('aria-hidden','true');body.prepend(c);const g=c.getContext('2d');
 let W,H,stars=[],shoot=null,nextShoot=performance.now()+4000,raf=0,sy=0,previous=null;
 function size(){const d=Math.min(devicePixelRatio||1,innerWidth<=800?1.25:1.75);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;g.setTransform(d,0,0,d,0,0);
  const n=Math.min(innerWidth<=800?45:140,Math.round(W*H/12000));stars=Array.from({length:n},()=>({x:Math.random()*W,y:Math.random()*H,z:.2+Math.random()*.8,p:Math.random()*6.28,s:.6+Math.random()*1.4}))}
 addEventListener('resize',size);size();
 function tick(now){raf=0;if(!ready()||document.hidden||reduce){previous=null;return;}raf=requestAnimationFrame(tick);
  const dt=previous!==null?Math.min((now-previous)/(1000/60),3):0;previous=now;
  sy+=(scrollY-sy)*(1-Math.pow(.92,dt));g.clearRect(0,0,W,H);
  for(const s of stars){const y=((s.y-sy*s.z*.35)%H+H)%H,a=.25+.55*(.5+.5*Math.sin(now*.0013*s.s+s.p));g.globalAlpha=Math.min(1,a*s.z*1.5);g.fillStyle=s.z>.8?'#dbeaff':'#9fc0ea';g.beginPath();g.arc(s.x,y,s.z*1.5,0,6.283);g.fill()}
  if(!shoot&&now>nextShoot){const x=Math.random()*W*.8+W*.1;shoot={x,y:Math.random()*H*.4,vx:5+Math.random()*4,vy:2.5+Math.random()*2,life:0};nextShoot=now+5000+Math.random()*7000}
  if(shoot){shoot.x+=shoot.vx*dt;shoot.y+=shoot.vy*dt;shoot.life+=dt;const l=Math.max(0,1-shoot.life/70),gr=g.createLinearGradient(shoot.x,shoot.y,shoot.x-shoot.vx*14,shoot.y-shoot.vy*14);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#9fc8ff00');g.globalAlpha=l;g.strokeStyle=gr;g.lineWidth=1.6;g.beginPath();g.moveTo(shoot.x,shoot.y);g.lineTo(shoot.x-shoot.vx*14,shoot.y-shoot.vy*14);g.stroke();if(l<=0)shoot=null}
  g.globalAlpha=1}
 function resume(){cancelAnimationFrame(raf);raf=0;previous=null;if(ready()&&!document.hidden&&!reduce)raf=requestAnimationFrame(tick);}
 document.addEventListener('visibilitychange',resume);motionPreference.addEventListener('change',resume);
 new MutationObserver(resume).observe(body,{attributes:true,attributeFilter:['class']});resume();
}

/* 2. Cursor spotlight */
if(fine&&!reduce){
 const s=document.createElement('div');s.className='spotlight';s.setAttribute('aria-hidden','true');body.append(s);let x=0,y=0,tx=0,ty=0,run=0;
 const loop=()=>{if(reduce||document.hidden){run=0;return;}x+=(tx-x)*.14;y+=(ty-y)*.14;s.style.setProperty('--sx',x+'px');s.style.setProperty('--sy',y+'px');run=Math.abs(tx-x)+Math.abs(ty-y)>.5?requestAnimationFrame(loop):0};
 addEventListener('pointermove',e=>{if(reduce||e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;if(!s.classList.contains('on')){x=tx;y=ty;s.classList.toggle('on',ready())}if(!run)run=requestAnimationFrame(loop)},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>s.classList.remove('on'));
}

/* 3. Scroll glow bar */
{const b=document.createElement('div');b.className='scroll-glow';b.setAttribute('aria-hidden','true');body.append(b);
 const upd=()=>{const m=document.documentElement.scrollHeight-innerHeight;b.style.setProperty('--p',m>0?Math.min(1,scrollY/m):0)};addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd()}

/* 4. Text scramble on NIOR (keeps the glowing period) */
{const h=document.querySelector('h1');const node=h&&[...h.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
 if(node&&!reduce){const final=node.textContent,glyphs='♠♥♦♣NIOR/\\*+';let t=0;
  const run=()=>{cancelAnimationFrame(t);if(reduce)return;let start=null;const step=now=>{if(reduce){node.textContent=final;return;}start??=now;const f=(now-start)/(1000/60);node.textContent=[...final].map((ch,i)=>f/3>i+1?ch:glyphs[Math.floor(Math.random()*glyphs.length)]).join('');if(f/3<final.length+1)t=requestAnimationFrame(step);else node.textContent=final};t=requestAnimationFrame(step)};
  h.addEventListener('pointerenter',run);
  new MutationObserver(()=>{if(ready())setTimeout(run,350)}).observe(body,{attributes:true,attributeFilter:['class']});}}

/* 5. Reveal headings on scroll */
{const els=document.querySelectorAll('.works-heading h2,.works-eyebrow:first-child,.contact-heading h2,.contact-list .social-card,.contact-end');
 if(!reduce&&'IntersectionObserver' in window){els.forEach((e,i)=>{e.classList.add('rv');e.style.transitionDelay=(i%3)*.08+'s'});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});els.forEach(e=>io.observe(e))}}

/* 6. Marquee that speeds up and flips with scroll velocity */
{const contact=document.getElementById('contact');if(contact){
 const m=document.createElement('div');m.className='marquee';m.setAttribute('aria-hidden','true');
 const words=['CODE','DESIGN','PHOTOGRAPHY','CURIOSITY','MIDNIGHT'];const one=words.map((w,i)=>`<span>${w}<b>${SUITS[i%4]}</b></span>`).join('')+'<span><i>NIOR</i><b>✦</b></span>';
 m.innerHTML=`<div class="marquee-track">${one}${one}${one}${one}</div>`;contact.before(m);
 const tr=m.firstChild;let off=0,dir=-1,v=0,ls=scrollY,vis=false,raf=0,previous=null;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function stop(){cancelAnimationFrame(raf);raf=0;previous=null;ls=scrollY;v=0;}
 function start(){stop();if(vis&&!document.hidden&&!motion.matches)raf=requestAnimationFrame(loop);}
 function loop(now){
  raf=0;
  const dt=previous!==null?Math.min((now-previous)/(1000/60),3):0;previous=now;
  const d=scrollY-ls;ls=scrollY;
  const velocity=dt>0?Math.max(-80,Math.min(80,d/dt)):0;
  v+=(velocity-v)*(1-Math.pow(.9,dt));
  if(Math.abs(v)>1)dir=v>0?-1:1;
  const half=tr.scrollWidth/2;
  if(half>0){off+=dir*(.7+Math.abs(v)*.6)*dt;off=((off%half)+half)%half-half;tr.style.transform=`translate3d(${off}px,0,0)`;}
  raf=requestAnimationFrame(loop);
 }
 new IntersectionObserver(entries=>{vis=entries[0].isIntersecting;start();}).observe(m);
 document.addEventListener('visibilitychange',start);motion.addEventListener('change',start);
}}

/* 7. Magnetic socials (work tilt is owned by works.js) */
if(fine&&!reduce){
 document.querySelectorAll('.social-card').forEach(el=>{
  let bounds=null;
  const reset=()=>{bounds=null;el.style.transform='';};
  el.addEventListener('pointerenter',()=>{bounds=el.getBoundingClientRect();});
  el.addEventListener('pointermove',e=>{if(reduce||e.pointerType!=='mouse'||!bounds)return;const r=bounds,x=Math.max(-.5,Math.min(.5,(e.clientX-r.left)/r.width-.5)),y=Math.max(-.5,Math.min(.5,(e.clientY-r.top)/r.height-.5));el.style.transform=`translate(${x*14}px,${y*10-3}px)`;});
  el.addEventListener('pointerleave',reset);el.addEventListener('blur',reset,true);
  addEventListener('scroll',reset,{passive:true});addEventListener('resize',reset);motionPreference.addEventListener('change',reset);
 })}

/* 8. Suit burst on click/tap: the "trick" */
if(!reduce){const pool=Array.from({length:24},()=>{const e=document.createElement('i');e.className='suit-burst';e.setAttribute('aria-hidden','true');e.style.opacity=0;body.append(e);return e});let k=0;
 addEventListener('pointerdown',e=>{if(reduce||!e.isPrimary||!ready())return;for(let n=0;n<6;n++){const el=pool[k++%pool.length];el.getAnimations().forEach(a=>a.cancel());el.textContent=SUITS[(Math.random()*4)|0];const a=Math.random()*6.283,d=40+Math.random()*70,x=e.clientX,y=e.clientY;
  el.animate([{transform:`translate(${x}px,${y}px) scale(.4) rotate(0)`,opacity:1},{transform:`translate(${x+Math.cos(a)*d}px,${y+Math.sin(a)*d+30}px) scale(${.8+Math.random()*.7}) rotate(${(Math.random()-.5)*240}deg)`,opacity:0}],{duration:700+Math.random()*300,easing:'cubic-bezier(.1,.7,.3,1)'})}},{passive:true})}
})();

/* ===== Round 2 ===== */
(()=>{
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');let reduce=motionPreference.matches;motionPreference.addEventListener('change',e=>{reduce=e.matches;});
const fine=matchMedia('(hover: hover) and (pointer: fine)').matches,body=document.body,SUITS=['♠','♥','♦','♣'];
const ready=()=>body.classList.contains('ready');

/* Aurora behind everything */
{const a=document.createElement('div');a.className='aurora';a.setAttribute('aria-hidden','true');a.innerHTML='<i></i><i></i><i></i>';body.prepend(a)}

/* Hero chromatic split follows the cursor */
if(fine&&!reduce){const h=document.querySelector('h1');let visible=false;if(h)new IntersectionObserver(es=>{visible=es[0].isIntersecting;}).observe(h);if(h)addEventListener('pointermove',e=>{if(reduce||!visible||e.pointerType!=='mouse')return;h.style.setProperty('--hx',((e.clientX/innerWidth)*2-1).toFixed(2));h.style.setProperty('--hy',((e.clientY/innerHeight)*2-1).toFixed(2))},{passive:true})}

/* Glitter on the profile card */
{const f=document.querySelector('.card-border');if(f){const s=document.createElement('div');s.className='sparkle';s.setAttribute('aria-hidden','true');f.append(s)}}

/* Custom cursor: ring with context labels */
if(fine&&!reduce){
 const ring=document.createElement('div'),dot=document.createElement('div');ring.className='c-ring';dot.className='c-dot';ring.setAttribute('aria-hidden','true');dot.setAttribute('aria-hidden','true');body.append(ring,dot);
 let x=0,y=0,tx=0,ty=0,raf=0;
 const loop=()=>{if(reduce||document.hidden){raf=0;return;}x+=(tx-x)*.2;y+=(ty-y)*.2;ring.style.transform=`translate(${x}px,${y}px)`;raf=Math.abs(tx-x)+Math.abs(ty-y)>.3?requestAnimationFrame(loop):0};
 addEventListener('pointermove',e=>{if(reduce||e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;dot.style.transform=`translate(${tx}px,${ty}px)`;if(!ring.classList.contains('on')){x=tx;y=ty}
  const on=ready();ring.classList.toggle('on',on);dot.classList.toggle('on',on);
  const t=e.target.closest&&e.target.closest('.profile-card,.work-open,a,button');
  ring.classList.toggle('big',!!t&&(t.matches('.profile-card,.work-open')));ring.classList.toggle('link',!!t&&!t.matches('.profile-card,.work-open'));
  ring.textContent=t?(t.matches('.profile-card')?'FLIP':t.matches('.work-open')?'OPEN':''):'';
  if(!raf)raf=requestAnimationFrame(loop)},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>{ring.classList.remove('on');dot.classList.remove('on')});
}

/* Live Bangkok midnight clock (own element; the original footer is hidden after the intro) */
{const l=document.createElement('div');l.className='m-clock';l.setAttribute('aria-hidden','true');body.append(l);
 const fmt=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Bangkok'});
 const tick=()=>{const p=fmt.format(new Date()),hr=+p.slice(0,2);l.innerHTML=`<i></i>BANGKOK ${p}<span> — ${hr>=23||hr<4?'THE MIDNIGHT HOUR ♠':hr<12?'GOOD MORNING ♥':hr<18?'GOOD AFTERNOON ♦':'GOOD EVENING ♣'}</span>`};
 setInterval(tick,20000);tick()}

/* The trick: type "ace" or double-click the logo */
{const t=document.createElement('dialog');t.className='trick';t.setAttribute('aria-label','The Ace of Spades');
 t.innerHTML='<div class="ace"><b>A<br>♠</b><em>♠</em><b class="r">A<br>♠</b></div><p>NOW YOU SEE ME. · CLICK ANYWHERE TO VANISH</p>';body.append(t);
 let timer=0,returnFocus=null;
 const rain=()=>{if(reduce)return;for(let i=0;i<36;i++){const e=document.createElement('span');e.className='rain';e.textContent=SUITS[i%4];e.style.left=Math.random()*100+'vw';t.append(e);
  e.animate([{transform:'translateY(0) rotate(0)',opacity:1},{transform:`translateY(${innerHeight+80}px) rotate(${(Math.random()-.5)*540}deg)`,opacity:.1}],{duration:1800+Math.random()*1800,delay:Math.random()*900,easing:'ease-in',fill:'backwards'}).onfinish=()=>e.remove()}};
 const open=()=>{if(!ready()||t.open||document.querySelector('dialog[open]'))return;returnFocus=document.activeElement;t.showModal();t.classList.add('show');rain();clearTimeout(timer);timer=setTimeout(close,6500)};
 const close=()=>{if(!t.open)return;t.classList.remove('show');t.close();clearTimeout(timer);t.querySelectorAll('.rain').forEach(e=>e.remove());returnFocus?.focus({preventScroll:true});};
 t.addEventListener('cancel',e=>{e.preventDefault();close();});
 t.addEventListener('click',close);addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 let buf='';addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.isComposing||e.target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"])')||document.querySelector('dialog[open]')){buf='';return;}if(e.key.length!==1)return;buf=(buf+e.key.toLowerCase()).slice(-3);if(buf==='ace'){buf='';open()}});
 const brand=document.querySelector('.brand');if(brand){brand.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();if(e.detail<2)scrollTo({top:0,behavior:reduce?'instant':'smooth'});});brand.addEventListener('dblclick',e=>{e.preventDefault();open();});}
 console.log('%c♠ psst… type "ace" ','background:#0b1b36;color:#bcd9ff;padding:6px 10px;font:14px Georgia');}
})();

/* ===== Intro upgrade: sparks, speed lines, shake, letterbox, ghost words, optional sound ===== */
(()=>{
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)'),reduce=motionPreference.matches,body=document.body;
if(reduce||body.classList.contains('ready'))return;
const stage=document.getElementById('stage'),bar=document.getElementById('bar'),phase=document.getElementById('phase'),intro=document.getElementById('intro');
const TOTAL=6350,marks={cut:1100,fan:2460,scatter:3320,ace:4970,wave:5750,boom:5970};
/* DOM */
const fx=document.createElement('canvas');fx.id='fx';fx.setAttribute('aria-hidden','true');stage.after(fx);
for(const c of ['t','b']){const d=document.createElement('div');d.className='lb '+c;d.setAttribute('aria-hidden','true');body.append(d)}
const ghost=document.createElement('div');ghost.className='ghost-phase';ghost.setAttribute('aria-hidden','true');ghost.innerHTML='<span>'+phase.textContent+'</span>';stage.before(ghost);
const ui=document.createElement('div');ui.className='intro-ui';ui.innerHTML='<button id="snd" aria-pressed="false">♪ SOUND OFF</button>';body.append(ui);
/* Audio (opt-in; synthesized, no files) */
let ac=null,on=false;
function noise(dur,f0,f1,gain,type='bandpass',q=1.2){if(!on||!ac)return;const n=ac.createBuffer(1,ac.sampleRate*dur,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=n;const f=ac.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,ac.currentTime);f.frequency.exponentialRampToValueAtTime(f1,ac.currentTime+dur);const g=ac.createGain();g.gain.setValueAtTime(gain,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);s.connect(f).connect(g).connect(ac.destination);s.start()}
function tone(f0,f1,dur,gain,type='sine'){if(!on||!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,ac.currentTime);o.frequency.exponentialRampToValueAtTime(f1,ac.currentTime+dur);g.gain.setValueAtTime(gain,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+dur)}
const snd=document.getElementById('snd');snd.onclick=()=>{on=!on;ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();snd.textContent=on?'♪ SOUND ON':'♪ SOUND OFF';snd.setAttribute('aria-pressed',on);if(on)noise(.12,3000,9000,.25,'highpass')};
const sfx={cut(){noise(.09,5000,12000,.5,'highpass');tone(180,60,.18,.25,'triangle')},fan(){noise(.5,800,5000,.3)},scatter(){noise(.9,300,6000,.45);tone(90,40,.5,.3)},ace(){tone(120,900,1.2,.12,'sawtooth')},wave(){},boom(){tone(70,28,1,.6);noise(.7,1200,200,.35,'lowpass')}};
/* Canvas */
const g=fx.getContext('2d');let W,H,dpr;
function size(){dpr=Math.min(devicePixelRatio||1,1.8);W=innerWidth;H=innerHeight;fx.width=W*dpr;fx.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',size);size();
const parts=[],dust=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),z:Math.random(),p:Math.random()*6.28}));
function burst(n,{x=W/2,y=H/2,speed=6,spread=6.283,dir=0,life=60,hue=210,size=2,g:grav=.05,shape='c'}={}){for(let i=0;i<n;i++){const a=dir+(Math.random()-.5)*spread,v=speed*(.3+Math.random()*.9);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:life*(.6+Math.random()*.6),max:life,h:hue+Math.random()*50-10,s:size*(.5+Math.random()),g:grav,shape,r:Math.random()*6})}}
let shake=0,streak=0,wave=-1,warp=0,t=0,lastT=0,mx=0,my=0,smx=0,smy=0;
const move=e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;};addEventListener('pointermove',move,{passive:true});
const hit=m=>lastT<m&&t>=m;
function beats(){
 if(hit(marks.cut)){shake=9;streak=1;burst(70,{speed:9,spread:.35,dir:0,hue:200,size:1.8,g:0});burst(70,{speed:9,spread:.35,dir:Math.PI,hue:200,size:1.8,g:0});sfx.cut()}
 if(hit(marks.fan)){shake=4;burst(60,{y:H*.55,speed:7,spread:2.2,dir:-Math.PI/2,hue:220,size:1.6,g:.04,life:70});sfx.fan()}
 if(hit(marks.scatter)){shake=14;burst(150,{speed:13,hue:205,size:2.4,g:.02,life:80,shape:'d'});sfx.scatter()}
 if(hit(marks.ace)){sfx.ace()}
 if(hit(marks.wave)){wave=0}
 if(hit(marks.boom)){shake=20;burst(180,{speed:16,hue:200,size:2.6,g:0,life:70,shape:'d'});sfx.boom()}}
let introRaf=0,finished=false;
 function cleanup(){if(finished)return;finished=true;cancelAnimationFrame(introRaf);removeEventListener('resize',size);removeEventListener('pointermove',move);document.removeEventListener('visibilitychange',resumeIntro);phaseObserver.disconnect();readyObserver.disconnect();motionPreference.removeEventListener('change',cleanup);stage.style.transform='';fx.remove();ghost.remove();ui.remove();document.querySelectorAll('.lb').forEach(e=>e.remove());if(ac)ac.close();}
 function resumeIntro(){cancelAnimationFrame(introRaf);if(!finished&&!document.hidden)introRaf=requestAnimationFrame(frame);}
 function frame(now){
 if(body.classList.contains('ready')||motionPreference.matches){cleanup();return;}
 if(document.hidden)return;
 introRaf=requestAnimationFrame(frame);
 t=parseFloat(bar.style.width||'0')/100*TOTAL;if(t<lastT-500)lastT=t;
 const dt=Math.min(Math.max(0,t-lastT)/(1000/60),3);beats();
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
 /* dust motes */
 for(const d of dust){const y=((d.y-t*.00002*(.3+d.z))%1+1)%1,x=d.x+Math.sin(t*.0004+d.p)*.01,a=.15+.35*(.5+.5*Math.sin(t*.002+d.p));g.fillStyle=`rgba(170,205,255,${a*d.z})`;g.beginPath();g.arc(x*W,y*H,.6+d.z*1.6,0,6.283);g.fill()}
 /* streak at the cut */
 if(streak>.01){const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(160,200,255,0)');gr.addColorStop(.5,`rgba(230,242,255,${streak})`);gr.addColorStop(1,'rgba(160,200,255,0)');g.fillStyle=gr;const hh=1+streak*3;g.fillRect(0,H/2-hh/2,W,hh);g.fillStyle=`rgba(120,170,255,${streak*.18})`;g.fillRect(0,H/2-18*streak,W,36*streak);streak*=Math.pow(.9,dt)}
 /* warp lines during ace rush */
 if(t>marks.ace){const q=Math.min(1,(t-marks.ace)/1160);warp=q*q;const n=70,cx=W/2,cy=H/2,R=Math.hypot(W,H)/2;g.lineCap='round';for(let i=0;i<n;i++){const a=i/n*6.283+i*1.7,len=R*(.05+warp*.5)*(.4+((i*37)%10)/10),r0=R*(.08+((i*13)%10)/60)+warp*R*.5*(((i*7)%10)/10);g.strokeStyle=`rgba(190,222,255,${.06+warp*.45*(((i*11)%10)/10+.2)})`;g.lineWidth=.6+warp*1.6;g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a)*(r0+len),cy+Math.sin(a)*(r0+len));g.stroke()}
  const gl=g.createRadialGradient(cx,cy,0,cx,cy,R*.6);gl.addColorStop(0,`rgba(180,215,255,${warp*.35})`);gl.addColorStop(1,'rgba(180,215,255,0)');g.fillStyle=gl;g.fillRect(0,0,W,H)}
 /* shockwave */
 if(wave>=0){wave+=.035*dt;const R=Math.hypot(W,H)/2*wave*1.4;g.strokeStyle=`rgba(210,232,255,${Math.max(0,1-wave)*.9})`;g.lineWidth=2+(1-wave)*10;g.beginPath();g.arc(W/2,H/2,R,0,6.283);g.stroke();if(wave>1)wave=-1}
 /* particles */
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];const drag=Math.pow(.985,dt),travel=(1-drag)/(1-.985);p.x+=p.vx*travel;p.y+=p.vy*travel;p.vy+=p.g*dt;p.vx*=drag;p.vy*=drag;p.life-=dt;if(p.life<=0){parts.splice(i,1);continue}const a=p.life/p.max;g.fillStyle=`hsla(${p.h},90%,${70+a*20}%,${a})`;if(p.shape==='d'){g.save();g.translate(p.x,p.y);g.rotate(p.r+=.08*dt);g.fillRect(-p.s,-p.s*1.6,p.s*2,p.s*3.2);g.restore()}else{g.beginPath();g.arc(p.x,p.y,p.s*(.5+a),0,6.283);g.fill()}}
 g.globalCompositeOperation='source-over';
 /* camera: slow push in + mouse parallax + shake */
 smx+=(mx-smx)*(1-Math.pow(.94,dt));smy+=(my-smy)*(1-Math.pow(.94,dt));shake*=Math.pow(.88,dt);const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake,push=1+Math.min(1,t/1100)*0+Math.max(0,1-t/1400)*.04;
 stage.style.transform=`translate3d(${smx*10+sx}px,${smy*7+sy}px,0) rotate(${smx*.4}deg) scale(${push})`;
 lastT=t}
introRaf=requestAnimationFrame(frame);
 document.addEventListener('visibilitychange',resumeIntro);motionPreference.addEventListener('change',cleanup);
 const readyObserver=new MutationObserver(()=>{if(body.classList.contains('ready'))cleanup();});readyObserver.observe(body,{attributes:true,attributeFilter:['class']});
/* Phase words: kinetic title + ghost word */
let prev=phase.textContent;
const phaseObserver=new MutationObserver(()=>{const w=phase.textContent;if(w===prev)return;prev=w;
 phase.animate([{opacity:0,filter:'blur(10px)',letterSpacing:'.5em',transform:'translateY(10px)'},{opacity:1,filter:'none',letterSpacing:'0',transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'});
 const s=ghost.firstChild;s.textContent=w.replace('.','');s.animate([{opacity:0,transform:'scale(1.25)',filter:'blur(14px)'},{opacity:1,transform:'scale(1)',filter:'none'}],{duration:900,easing:'cubic-bezier(.16,1,.3,1)'})});phaseObserver.observe(phase,{childList:true,characterData:true,subtree:true});
})();

(()=>{const motion=matchMedia('(prefers-reduced-motion: reduce)');motion.addEventListener('change',()=>{if(!motion.matches)return;document.querySelectorAll('.suit-burst,.rain').forEach(e=>e.getAnimations().forEach(a=>a.cancel()));});})();
