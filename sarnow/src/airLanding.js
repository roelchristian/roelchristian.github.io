import {canStand,ground} from './estate.js';
import {toEdge} from './forestPlan.js';
import {roadRoutes} from './roadRoutes.js';

// Only run on an explicit landing request. Leave room to take a step in
// any direction and avoid steep banks, walls, water and building interiors.
function clear(x,z){
  if(toEdge(x,z)<2 || !canStand(x,z,true) || !canStand(x,z))return false;
  const h=ground(x,z);
  return [[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>
    canStand(x+a,z+b) && Math.abs(ground(x+a,z+b)-h)<.45);
}
export function airLanding({x,z,yaw}) {
  const spot=(x,z)=>({x,z,yaw,pitch:-.09,label:'Parterre'});
  if(clear(x,z))return spot(x,z);
  let best=null,limit=45**2;
  for(const {points} of roadRoutes)for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i];
    if(x<Math.min(a,c)-45||x>Math.max(a,c)+45||z<Math.min(b,d)-45||z>Math.max(b,d)+45)continue;
    const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
    const p=a+t*u,q=b+t*v,r=(p-x)**2+(q-z)**2;
    if(r<limit&&clear(p,q)){limit=r;best=spot(p,q);}
  }
  if(best)return best;
  for(const radius of [3,6,10,16,24,34,45])for(let i=0;i<16;i++){
    const p=x+radius*Math.cos(i*Math.PI/8),q=z+radius*Math.sin(i*Math.PI/8);
    if(clear(p,q))return spot(p,q);
  }
  return null;
}
