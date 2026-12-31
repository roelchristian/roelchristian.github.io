// West bank, in metres south and west of the palace. The long seat
// faces back across the lake, on the uphill edge of the middle walk.
import {terrain,shore,trees} from './estate.js';
import {estateTree} from './estateTrees.js';
import {sward,flowers} from './botany.js';
import {box,randomStream,ring,surface,TAU,tri} from './mesh.js';
import {sedgeWind} from './herbs.js';
import {gardenSurface} from './gardenYear.js';

function oakSeat(){
  const x=-7,z=642.68,y=terrain(x,z);
  const plank=(u,h,v,w,r,d,c=0x705035)=>box(x+u,y+h,z+v,w,r,d,c);
  surface(24);
  for(const side of [-1,1]){
    const u=.89*side;
    for(const v of [-.21,.21]){
      const foot=terrain(x+u,z+v)-y-.16;
      plank(u,foot,v,.105,(v>0?.99:.67)-foot,.096,0x513c29);
    }
    plank(u,.354,0,.12,.069,.58);
    plank(u,.67,0,.13,.045,.61,0x906a45);
  }
  plank(0,.21,.21,1.87,.079,.075);
  for(let i=0;i<3;i++){
    plank(0,.419,i*.146-.158,1.74,.041,.14,0x916f4d);
    plank(0,.55+i*.139,.165+.018*i,2.03,.106,.044,0x806042);
  }
  plank(0,.954,.218,2.09,.057,.104,0x936b47);
  for(const d of [-.82,0,.82])trees.push([x+d,z,.59,'fixture']);
}

// Alder roots run out into the shallows. Their broken ridges follow
// the ground independently, ending in thin forks beneath the water.
function rootFan(x,z){
  surface(39);
  for(let i=-2;i<=2;i++){
    const a=-1.54+i*.55,s=Math.sin(a),c=Math.cos(a);
    const node=(r,w,h)=>{const p=x+r*c-w*s,q=z+r*s+w*c;return [p,terrain(p,q)+h,q];};
    let last;
    for(let j=0;j<5;j++){
      const r=j*.83,t=.19-.04*j,d=.18*Math.sin(j+i);
      const next=[node(r,d-t,-.065),node(r,d,t+(j===0?.26:0)),node(r,d+t,-.065)];
      if(last)for(let k=0;k<2;k++){
        tri(last[k],last[k+1],next[k],0x483627);
        tri(next[k],last[k+1],next[k+1],0x57412f);
      }
      last=next;
    }
  }
}

export function buildLakeWalks(){
  oakSeat();
  const random=randomStream(188507);
  // A tall left-hand frame and a lower flowering stool across the gap.
  for(const [x,z,h,kind] of [[-17,634,16,'oak'],[3,632,2.8,'dogwood'],
      [-247,485,12,'alder'],[-240,488,9,'alder'],[-188,529,13,'alder'],
      [179,565,7,'pollard'],[186,564,6,'pollard'],[260,540,9,'willow'],
      [275,543,6,'alder'],[291,536,3,'elder']]){
    if(shore(x,z)<.42||trees.some(([u,v])=>(x-u)**2+(z-v)**2<6.25))continue;
    const r=h*.024;
    trees.push([x,z,r+.37]);
    estateTree(x,terrain(x,z),z,h,r,kind);
    if(kind==='alder')rootFan(x,z);
  }
  // A weathered run of limestone with smaller spalls on the water side.
  surface(16);
  for(let i=0;i<26;i++){
    const x=7+random()*8,z=621+random()*4-.75*(x-7);
    const r=.21+random()**2*1.07,y=terrain(x,z);
    ring(x,y-r*.6,z,r,r*.85,r*.64,i%3?0xa49a81:0x8b826d,5,.54);
  }
  // Open hay grass between the pollards. Yellow marsh flowers give way
  // to white umbels. Instancing keeps the meadow out of the static mesh.
  for(let i=0;i<106;i++){
    const x=190+random()*33,z=572+random()*6,y=terrain(x,z);
    sward(x,y,z,.16+random()*.29);
    if(i%3===0)flowers(x,y,z,.73+random()*.43,i%2?2:0);
  }
  // Broken colonies of sedge. Leave damp, exposed mud between them.
  for(const [a,b] of [[-240,485],[-184,534],[192,560],[210,565],[226,571],
    [242,557],[268,540],[280,536],[300,535]]){
    for(let i=0;i<22;i++){
      const x=a+random()*9-4.5,z=b+random()*6-2,d=shore(x,z);
      if(d<-.64||d>3.4)continue;
      const y=terrain(x,z);
      sedgeWind(3,y);
      for(let k=0;k<6;k++){
        const t=TAU*random(),u=Math.cos(t),v=Math.sin(t);
        tri([x-.06*v,y-.07,z+.06*u],[x+.06*v,y-.07,z-.06*u],
          [x+.34*u,y+.26+random()*.59,z+.34*v],k%2?0x879449:0x667336);
      }
      if(i%4===0&&d>0){
        gardenSurface(3,'earlyCrop');
        tri([x-.015,y-.03,z],[x+.015,y-.03,z],[x,y+.43,z],0x617839);
        for(let j=0;j<5;j++){
          const t=TAU*j/5;
          tri([x,y+.42,z],[x+.084*Math.cos(t),y+.47,z+.084*Math.sin(t)],
            [x+.062*Math.cos(t+.84),y+.46,z+.062*Math.sin(t+.84)],0xf0c139);
        }
      }
    }
  }
  surface(0);
}
