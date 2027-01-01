// The residence survey measures south along the façade and east from
// the garden wall. Each back is set just inside the plaster face.
import {palaceFloor} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {atticRise} from './backStairPlan.js';

const ground=palaceFloor, first=ground+storey, nursery=ground+atticRise;
const S=[1,0],N=[-1,0],W=[0,1],E=[0,-1];
const ivory=0xe4d9c1,rose=0xbb8274,serpentine=0x3c514b,russet=0x8e483c;
const celadon=0xadc4ae,cream=0xd9cfaa,green=0x476956,slate=0x434244;

// Each group shares a stack, not a single smoke passage. Pot heights
// include the coping and rims of the existing palaceRoofs stacks.
const ridge=x=>[x,ground+21.42,-8];
const court=x=>[x,ground+21.42,-36.5];
const wing=(x,z=-39)=>[x,ground+20.30,z];
const pavilion=x=>[x,ground+21.17,-6.5];
export const extraStacks=[-1,1].flatMap(sign=>[
  ...[18,28,38,47].map(x=>ridge(sign*x)),wing(sign*59,-50)
]);
const fires=[];
function fixture(y,x,depth,[dx,dz],width,kind,use,tone,flue) {
  fires.push({x:x+dx*.105,y,z:-depth+dz*.105,dx,dz,width,kind,use,tone,flue});
}

// The garden apartments. Keep the existing corner stoves, even where
// there is a fire for company. The open grates flank the dancing floor.
for(const i of [-1,1]){
  const front=i<0?S:N;
  fixture(first,17*i,9.72,front,2.85,'open','saloon',ivory,ridge(i*18));
  fixture(first,17*i,6.38,front,1.12,'insert','saloon',celadon,ridge(i*18));
}
// The library door and both doors beyond the vestibule share these
// cross-walls. Use the solid piers, clear of the moving leaves.
fixture(first,-48,2.58,S,2.05,'open','library',serpentine,ridge(-47));
fixture(first,-32.457,.57,E,.94,'insert','library',celadon,ridge(-28));
fixture(ground,-17,8.75,N,2.22,'open','study',slate,ridge(-18));
fixture(ground,-24.95,11.5,W,1.04,'tile','study',celadon,ridge(-28));
fixture(ground,-27,8.25,N,.86,'tile','service',green,ridge(-28));
fixture(first,-52,2.15,N,.94,'tile','study',cream,pavilion(-54.26));
fixture(first,-59,9.78,N,.97,'tile','library',celadon,pavilion(-63.74));

// The card room serves for evening games. The two dining rooms have
// different hours and quite different degrees of ceremony.
fixture(ground,17,5.12,S,2.08,'open','family',ivory,ridge(18));
fixture(ground,28.71,11.5,W,1.02,'insert','family',celadon,ridge(28));
fixture(ground,30,8.28,S,1.96,'open','billiard',slate,ridge(28));
fixture(ground,40.38,11.5,W,1.04,'insert','dining',cream,ridge(38));
fixture(ground,46.18,11.5,W,1.92,'open','dining',rose,ridge(47));
fixture(first,44,38,N,2.12,'open','dining',russet,court(42));
fixture(first,26,34,E,.93,'insert','dining',cream,court(24));
fixture(first,-24,40.25,N,1.04,'tile','saloon',cream,court(-24));
fixture(first,-44,40.25,N,.94,'tile','saloon',celadon,court(-42));

// Sleeping apartments have slow, enclosed heat. Only the parents have
// a second grate in the bedchamber. Józef receives next door.
fixture(first,28,4.22,N,1.98,'open','family',ivory,ridge(28));
fixture(first,22.15,7.8,W,.94,'tile','family',celadon,ridge(18));
fixture(first,28,5.36,S,1.60,'open','bedroom',rose,ridge(28));
fixture(first,34.9,7.8,W,.96,'tile','bedroom',cream,ridge(38));
fixture(first,38,6.44,S,.96,'tile','bedroom',green,ridge(38));
fixture(first,48,4.85,N,1.60,'open','bedroom',serpentine,ridge(47));
fixture(first,52,-.35,S,1.56,'open','jozef',ivory,pavilion(54.26));
fixture(first,59,-.8,N,.88,'insert','jozef',cream,pavilion(54.26));
fixture(first,59,4.35,S,.93,'tile','bedroom',celadon,pavilion(63.74));
fixture(nursery,25,7.32,N,.91,'tile','bedroom',cream,ridge(28));
fixture(nursery,25,7.32,S,1.08,'tile','study',green,ridge(28));
fixture(nursery,39.84,7.8,W,.9,'tile','study',cream,ridge(38));
fixture(nursery,41,6.15,S,.91,'tile','bedroom',cream,ridge(38));
fixture(nursery,59,8.8,N,.88,'tile','guest',cream,pavilion(54.26));
fixture(nursery,59,8.8,S,.88,'tile','guest',cream,pavilion(63.74));

// Rooms kept in reserve remain cold. No fires among the papers,
// in the picture gallery, the stores or the circulation spaces.
fixture(ground,-52,46.4,N,.95,'tile','guest',cream,wing(-59,-50));
fixture(ground,-66,50.1,S,.95,'tile','guest',cream,wing(-59,-50));
fixture(first,-52,46.5,N,.91,'tile','library',green,wing(-59,-50));
fixture(ground,-19.85,34,E,.92,'tile','service',green,court(-24));
fixture(ground,-22,40.25,N,.82,'tile','service',green,court(-24));
fixture(ground,-41.55,34,E,.93,'tile','service',green,court(-42));
fixture(ground,-62.94,40,W,.62,'iron','service',slate,wing(-59));
fixture(ground,42.15,34,E,.88,'tile','service',green,court(42));
fixture(ground,13,35.29,S,.98,'insert','family',cream,court(24));
fixture(ground,54.73,42,W,.62,'iron','service',slate,wing(59));
fixture(first,52,46.5,S,.89,'tile','bedroom',cream,wing(59,-50));
fixture(nursery,52,46.5,S,.82,'tile','service',green,wing(59,-50));
// The joinery modules already draw these stoves and supply their
// footprints. Only link their heating schedules to the appropriate stacks.
fixture(ground,31.02,11.5,W,.96,'insert','billiard',cream,ridge(28));
fixture(first,42,34,E,.93,'insert','dining',cream,court(42));
fixture(first,24,35.38,N,.97,'insert','saloon',cream,court(24));
fixture(ground,22,35.31,S,.96,'insert','family',cream,court(24));
fixture(ground,60.32,11.5,W,1.04,'insert','family',celadon,pavilion(63.74));
export const palaceFires=fires;

// Give route planning and destination selection the same solid hearths
// as the walker. Inserts already have a footprint in the furniture plan.
export const fireDepth=kind=>({tile:.70,iron:.52,range:.72,open:.60})[kind]??0;
export function hearthBounds(level) {
  const y=[ground,first,nursery][level];
  return fires.filter(f=>f.y===y && fireDepth(f.kind)).map(f=>{
    const d=fireDepth(f.kind),e=-11-f.z-f.dz*d/2,s=f.x+f.dx*d/2;
    const a=(f.dx?f.width:d)/2,b=(f.dx?d:f.width)/2;
    return [e-a,s-b,e+a,s+b];
  });
}
