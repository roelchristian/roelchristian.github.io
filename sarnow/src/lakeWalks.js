// West bank, in metres south and west of the palace.
import {house,toHill} from './grounds.js';
import {register} from './exteriorDetail.js';
import {terrain,shore,trees,treeWithin} from './estate.js';
import {estateTree} from './estateTrees.js';
import {sward,flowers} from './botany.js';
import {box,quad,randomStream,ring,surface,TAU,tri} from './mesh.js';
import {sedgeWind} from './herbs.js';
import {gardenSurface} from './gardenYear.js';

// An open exedra above the meadow. Radial joints in the paving meet
// the courses of the parapet. Leave the full landward chord accessible.
function prospect(ground){
  const y=ground(-7,720)+.045;
  const point=(i,r,h=0)=>{
    const t=i*Math.PI/24;
    return [-7-r*Math.cos(t),y+h,722-r*Math.sin(t)];
  };
  surface(16);
  for(let i=0;i<24;i++){
    const next=i+1;
    tri([-7,y,722],point(i,6.04),point(next,6.04),i%3?0xcabda1:0xc7bb9e);
    const strip=(r,h,s,k,c)=>quad(point(i,r,h),point(next,r,h),point(next,s,k),point(i,s,k),c);
    strip(6.04,0,6.14,0,0x8d836d);
    strip(6.14,0,6.65,0,0xb9ae94);
    strip(6.65,0,6.65,.53,i%2?0xaa9e84:0xafa58c);
    strip(7.04,-.33,7.04,.53,i%2?0x948971:0x9b9079);
    strip(6.59,.53,7.1,.53,0x807862);
    strip(6.59,.53,6.59,.65,0xb7ad94);
    strip(7.1,.53,7.1,.65,0xb7ad94);
    strip(6.59,.65,7.1,.65,i%3?0xd6ccb1:0xcec4a9);
    const [u,,v]=point(i+.5,6.85);
    trees.push([u,v,.68,'fixture']);
  }
  // Close the small paving lip at the entrance against the gravel.
  quad([-14,y,722],[0,y,722],[0,y-.16,722],[-14,y-.16,722],0x988f7a);
  for(let i=0;i<=24;i+=6){
    const [x,,z]=point(i,6.85);
    const t=i*Math.PI/24;
    box(x,y-.17,z,.68,.36,.68,0x928971,t);
    box(x,y+.19,z,.54,.62,.54,0xbab095,t);
    box(x,y+.81,z,.65,.07,.65,0x948870,t);
    box(x,y+.88,z,.71,.105,.71,0xd9ceb3,t);
    trees.push([x,z,.65,'fixture']);
  }
  for(const x of [-10.7,-3.3])oakSeat(x,721,y);
}
function oakSeat(x,z,y){
  const plank=(u,h,v,w,r,d,c=0x705035)=>box(x+u,y+h,z+v,w,r,d,c);
  surface(24);
  for(const side of [-1,1]){
    const u=.89*side;
    for(const v of [-.21,.21]){
      const foot=-.16;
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
  // The slats lighten towards the weather side. Pegs, worn arm tops
  // and the pair of iron straps only need drawing within a few paces.
  register([x,y+.5,z],1.5,()=>{
    surface(24);
    for(const s of [-1,1]){
      const u=.89*s;
      plank(u,.715,-.046,.119,.007,.40,0xae8559);
      plank(u,.522,.259,.062,.433,.026,0x403c32);
      for(let j=0;j<3;j++){
        const h=.596+j*.139;
        const a=x+u,b=y+h,c=z+.14+j*.018,d=z+j*.146-.158;
        quad([a-.014,b,c],[a,b+.014,c],[a+.014,b,c],[a,b-.014,c],0x463d31);
        quad([a-.014,y+.461,d],[a,y+.461,d+.014],[a+.014,y+.461,d],[a,y+.461,d-.014],0x4a3f31);
      }
    }
    surface(0);
  });
  // Leaves catch against the stretcher, out of the wear of passing feet.
  const leaf=randomStream(Math.round(100*x));
  gardenSurface(3,'autumn');
  for(let i=0;i<21;i++){
    const a=x+.83*(i%2?1:-1)+(leaf()-.5)*.6,b=z+.17+leaf()*.26;
    const h=y+.016,t=leaf()*TAU,u=.092*Math.cos(t),v=.092*Math.sin(t);
    quad([a-u,h,b-v],[a-v*.53,h+.014,b+u*.53],[a+u,h,b+v],
      [a+v*.53,h,b-u*.53],i%3?0x95602e:0xc68e39);
  }
  surface(0);
  for(const d of [-.82,0,.82])trees.push([x+d,z,.59,'fixture']);
}

// Alder roots run out into the shallows. Their broken ridges follow
// the ground independently, ending in thin forks beneath the water.
function rootFan(x,z,ground){
  surface(39);
  for(let i=-2;i<=2;i++){
    const a=-1.54+i*.55,s=Math.sin(a),c=Math.cos(a);
    const node=(r,w,h)=>{const p=x+r*c-w*s,q=z+r*s+w*c;return [p,ground(p,q)+h,q];};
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

export function buildLakeWalks(ground=terrain){
  prospect(ground);
  // The shaded end of the northern bench opposite the reader's gazette.
  // Summer-only linen, an open watercolour album and a pair of brushes.
  gardenSurface(24,'reading');
  const p=(u,h,v)=>{
    const [x,z]=toHill(-15.3+u,11.37+v);
    return [x,house.floor-.12+h,z];
  };
  box(...p(-.47,.468,.005),.638,.079,.414,0xd9cbb1,house.angle);
  for(const u of [-.73,-.69,-.25,-.21])
    quad(p(u,.549,-.19),p(u+.016,.549,-.19),p(u+.016,.549,.2),p(u,.549,.2),0x6e8286);
  box(...p(.37,.464,0),.52,.031,.309,0x674536,house.angle);
  for(const side of [-1,1]){
    const x=.37+.126*side;
    box(...p(x,.495,0),.245,.011,.287,0xe7debf,house.angle);
    for(let j=0;j<4;j++){
      const a=.11-j*.043;
      tri(p(x-.105,.509,a),p(x+.106,.509,a),p(x+.033*Math.cos(j),.509,a-.045),
        [0x99a696,0x9b8772,0x849264,0x9fbcc4][j]);
    }
    const x0=.71+.041*side;
    quad(p(x0-.005,.48,-.135),p(x0+.005,.48,-.135),p(x0+.022,.48,.135),p(x0+.013,.48,.135),0x735438);
  }
  surface(0);
  const random=randomStream(188507);
  // Isolated standards frame the view between the two benches. Keep
  // the landing and the rising meadow open through the centre.
  for(const [x,z,h,kind] of [[-20,712,18,'oak'],[5,711,15,'oak'],[8,710,2.8,'dogwood'],
      [-247,502,12,'alder'],[-240,509,9,'alder'],[-188,571,13,'alder'],
      [131,590,12,'willow'],[167,628,7,'pollard'],[178,630,6,'pollard'],
      [260,555,9,'willow'],[275,553,6,'alder'],[291,548,3,'elder']]){
    if(shore(x,z)<.42||treeWithin(x,z,2.5))continue;
    const r=h*.024;
    trees.push([x,z,r+.37]);
    estateTree(x,ground(x,z),z,h,r,kind);
    if(kind==='alder')rootFan(x,z,ground);
  }
  // A weathered run of limestone with smaller spalls on the water side.
  surface(16);
  for(let i=0;i<26;i++){
    const x=7+random()*8,z=698+random()*4-.51*(x-7);
    const r=.21+random()**2*1.07,y=ground(x,z);
    ring(x,y-r*.6,z,r,r*.85,r*.64,i%3?0xa49a81:0x8b826d,5,.54);
    // A damp line on the sheltered lip of the larger outcrops.
    if(r>.67){
      gardenSurface(16,'wet');
      const lip=(a,b)=>[x+r*a,y+.257*r,z+r*b];
      quad(lip(-.38,-.1),lip(-.19,-.19),lip(.37,-.12),lip(.12,-.08),0x676450);
      tri(lip(-.19,-.19),lip(.04,-.21),lip(.37,-.12),0x796d59);
      surface(16);
    }
  }
  // Open hay grass between the pollards. Yellow marsh flowers give way
  // to white umbels. Instancing keeps the meadow out of the static mesh.
  for(let i=0;i<106;i++){
    const x=i%2?-40+random()*58:201+random()*22;
    const z=i%2?703+random()*5:624-.58*(x-201)+random()*6;
    if(shore(x,z)<1)continue;
    const y=ground(x,z);
    sward(x,y,z,.16+random()*.29);
    if(i%3===0)flowers(x,y,z,.73+random()*.43,i%2?2:0);
  }
  // Broken colonies of sedge. Leave damp, exposed mud between them.
  for(const [a,b] of [[-240,502],[-184,569],[176,624],[202,618],[226,603],
    [242,581],[268,548],[280,545],[300,540]]){
    for(let i=0;i<22;i++){
      const x=a+random()*9-4.5,z=b+random()*6-2,d=shore(x,z);
      if(d<-.64||d>3.4)continue;
      const y=ground(x,z);
      sedgeWind(3,y);
      for(let k=0;k<6;k++){
        const t=TAU*random(),u=Math.cos(t),v=Math.sin(t);
        tri([x-.06*v,y-.07,z+.06*u],[x+.06*v,y-.07,z-.06*u],
          [x+.34*u,y+.26+random()*.59,z+.34*v],k%2?0x879449:0x667336);
      }
      if(i%5===1){
        gardenSurface(3,'lateCrop');
        const h=y+.61+.06*Math.sin(i+x);
        tri([x-.012,y,z],[x+.012,y,z],[x+.065,h,z],0x827536);
        tri([x+.044,h-.11,z],[x+.086,h-.11,z],[x+.092,h+.04,z],0x71452c);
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
