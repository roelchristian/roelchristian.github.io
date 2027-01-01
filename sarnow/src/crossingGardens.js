// Three short gravel spurs off the carriage circuit. The end of each
// centreline is the standing place in front of the seat, not its back.
import {terrain,trees,treeWithin,canStand} from './estate.js';
import {clearParkTree} from './northClearance.js';
import {estateTree,plume} from './estateTrees.js';
import {bush,flowers,foldedLeaf,sward} from './botany.js';
import {box,ring,tri,quad,surface,randomStream,TAU,treeWind,crownForks} from './mesh.js';
import {sedgeWind} from './herbs.js';
import {gardenSurface} from './gardenYear.js';

export const gardenWalks=[
  [[-456,303],[-455,298],[-453,295],[-450,294],[-448,291]],
  [[503,619],[503,613],[505,607],[505,602],[505,597],[506,595],[508,595]],
  [[-94,728],[-96,725],[-97,722],[-99,721.5],[-101.8,721],[-102,719]]
];

export function gardenSeatBlocked(x,z){
  if(z<285||z>721)return false;
  if(x< -300){
    const r=Math.hypot(x+448,z-292);
    if(r>2.36&&r<3.65&&z<290&&Math.abs(x+448)<2.35)return true;
    return Math.abs(x+312)<8.7 && (Math.abs(z-337.75)<.35&&Math.abs(x+312)>1.05||
      Math.abs(Math.abs(x+312)-8.35)<.35&&z>334.9&&z<337.75);
  }
  return Math.abs(x-508)<1.45&&Math.abs(z-596.4)<.65 ||
    Math.abs(x+100.6)<.65&&Math.abs(z-719)<1.45;
}

function gravel(line,i){
  const [x,z]=line.at(-1),r=[3.6,2.1,1.95][i],w=i?.66:.99;
  const pt=(a,b,h)=>[a,terrain(a,b)+h,b];
  let last;
  for(let j=0;j<line.length;j++){
    const [u,v]=line[Math.max(0,j-1)],[a,b]=line[Math.min(j+1,line.length-1)];
    const k=w/Math.hypot(a-u,b-v),[m,n]=line[j];
    const edge=[-1,1].map(s=>[m+s*k*(b-v),n-s*k*(a-u)]);
    if(last){
      const steps=Math.ceil(Math.hypot(m-u,n-v));
      let prev=last.map(p=>pt(...p,.044));
      for(let t=1;t<=steps;t++){
        const row=edge.map(([A,B],l)=>pt(last[l][0]+(A-last[l][0])*t/steps,last[l][1]+(B-last[l][1])*t/steps,.044));
        quad(...prev,row[1],row[0],0xc1ad8d);
        prev=row;
      }
    }
    last=edge;
  }
  const centre=pt(x,z,.057);
  const rim=Array.from({length:24},(_,j)=>pt(x+r*Math.cos(j*TAU/24),z+r*Math.sin(j*TAU/24),.057));
  for(let j=0;j<24;j++){
    tri(centre,rim[j],rim[(j+1)%24],0xc1ad8d);
    if(i===0&&j>=12){
      surface(51);
      const a=(j+.5)*TAU/24;
      box(x+r*Math.cos(a),centre[1]-.027,z+r*Math.sin(a),.94,.23,.16,0xac9e86,a+Math.PI/2);
      surface(0);
    }
  }
}

// Concave seat in seven slabs on stone stools. Open towards the apron.
function exedra(){
  const level=terrain(-448,291)-.47;
  surface(51);
  for(let j=-3;j<=3;j++){
    const a=j*.19,s=Math.sin(a),c=Math.cos(a);
    const slab=(r,y,w,h,d,col)=>box(-448+r*s,y+level,292-r*c,w,h,d,col,a);
    slab(3,.47,.23,.5,.39,0x958773);
    slab(3,.96,.571,.15,.59,0xd0bea1);
    slab(3.23,1.11,.61,.39,.12,0xbbaa8e);
    slab(3.23,1.5,.616,.075,.18,0xd6c5ab);
  }
  surface(0);
}

function oakSeat(x,z,a){
  const y=terrain(x,z),c=Math.cos(a),s=Math.sin(a);
  const plank=(u,v,h,w,d,l,col)=>box(x+c*u-s*v,y+h,z+s*u+c*v,w,l,d,col,a);
  surface(39);
  for(const u of [-.91,.91]){
    plank(u,-.2,-.19,.095,.1,1.21,0x5a402e);
    plank(u,.18,-.19,.095,.1,.85,0x5a402e);
    plank(u,0,.43,.11,.58,.09,0x674c35);
    plank(u,0,.67,.11,.59,.06,0x987454);
  }
  for(let j=-1;j<=1;j++)plank(0,.15*j,.52,1.7,.14,.05,0x906947);
  for(const h of [.67,.88])plank(0,-.14,h,1.97,.06,.127,0x775339);
  surface(0);
}

