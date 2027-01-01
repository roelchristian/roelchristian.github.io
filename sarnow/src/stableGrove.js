import {roots,shoot} from './botany.js';
// Irregular woodland behind the last limes. Coordinates are metres south
// and west. The evergreen groups overlap in the view from the drive.
import {buildings,walls} from './grounds.js';
import {ranges} from './farmPlan.js';
import {trees,terrain} from './estate.js';
import {estateTree} from './estateTrees.js';
import {spray} from './canopy.js';
import {treeWind,surface,tri,ring,randomStream,tint,TAU} from './mesh.js';

const {cos,sin,hypot}=Math;
const fork={
  oak:[[-54,-184,22],[-26,-183,24]],
  hornbeam:[[-43,-178,13]],
  beech:[[-6,-186,19]],
  spruce:[[-64,-184,10],[-61,-181,8],[-58,-189,15],[-56,-179,7],
    [-48,-188,13],[-45,-183,11],[-42,-187,9],[-36,-182,16],
    [-27,-176,8],[-21,-181,12],[-12,-185,9],[-6,-179,13],[2,-178,8]],
  fir:[[-60,-185,17],[-51,-181,12],[-40,-181,14],[-32,-186,16],
    [-18,-188,18],[-11,-180,14],[1,-185,16],[7,-175,12]],
  yew:[[-57,-183,4.8],[-49,-179,5.2],[-38,-177,4],[-33,-179,6.3],
    [-24,-179,5.7],[-19,-174,4.4],[-13,-176,5.3],[-6,-169,5],[4,-172,5.8]]
};
const wood={
  oak:[[5,-151,23],[24,-127,25]],
  lime:[[28,-142,20]],
  hornbeam:[[19,-139,12]],
  maple:[[-9,-165,9],[21,-111,11]],
  spruce:[[0,-166,10],[9,-168,12],[6,-161,9],[10,-156,8],
    [15,-148,10],[22,-146,15],[18,-134,8],[27,-132,12],[26,-122,11],[19,-116,8]],
  fir:[[-4,-174,17],[6,-182,12],[0,-155,12],
    [20,-149,14],[24,-140,16],[25,-134,12],[27,-117,15],[21,-125,10]],
  yew:[[-10,-170,4],[-3,-161,6],[4,-156,5.2],[10,-160,5],[12,-149,6.7],
    [8,-145,4.3],[15,-143,5.6],[18,-124,5.7],[24,-119,5],[22,-117,4.6],[15,-118,5.1]]
};
const court={
  hornbeam:[[26,-111,14],[28,-103,10]],
  cherry:[[14,-114,8.6],[29.8,-97.5,9.8]],
  maple:[[29,-96,9]],
  fir:[[24,-105,12],[27,-99,14]],
  spruce:[[19,-108.8,8.5],[31,-94,11]],
  yew:[[16,-114,5],[24.4,-102,5.7],[26,-102,4.9],
    [27,-98,5.3],[28,-100,5.1],[8,-87,3.9],[8,-91,3.5],[17,-108,4.3]]
};

// Test the actual walls, including their returns and openings, and the
// complete store footprint. The road index alone does not include either.
const lots=[...ranges,...buildings.map(([,x,z,w,d])=>[x,z,w,d])];
function clear(x,z,r) {
  if(lots.some(([a,b,w,d])=>Math.abs(x-a)<w/2+r && Math.abs(z-b)<d/2+r)) return false;
  for(const [a,b,c,d] of walls) {
    const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
    if(hypot(x-a-u*t,z-b-v*t)<r) return false;
  }
  return true;
}

function bough(a,b,w,col) {
  const u=b[0]-a[0],v=b[2]-a[2],k=w/(hypot(u,v)||1);
  tri([a[0]-v*k,a[1],a[2]+u*k],[a[0]+v*k,a[1],a[2]-u*k],b,col);
  tri([a[0],a[1]+w,a[2]],[a[0],a[1]-w,a[2]],b,col);
}

