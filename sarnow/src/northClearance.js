// Fixed planting by the lake predates the carriage circuit. Check the
// current line and its gravel width, including the ends of short spurs.
// The seeded woodland and groves already have spatial road indices.
import {parkRoads} from './parkroads.js';
import {treeWithin} from './estate.js';

export function clearParkTree(x,z,spacing=2.6,verge=1.5){
  if(treeWithin(x,z,spacing))return false;
  for(const [line,width] of parkRoads){
    const r=width/2+verge;
    for(let i=1;i<line.length;i++){
      const a=line[i-1],b=line[i];
      if(x<Math.min(a[0],b[0])-r||x>Math.max(a[0],b[0])+r||
         z<Math.min(a[1],b[1])-r||z>Math.max(a[1],b[1])+r)continue;
      const u=b[0]-a[0],v=b[1]-a[1],dx=x-a[0],dz=z-a[1];
      const t=Math.min(1,Math.max(0,(dx*u+dz*v)/(u*u+v*v||1)));
      if((dx-t*u)**2+(dz-t*v)**2<r*r)return false;
    }
  }
  return true;
}
