// The church faces along z. Elsewhere the road can be on either side of
// the house, so use the same local frame that cuts the opening in the plan.
import {premises} from './liszniaPlan.js';

export function liszniaLeaves(terrain) {
  const doors=[];
  for(const b of premises) {
    if(b.kind==='sawmill') {
      // Hinges sit just outside the posts. The two pairs open away from
      // the saw carriage and the drive belts, keeping the cross-bay clear.
      for(const dx of [-1,1]) doors.push({x:b.x+dx*8.53,y:terrain(b.x,b.z)+.04,z:b.z,
        dx,dz:0,width:5.94,height:4.77,style:'rustic',single:false,outward:true});
    } else if(b.face) {
      const [x,z]=b.at(-b.depth/2,0),church=b.kind==='church',school=b.kind==='school';
      doors.push({x,y:terrain(b.x,b.z)+.05,z,dx:church?0:b.face,dz:church?1:0,
        width:b.door-.06,height:school?2.42:2.74,single:false,
        style:school?'painted':b.kind==='forge'||b.kind==='inn'?'rustic':'oak'});
    }
  }
  return doors;
}
