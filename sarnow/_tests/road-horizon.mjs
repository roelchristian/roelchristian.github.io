import assert from 'node:assert/strict';
import {stationRoad} from '../src/regionPlan.js';
import {hillProfiles} from '../src/outerHills.js';
import {ridgePoint} from '../src/carpathians.js';

// A distant backdrop must never pass through the carriage road. Test
// the longest chords used by the software renderer as well as WebGL.
function clearance(row,stride) {
  let nearest=Infinity;
  for(let i=stride;i<row.length;i+=stride) {
    const [a,,b]=row[i-stride],dx=row[i][0]-a,dz=row[i][2]-b;
    const length2=dx*dx+dz*dz;
    for(const [x,z] of stationRoad) {
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/length2));
      nearest=Math.min(nearest,(x-a-t*dx)**2+(z-b-t*dz)**2);
    }
  }
  assert(nearest>2000**2,`Backdrop within ${Math.sqrt(nearest)} m of station road`);
}
for(const profile of hillProfiles()) {
  const row=Array.from({length:profile.length/4},(_,k)=>profile.subarray(k*4,k*4+3));
  for(const stride of [1,2]) clearance(row,stride);
}
for(let j=0;j<4;j++) {
  const row=Array.from({length:4097},(_,k)=>ridgePoint(j,k/4096));
  for(const stride of [1,4]) clearance(row,stride);
}
