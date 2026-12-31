import {terrain} from './estate.js';
import {churchPortals,churchFloor,greek,family} from './churchPlan.js';

// Keep the moving timber separate from the masonry, fanlights and sills.
// The porch and sacristy frames are recessed behind the stone orders.
export function churchLeaves() {
  return churchPortals.map(({x,z,dz,width,height,parish,single=false})=>{
    const inset=parish===family?.15:parish===greek?.03:.06;
    const sill=parish===family?(single?-.055:.06):0;
    return {x,z:z-inset*dz,dx:0,dz,width,height,y:churchFloor(parish,x,z,terrain)+sill,
      single,style:parish===greek?'rustic':'oak',outward:single};
  });
}