// On old spruces the shaded lower whorls die back and the side shoots
// hang in curtains. Fir has flatter fans and pale undersides. Young
// trees carry their branches lower. Yew spreads from several short stems.
function evergreen(kind,x,y,z,h,w,rand) {
  const spruce=kind==='spruce',yew=kind==='yew',old=h>=13;
  const bark=yew?0x66402d:tint(spruce?0x614636:0x716d5a,.85+.23*rand());
  const foliage=tint(yew?0x354922:spruce?0x28462b:0x375838,.86+.25*rand());
  const phase=TAU*rand(),sweep=rand()*.29+.11;
  const radius=yew?1.33+.27*h:h*(spruce?.239:.255)*(.88+.23*rand());
  const count=yew?20:old?35:26;
  if(!yew) roots(x,y,z,w);
  const base=yew?.06:old?.23+.18*rand():.075+.066*rand();
  surface(39);
  ring(x,y-.37,z,w,h*(yew?.6:.99)+.37,.012,bark,7);
  for(let j=0;j<count;j++) {
    const t=(j+rand()*.8)/count,a=phase+j*2.4+.26*rand();
    const r=radius*(.77+.41*rand())*(1+sweep*cos(a-phase))*
      (yew?1-.53*t*t:spruce?1-.86*t:Math.sqrt(1-t)*.93+.07);
    const at=(d,rise)=>[x+d*r*cos(a),y+h*(base+t*(.95-base))+rise,z+d*r*sin(a)];
    const sag=spruce?-.28+.5*t:yew?.22:.02+.1*t;
    const start=yew?[x,y+h*.18*t,z]:at(0,0);
    const elbow=at(.53,r*(sag-.1)*.55),tip=at(1,r*sag);
    const col=tint(foliage,.76+.38*t+.13*rand());
    if(j<12) shoot(kind,tip,h,a,y);
    bough(start,elbow,w*.26,bark);
    bough(elbow,tip,w*.12,bark);
    const centre=at(.62,r*sag*.6);
    spray(...centre,r*1.78,r*(yew?1.16:.87),col,a,.31,1);
    spray(...centre,r*1.53,r*(spruce?1.04:1.24),col,a+1.57,spruce?.71:1.29,1);
    if(t>.83) continue;
    for(const s of [-1,1]) {
      const b=a+s*1.36;
      const end=[tip[0]+r*.21*cos(b),tip[1]-(spruce?.19:.02)*r,tip[2]+r*.21*sin(b)];
      if(spruce) bough(tip,end,.022,bark);
      spray(...end,r*(spruce?.37:.67),r*(spruce?.71:.52),
        tint(col,spruce?.87:1.12),b,spruce?.14:1.08,1);
    }
    if(!spruce && !yew) spray(centre[0],centre[1]-.08,centre[2],
      r*1.34,r*.61,0x738568,a+1.39,1.46,1);
  }
  if(old) for(let i=0;i<5;i++) {
    const a=phase+i*2.4,r=.5+rand()*.77,p=[x,y+h*(.08+.14*rand()),z];
    bough(p,[x+r*cos(a),p[1]-.31*rand(),z+r*sin(a)],.05,bark);
  }
  for(let i=0;i<3;i++) spray(x,y+h*(yew?.72:.89),z,radius*(yew?1.18:.51),
    h*(yew?.59:.24),foliage,phase+i*2.1,yew?.95:.03,1);
  surface(0);
}
// An uneven skirt of shrubs leaves pockets of turf between groups.
const thickets=[
  [-61,-178,4,3,'hazel'],[-51,-177,5,3,'elder'],[-35,-175,5,3,'dogwood'],
  [-22,-173,4,3,'hawthorn'],[-10,-166,6,3,'hazel'],[-2,-159,5,3,'spindle'],
  [5,-150,4,4,'dogwood'],[12,-145,4,4,'hazel'],[19,-134,4,3,'elder'],
  [16,-119,5,3,'hawthorn'],[12,-112,4,3,'dogwood'],[18,-102,3,4,'spindle'],
  [15,-93,4,3,'hazel'],[19,-86,3,2,'hawthorn']
];

// Keep fragments of leaf mould within the shade. Each little patch
// follows the ground independently, leaving grass in the open bays.
function woodlandFloor(x,z,needle,rand) {
  surface(36);
  for(let i=0;i<18;i++) {
    const a=TAU*rand(),r=.23+rand()*1.36,u=x+r*cos(a),v=z+r*sin(a);
    const width=.08+.29*rand(),long=width*(1.1+rand());
    const at=(d,b)=> {
      const X=u+d*long*cos(a)-b*width*sin(a),Z=v+d*long*sin(a)+b*width*cos(a);
      return [X,terrain(X,Z)+.012+i*.0007,Z];
    };
    const moss=i%4===0;
    const col=tint(moss?0x61713a:needle?0x625335:0x705b3d,.84+.29*rand());
    tri(at(-1,0),at(.17,.67),at(1,0),col);
    tri(at(1,0),at(-.22,-.83),at(-1,0),tint(col,.94));
    const size=needle?.08:.054;
    const point=(dx,dz)=>[u+dx,terrain(u,v)+.036,v+dz];
    tri(point(-size*cos(a),-size*sin(a)),point(size*cos(a),size*sin(a)),
      point(-sin(a)*(needle?.006:.039),cos(a)*(needle?.006:.039)),tint(col,1.4));
  }
  surface(0);
}

// The white flowers precede the canopy. Fronds emerge later and
// continue to use the estate's existing fern atlas and seasonal wind.
function margin(x,z,rand) {
  const y=terrain(x,z),a=TAU*rand();
  treeWind('fern',y,.62,()=>{
    for(let i=0;i<6;i++) {
      const t=a+i*2.4,r=.14+.13*rand();
      spray(x+r*sin(t),y+.16+.056*rand(),z-r*cos(t),.26,.61,
        tint(0x5a732e,.84+.35*rand()),t,.55+.67*rand(),0,72);
    }
  });
  surface(246);
  for(let i=0;i<6;i++) {
    const t=a+2.4*i,r=.33+rand()*.86,u=x+r*cos(t),v=z+r*sin(t);
    const base=terrain(u,v),top=base+.13+.11*rand();
    const p=[u,top,v];
    tri([u-.005,base,v],[u+.005,base,v],p,0x557136);
    for(let j=0;j<6;j++) {
      const b=t+j*TAU/6;
      const tip=k=>[u+.038*cos(b+k),top+.008+.009*cos(b),v+.038*sin(b+k)];
      tri(p,tip(-.41),tip(.41),0xe3bb51,0xfff9ef,0xf7f4e9);
    }
  }
  surface(0);
}

