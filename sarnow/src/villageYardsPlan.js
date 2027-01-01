import {growthHomes,upperStart,labourStart} from './villageGrowthPlan.js';

// Household register, passage side, offsets along/across the house,
// eaves and depth. Rear gardens and access to the neighbouring plots
// account for the offset returns on the long yards.
const sites=[
  [1,-1,-8.1,-14,5.8,3.4,'wash'],
  [139,-1,-12,-25,6.1,3.6,'wood'],
  [157,-1,-9.95,-21,12,6,'fruit'],
  [205,-1,-7.1,-14,6.4,3.7,'byre'],
  [38,1,8.1,-14,8.4,4.2,'linen'],
  [11,-1,-8.1,-14,6,3.9,'linen'],
  [16,1,8.1,-14,8.7,4.1,'wood'],
  [17,-1,-8.1,-11,8,4.4,'cart'],
  [25,1,8.1,-11,9.7,5.6,'cask'],
  [27,1,4,-25,4,2.5,'rim'],
  [191,-1,-8.5,-14,10,5,'cart'],
  [119,-1,-8.35,-18,5.5,3.5,'cart'],
  [26,1,0,-21,7,4,'wood'],
  [23,-1,-8.1,-14,6.3,3.7,'wood'],
  [124,1,8.35,-11,7,4,'hay'],
  [10,1,8.1,-14,9.8,4.7,'grain'],
  [118,1,8.35,-25,5.5,3.5,'linen'],
  [143,-1,-9.3,-14,10,5,'byre'],
  [148,1,8.4,-14,9.2,4.9,'hay'],
  [166,1,7.3,-14,7.6,4.4,'grain'],
  [171,-1,-8.35,-14,8.4,4.9,'rim'],
  [174,1,8.35,-14,10,5,'grain'],
  [185,-1,-8.35,-14,8.8,4.3,'cask'],
  [202,1,8.25,-14,6.9,4.1,'wood'],
  [207,-1,-6.95,-25,8.7,4.5,'byre'],
  [160,1,9.15,-14,10,5,'hay'],
  [158,1,10.1,-14,9.4,4.8,'fruit'],
  [145,-1,-8.95,-14,7.5,4.2,'byre'],
  [136,1,11.25,-25,5.5,3.5,'wash'],
  [133,-1,-8.1,-14,7,4,'wood'],
  [115,-1,-7.65,-18,5.5,3.5,'wash'],
  [100,1,7.55,-14,7,4,'byre'],
  [92,1,8.4,-14,9.4,4.3,'grain'],
  [80,1,7.5,-18,9.6,5,'hay'],
  [71,-1,-8.15,-14,8,4,'wood'],
  [61,-1,-4,-14,8.8,4.8,'cart'],
  [54,-1,-9,-21,10,5,'hay'],
  [51,-1,-9.85,-21,9.6,4.5,'grain'],
  [45,-1,-7.75,-21,7,4,'fruit'],
  [32,1,11.75,-11,7,4,'cask'],
  [0,1,4,-14,7,4,'wash'],
  [199,-1,-8.7,-14,7.6,4.3,'byre'],
  [153,-1,-10,-21,10,5,'cart'],
  [150,1,10.55,-18,9.8,4.8,'grain'],
  [132,1,6.8,-21,7,4,'wood'],
  [70,1,7.95,-14,8.2,4.8,'hay']
];

for(const [n,side,kind] of [[0,1,"grain"],[1,1,"wood"],[2,-1,"hay"],[3,-1,"byre"],[5,1,"cart"],[6,-1,"wood"],[7,1,"hay"],[8,1,"fruit"],[9,-1,"fruit"],[11,1,"cart"],[13,1,"wood"]]){
  sites.push([upperStart+n,side,side*8.8,-19,kind==="grain"?11:8,4.7,kind]);
}
sites.push([labourStart+1,1,7.7,-13,5,3.2,"wood"]);
for(const n of [0,4,6])sites.push([labourStart+n,1,6.7,-21,5,3.2,"wood"]);
export const yardLots=[],yardRoofs=[],yardRoads=[],dependencies=[];
for(const [id,side,U,V,w,d,kind] of sites){
  const {lot:[x,z,W,D,a]}=growthHomes[id],c=Math.cos(a),s=Math.sin(a);
  const at=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
  const m=w/2,n=d/2,f=side*(W/2+(id===160||id===upperStart+13?4:id===upperStart+6?1.7:2.6));
  const roof=[...at(U,V),w,d,a],parts=[];
  yardRoofs.push(roof);
  // Keep the middle bay accessible, including in the narrow wheel shed.
  function part(type,u,v,b,t){
    parts.push({type,u,v,b,t});
    yardLots.push([...at(U+u,V+v),b,t,a]);
  }
  part('back',0,.1-n,w,.2);
  for(const k of [-1,1])part('flank',k*(m-.09),0,.18,d);
  if(w>=7)for(const k of [-1,1])part('post',k*w*.211,n-.11,.22,.22);
  const width=kind==='cart'?1.72:Math.min(1.72,w*.22);
  part('load',.32+width/2-m,0,width,d-.7);
  if(w>6)part('bin',m-.81,.97-n,1.08,1.32);
  dependencies.push({roof,parts,kind,id});
  // Turn just outside the threshold where fruit trees stand on the verge.
  const front=D/2+([157,160,upperStart+8,upperStart+13].includes(id)?1:3);
  const line=[at(0,front),at(f,front),at(f,V+n+3)];
  if(Math.abs(f-U)>.08)line.push(at(U,V+n+3));
  line.push(at(U,V+n-.78));
  yardRoads.push([line,kind==='cart'||kind==='hay'?2.25:1.47]);
}
