import {buildPalace} from './palace.js';
import {buildPark} from './park.js';
import {renderer} from './renderer.js';
import {ground,canStand,views,clamp} from './estate.js';

const $=selector=>document.querySelector(selector);
const canvas=$('#world'), dialog=$('dialog'), hint=$('#hint');
const stick=$('#stick'), keys=new Set(), camera={};
let drag=null, thumb=null, dx=0,dy=0, survey=false;
const touch=matchMedia('(any-pointer:coarse)').matches;
if(touch) hint.textContent='Use the pad to walk · Drag to look around';
const buttons=views.map((view,i)=>{
  const button=document.createElement('button');
  button.textContent=view.label;
  button.title=view.label+' ('+(i+1)+')';
  button.onclick=()=>go(i);
  $('nav').append(button);
  return button;
});
function go(i) {
  const v=views[i];
  survey=!!v.y;
  Object.assign(camera,v,{y:v.y ?? ground(v.x,v.z)+1.69});
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  canvas.focus({preventScroll:true});
}
function resetInput() {
  keys.clear(); drag=thumb=null; dx=dy=0;
  stick.firstElementChild.style.transform='';
}
function help() {
  resetInput();
  if(dialog.open) dialog.close(); else dialog.showModal();
}
function fullscreen() {
  if(document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(()=>{});
}
if(!document.fullscreenEnabled) $('#fullscreen').remove();
else $('#fullscreen').onclick=fullscreen;
$('#help').onclick=help;
window.addEventListener('blur',resetInput);
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(e.code==='KeyH' && !e.repeat) {help();return;}
  if(dialog.open || (e.code==='Space' && e.target.tagName==='BUTTON')) return;
  if(e.code.startsWith('Arrow')||e.code==='Space') e.preventDefault();
  if(e.repeat) return;
  keys.add(e.code);
  if(/^[1-5]$/.test(e.key)) go(Number(e.key)-1);
  if(e.code==='KeyF' && document.fullscreenEnabled) fullscreen();
  if(e.code==='Space') document.body.classList.toggle('hide');
  if(e.code==='Escape') document.body.classList.remove('hide');
});
window.addEventListener('keyup',e=>keys.delete(e.code));

canvas.onpointerdown=e=>{
  if(drag) return;
  canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
};
canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId) return;
  camera.yaw-=(e.clientX-drag.x)*.0046;
  camera.pitch=clamp(camera.pitch+(e.clientY-drag.y)*.0046,-1.48,1.4);
  drag.x=e.clientX; drag.y=e.clientY;
  hint.style.opacity=0;
};
canvas.onlostpointercapture=()=>{drag=null;};
stick.onpointerdown=e=>{
  thumb=e.pointerId;
  stick.setPointerCapture(thumb);
  stick.onpointermove(e);
};
stick.onpointermove=e=>{
  if(thumb!==e.pointerId) return;
  const {x,y,width}=stick.getBoundingClientRect();
  const a=e.clientX-x-width/2,b=e.clientY-y-width/2,r=Math.max(32,Math.hypot(a,b));
  dx=a/r; dy=-b/r;
  stick.firstElementChild.style.transform='translate('+dx*29+'px,'+(-dy*29)+'px)';
};
stick.onlostpointercapture=()=>{thumb=null;dx=dy=0;stick.firstElementChild.style.transform='';};
const pressed=(...list)=>Number(list.some(k=>keys.has(k)));
function step(dt) {
  const turn=pressed('ArrowRight')-pressed('ArrowLeft');
  camera.yaw+=turn*dt*1.49;
  const f=dy+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
  const r=dx+pressed('KeyD')-pressed('KeyA');
  if(!f&&!r) return;
  hint.style.opacity=0;
  const speed=survey?55:pressed('ShiftLeft','ShiftRight')?8.5:touch?4.4:2.65;
  const n=Math.ceil(dt*speed/.18)||1;
  const amount=dt*speed/(n*Math.max(1,Math.hypot(f,r)));
  const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw);
  for(let i=0;i<n;i++) {
    const x=camera.x+(c*r+s*f)*amount,z=camera.z+(s*r-c*f)*amount;
    if(survey) {
      camera.x=clamp(x,-420,420);camera.z=clamp(z,-165,818);
    }else{
      if(canStand(x,camera.z)) camera.x=x;
      if(canStand(camera.x,z)) camera.z=z;
    }
  }
  if(!survey) {
    const height=ground(camera.x,camera.z)+1.69;
    camera.y+=(height-camera.y)*(1-Math.exp(-24*dt));
  }
}

function start() {
  try {
    buildPark(); buildPalace();
    const render=renderer(canvas);
    function resize() {
      const ratio=Math.min(2,devicePixelRatio,Math.sqrt(2550000/(innerWidth*innerHeight)));
      canvas.width=Math.round(innerWidth*ratio);
      canvas.height=Math.round(innerHeight*ratio);
    }
    resize(); window.addEventListener('resize',resize);
    go(0);
    let previous=0;
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(now) {
      if(!survey && Math.abs(camera.y-ground(camera.x,camera.z)-1.69)>.001) {
        camera.y+=(ground(camera.x,camera.z)+1.69-camera.y)*.3;
      }
      step(Math.min(.1,(now-previous)*.001));
      previous=now;
      render(camera,still?0:now*.001);
      requestAnimationFrame(frame);
    }
    frame(performance.now());
    $('#status').remove();
  }catch(error) {
    console.error(error);
    $('#status').textContent='The estate could not open. '+error.message;
  }
}
canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
canvas.addEventListener('webglcontextrestored',()=>location.reload());
requestAnimationFrame(start);