function roseGarden(){
  // Leave both shutter leaves, the central door and the corner turn free.
  const y=terrain(-312,331);
  for(const sign of [-1,1]){
    surface(39);
    for(let j=0;j<6;j++){
      const x=-312+sign*(1.45+j*1.38);
      box(x,.39,337.75,.09,1.01,.09,0x67533c);
      if(j<5)bush(x+sign*.57,.55,337.28,.73);
    }
    for(const h of [.97,1.22]){
      box(-312+sign*4.9,h,337.75,7,.085,.07,0x80684a);
      box(-312+sign*8.35,h,336.37,.07,.085,2.75,0x80684a);
    }
    for(const gap of [1.53,4.75]){
      const x=-312+sign*gap;
      surface(39);
      box(x,y+.07,335.14,.05,3.08,.064,0x65503c);
      for(let j=0;j<10;j++){
        const a=x+Math.sin(j*1.5)*.16,b=y+.4+j*.295;
        surface(74);
        for(const k of [-1,1])foldedLeaf([a,b,335.16],k>0?.44:2.7,.255,.22,.51,0x406239);
        if(j%3===0)continue;
        gardenSurface(3,'earlyCrop');
        ring(a,b+.09,335.25,.047,.084,.083,j%2?0xcb7679:0xecbbac,5);
      }
    }
  }
  surface(0);
}

function underplant(){
  const random=randomStream(188504);
  for(const [x,z] of [[-453,289],[-446,286],[-442,291],[-446,299],[514,591],
    [504,591],[501,603],[515,601],[-119,717],[-106,716],[-122,737]]){
    for(let j=0;j<11;j++){
      const a=x+random()*3-1.5,b=z+random()*2-1,y=terrain(a,b);
      if(y<.17)continue;
      if(j%4===0)bush(a,y,b,.58+random()*.73);
      sward(a,y,b,.39);
      flowers(a,y,b,.67+random()*.39,j%2?2:0);
      sedgeWind(74,y);
      // A flag leaf is only three centimetres wide. Two tapered faces
      // retain the bend without a separate raised rib on every blade.
      for(let k=0;k<5;k++){
        const u=Math.cos(k*1.31),v=Math.sin(k*1.31),h=.29*(.92+random());
        const l=[a+.13*u-.017*v,y+.57*h,b+.13*v+.017*u];
        const r=[a+.13*u+.017*v,y+.57*h,b+.13*v-.017*u];
        tri([a,y-.035,b],l,r,0x526638);
        tri(l,[a+.29*u,y+h,b+.29*v],r,0x788648);
      }
      if(j%3)continue;
      const p=[a,y+.63,b];
      tri([a-.014,y,b],[a+.014,y,b],p,0x607636);
      surface(249);
      for(let k=0;k<3;k++)foldedLeaf(p,k*TAU/3,.089,.29,-.3,0xffca36);
    }
  }
  surface(0);
}

// The estate nursery has no birch profile. Use the forest leaf and
// fork pattern on two lightly scarred silver stems beside the inlet.
function birch(x,y,z,h){
  treeWind('birch',y,h,()=>{
    surface(39);
    ring(x,y-.22,z,.19,h*.9,.03,0xc9c5ae,6);
    for(let i=0;i<10;i++){
      const a=i*2.4,r=.19-i*.01,b=y+.42*i;
      tri([x+r*Math.cos(a),b,z+r*Math.sin(a)],
        [x+r*Math.cos(a+1),b+.07,z+r*Math.sin(a+1)],
        [x+r*Math.cos(a+.3),b+.15,z+r*Math.sin(a+.3)],0x4a453c);
    }
    crownForks('birch',[x,y+h*.36,z],[x,y+h*.91,z],x,h,.15,0x706154,false);
    for(let i=0;i<8;i++){
      const a=i*2.4,r=(7-i)*.24;
      plume([x+r*Math.cos(a),y+h*(.49+i*.057),z+r*Math.sin(a)],a,3.13,h*.29,i%2?0x849744:0x74893b,74);
    }
  });
}

export function crossingGardens(){
  surface(0);
  gardenWalks.forEach(gravel);
  exedra();
  oakSeat(508,596.4,Math.PI);
  oakSeat(-100.6,719,Math.PI/2);
  roseGarden();
  underplant();
  // Keep the view up the inlet open between the beech and the low alder.
  for(const [x,z,h,kind] of [
    [-454,295,20,'lime'],[-447,285,18,'lime'],[-319,345,12,'willow'],[-406,319,10,'willow'],
    [-457,286,3,'elder'],[-442,294,2,'dogwood'],[501,596,13,'birch'],[513,601,11,'birch'],[495,597,23,'beech'],[498,605,21,'beech'],
    [514,588,11,'alder'],[505,590,10,'willow'],[503,586,12,'alder'],[544,544,15,'beech'],
    [-120,719,13,'alder'],[-121,734,8,'pollard'],[-105,713,10,'alder'],[-96,736,13,'alder'],
    [-86,719,3,'hazel'],[-119,713,2,'dogwood']
  ]){
    if(!canStand(x,z))continue;
    if(x<0 ? !clearParkTree(x,z) : treeWithin(x,z,2.6))continue;
    const r=.022*h;
    if(h>4)trees.push(x<0 && kind==='alder'?[x,z,r+.37,undefined,h*.25]:[x,z,r+.37]);
    if(kind==='birch')birch(x,terrain(x,z),z,h);
    else estateTree(x,terrain(x,z),z,h,r,kind);
  }
  surface(0);
}
