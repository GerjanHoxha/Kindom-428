const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

// background: starfield + embers
const sky=$('#sky'),emb=$('#emb'),sx=sky.getContext('2d'),ex=emb.getContext('2d');
let W=0,H=0,stars=[],embers=[];
const size=()=>{W=innerWidth;H=innerHeight;[sky,emb].forEach(c=>{c.width=W;c.height=H});
  stars=Array.from({length:Math.round(W*H/5000)},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.3+.3,a:Math.random()*.7+.2,p:Math.random()*6}));
  embers=Array.from({length:45},()=>mk(true));};
const mk=init=>({x:Math.random()*W,y:init?Math.random()*H:H+10,r:Math.random()*2+.6,vy:-(.3+Math.random()*.9),p:Math.random()*6,c:Math.random()<.6?'240,90,112':'65,105,225'});
const frame=t=>{
  sx.clearRect(0,0,W,H);
  const g=sx.createRadialGradient(W*.5,H*.15,0,W*.5,H*.15,Math.max(W,H)*.7);
  g.addColorStop(0,'rgba(65,105,225,.10)');g.addColorStop(.5,'rgba(101,13,27,.10)');g.addColorStop(1,'rgba(5,6,9,0)');
  sx.fillStyle=g;sx.fillRect(0,0,W,H);
  for(const s of stars){sx.fillStyle=`rgba(255,255,255,${(s.a*(.65+.35*Math.sin(t/900+s.p))).toFixed(3)})`;sx.beginPath();sx.arc(s.x,s.y,s.r,0,7);sx.fill()}
  ex.clearRect(0,0,W,H);
  for(const e of embers){e.y+=e.vy;e.x+=Math.sin(t/700+e.p)*.4;if(e.y<-10)Object.assign(e,mk(false));
    ex.fillStyle=`rgba(${e.c},${Math.min(1,e.y/H+.15).toFixed(2)})`;ex.beginPath();ex.arc(e.x,e.y,e.r,0,7);ex.fill()}
  if(!still)requestAnimationFrame(frame);
};
size();addEventListener('resize',size);requestAnimationFrame(frame);

