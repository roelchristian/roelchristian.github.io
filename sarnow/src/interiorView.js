import {wallVisibility} from './indoorMesh.js';
import {house,fromHill} from './grounds.js';
import {seePartitions} from './seePlan.js';
import {naveWalls} from './nave.js';
import {logPens} from './cerkiew.js';
import {latin,greek} from './churchPlan.js';
import {terrain} from './estate.js';

// Churches and Seehaus share the outdoor mesh. Keep the world beyond
// every opening, including the tower stair, the loggia and the lake.
const churchWalls=new Map();
function aisles(site) {
  if(churchWalls.has(site)) return churchWalls.get(site);
  const walls=[],floor=terrain(site.x,site.z);
  for(const sign of [-1,1]) {
    const pieces=site===latin?naveWalls(sign):
      logPens.map(([u,w,d,h])=>[u,.43,sign*(d/2-.12),w,h,.24]);
    for(const [u,h,v,w,height,d] of pieces) {
      const across=w>d,mid=across?site.z-u:site.x+v,r=Math.max(w,d)/2-.05;
      walls.push({across,plane:across?site.x+v:site.z-u,
        low:mid-r,high:mid+r,b:floor+h+.05,t:floor+h+height-.05});
    }
  }
  churchWalls.set(site,walls);
  return walls;
}

const c=Math.cos(house.angle),s=Math.sin(house.angle);
export function interiorView(camera,seen) {
  const {parish}=camera;
  if(parish===latin || parish===greek) return wallVisibility(camera,seen,aisles(parish));
  if(!camera.inSee || camera.seeLevel) return seen;
  const [x,z]=fromHill(camera.x,camera.z);
  const test=wallVisibility({x,y:camera.y,z},()=>true,seePartitions);
  const local={};
  return box=>{
    if(!seen(box)) return false;
    // Project all eight corners conservatively into the rotated floor plan.
    const dx=(box.l+box.r)/2-house.x,dz=(box.n+box.f)/2-house.z;
    const u=c*dx+s*dz,v=c*dz-s*dx;
    const w=(box.r-box.l)/2,d=(box.f-box.n)/2;
    const a=Math.abs(c)*w+Math.abs(s)*d,b=Math.abs(c)*d+Math.abs(s)*w;
    local.l=u-a;local.r=u+a;local.n=v-b;local.f=v+b;
    local.b=box.b;local.t=box.t;
    return test(local);
  };
}
