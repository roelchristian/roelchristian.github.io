// Lay out the halt on the uphill side. Leave the through road free.
import {terrain,trees,treeWithin,canStand} from './estate.js';
import {estateTree} from './estateTrees.js';
import {box,ring,tri,surface,randomStream} from './mesh.js';
import {bush,sward,flowers} from './botany.js';
import {seeArcadeRoof} from './seeWalk.js';
import {parkOpening} from './parkPlanting.js';
import {alderLink} from './parkWalks.js';
import {brookWalks} from './erlenBrookPlan.js';
import {pleasureCircuit,guestSweep,erlenSweep,loggiaWalk} from './parkroads.js';
import {bank} from './waterways.js';

export function haltBlocked(x,z) {
  return z>728 && z<740 && ((Math.abs(x+86.55)<.78 && Math.abs(z-730.92)<.66) ||
    (Math.abs(z-737.32)<.35 && (Math.abs(x+86)<.36 || Math.abs(x+79)<.36)));
}

export function buildErlenGrove(){
  const bronze=0x374539;
  borders();
  surface(16);
  for(let i=0;i<3;i++) {
    const x=-86.95+i*.4;
    box(x,terrain(x,730.92)-.15,730.92,.4,.33+i*.18,.85,0xb3a288);
  }
  surface(0);
  for(const x of [-86,-79]){
    const y=terrain(x,737.32);
    ring(x,y-.15,737.32,.113,1.17,.074,bronze,8);
    for(const h of [.13,.89,1.01])ring(x,y+h,737.32,.119,.058,.11,bronze,8);
    ring(x,y+1.068,737.32,.115,.107,.038,0x9c8558,8);
    box(x,y+.837,737.32,.53,.059,.066,bronze);
  }
  // Survey only once. The interval between the columns and the lake
  // remains open, as does the oblique view towards the iron arch.
  const edges=[];
  for(const line of [pleasureCircuit,guestSweep,erlenSweep,loggiaWalk,alderLink,...brookWalks]){
    for(let i=1;i<line.length;i++) {
      const [a,b]=line[i-1],[c,d]=line[i];
      if(a< -196 || a> -25 || b<605 || b>835)continue;
      const u=c-a,v=d-b;
      edges.push([a,b,u,v,1/(u*u+v*v||1),line===pleasureCircuit?4.3:line===erlenSweep||line===guestSweep?3.9:2.1]);
    }
  }
  function clear(x,z) {
    if(parkOpening(x,z))return false;
    if(x> -101 && x< -85 && z<719 && z>625)return false;
    if(x< -97 && x> -117 && z>709 && z<730)return false;
    if(z>727&&z<740&&x> -91&&x< -72)return false;
    if(bank(x,z)<2.2 || !canStand(x,z) || treeWithin(x,z,3.65))return false;
    return edges.every(([a,b,u,v,k,r])=>{
      const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)*k));
      return (x-a-u*t)**2+(z-b-v*t)**2>r*r;
    });
  }
  const rng=randomStream(187905);
  for(const [x,z,kind,h] of [
    [-103,699,'alder',16],[-123,719,'alder',18],[-128,734,'alder',16],[-119,746,'alder',17],
    [-137,719,'beech',22],[-145,733,'hornbeam',18],[-153,721,'beech',21],[-161,734,'beech',20],
    [-173,711,'hornbeam',16],[-177,727,'beech',20],[-151,712,'alder',15],
    [-94,736,'hornbeam',17],[-90,741,'beech',23],[-81,741,'beech',22],[-74,739,'hornbeam',19],
    [-66,732,'beech',17],[-61,723,'hornbeam',16],[-53,718,'beech',22],
    [-83,719,'hornbeam',16],[-76,715,'beech',19],[-68,706,'beech',21],
    [-83,704,'alder',14],[-78,692,'hornbeam',15],[-84,681,'alder',16],[-80,664,'beech',19],
    [-104,683,'alder',15],[-117,655,'hornbeam',18],[-141,697,'beech',22]
  ]){
    if(!clear(x,z))continue;
    const y=terrain(x,z),r=h*.021;
    trees.push([x,z,r+.37]);
    estateTree(x,y,z,h,r,kind);
    for(let j=0;j<7;j++){
      const a=x+1.7*Math.cos(j*2.4),b=z+1.7*Math.sin(j*2.4),c=terrain(a,b);
      if(c<.12)continue;
      if(j===1 || j===4)bush(a,c,b,.8+.53*rng());
      sward(a,c,b,.52);
      flowers(a,c,b,.46+rng()*.28,j%2);
      // Feathered fern fronds, with paired pinnae sharing a midrib.
      if(j>1)continue;
      surface(74);
      for(let k=0;k<5;k++){
        const u=Math.cos(k*1.26),v=Math.sin(k*1.26);
        const p=(t,w)=>[a+u*t-v*w,c+1.65*t-1.85*t*t,b+v*t+u*w];
        for(let i=0;i<4;i++)for(const sign of [-1,1]){
          const t=.13*i;
          tri(p(t,0),p(t+.15,0),p(t+.16,sign*(.116-.019*i)),sign>0?0x586b38:0x6d8045);
        }
      }
      surface(0);
    }
  }
}

// Keep the lawn in front of the central bay open. Low, irregular drifts
// run out towards the sill, with taller shrubs behind the two end piers.
function borders(){
  const rng=randomStream(188591);
  for(const side of [-1,1]){
    const x=-93+side*4.05;
    // Evergreen leaves spilling over the two stone tazze.
    surface(74);
    for(let i=0;i<21;i++){
      const a=i*2.4,r=.24+rng()*.25,y=2.46+rng()*.35;
      const p=(d,w,h)=>[x+Math.cos(a)*d-Math.sin(a)*w,h,707.21+Math.sin(a)*d+Math.cos(a)*w];
      for(const s of [-1,1])tri(p(.07,0,2.44),p(r*.61,.096*s,y+.12),p(r,0,y-.16),0x34502b,0x7d934e,0x526837);
    }
    surface(0);
    flowers(x,2.45,707.21,.95,0);
    flowers(x+.12,2.45,707.16,.78,1);
    for(let i=0;i<9;i++){
      const a=.55+i*.19,r=5.28+.34*rng(),u=-93+side*r*Math.sin(a),v=711+r*Math.cos(a);
      if(!seeArcadeRoof(u,v) && !seeArcadeRoof(u+.6,v+.6))bush(u,terrain(u,v),v,.75+.51*rng());
    }
  }
  for(const [x,z,dx,dz] of [[-99,709,-.4,-5],[-89,703,1.8,-8],[-101,697,.9,-6],
    [-103,714,4.4,2],[-118,698,2,-4],[-119,708,1,2],[-110,692,2,-4],[-99,684,1,-8]]){
    for(let i=0;i<14;i++){
      const t=i/14,a=x+dx*t+rng()-.5,b=z+dz*t+rng()-.5,y=terrain(a,b);
      if(y<.03)continue;
      const h=.4+.46*Math.sin(t*Math.PI);
      sward(a,y,b,h*.5);
      if(i%4===1)bush(a,y,b,h);
      else if(i%2===0)flowers(a,y,b,h+.18,(i>>1)%3===1?1:0);
    }
  }
}
