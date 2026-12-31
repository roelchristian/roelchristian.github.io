// Selective crown reduction in four narrow views. Store the eye levels once,
// after the survey is ready, before the first generation of park trees.
import {retreatCentres} from './hillPlan.js';
const stations=[
  [66,92,'garden-tower'],[116,179,'summer-tower'],
  [-240,576/1.1,'shore-tower'],[293.636,55.455,'deer-tower']
];
export const towerProspects=Object.fromEntries(stations.map(([x,z,key])=>[key,{
  x,z,yaw:Math.atan2(784-x,z+273),pitch:.11
}]));
const rays=[];
export function surveyProspects(terrain) {
  if(rays.length)return;
  for(const [x,z,key] of stations) {
    const dx=784-x,dz=-273-z,len=Math.hypot(dx,dz),eye=terrain(x,z)+1.68;
    const target=key==='deer-tower'?142:152;
    rays.push({x,z,eye,u:dx/len,v:dz/len,len,slope:(target-eye)/len});
    towerProspects[key].pitch=Math.atan2(target-eye,len)-.025;
  }
  // Narrow openings back across the pasture, lake and village. Limit
  // treatment to the wooded slope nearest each resting place.
  const targets=[[0,0,32],[-91,436,5],[-698,-96,14]];
  retreatCentres.forEach(([x,z],i)=>{
    const [a,b,height]=targets[i],eye=terrain(x,z)+1.68;
    const d=Math.hypot(a-x,b-z);
    rays.push({x,z,eye,u:(a-x)/d,v:(b-z)/d,len:245,slope:(height-eye)/d});
  });
}
export function crownHeight(x,y,z,h) {
  if(x< -255||x>781||z>540||z< -287||h<3)return h;
  for(const r of rays) {
    const a=x-r.x,b=z-r.z,t=a*r.u+b*r.v;
    if(t<0||t>r.len-5)continue;
    const side=Math.abs(a*r.v-b*r.u);
    if(side>h*.52+3)continue;
    const top=r.eye+t*r.slope-y-1.6;
    // Retain trees framing the lantern, including the near trunks.
    h=Math.min(h,Math.max(1.45,top,(side-1.3)/.49));
  }
  return h;
}
