import {hillTree} from './hillLandscape.js';
// Plate II. Native stands give way to pollards by the water and to
// individual trees along the old field divisions.
import {terrain,trees,views} from './estate.js';
import {outCentres} from './outfarmPlan.js';
import {roads,villageLots} from './grounds.js';
import {channels} from './waterways.js';
import {landFences,landLots,woods,fields,meadows,park} from './landPlan.js';
import {winterBoughs,box,quad,tri,ring,surface,tint,randomStream,TAU} from './mesh.js';

function inside(p,x,z) {
  let yes=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++) {
    const [a,b]=p[i],[c,d]=p[j];
    if((z<b)!==(z<d) && x<a+(c-a)*(z-b)/(d-b)) yes=!yes;
  }
  return yes;
}

// Only used when planting. A cell contains the obstacles touching it,
// including crowns on the far side of a road or a long barn.
function clearance() {
  const cells=new Map(), key=(i,j)=>128*i+j;
  function reserve(x,z,r) {
    const item=[x,z,r*r];
    for(let i=Math.floor((x-r)/48);i<=Math.floor((x+r)/48);i++)
      for(let j=Math.floor((z-r)/48);j<=Math.floor((z+r)/48);j++) {
        const k=key(i,j);
        if(!cells.has(k)) cells.set(k,[]);
        cells.get(k).push(item);
      }
  }
  for(const [line,width] of [...roads,...channels]) for(let i=1;i<line.length;i++) {
    const [x,z]=line[i-1],[a,b]=line[i],n=Math.ceil(Math.hypot(a-x,b-z)/7)||1;
    for(let j=0;j<=n;j++) reserve(x+(a-x)*j/n,z+(b-z)*j/n,width/2+5);
  }
  for(const [x,z,w,d] of villageLots) reserve(x,z,Math.hypot(w,d)/2+9);
  for(const {x,z} of views) reserve(x,z,8);
  for(const [x,z] of trees) reserve(x,z,5);
  reserve(366,1450,19);
  const clear=(x,z)=>{
    if(Math.abs(x)>2190 || Math.abs(z)>2190 || inside(park,x,z) ||
       (x>-540 && x<365 && z>-359 && z<820)) return false;
    if(outCentres.some(([a,b])=>Math.abs(x-a)<59 && Math.abs(z-b)<79)) return false;
    const cell=cells.get(key(Math.floor(x/48),Math.floor(z/48)));
    if(cell) for(const [a,b,r] of cell) if((a-x)**2+(b-z)**2<r) return false;
    return true;
  };
  return {reserve,clear};
}

function woodcraft() {
  const timber=0x705338;
  // Short runs of split rails follow the ground either side of the rack.
  for(const [x,z,a,b] of landFences) {
    const n=Math.ceil(Math.hypot(a-x,b-z)/2.7),dx=(a-x)/n,dz=(b-z)/n;
    for(let i=0;i<=n;i++) {
      const u=x+dx*i,v=z+dz*i,h=terrain(u,v);
      box(u,h-.4,v,.15,1.95,.15,timber);
      if(!i) continue;
      const prior=terrain(u-dx,v-dz);
      for(const y of [.48,.88,1.28]) {
        const p=[u,h+y,v],q=[u-dx,prior+y,v-dz];
        quad(p,q,[q[0],q[1]+.115,q[2]],[u,p[1]+.115,v],0x937653);
      }
    }
  }
  const [x,z]=landLots[0],y=terrain(x,z);
  for(const s of [-1,1]) {
    for(const t of [-1,1]) box(x+1.89*t,y-.78,z+s*.62,.16,3.15,.16,timber);
    box(x,y+2.23,z+s*.62,4.56,.16,.15,timber);
    quad([x-2.46,y+2.06,z+s*1.24],[x+2.46,y+2.06,z+s*1.24],
      [x+2.46,y+3.06,z],[x-2.46,y+3.06,z],0x594539);
    box(x,y+1.36,z+s*.66,4.1,.14,.11,timber);
    for(let j=-8;j<=8;j++) {
      const a=x+.218*j;
      quad([a,y+.54,z+s*.24],[a+.074,y+.54,z+s*.24],
           [a+.074,y+1.39,z+s*.67],[a,y+1.39,z+s*.67],0x907251);
    }
  }
  box(x,y+.46,z,4,.15,.56,timber);
  box(x,y+.61,z,3.6,.68,.46,0xbea160);
  box(x,y+1.17,z,3.58,.25,.85,0xb69556);
  box(x,y+3.02,z,5,.13,.17,timber);

  // Felled trunks stacked along the cart road. Pale transverse cuts at
  // either end distinguish the pile from the standing timber behind.
  const [u,v]=landLots[1],h=terrain(u,v);
  for(const s of [-1,1]) box(u,h-.62,v+s*2.03,2.73,.81,.24,timber);
  for(let row=0;row<5;row++) for(let j=0;j<7-row;j++) {
    const a=u+.36*(j-3+row/2),b=h+.36+row*.31,l=2.74+.1*Math.sin(j*4+row);
    const p=(i,s)=>[a+.181*Math.cos(i*TAU/7),b+.181*Math.sin(i*TAU/7),v+s*l];
    for(let i=0;i<7;i++) {
      quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),j%2?0x594537:0x6d5038);
      for(const s of [-1,1]) tri(p(i,s),p(i+1,s),[a,b,v+s*l],0xc19e68);
    }
  }
}

