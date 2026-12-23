'use strict';
const canvas=document.getElementById('stage'),phase=document.getElementById('phase'),bar=document.getElementById('bar'),count=document.getElementById('count'),flash=document.getElementById('flash'),folio=document.getElementById('folio');
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'high-performance'});
let w,h,start=0,frame=0,done=false,last=0;const TOTAL=6350,N=32;
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10)},mix=(a,b,t)=>a+(b-a)*t;
function finish(){done=true;document.body.classList.add('ready');folio.inert=false;flash.style.opacity=0;document.getElementById('footer-right').textContent='A DIFFERENT PERSPECTIVE.';if(gl)gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)}
function texture(back){const c=document.createElement('canvas');c.width=300;c.height=440;const g=c.getContext('2d');g.fillStyle=back?'#dce8f5':'#f4f6f7';g.beginPath();g.roundRect(0,0,300,440,17);g.fill();g.strokeStyle='#a4b8d0';g.lineWidth=2;g.stroke();if(back){g.fillStyle='#132c51';g.fillRect(12,12,276,416);g.strokeStyle='#7099bd';g.lineWidth=1;g.strokeRect(23,23,254,394);g.save();g.beginPath();g.rect(29,29,242,382);g.clip();g.strokeStyle='#4e74975c';for(let k=-440;k<750;k+=18){g.beginPath();g.moveTo(k,0);g.lineTo(k+440,440);g.stroke();g.beginPath();g.moveTo(k,0);g.lineTo(k-440,440);g.stroke()}g.restore();g.translate(150,220);g.rotate(Math.PI/4);g.fillStyle='#102543';g.fillRect(-66,-66,132,132);g.strokeStyle='#9bbbd4';g.strokeRect(-61,-61,122,122);g.rotate(-Math.PI/4);g.fillStyle='#dceaff';g.textAlign='center';g.font='52px Georgia';g.fillText('N',0,15);g.font='10px sans-serif';g.fillText('M I D N I G H T',0,41)}else{g.fillStyle='#132743';g.font='34px Georgia';g.fillText('A',22,45);g.font='28px Georgia';g.fillText('♠',23,76);g.save();g.translate(300,440);g.rotate(Math.PI);g.font='34px Georgia';g.fillText('A',22,45);g.font='28px Georgia';g.fillText('♠',23,76);g.restore();g.textAlign='center';g.font='150px Georgia';g.fillText('♠',150,260);g.font='11px sans-serif';g.fillText('T H E  N E X T  T R I C K',150,316);g.font='16px Georgia';g.fillText('NIOR',150,342)}return c}
function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
function setup(){
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,`
attribute vec3 position;attribute vec3 normal;attribute vec2 uv;
uniform vec3 translation;uniform vec3 rotation;uniform float fan;uniform float aspect;uniform float fit;
varying vec2 vUv;varying vec3 vNormal;varying vec3 vWorld;
vec3 rotate(vec3 p){p=vec3(p.x*cos(fan)-p.y*sin(fan),p.x*sin(fan)+p.y*cos(fan),p.z);float a=rotation.x,b=rotation.y,c=rotation.z;p=vec3(p.x,p.y*cos(a)-p.z*sin(a),p.y*sin(a)+p.z*cos(a));p=vec3(p.x*cos(b)+p.z*sin(b),p.y,-p.x*sin(b)+p.z*cos(b));return vec3(p.x*cos(c)-p.y*sin(c),p.x*sin(c)+p.y*cos(c),p.z);}
void main(){vec3 p=(rotate(position)+translation)*fit;float z=750.-p.z;gl_Position=vec4(p.x*2./aspect,p.y*2.,(4020./3980.)*z-160000./3980.,z);vUv=uv;vNormal=rotate(normal);vWorld=p;}`));
gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
precision mediump float;uniform sampler2D artwork;uniform float opacity;uniform float edge;uniform float cue;varying vec2 vUv;varying vec3 vNormal;varying vec3 vWorld;
void main(){vec3 n=normalize(vNormal);vec3 light=normalize(vec3(-.6,.85,1.3));vec3 view=normalize(vec3(0.,0.,750.)-vWorld);float diffuse=max(dot(n,light),0.);float spec=pow(max(dot(n,normalize(light+view)),0.),50.);float rim=pow(1.-abs(dot(n,view)),3.);vec3 base=mix(texture2D(artwork,vUv).rgb,vec3(.77,.83,.91),edge);vec3 color=base*(.58+.45*diffuse)+vec3(.58,.75,1.)*spec*.32+vec3(.23,.38,.58)*rim*.21;float strip=1.-smoothstep(.015,.12,abs(vUv.x+.48*vUv.y-mix(-.22,1.8,smoothstep(.18,1.08,cue))));color*=mix(.23,1.,smoothstep(.15,1.15,cue));color+=vec3(.64,.78,1.)*strip*(1.-smoothstep(1.1,1.2,cue))*(.55+.35*edge);gl_FragColor=vec4(color,opacity);}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const uniforms={};for(const n of ['translation','rotation','fan','aspect','fit','opacity','edge','artwork','cue'])uniforms[n]=gl.getUniformLocation(program,n);
function tex(c){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
const back=tex(texture(true)),front=tex(texture(false));
// Rounded, closed solid: separate printed faces and a paper edge, sharing the depth buffer.
const perimeter=[],hw=75,hh=110,r=7,th=.82;for(let corner=0;corner<4;corner++){let a=corner*Math.PI/2,cx=[hw-r,-hw+r,-hw+r,hw-r][corner],cy=[hh-r,hh-r,-hh+r,-hh+r][corner];for(let j=0;j<=8;j++){let v=a+j*Math.PI/16;perimeter.push([cx+Math.cos(v)*r,cy+Math.sin(v)*r])}}
function mesh(side){let data=[];function put(p,n,uv){data.push(...p,...n,...uv)}for(let j=0;j<perimeter.length;j++){let a=perimeter[j],b=perimeter[(j+1)%perimeter.length];if(side){let z=side*th;for(const p of [[0,0],a,b])put([p[0],p[1],z],[0,0,side],[.5+(side===1?1:-1)*p[0]/150,.5+p[1]/220])}else{let dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),n=[dy/l,-dx/l,0];for(let p of [[...a,-th],[...b,-th],[...b,th],[...a,-th],[...b,th],[...a,th]])put(p,n,[0,0])}}const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return{buffer,count:data.length/8}}
const meshes=[mesh(1),mesh(-1),mesh(0)];const attrs=['position','normal','uv'].map(n=>gl.getAttribLocation(program,n));
gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(0,0,0,0);
function resize(){w=innerWidth;h=innerHeight;const dpr=Math.min(devicePixelRatio||1,1.8);canvas.width=w*dpr;canvas.height=h*dpr;gl.viewport(0,0,canvas.width,canvas.height);gl.uniform1f(uniforms.aspect,w/h);gl.uniform1f(uniforms.fit,750/h*Math.min(w/650,h/760,1.3))}addEventListener('resize',resize);resize();
return function draw(cards,t){gl.uniform1f(uniforms.cue,t*.001);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);cards.sort((a,b)=>a.z-b.z);for(const p of cards){if(p.alpha<.003)continue;gl.uniform3f(uniforms.translation,p.x,p.y,p.z);gl.uniform3f(uniforms.rotation,p.rx,p.ry,p.rz);gl.uniform1f(uniforms.fan,p.fan||0);gl.uniform1f(uniforms.opacity,p.alpha);meshes.forEach((m,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);attrs.forEach((a,j)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,j===2?2:3,gl.FLOAT,false,32,[0,12,24][j])});gl.bindTexture(gl.TEXTURE_2D,i===1?front:back);gl.uniform1f(uniforms.edge,i===2?1:0);gl.drawArrays(gl.TRIANGLES,0,m.count)})}}}
// All packet motion is in deck-local coordinates. Adjacent cards retain a
// 1.8-unit layer pitch around 1.64-unit solids; reindex only while disjoint.
const interleave=r=>r<16?r*2:(r-16)*2+1;
function deckPoint(x,y,z,p){let cy=Math.cos(p.rx),sy=Math.sin(p.rx),yy=y*cy-z*sy,zz=y*sy+z*cy;y=yy;z=zz;cy=Math.cos(p.ry);sy=Math.sin(p.ry);let xx=x*cy+z*sy;zz=-x*sy+z*cy;x=xx;z=zz;cy=Math.cos(p.rz);sy=Math.sin(p.rz);return{x:x*cy-y*sy,y:x*sy+y*cy,z}}
// Open in deck coordinates; reindex only while the two packets are apart.
function pose(i,t){
 const beat=(start,length)=>ease((t-start)/length), rank=interleave(i), d=rank-15.5;
 const cut=beat(1100,330)*(1-beat(1760+rank*9,375)), layer=mix(i,rank,beat(1450,285));
 const fan=beat(2460,730), angle=d*.065*fan, entry=beat(0,1070);
 const p={x:0,y:0,z:0,rx:mix(.83,.45,entry)-fan*.23,ry:mix(-.82,-.48,entry)+fan*.38,rz:mix(-.36,-.21,entry)+fan*.21,fan:-angle,alpha:1};
 const v=deckPoint((i<16?-1:1)*118*cut+Math.sin(angle)*232,(Math.cos(angle)-1)*232+fan*31,(layer-15.5)*1.8,p);
 Object.assign(p,v);p.z+=mix(-34,12,entry);
 const scatter=beat(3320,970);
 if(i!==8){const theta=i*2.39996;p.x+=Math.cos(theta)*(780+i*14)*scatter;p.y+=Math.sin(theta)*(640+i*8)*scatter;p.z+=((i%3)-1)*215*scatter-130*scatter;p.ry+=Math.cos(theta)*2.3*scatter;p.rz+=Math.sin(theta)*1.4*scatter;p.alpha=1-beat(3780,570)}
 else {p.fan*=1-scatter;p.x=mix(p.x,0,scatter);p.y=mix(p.y,0,scatter);p.z=mix(p.z,145,scatter);p.rx=mix(p.rx,0,scatter);p.ry=mix(p.ry,Math.PI,scatter);p.rz=mix(p.rz,-.055,scatter);
 if(t>=4970){const fit=750/h*Math.min(w/650,h/760,1.3),q=clamp((t-4970)/1160),rush=q*q*q;p.z=mix(145,734/fit,rush);p.rz+=.12*rush}}
 return p}
