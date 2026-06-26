/* ── CURSOR ── */
const cur=document.getElementById('cursor'),dot=document.getElementById('cursor-dot');
let mx=0,my=0,cx=0,cy=0;
document.addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;dot.style.left=mx+'px';dot.style.top=my+'px';});
(function animCur(){cx+=(mx-cx)*.1;cy+=(my-cy)*.1;cur.style.left=cx+'px';cur.style.top=cy+'px';requestAnimationFrame(animCur);})();
document.querySelectorAll('a,button,.back-btn').forEach(el=>{
  el.addEventListener('mouseenter',()=>cur.classList.add('big'));
  el.addEventListener('mouseleave',()=>cur.classList.remove('big'));
});

/* ── BUBBLES CANVAS ── */
const cvs=document.getElementById('ocean-canvas');
const ctx=cvs.getContext('2d');
let W,H;
function resize(){W=cvs.width=innerWidth;H=cvs.height=innerHeight;}
resize();window.addEventListener('resize',resize);

const bubbles=[];
for(let i=0;i<55;i++){
  bubbles.push({
    x:Math.random()*1,
    y:Math.random()*1,
    r:Math.random()*4+1,
    speed:Math.random()*.004+.001,
    wobble:Math.random()*Math.PI*2,
    wobbleSpeed:Math.random()*.03+.01,
    opacity:Math.random()*.25+.05,
    depth:Math.random()  // which depth section
  });
}

// Particles (plankton)
const plankton=[];
for(let i=0;i<80;i++){
  plankton.push({
    x:Math.random(),y:Math.random(),
    r:Math.random()*1.5+.5,
    vx:(Math.random()-.5)*.0005,
    vy:(Math.random()-.5)*.0003,
    opacity:Math.random()*.3+.05,
    color:Math.random()>.5?'rgba(0,255,224,':'rgba(123,79,255,'
  });
}

let scrollY=0,maxScroll=1;
window.addEventListener('scroll',()=>{scrollY=window.scrollY;});

function getDepthColor(scroll){
  const t=scroll/maxScroll;
  if(t<.2)return`rgba(100,200,255,`;
  if(t<.4)return`rgba(50,150,220,`;
  if(t<.6)return`rgba(0,200,180,`;
  if(t<.8)return`rgba(0,100,150,`;
  return`rgba(0,50,100,`;
}

function draw(){
  ctx.clearRect(0,0,W,H);
  const t=scrollY/Math.max(1,maxScroll);
  const col=getDepthColor(scrollY);

  // Bubbles — only show when underwater (after a bit of scroll)
  if(t>.05){
    bubbles.forEach(b=>{
      b.wobble+=b.wobbleSpeed;
      b.y-=b.speed;
      if(b.y<-0.02)b.y=1.02;
      const bx=b.x*W+Math.sin(b.wobble)*12;
      const by=b.y*H;
      ctx.beginPath();
      ctx.arc(bx,by,b.r,0,Math.PI*2);
      ctx.strokeStyle=col+(b.opacity*.8*(t>.3?.6:1))+')';
      ctx.lineWidth=.8;
      ctx.stroke();
      // shimmer
      ctx.beginPath();
      ctx.arc(bx-b.r*.3,by-b.r*.3,b.r*.25,0,Math.PI*2);
      ctx.fillStyle=col+(b.opacity*.5)+')';
      ctx.fill();
    });
  }

  // Plankton particles
  plankton.forEach(p=>{
    p.x+=p.vx;p.y+=p.vy;
    if(p.x<0)p.x=1;if(p.x>1)p.x=0;
    if(p.y<0)p.y=1;if(p.y>1)p.y=0;
    ctx.beginPath();
    ctx.arc(p.x*W,p.y*H,p.r,0,Math.PI*2);
    ctx.fillStyle=p.color+(p.opacity*(t>.4?1:.3))+')';
    ctx.fill();
  });

  // Bioluminescent sparks (deep sections)
  if(t>.55){
    const sparkCount=Math.floor((t-.55)*20);
    for(let i=0;i<sparkCount;i++){
      const sx=Math.sin(Date.now()*.001+i*137.5)*W*.5+W*.5;
      const sy=Math.cos(Date.now()*.0007+i*94.3)*H*.4+H*.5;
      ctx.beginPath();
      ctx.arc(sx,sy,Math.random()*2,0,Math.PI*2);
      ctx.fillStyle=`rgba(0,255,224,${Math.random()*.15})`;
      ctx.fill();
    }
  }

  requestAnimationFrame(draw);
}
draw();

/* ── PARALLAX ── */
const layers=document.querySelectorAll('[data-speed]');
function doParallax(){
  layers.forEach(el=>{
    const speed=parseFloat(el.dataset.speed);
    const rect=el.closest('section').getBoundingClientRect();
    const sectionTop=rect.top+scrollY;
    const offset=(scrollY-sectionTop)*speed;
    el.style.transform=`translateY(${offset}px)`;
  });
}

/* ── DEPTH METER ── */
const depthFill=document.getElementById('depth-fill');
const depthReading=document.getElementById('depth-reading');
const depthLabels=['surface','sunlight zone','twilight zone','midnight zone','abyssal zone','hadal zone'];
const depthMetres=[0,200,1000,3000,6000,11000];

function updateDepth(){
  maxScroll=document.body.scrollHeight-innerHeight;
  const t=Math.min(scrollY/maxScroll,1);
  depthFill.style.height=(t*100)+'%';
  const idx=Math.min(Math.floor(t*6),5);
  const metres=Math.round(t*11000);
  depthReading.textContent=metres.toLocaleString()+'m\n'+depthLabels[idx];
  document.getElementById('progress').style.width=(t*100)+'%';
}

/* ── SCROLL REVEAL ── */
const reveals=document.querySelectorAll('.fade-in');
const revObs=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible');});
},{threshold:.15});
reveals.forEach(el=>revObs.observe(el));

/* ── TICK ── */
function tick(){
  doParallax();
  updateDepth();
  requestAnimationFrame(tick);
}
tick();

// Trigger first reveal
setTimeout(()=>{
  document.querySelector('#surface .fade-in')?.classList.add('visible');
},100);