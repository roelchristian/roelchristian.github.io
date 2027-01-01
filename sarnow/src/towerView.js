import {CASTLE,observingFloor,observingLevel} from './castlePlan.js';
import {prospect} from './carpathians.js';
import {rawLift} from './eminence.js';

const degree=Math.PI/180,eye=CASTLE.y+observingFloor+1.69;
// Sight from the open bays, just clear of the sloping apron below the sill.
// Keep the centre of projection on the same ray as the selected landmark.
const radius=3.35;
export const atLantern=c=>c.inCastle && c.castleLevel===observingLevel && !c.stair;
export const compass=yaw=>((Math.round(yaw/degree)+90)%360+360)%360;
export function windowView(view){
  view.x=CASTLE.x+radius*Math.sin(view.yaw);
  view.z=CASTLE.z-radius*Math.cos(view.yaw);
  view.y=eye;
}
const sights=[
  [0,-10,32+rawLift(0,-10),4],[-91,436,5,3],[-698,-96,14,5],[-15+CASTLE.x,CASTLE.z+11.8,CASTLE.y+1,1]
];
export function towerSight(i){
  if(i===4) return {...prospect,zoom:3};
  const [x,z,y,zoom]=sights[i],dx=x-CASTLE.x,dz=z-CASTLE.z;
  return {yaw:Math.atan2(dx,-dz),pitch:Math.atan2(y-eye,Math.hypot(dx,dz)-radius),zoom};
}
export function panoramaPanel(panel,targets,range,t) {
  const close=panel.querySelector('.scope-close'),group=targets[0].parentNode;
  const old=[panel.getAttribute('aria-label'),group.getAttribute('aria-label'),close.firstChild.data];
  const birds=targets[3],nodes=[...birds.childNodes],title=birds.title;
  panel.classList.add('panorama');
  panel.setAttribute('aria-label',t('360° panorama'));
  group.setAttribute('aria-label',t('Landmarks'));
  close.firstChild.data=t('Close')+' ';
  birds.title=birds.textContent=t('Ruins');
  range.min=1;range.max=12;
  return ()=>{
    panel.classList.remove('panorama');
    panel.setAttribute('aria-label',old[0]);group.setAttribute('aria-label',old[1]);
    close.firstChild.data=old[2];birds.replaceChildren(...nodes);birds.title=title;
    range.min=2;range.max=20;
  };
}
