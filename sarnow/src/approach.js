// Plate IV, from the turn below the inn, then XI and XXVII to the lodges.
// Keep the bridge straight and meet the existing XVI drive at its north end.
import {box,ring,quad,randomStream} from './mesh.js';

function sweep(points) {
  for(let i=0;i<3;i++) {
    const line=[points[0]];
    for(let j=1;j<points.length;j++) {
      const [x,z]=points[j-1],[a,b]=points[j];
      line.push([.75*x+.25*a,.75*z+.25*b],[.25*x+.75*a,.25*z+.75*b]);
    }
    line.push(points.at(-1));
    points=line;
  }
  return points;
}

const road=[
  ...sweep([[-664,-151],[-656,-155],[-650,-156.71]]),
  [-636.33,-155.85],[-624,-155.07],
  ...sweep([[-621,-154.88],[-606,-145],[-577,-104],[-550,-72],
    [-539,-59],[-515,-46],[-502,-39.7],[-543/1.1,-42/1.1]])
];
export const approachRoads=[
  [road,6],
  // Three crofts on the far bank and the lane behind the eastern lodge.
  [[[-606,-144],[-616,-126]],2.1],
  [[[-621,-154.88],[-611,-179]],2.35],
  [sweep([[-478,-36.14],[-482,-78],[-502,-121],[-535,-162],[-555,-180]]),2.6],
  // The farm carts keep clear of the carriage drive (III and XXVIII).
  [sweep([[-530,-339],[-473,-341],[-370,-335],[-221,-383],
    [-68,-374],[86,-368],[160,-368],[189,-357]]),4.8],
  [[[86,-357],[86,-368]],4.4],[[[162,-357],[160,-368]],3.6]
];

// Wrought iron leaves folded back towards the park. The stepped plinths,
// projecting bands and gilded spearheads are interpretations of XXX.
function gate(terrain) {
  const iron=0x283631,gilt=0xc29b51,stone=0xe7d3ad;
  for(const side of [-1,1]) {
    const z=-35.6+4.8*side,y=terrain(-467,z);
    for(const [h,d,w] of [[-.23,.63,1.37],[.4,.14,1.29],[3.19,.13,1.27],[3.39,.12,1.36]])
      box(-467,y+h,z,w,d,w,stone);
    for(let i=0;i<7;i++) box(-467,y+.54+i*.38,z,1.18,.352,1.18,0xdcc18e);
    // Short fixed panels close the distance to the lodges.
    for(let j=0;j<6;j++) {
      const v=z+side*(.69+j*.217);
      box(-467,y+.1,v,.045,1.96,.045,iron);
      ring(-467,y+2.06,v,.059,.13,0,iron,4);
    }
    for(const h of [.2,1.86]) box(-467,y+h,z+side*1.2,.085,.09,1.34,iron);

    const face=-35.6+side*4.15;
    for(const h of [.24,.65,1.93]) box(-464.94,y+h,face,4.18,.087,.083,iron);
    const top=t=>y+2.28+.56*t*t;
    for(let j=0;j<=20;j++) {
      const t=j/20,x=-467+4.12*t,h=top(t);
      const w=j%10?.041:.096;
      box(x,y+.19,face,w,h-y-.09,w,iron);
      ring(x,h+.09,face,.067,.155,.008,gilt,4);
      if(j%2===0) ring(x,y+.51,face,.073,.055,.073,gilt,6);
      if(!j) continue;
      const u=x-.206,v=top(t-.05);
      for(const s of [-1,1]) {
        const b=face+.036*s;
        quad([u,v,b],[x,h,b],[x,h-.09,b],[u,v-.09,b],iron);
      }
      quad([u,v,face-.036],[x,h,face-.036],[x,h,face+.036],[u,v,face+.036],iron);
    }
    for(const h of [.34,1.93]) box(-467,y+h,face+side*.1,.22,.14,.35,iron);
  }
}

export function buildApproach(tree,terrain) {
  gate(terrain);
  const rng=randomStream(1874);
  // Single rows in the outer avenue. Leave room for the mill and garden
  // turns. The double rows south of the lodges belong to the park.
  for(const side of [-1,1]) {
    let next=0;
    for(let i=1;i<road.length;i++) {
      const [x,z]=road[i],[a,b]=road[i-1],dx=x-a,dz=z-b,d=Math.hypot(dx,dz);
      if(x< -561 || !d) continue;
      next-=d;
      if(next>0) continue;
      const off=side*(8.9+rng()*.8);
      const u=x-off*dz/d,v=z+off*dx/d;
      if(side>0 && Math.abs(u+515)<5) continue;
      tree(u,v,11+rng()*4,i%4===0,side>0?0x617934:0x6c823b);
      next=9.1;
    }
    tree(-485,-37.4+side*9,12,true,0x617934);
    // Low wheel guards marking the ends of the timber bridge.
    for(const end of [-1,1]) {
      const x=-636.33+end*11-side*.24,z=-155.85+side*3.9+end*.69;
      const y=terrain(x,z);
      ring(x,y-.5,z,.29,1.09,.21,0xafa187,7);
      ring(x,y+.59,z,.21,.11,.105,0xd8c5a4,7);
    }
  }
  // Field boundary along the outer cart road. Interrupted at both ends
  // for the cottages and farm buildings, with uneven groups of pollards.
  const lane=approachRoads[4][0];
  for(let i=2;i<lane.length-2;i++) {
    const [x,z]=lane[i];
    if(x< -461 || x> -31 || rng()<.3) continue;
    const u=x+2*rng(),v=z-8-rng()*6;
    tree(u,v,6+rng()*7,false,0x66753f);
    if(rng()<.6) tree(u-4,v-3,4+rng()*4,false,0x53683c);
  }
}
