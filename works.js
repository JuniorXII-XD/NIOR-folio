'use strict';
(()=>{
 const projects={
  trotcs:{"title": "TROTCS UN — เพจชุมนุมนักศึกษาวิชาทหาร", "category": "CONTENT & GRAPHIC DESIGN / SCHOOL CLUB", "summary": "ดูแลเพจชุมนุมนักศึกษาวิชาทหารในโรงเรียน สร้างคอนเทนต์และงานกราฟิก", "story": "เริ่มจากความอยากลองฝึกทักษะด้านนิเทศศาสตร์และงานกราฟิก ประจวบกับทางชุมนุมกำลังมองหาทีมโสตทัศนศึกษาอยู่พอดี จึงได้เข้ามาลองทำงานจริงผ่านการดูแลเพจของชุมนุม", "role": "เป็นแอดมินดูแลเพจและโพสต์คอนเทนต์ต่าง ๆ ออกแบบงานกราฟิก รวมถึงดูแลและสอนงานดีไซน์ให้รุ่นน้องที่เข้ามาใหม่", "stack": ["Instagram", "Canva", "Photoshop", "Lightroom"]},
  original:{title:'Nior / Interactive portfolio',category:'PERSONAL WEBSITE / PREVIOUS CHAPTER',summary:'พื้นที่ของฉัน ที่เปิดให้ทุกคนเข้ามารู้จัก',story:'เว็บไซต์พอร์ตส่วนตัวที่เริ่มจากหน้ารวมช่องทางติดต่อ พัฒนาเป็นแกลเลอรีผลงานแนวนอนที่เคลื่อนตามการเลื่อน พร้อมโปรไฟล์กลางฉาก พื้นหลัง 3D ตอบสนองต่อเมาส์ และหน้าจัดการผลงาน\n\nเวอร์ชันนี้เป็นต้นทางของแนวคิดแกลเลอรีและรายละเอียดผลงานที่นำมาต่อยอดในเว็บปัจจุบัน',role:'กำหนดแนวคิดและพัฒนาเว็บไซต์ร่วมกับ AI',stack:['React','TypeScript','Next.js','Supabase']}
 };
 const section=document.querySelector('.works-section'),stage=section.querySelector('.works-stage'),sticky=section.querySelector('.works-sticky'),rail=section.querySelector('.works-rail'),windowEl=section.querySelector('.works-window');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),desktop=matchMedia('(min-width:801px)');
 let frame=0,distance=0,pinned=false;
 function draw(){frame=0;if(!pinned)return;const progress=Math.max(0,Math.min(1,-stage.getBoundingClientRect().top/Math.max(1,distance)));rail.style.transform=`translate3d(${-distance*progress}px,0,0)`;stage.style.setProperty('--work-progress',progress);}
 function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
 function measure(){distance=Math.max(0,rail.scrollWidth-windowEl.clientWidth);pinned=desktop.matches&&!reduced.matches&&sticky.offsetHeight<=innerHeight&&distance>0;stage.classList.toggle('works-pinned',pinned);stage.style.height=pinned?`${distance+sticky.offsetHeight}px`:'';rail.style.transform='';windowEl.style.overflowX=!pinned&&desktop.matches&&!reduced.matches?'auto':'';schedule();}
 new ResizeObserver(measure).observe(sticky);addEventListener('resize',measure);addEventListener('scroll',schedule,{passive:true});reduced.addEventListener('change',measure);desktop.addEventListener('change',measure);document.fonts.ready.then(measure);measure();
 const reveal=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');reveal.unobserve(e.target);}});},{threshold:.1});section.querySelectorAll('.work-item').forEach(item=>{item.classList.add('work-reveal');reveal.observe(item);});
 rail.addEventListener('focusin',e=>{if(!pinned||!e.target.matches(':focus-visible'))return;const card=e.target.closest('.work-item');if(!card)return;const offset=Math.max(0,Math.min(distance,card.offsetLeft-innerWidth*.08));scrollTo({top:scrollY+stage.getBoundingClientRect().top+offset,behavior:'instant'});});
 const dialog=document.getElementById('work-dialog');let opener=null,oldOverflow='',transition=null,closing=false;
 function originTransform(){if(!opener)return 'none';const a=opener.getBoundingClientRect(),b=dialog.getBoundingClientRect();return `translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(${Math.min(a.width/b.width,.9)},${Math.min(a.height/b.height,.9)}) rotateY(-12deg) rotateZ(-3deg)`;}
 function closeDetail(){if(closing||!dialog.open)return;closing=true;transition?.cancel();dialog.classList.remove('is-opening');if(reduced.matches){dialog.close();return;}transition=dialog.animate([{transform:'none',opacity:1},{transform:originTransform(),opacity:0}],{duration:300,easing:'cubic-bezier(.4,0,.8,.3)'});transition.onfinish=()=>dialog.close();}
 section.querySelectorAll('.work-open').forEach(button=>{
  const anchor=button.parentElement;
  anchor.addEventListener('pointermove',e=>{if(reduced.matches||e.pointerType!=='mouse')return;const r=anchor.getBoundingClientRect(),x=Math.max(-1,Math.min(1,(e.clientX-r.left)/r.width*2-1)),y=Math.max(-1,Math.min(1,(e.clientY-r.top)/r.height*2-1));button.style.setProperty('--work-rx',`${-y*5}deg`);button.style.setProperty('--work-ry',`${x*7}deg`);button.style.setProperty('--work-mx',`${50+x*45}%`);button.style.setProperty('--work-my',`${50+y*45}%`);});
  const reset=()=>{button.style.setProperty('--work-rx','0deg');button.style.setProperty('--work-ry','0deg');};anchor.addEventListener('pointerleave',reset);button.addEventListener('blur',reset);reduced.addEventListener('change',reset);
 });
 section.querySelectorAll('.work-open').forEach(button=>button.addEventListener('click',()=>{
  const project=projects[button.dataset.project];if(!project||dialog.open)return;opener=button;closing=false;
  for(const key of ['title','category','summary','story','role'])document.getElementById('detail-'+key).textContent=project[key];
  const tags=document.getElementById('detail-tags');tags.replaceChildren(...project.stack.map(label=>{const tag=document.createElement('span');tag.textContent=label;return tag;}));
  document.getElementById('detail-visual').replaceChildren(button.querySelector('.work-art').cloneNode(true));
  oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();dialog.scrollTop=0;dialog.querySelector('.detail-close').focus({preventScroll:true});
  if(!reduced.matches){dialog.classList.add('is-opening');transition=dialog.animate([{transform:originTransform(),opacity:0,borderRadius:'22px'},{transform:'none',opacity:1,borderRadius:'22px'}],{duration:550,easing:'cubic-bezier(.16,1,.3,1)'});transition.onfinish=()=>dialog.classList.remove('is-opening');}
 }));
 dialog.querySelector('.detail-close').addEventListener('click',closeDetail);
 let backdropDown=false;dialog.addEventListener('pointerdown',e=>{backdropDown=e.target===dialog&&outside(e);});dialog.addEventListener('click',e=>{if(backdropDown&&e.target===dialog&&outside(e))closeDetail();backdropDown=false;});
 function outside(e){const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;}
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeDetail();});
 dialog.addEventListener('close',()=>{transition?.cancel();closing=false;dialog.classList.remove('is-opening');document.body.style.overflow=oldOverflow;opener?.focus({preventScroll:true});});
})();
