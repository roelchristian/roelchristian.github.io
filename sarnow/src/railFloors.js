// Railway staff floors. One vertical datum per visitor, in metres above the yard.
// All plans use the booking-hall origin, including the landings.
import {X,Y,Z} from './stationPlan.js';
import {floors as wings} from './pavilions.js';
import {floors as offices} from './railService.js';
import {floors as homes} from './railLodging.js';

export const railPlans=[...wings,...offices,...homes];
export const railViews=railPlans.map(({slug,label,pl,de,y,view:[x,z,yaw]})=>({
  slug,label,x:X+x,z:Z+z,yaw,pitch:-.14,stationRoom:true,railRise:y,aliases:pl+' '+de+' Drohobycz'
}));
export const flights=[
  ...[-1,1].map(s=>({x:s*25.5,w:1.7,a:5.6,b:-3.4,lo:0,hi:5.5,outside:true})),
  {x:-56,w:1.8,a:3.2,b:-2.8,lo:.12,hi:3.73},
  {x:-58,w:1.68,a:35,b:41,lo:.15,hi:3.76},
  {x:-55.9,w:1.68,a:41,b:35,lo:3.76,hi:7.37}
];
const inside=(x,z,[u,v,w,d],pad=0)=>Math.abs(x-u)<=w/2+pad&&Math.abs(z-v)<=d/2+pad;
export function railPlan(x,z,rise=0){
  return railPlans.find(f=>Math.abs(f.y-rise)<.22&&inside(x,z,f.bounds,.34));
}
export function activeFlight(x,z,rise){
  return flights.find(f=>Math.abs(x-f.x)<f.w/2+.18&&z>=Math.min(f.a,f.b)&&z<=Math.max(f.a,f.b)&&
    Math.abs(rise-f.lo-(f.hi-f.lo)*(z-f.a)/(f.b-f.a))<.35);
}
// null delegates to the ordinary estate. false is a wall or a closed
// stair edge. A number is the floor under the next substep.
export function railSurface(wx,wz,rise=0,mounted=false,flat=false){
  const x=wx-X,z=wz-Z;
  if(x< -71||x>27||z< -7||z>44)return null;
  for(const f of flights){
    const dx=Math.abs(x-f.x),t=(z-f.a)/(f.b-f.a);
    if(dx>f.w/2+.18||rise<f.lo-.24||rise>f.hi+.24)continue;
    if(t>=0&&t<=1){
      const h=f.lo+t*(f.hi-f.lo);
      if(flat||mounted||dx>f.w/2-.16||Math.abs(h-rise)>.32)return false;
      return h;
    }
    if(dx<f.w/2+.15 && ((t>1&&t<1.038&&rise<f.lo+.25)||(t<0&&t>-.038&&rise>f.hi-.25)))return false;
    if(f.outside&&t>1&&z>=-5.2){
      if(rise<5.2||z< -5.02||Math.abs(x)>26.2)return false;
      return 5.5;
    }
  }
  if(rise>5.2&&Math.abs(x)>23.8&&Math.abs(x)<=26.2&&Math.abs(z+4.28)<.71)return 5.5;
  const floor=railPlan(x,z,rise);
  if(floor){
    if(mounted||floor.blocks.some(b=>inside(x,z,b,.23)))return false;
    if(floor.level&&!inside(x,z,floor.bounds))return false;
    return floor.y;
  }
  return rise>.3?false:null;
}
export function railStep(camera,x,z){
  const h=railSurface(x,z,camera.railRise,camera.mounted);
  if(h===false)return false;
  if(h!==null)camera.railRise=h;
  else camera.railRise=0;
  return h===null?null:true;
}
export function railHeight(camera){
  return camera.railRise?Y+camera.railRise:null;
}
