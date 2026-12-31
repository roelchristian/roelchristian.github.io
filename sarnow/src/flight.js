import {districtBoundary,districtInside} from './districtLand.js';

const speeds=[10,30,75,180];
export const flightSpeed=v=>speeds.includes(v)?v:75;
export const flightHeight=v=>Math.max(75,Math.min(1000,v));
export function changeFlightSpeed(camera,delta,wrap=false) {
  const index=speeds.indexOf(flightSpeed(camera.flightSpeed))+delta;
  camera.flightSpeed=speeds[wrap?index%speeds.length:Math.max(0,Math.min(index,speeds.length-1))];
}

// When the next position crosses the survey line, project the intended
// displacement onto the nearest edge. Leave a hand's breadth inside it
// so the strict containment check used on reload accepts the result.
function slide(camera,x,z) {
  if(!districtInside(x,z)) {
    let best=Infinity,px,pz;
    for(let i=1;i<districtBoundary.length;i++){
      const [a,b]=districtBoundary[i-1],[c,d]=districtBoundary[i],u=c-a,v=d-b;
      const length2=u*u+v*v,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/length2));
      const q=a+t*u,r=b+t*v,dist=(x-q)**2+(z-r)**2;
      if(dist>=best) continue;
      const inset=.1/Math.sqrt(length2);
      px=q-v*inset;pz=r+u*inset;
      best=dist;
    }
    // A corner can lie outside the neighbouring edge.
    if(!districtInside(px,pz)) return;
    x=px;z=pz;
  }
  camera.x=x;camera.z=z;
}

export function fly(camera,dt,f,r,terrain) {
  camera.flightSpeed=flightSpeed(camera.flightSpeed);
  if(!Number.isFinite(camera.agl)) camera.agl=camera.y-terrain(camera.x,camera.z);
  const lift=camera.lift||0;
  if(f || r) {
    const step=dt*camera.flightSpeed/Math.max(1,Math.hypot(f,r));
    const c=Math.cos(camera.yaw),s=Math.sin(camera.yaw);
    slide(camera,camera.x+(c*r+s*f)*step,camera.z+(s*r-c*f)*step);
  }
  // Gentle adjustments near the roofs, faster climbs over the district.
  camera.agl=flightHeight(camera.agl+lift*dt*Math.min(180,24+.28*camera.agl));
  camera.y=terrain(camera.x,camera.z)+camera.agl;
}

export function flightControls(camera,onLand) {
  const panel=document.createElement('div');
  panel.id='flight-controls';
  panel.hidden=true;
  panel.setAttribute('role','group');
  panel.innerHTML='<button type="button" aria-keyshortcuts="PageDown">−</button><span></span><button type="button" aria-keyshortcuts="PageUp">+</button><button type="button" aria-keyshortcuts="[ ]"></button><button type="button"></button>';
  const [down,height,up,pace,land]=panel.children;
  land.hidden=!onLand;
  const notice=document.createElement('span');
  notice.setAttribute('role','status');
  notice.hidden=true;
  panel.append(notice);
  let timer;
  land.onclick=()=>{
    if(onLand()) return;
    notice.hidden=false;
    clearTimeout(timer);
    timer=setTimeout(()=>{notice.hidden=true;},2600);
  };
  document.querySelector('footer').prepend(panel);
  function translate() {
    const lang=document.documentElement.lang;
    const local=(en,pl,de)=>lang==='pl'?pl:lang==='de'?de:en;
    panel.setAttribute('aria-label',local('Aerial survey','Panorama z lotu ptaka','Luftansicht'));
    for(const [node,title] of [
      [down,local('Descend','Obniż lot','Sinken')+' (Page Down)'],
      [up,local('Ascend','Wznieś się','Steigen')+' (Page Up)'],
      [pace,local('Change speed','Zmień prędkość','Geschwindigkeit ändern')+' ([ / ])'],
      [height,local('Height above ground','Wysokość nad ziemią','Höhe über Grund')]
    ]) {
      node.title=title;
      node.setAttribute('aria-label',title);
    }
    notice.textContent=local('No safe landing nearby. Try a road.','Brak miejsca do lądowania. Spróbuj nad drogą.','Kein Landeplatz in der Nähe. Versuchen Sie es über einer Straße.');
    land.textContent=local('Land','Wyląduj','Landen');
  }
  translate();
  document.addEventListener('sarnowlanguage',translate);
  let held=null,pulse=0;
  const keys=new Set();
  function reset() {
    notice.hidden=true;
    keys.clear();
    held=null;
    pulse=camera.lift=0;
  }
  window.addEventListener('blur',reset);
  window.addEventListener('keydown',e=>{
    if(panel.hidden || e.altKey || e.ctrlKey || e.metaKey || !['PageUp','PageDown'].includes(e.code)) return;
    e.preventDefault();
    keys.add(e.code);
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  for(const [button,dir] of [[up,1],[down,-1]]) {
    button.onpointerdown=e=>{
      if(held || e.button!==0) return;
      button.setPointerCapture(e.pointerId);
      held={id:e.pointerId,dir};
      pulse=dir;
    };
    button.onpointerup=e=>{if(held?.id===e.pointerId) held=null;};
    button.onpointercancel=button.onlostpointercapture=e=>{
      if(held?.id===e.pointerId) {held=null;pulse=0;}
    };
    button.onclick=e=>{if(!e.detail) pulse=dir;};
    button.oncontextmenu=e=>e.preventDefault();
  }
  pace.onclick=()=>changeFlightSpeed(camera,1,true);
  let lastHeight,lastSpeed;
  return {reset,update(active) {
    if(panel.hidden===active) {
      panel.hidden=!active;
      if(!active) reset();
    }
    if(!active) return;
    camera.lift=held?.dir || pulse || (Number(keys.has('PageUp'))-Number(keys.has('PageDown')));
    pulse=0;
    const h=Math.round(camera.agl),v=flightSpeed(camera.flightSpeed);
    if(h!==lastHeight) {height.textContent=h+' m';lastHeight=h;}
    if(v!==lastSpeed) {pace.textContent=v+' m/s';lastSpeed=v;}
  }};
}
