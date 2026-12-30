import {BELWEDER as hill} from './hillPlan.js';

// The eyepiece is just right of the direction plate. Sight from the pivot
// so changing bearings does not move the observer or the rider's horse.
const s=Math.sin(hill.yaw),c=Math.cos(hill.yaw);
export const mount={x:hill.x+1.48*c+2.96*s,z:hill.z+1.48*s-2.96*c,y:hill.y+1.60};
const sights=[
  [0,-10,33],       // centre of the palace roof
  [-91,436,4],      // island, Great Lake
  [-698,-96,5]      // village street between the two churches
];
export function bearing(i) {
  const [x,z,y]=sights[i],dx=x-mount.x,dz=z-mount.z;
  return {yaw:Math.atan2(dx,-dz),pitch:Math.atan2(y-mount.y,Math.hypot(dx,dz))};
}
export function lensAngle(fov,power) {
  return Math.atan(Math.tan(fov*Math.PI/360)/power)*360/Math.PI;
}
export function inReach(camera) {
  return Math.abs(camera.x-hill.x)<5 && Math.abs(camera.z-hill.z)<5 &&
    !camera.inPalace && !camera.boat && camera.y>hill.y && camera.y<hill.y+3 &&
    (camera.x-mount.x)**2+(camera.z-mount.z)**2<3.3**2;
}
const bound=(v,min,max)=>Math.min(max,Math.max(min,v));

export function telescope(camera,clear,sensitivity) {
  const panel=document.getElementById('eyepiece'),prompt=document.getElementById('use-telescope');
  const field=panel.querySelector('.scope-field'),range=panel.querySelector('input');
  const targets=[...panel.querySelectorAll('[data-sight]')];
  const power=panel.querySelector('output'),keys=new Set(),fingers=new Map();
  let view,zoom=8,selected=0;
  function setZoom(value) {
    zoom=bound(value,2,20);
    const display=Math.round(zoom*10)/10;
    if(+range.value!==display) range.value=display;
    if(power.textContent!==display+'×') power.textContent=display+'×';
    view.fov=lensAngle(camera.fov??57,zoom);
  }
  function select(i) {
    selected=i;
    if(i>=0) Object.assign(view,bearing(i));
    targets.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  }
  function pan(dx,dy) {
    if(!dx && !dy) return;
    if(selected!==-1) select(-1);
    view.yaw=bound(view.yaw+dx,hill.yaw-1.5,hill.yaw+1.5);
    view.pitch=bound(view.pitch+dy,-.55,.48);
  }
  function reset() { keys.clear(); fingers.clear(); }
  function enter() {
    if(panel.open || !inReach(camera)) return;
    clear(); reset();
    view={...camera,...mount,scope:true,mounted:false,wake:0,stride:0,pace:0};
    select(0); setZoom(8);
    panel.showModal();
    field.focus({preventScroll:true});
  }
  prompt.onclick=enter;
  panel.onclose=()=>{clear();reset();document.getElementById('world').focus({preventScroll:true});};
  panel.querySelector('.scope-close').onclick=()=>panel.close();
  targets.forEach((button,i)=>button.onclick=()=>select(i));
  range.oninput=()=>setZoom(+range.value);
  for(const button of panel.querySelectorAll('[data-zoom]'))
    button.onclick=()=>setZoom(zoom+Number(button.dataset.zoom));
  panel.addEventListener('wheel',e=>{
    if(e.ctrlKey && !e.deltaY) return;
    e.preventDefault();
    const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?400:1);
    setZoom(zoom*Math.exp(-bound(delta,-150,150)*.002));
  },{passive:false});
  const distance=()=>{
    const [a,b]=fingers.values();
    return Math.hypot(a.x-b.x,a.y-b.y);
  };
  field.onpointerdown=e=>{
    if(fingers.size>=2 || e.button!==0) return;
    field.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  field.onpointermove=e=>{
    const p=fingers.get(e.pointerId);
    if(!p) return;
    const old=fingers.size===2?distance():0;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    p.x=e.clientX;p.y=e.clientY;
    if(old>0) setZoom(zoom*distance()/old);
    else {
      const rate=2*Math.tan(view.fov*Math.PI/360)*sensitivity()/Math.min(innerHeight,Math.sqrt(innerWidth*innerHeight));
      pan(-dx*rate/Math.cos(view.pitch),dy*rate);
    }
  };
  field.onlostpointercapture=field.onpointercancel=field.onpointerup=e=>fingers.delete(e.pointerId);
  window.addEventListener('blur',reset);
  panel.onkeydown=e=>{
    if(e.ctrlKey || e.altKey || e.metaKey) return;
    e.stopPropagation();
    if(e.code==='KeyX' || e.code==='Escape') {e.preventDefault(); panel.close();return;}
    if(e.target===range && e.code.startsWith('Arrow')) return;
    if(/^(Arrow(Left|Up|Down|Right)|Key[WASD])$/.test(e.code)) {
      e.preventDefault();keys.add(e.code);
    } else if(['+','=','-'].includes(e.key)) {
      e.preventDefault();setZoom(zoom+(e.key==='-'?-1:1));
    } else if(/^[123]$/.test(e.key)) select(Number(e.key)-1);
  };
  panel.onkeyup=e=>keys.delete(e.code);
  const held=(a,b)=>Number(keys.has(a)||keys.has(b));
  return {
    get active(){return panel.open;},
    enter,
    update(available) {
      const hidden=!available || !inReach(camera);
      if(prompt.hidden!==hidden) prompt.hidden=hidden;
    },
    look(dt) {
      if(keys.size) {
        const rate=dt*view.fov*Math.PI/180*.74*sensitivity();
        pan((held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'))*rate,
            (held('ArrowUp','KeyW')-held('ArrowDown','KeyS'))*rate);
      }
      return view;
    }
  };
}