let draw;try{if(gl)draw=setup()}catch(error){console.error('Card renderer:',error)}
const marks=[1100,2460,3320,4970],titles=['Hold.','Cut.','Spread.','One ace.','Enter.'];let previousMark=-1;
function render(now){if(done)return;const t=now-start;if(t>=TOTAL){finish();return}const label=marks.reduce((n,m)=>n+(t>=m),0);if(label!==previousMark){phase.textContent=titles[label];count.textContent='0'+(label+1)+' / 05';previousMark=label}
 bar.style.width=clamp(t/TOTAL)*100+'%';draw(Array.from({length:N},(_,i)=>pose(i,t)),t);
 flash.style.opacity=String(ease((t-5970)/290));frame=requestAnimationFrame(render)}
function replay(){cancelAnimationFrame(frame);if(!draw){finish();return}done=false;document.body.classList.remove('ready');folio.inert=true;flash.style.opacity=0;document.getElementById('footer-right').textContent='WATCH CLOSELY.';start=performance.now();frame=requestAnimationFrame(render)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!done)finish()});document.addEventListener('visibilitychange',()=>{if(document.hidden){last=performance.now();cancelAnimationFrame(frame)}else if(!done){start+=performance.now()-last;frame=requestAnimationFrame(render)}});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frame);finish()});if(matchMedia('(prefers-reduced-motion: reduce)').matches||!draw)finish();else replay();
