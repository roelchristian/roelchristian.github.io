import {atLantern,compass,windowView,towerSight,panoramaPanel} from './towerView.js';
import {atRefractor,observingPanel,observe,lowestAltitude} from './castleScope.js';
import {t} from './i18n.js';
import {prospect} from './carpathians.js';
import {groups,centre,daylight,inSeason} from './airGroups.js';
import {BELWEDER as hill} from './hillPlan.js';
import {rawLift} from './eminence.js';

// The eyepiece is just right of the direction plate. Sight from the pivot
// so changing bearings does not move the observer or the rider's horse.
const s=Math.sin(hill.yaw),c=Math.cos(hill.yaw);
export const mount={x:hill.x+1.48*c+2.96*s,z:hill.z+1.48*s-2.96*c,y:hill.y+1.60};
const sights=[
  [0,-10,33+rawLift(0,-10)], // centre of the palace roof above the raised terrace
  [-91,436,4],      // island, Great Lake
  [-698,-96,5]      // village street between the two churches
];
export function bearing(i) {
  if(i===4) return prospect;
  const [x,z,y]=sights[i],dx=x-mount.x,dz=z-mount.z;
  return {yaw:Math.atan2(dx,-dz),pitch:Math.atan2(y-mount.y,Math.hypot(dx,dz))};
}
export function lensAngle(fov,power) {
  return Math.atan(Math.tan(fov*Math.PI/360)/power)*360/Math.PI;
}
export function inReach(camera) {
  return atRefractor(camera) || Math.abs(camera.x-hill.x)<5 && Math.abs(camera.z-hill.z)<5 &&
    !camera.inPalace && !camera.boat && camera.y>hill.y && camera.y<hill.y+3 &&
    (camera.x-mount.x)**2+(camera.z-mount.z)**2<3.3**2;
}
const bound=(v,min,max)=>Math.min(max,Math.max(min,v));