export function stableGrove(occupied) {
  const rand=randomStream(187403);
  const litter=randomStream(189503);
  for(const group of [fork,wood,court,{chestnut:[[66,-136,16],[76,-145,17]],lime:[[88,-89,17],[94,-115,18]],hornbeam:[[86,-95,12],[96,-127,13]],fir:[[96,-121,12],[88,-93,10],[95,-133,14]]}]) for(const [kind,sites] of Object.entries(group)) {
    for(const [x,z,h] of sites) {
      const needles=kind==='yew'||kind==='spruce'||kind==='fir';
      const w=kind==='yew'?.16:kind==='oak'?h*.027:h*.02;
      if(occupied(x,z) || !clear(x,z,needles?1.66:2.1) ||
         trees.some(([u,v])=>hypot(x-u,z-v)<(needles?2.4:3.5))) continue;
      trees.push([x,z,.37+w]);
      const y=terrain(x,z);
      if(needles) treeWind(kind,y,h,()=>evergreen(kind,x,y,z,h,w,randomStream(997*x+21*z)));
      else estateTree(x,y,z,h,w,kind,true);
      woodlandFloor(x,z,needles,litter);
    }
  }
  for(const [a,b,rx,rz,kind] of thickets) {
    for(let j=0;j<7;j++) {
      const t=j*2.4,d=Math.sqrt(rand()),x=a+rx*d*cos(t),z=b+rz*d*sin(t);
      const h=(kind==='elder'?3:kind==='hazel'?2.5:1.35)+rand()*1.7;
      if(occupied(x,z) || !clear(x,z,1.15)) continue;
      estateTree(x,terrain(x,z),z,h,.055,kind);
      if(j%3===1 && !occupied(x-1.3,z) && clear(x-1.3,z,1.35)) margin(x-1.3,z,litter);
    }
  }
}

import {paddock,paddockRails,paddockHorses} from './paddockPlan.js';
import {horse} from './studRooms.js';
import {box,quad} from './mesh.js';

// Posts land on the terrain individually. Each rail follows the slope
// between its mortises, even across the bank below the palace court.
export function buildPaddock() {
  const post=(x,z,gate=false)=>{
    const y=terrain(x,z),w=gate?.23:.145,h=gate?1.58:1.35;
    box(x,y-.15,z,w,h+.15,w,0x554433);
    box(x,y+h,z,w+.035,.052,w+.035,gate?0x393d3b:0x846f53);
    if(gate) for(const dy of [.33,1.09]) box(x,y+dy,z,w+.018,.072,w+.018,0x292e29);
  };
  surface(0);
  for(const [a,b,x,z] of paddockRails) {
    const length=hypot(x-a,z-b),n=Math.ceil(length/3.12),angle=Math.atan2(z-b,x-a);
    for(let i=0;i<n;i++){
      const u=a+(x-a)*i/n,v=b+(z-b)*i/n,y=terrain(u,v);
      post(u,v,u===91 && v===-105);
      const end=terrain(u+(x-a)/n,v+(z-b)/n);
      for(const h of [.38,.78,1.18]) {
        const p=(t,k,d)=>[u+(x-a)*t/n-sin(angle)*k,y+(end-y)*t+h+d,v+(z-b)*t/n+cos(angle)*k];
        for(const s of [-.034,.034]) quad(p(0,s,0),p(1,s,0),p(1,s,.096),p(0,s,.096),0x69513d);
        quad(p(0,-.034,.096),p(1,-.034,.096),p(1,.034,.096),p(0,.034,.096),0x93795a);
      }
    }
  }
  post(...paddock.at(-1),true);
  // Use the stud meshes without reserving additional animated joints.
  for(const [x,z,a,coat,grazing] of paddockHorses) {
    let joint=0;
    function P(u,y,v) {
      if(grazing && joint>=1 && joint<=5) {
        const r=joint===1?Math.min(1,Math.max(0,(y-1.18)/.66)):1;
        const angle=1.62*r,dy=y-1.23,dv=v-1.04;
        y=1.23+dy*cos(angle)-dv*sin(angle);
        v=1.04+dy*sin(angle)+dv*cos(angle);
      }
      const X=x+u*cos(a)+v*sin(a),Z=z-u*sin(a)+v*cos(a);
      return [X,terrain(X,Z)+y-.07,Z];
    }
    horse({P,motion:i=>{joint=i;}},coat,false,randomStream(710+x));
  }
  surface(0);
}