export function buildValleyLand() {
  surface(0);
  woodcraft();
  const rng=randomStream(250001895),{clear,reserve}=clearance();
  const tones=[0x3d5b34,0x617b38,0x5a753c,0x506437,0x4e692e,0x44613a,0x375834,0x647a36];
  function plant(x,z,h,wood) {
    if(!clear(x,z)) return;
    if(x>270 && x<1080 && z<150 && z> -430) [x,z,h]=hillTree(x,z,h);
    const y=terrain(x,z),fir=(wood===0 || wood===5 || wood===6) && rng()<.61;
    const col=tint(fir?0x2e523c:tones[wood],.76+rng()*.46),angle=rng()*TAU;
    const radius=h*(fir?.19:.29+.11*rng());
    const point=(i,n,r,t)=>[x+r*Math.cos(i*TAU/n+angle),y+t*h,z+r*Math.sin(i*TAU/n+angle)];
    const foot=i=>point(i,4,h*.026,-1/h);
    for(let i=0;i<4;i++) tri(foot(i),foot(i+1),[x,y+h*.77,z],0x594733);
    if(fir) {
      surface(69);
      for(let j=0;j<2;j++) {
        const base=i=>point(i,5,radius*(1-.23*j),.18+.285*j);
        if(!j) for(let i=1;i<4;i++) tri(base(0),base(i),base(i+1),tint(col,.59));
        for(let i=0;i<5;i++) tri(base(i),base(i+1),[x,y+h*(.71+.29*j),z],j?col:tint(col,.85));
      }
    }else{
      winterBoughs(x,y,z,h,radius);
      const lower=[],upper=[];
      for(let i=0;i<5;i++) {
        lower.push(point(i,5,radius*(.79+.38*rng()),.41+.18*rng()));
        upper.push(point(i+.5,5,radius*(.65+.32*rng()),.72+.16*rng()));
      }
      const top=point(0,5,radius*.22,1),bottom=[x,y+h*.245,z];
      for(let i=0;i<5;i++) {
        const j=(i+1)%5;
        tri(lower[i],lower[j],bottom,tint(col,.64));
        tri(lower[i],lower[j],upper[i],tint(col,.73+.19*rng()));
        tri(upper[i],upper[j],lower[j],tint(col,.84+.21*rng()));
        tri(upper[i],upper[j],top,tint(col,1.09));
      }
    }
    surface(0);
    trees.push([x,z,.37+h*.022]);
    reserve(x,z,5.5);
  }
  // Let stands thin into clearings between small groups of mature trees.
  for(const [i,poly] of woods.entries()) {
    const xx=poly.map(p=>p[0]),zz=poly.map(p=>p[1]),x1=Math.max(...xx),z1=Math.max(...zz);
    for(let x=Math.min(...xx);x<x1;x+=73) for(let z=Math.min(...zz);z<z1;z+=73) {
      const a=x+73*rng(),b=z+73*rng();
      if(!inside(poly,a,b) || meadows.some(p=>inside(p,a,b))) continue;
      const n=1+Math.floor(rng()*3);
      for(let k=0;k<n;k++) plant(a+23*rng()-11.5,b+23*rng()-11.5,15+14*rng(),i);
    }
  }
  // Fill the near faces of the woods along the cart tracks and mark
  // meanders with little lines of alders, leaving the crossings clear.
  for(const routes of [roads,channels]) for(const [line,w] of routes) {
    for(let i=1;i<line.length;i++) {
      const [x,z]=line[i-1],[a,b]=line[i],d=Math.hypot(a-x,b-z);
      for(let l=3;l<d;l+=7+9*rng()) {
        const r=(rng()<.5?-1:1)*(w/2+6+11*rng()),u=x+((a-x)*l-(b-z)*r)/d,v=z+((b-z)*l+(a-x)*r)/d;
        if(!clear(u,v)) continue;
        const zone=woods.findIndex(p=>inside(p,u,v));
        if(routes===channels) plant(u,v,7+rng()*8,5);
        else if(zone>=0) plant(u,v,12+rng()*15,zone);
        else if(rng()<.12) plant(u,v,9+rng()*9,3);
      }
    }
  }
  // Scattered field trees and haycocks on the mown strips.
  for(const poly of fields) for(let i=0;i<poly.length;i++) {
    const [x,z]=poly[i],[a,b]=poly[(i+1)%poly.length],d=Math.hypot(x-a,z-b);
    for(let t=24;t<d;t+=40+90*rng()) plant(x+(a-x)*t/d,z+(b-z)*t/d,8+rng()*10,3);
  }
  for(const poly of meadows) {
    const xx=poly.map(p=>p[0]),zz=poly.map(p=>p[1]),x0=Math.min(...xx),z0=Math.min(...zz);
    for(let j=0;j<38;j++) {
      const x=x0+(Math.max(...xx)-x0)*rng(),z=z0+(Math.max(...zz)-z0)*rng();
      if(!inside(poly,x,z)||!clear(x,z)) continue;
      for(let k=0;k<4;k++) {
        const u=x+10*k,v=z-6*k+rng()*3;
        if(!clear(u,v)||!inside(poly,u,v)) continue;
        const h=terrain(u,v);
        ring(u,h-.5,v,1.6,1.6,1.11,0xb29a58,6);
        ring(u,h+1.1,v,1.21,1.17,0,0xc1a669,6);
        trees.push([u,v,1.69]);
        reserve(u,v,5);
      }
    }
  }
  // Thicken the two woodland edges seen from the rack and timber road.
  // An open apron is left on the near side of both working clearings.
  for(const [x,z,wood] of [[345,1476,1],[365,1493,1],[404,1465,1],
        [397,1429,1],[336,1419,1],[1688,723,2],[1682,755,2],[1716,773,2],
        [1751,755,2],[1706,703,2]]) {
    for(let i=0;i<12;i++) {
      const a=i*2.4,r=5+14*rng();
      plant(x+r*Math.cos(a),z+r*Math.sin(a),9+rng()*18,wood);
    }
  }
}