export function telescope(camera,clear,sensitivity,seed=1895) {
  const panel=document.getElementById('eyepiece'),prompt=document.getElementById('use-telescope');
  const field=panel.querySelector('.scope-field'),range=panel.querySelector('input');
  const targets=[...panel.querySelectorAll('[data-sight]')];
  const power=panel.querySelector('output'),keys=new Set(),fingers=new Map();
  const label=panel.querySelector('.scope-species'),target={};
  const openView=document.getElementById('panorama'),dial=panel.querySelector('.azimuth'),sweep=panel.querySelector('.sweep');
  let wide=false,rotating=false,lastAngle;
  function rotate(on){
    rotating=on;sweep.setAttribute('aria-pressed',on);
  }
  let restore,view,zoom=8,selected=0,flock=-1;
  function setZoom(value) {
    if(wide && rotating) rotate(false);
    zoom=bound(value,+range.min,+range.max);
    const display=Math.round(zoom*10)/10;
    if(+range.value!==display) range.value=display;
    if(power.textContent!==display+'×') power.textContent=display+'×';
    view.fov=lensAngle(wide?63:restore?57:camera.fov??57,zoom);
  }
  function select(i) {
    if(wide && i>=0) {
      const {yaw,pitch,zoom}=towerSight(i);
      Object.assign(view,{yaw,pitch});setZoom(zoom);rotate(false);
    } else if(!restore && i===3) {
      flock=(flock+1)%groups.length;
      if(selected!==3) setZoom(Math.max(zoom,16));
    } else if(!restore && i>=0) {
      Object.assign(view,bearing(i));
      if(i===4 && selected!==4) setZoom(Math.max(zoom,12));
    }
    selected=i;
    view.followBirds=null;
    label.hidden=wide || !restore && i!==3;
    targets.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  }
  function pan(dx,dy) {
    if(!dx && !dy) return;
    if(selected!==-1) select(-1);
    view.yaw+=dx;
    view.pitch=wide?bound(view.pitch+dy,-1.48,1.48):restore?bound(view.pitch+dy,lowestAltitude,1.566):bound(view.pitch+dy,-.55,.48);
  }
  function reset() { keys.clear(); fingers.clear(); }
  function enter(birds,mountains=false) {
    if(panel.open || !inReach(camera)) return;
    clear(); reset();
    view={...camera,...mount,scope:true,mounted:false,wake:0,stride:0,pace:0};
    if(atRefractor(camera)) restore=observingPanel(panel,targets,range);
    select(restore?null:0); setZoom(restore?36:8);
    flock=-1;
    if(mountains) select(4);
    else if(typeof birds==='string') {
      const index=groups.findIndex(g=>g.kind===birds);
      flock=Math.max(0,index)-1;
      select(3);
    }
    panel.showModal();
    field.focus({preventScroll:true});
  }
  function panorama(sight){
    if(panel.open || !atLantern(camera)) return;
    clear();reset();wide=true;rotate(false);lastAngle=null;
    view={...camera,scope:false,inCastle:false,mounted:false,wake:0,stride:0,pace:0};
    restore=panoramaPanel(panel,targets,range,t);
    const index=['palace','lake','village','ruins','beskids'].indexOf(sight);
    Object.assign(view,towerSight(0));
    setZoom(1);select(index);
    panel.showModal();field.focus({preventScroll:true});
  }
  openView.onclick=()=>panorama();
  sweep.onclick=()=>{
    if(!rotating){select(-1);setZoom(1);view.pitch=-.095;}
    rotate(!rotating);
  };
  for(const button of panel.querySelectorAll('[data-turn]')) button.onclick=()=>{
    rotate(false);select(-1);setZoom(1);view.pitch=-.095;
    view.yaw=(Math.round(view.yaw*4/Math.PI)+Number(button.dataset.turn))*Math.PI/4;
  };
  prompt.onclick=enter;
  panel.onclose=()=>{
    wide=false;rotate(false);
    if(restore) {restore();restore=null;panel.style.backgroundColor='';}
    clear();reset();document.getElementById('world').focus({preventScroll:true});
  };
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
    if(wide) rotate(false);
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
    } else if(/^[12345]$/.test(e.key)) select(Number(e.key)-1);
  };
  panel.onkeyup=e=>keys.delete(e.code);
  const held=(a,b)=>Number(keys.has(a)||keys.has(b));
  return {
    get active(){return panel.open;},
    enter,panorama,
    update(available) {
      const hideView=!available || !atLantern(camera);
      if(openView.hidden!==hideView) openView.hidden=hideView;
      const hidden=!available || !inReach(camera);
      if(prompt.hidden!==hidden) prompt.hidden=hidden;
    },
    look(dt,seconds,minutes,weather) {
      if(keys.size) {
        if(wide && rotating) rotate(false);
        const rate=dt*view.fov*Math.PI/180*.74*sensitivity();
        pan((held('ArrowRight','KeyD')-held('ArrowLeft','KeyA'))*rate,
            (held('ArrowUp','KeyW')-held('ArrowDown','KeyS'))*rate);
      }
      if(wide) {
        if(rotating) view.yaw+=dt*Math.PI/30;
        windowView(view);
        const angle=compass(view.yaw);
        if(angle!==lastAngle){
          const points=document.documentElement.lang==='de'?['N','NO','O','SO','S','SW','W','NW']:['N','NE','E','SE','S','SW','W','NW'];
          dial.textContent=points[Math.round(angle/45)%8]+'  '+String(angle).padStart(3,'0')+'°';
          lastAngle=angle;
        }
      } else if(restore) {
        const acquired=observe(view,selected,minutes,weather,label);
        if(selected===null) select(acquired);
      }
      else if(selected===3) {
        if(!inSeason(groups[flock],weather.day)) flock=(flock+1)%groups.length;
        const group=groups[flock],awake=daylight(weather.day,minutes);
        const text=awake?t(group.name)+' · '+group.count:t('Birds roosting until dawn');
        if(label.textContent!==text) label.textContent=text;
        view.followBirds=awake?group.kind:null;
        if(awake) {
          centre(group,seconds,seed,weather,target);
          const dx=target.x-mount.x,dz=target.z-mount.z;
          view.yaw=Math.atan2(dx,-dz);
          view.pitch=Math.atan2(target.y-mount.y,Math.hypot(dx,dz));
        }
      }
      return view;
    }
  };
}
