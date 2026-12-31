import {castleClearing} from './castlePlan.js';
import {standGrowth} from './woodland.js';
import {register} from './exteriorDetail.js';
import {grassWind} from './herbs.js';
import {bush,sward,flowers} from './botany.js';
import {harvest} from './harvest.js';
import {hillTree} from './hillLandscape.js';
// Plate II. Native stands give way to pollards by the water and to
// individual trees along the old field divisions.
import {terrain,trees,views} from './estate.js';
import {outCentres} from './outfarmPlan.js';
import {roads,villageLots} from './grounds.js';
import {channels} from './waterways.js';
import {landFences,landLots,valleyWoods as woods,valleyFields as fields,ridgeWoods,ridgeFields,meadows,park} from './landPlan.js';
import {estateTree} from './estateTrees.js';
import {box,quad,tri,surface,tint,randomStream,TAU} from './mesh.js';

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
  // The outermost roe rest 21.95 m from the centre. Allow for trunks
  // when changed paths or viewpoints shift the planting sequence.
  reserve(366,1450,24);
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

// The forester's feeding station. Keep the ride and the openings
// through the back hurdles free of underwood.
function deerGlade() {
  const rng=randomStream(18951450),oak=0x705238,iron=0x403e34;
  const [x,z]=landLots[0],y=terrain(x,z);
  surface(25);
  for(const s of [-1,1]) {
    box(x,y+2.005,z+s*1.216,4.96,.115,.086,oak);
    for(const t of [-1,1]) {
      const u=x+1.89*t,v=z+.62*s;
      quad([u,y+1.6,v],[u,y+1.79,v],[u-.46*t,y+2.25,v],[u-.65*t,y+2.25,v],oak);
      box(u,y+1.35,v,.19,.065,.19,iron);
    }
    for(let j=-3;j<=3;j++) {
      const u=x+j*.7;
      quad([u-.06,y+2.025,z+s*1.24],[u+.06,y+2.025,z+s*1.24],
           [u+.06,y+3.025,z],[u-.06,y+3.025,z],0x674936);
    }
  }
  // Hollowed oak water trough on sleepers, with iron binding straps.
  const [a,b]=landLots[2],h=terrain(a,b);
  for(const s of [-1,1]) {
    box(a,h-.2,b+s*1.12,.83,.36,.24,oak);
    box(a+s*.315,h+.15,b,.12,.43,3.16,0x896847);
    box(a,h+.15,b+s*1.52,.54,.43,.12,oak);
    for(const t of [-1,1]) box(a+t*.315,h+.14,b+s*1.32,.138,.45,.064,iron);
  }
  surface(0);
  box(a,h+.16,b,.54,.318,2.92,0x627b74);
  // A salt block seated in the fork of a short hewn post.
  const [u,v]=landLots[3],base=terrain(u,v);
  box(u,base-.23,v,.27,1.06,.26,oak);
  box(u,base+.83,v,.52,.1,.52,0x896848);
  box(u,base+.93,v,.33,.19,.34,0xc9bda4,.12);
  for(const s of [-1,1]) box(u+s*.22,base+.91,v,.055,.12,.5,oak);

  // Patchy hay, broken stalks and shingle courses at close range.
  for(let j=0;j<45;j++) {
    const u=x-1.72+rng()*3.44,v=z+(rng()-.5)*.65;
    const top=y+1.45+rng()*.32;
    tri([u-.15,y+1.37,v],[u+.15,y+1.37,v],[u+.21,top,v+.08],tint(0xc9ac64,.75+rng()*.43));
  }
  register([x,y+1.5,z],4,()=>{
    const rand=randomStream(1450);
    for(const s of [-1,1]) {
      for(let j=0;j<6;j++) for(let i=0;i<20;i++) {
        const x0=x-2.46+i*.246;
        const pt=(t,k)=>[x0+t,y+3.075-k/6,z+s*1.24*k/6];
        quad(pt(0,j),pt(.243,j),pt(.243,j+1),pt(0,j+1),tint(0x745646,.76+.34*rand()));
      }
      for(let j=0;j<100;j++) {
        const u=x-1.78+3.56*rand(),v=z+s*(.6+.65*rand()),b=terrain(u,v)+.032;
        tri([u,b,v],[u+.022,b,v],[u+.17*rand(),b+.04*rand(),v+s*.16],0xc4a668);
      }
    }
  });
  for(const [cx,cz] of [[347,1447],[351,1466],[345,1462],[383,1443],[389,1454],
      [381,1469],[374,1478],[354,1479],[342,1426],[392,1432]]) {
    for(let j=0;j<4;j++) {
      const u=cx+4*rng()-2,v=cz+3*rng()-1.5;
      estateTree(u,terrain(u,v),v,1.45+2.6*rng(),.048,'hazel');
      bush(u+.6,terrain(u+.6,v),v,.6+.8*rng());
    }
  }
  for(let j=0;j<96;j++) {
    const angle=TAU*rng(),r=11+13*rng(),u=x+Math.cos(angle)*r,v=z+Math.sin(angle)*r;
    if(v<1445 && u<374) continue;
    for(let k=0;k<7;k++) {
      const a=u+3*rng()-1.5,b=v+2*rng()-1;
      const ground=terrain(a,b),height=.16+.28*rng();
      sward(a,ground,b,height);
      grassWind(71+(j%4),ground);
      for(let m=0;m<3;m++) {
        const angle=2.4*m+k;
        tri([a-.026,ground-.055,b],[a+.026,ground-.055,b+.018],
          [a+.2*Math.cos(angle),ground+height*(1-.16*m),b+.19*Math.sin(angle)],
          0x515d2c,0x65733a,0xa2a153);
      }
      if(k===0) flowers(a,terrain(a,b),b,.26+rng()*.16,j%2?0:2);
    }
  }
  surface(0);
}

function woodcraft() {
  const timber=0x705338;
  deerGlade();
  // Short runs of split rails follow the ground either side of the rack.
  for(const [x,z,a,b] of landFences) {
    const n=Math.ceil(Math.hypot(a-x,b-z)/2.7),dx=(a-x)/n,dz=(b-z)/n;
    for(let i=0;i<=n;i++) {
      const u=x+dx*i,v=z+dz*i,h=terrain(u,v);
      surface(25);
      box(u,h-.4,v,.15,1.92+.05*Math.cos(u+v),.15,timber);
      surface(0);
      if(!i) continue;
      const prior=terrain(u-dx,v-dz);
      for(const y of [.48,.88,1.28]) {
        const p=[u,h+y,v],q=[u-dx,prior+y,v-dz];
        const length=Math.hypot(dx,dz),ox=.04*dz/length,oz=-.04*dx/length;
        const rail=(point,s,r)=>[point[0]+s*ox,point[1]+r,point[2]+s*oz];
        for(const s of [-1,1])
          quad(rail(p,s,0),rail(q,s,0),rail(q,s,.115),rail(p,s,.115),i%3?0x937653:0x82674d);
        quad(rail(p,-1,.115),rail(q,-1,.115),rail(q,1,.115),rail(p,1,.115),0xa68c67);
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
  function plant(x,z,h,wood,waterside=false) {
    if(!clear(x,z)) return;
    if(x>270 && x<1080 && z<150 && z> -430) [x,z,h]=hillTree(x,z,h);
    if(castleClearing(x,z)) return;
    const fir=(wood===0 || wood===5 || wood===6) && rng()<.61;
    const choice=rng(),shape=rng();
    // Preserve the old spacing, even when replacing a fir by the brook.
    if(!fir) for(let j=0;j<31;j++) rng();
    const kind=waterside?(choice<.28?'willow':'alder'):
      fir?'fir':wood===3?'oak':choice<.55?'beech':choice<.83?'hornbeam':'oak';
    const y=terrain(x,z);
    // Keep surveyed summit clearances and the pollarded stream banks.
    // Trees on field divisions are generally younger than forest trees.
    if(!waterside && !(x>265 && x<1085 && z<155 && z> -435)) {
      const growth=standGrowth(x,z);
      const crown=kind==='hornbeam'?.72:kind==='oak'?.93:1.04;
      h*=crown*(1+(growth-1)*(h<14?.4:1));
    }
    estateTree(x,y,z,h,h*.022,kind);
    if(kind==='beech' && shape<.18)
      estateTree(x+1.55,terrain(x+1.55,z-.64),z-.64,2.3+shape*8,.058,'hazel');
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
        if(routes===channels) plant(u,v,7+rng()*8,5,true);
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
  harvest(clear,reserve,inside);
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
  // Sample only at build time. A few clusters of mature beech and oak
  // define the second crown. In the dry hollows the smaller trees close
  // up along either bank, leaving breaks near the heads of the gullies.
  const [crown,west]=ridgeWoods;
  for(let x=982;x<1250;x+=31) for(let z=-277;z<6;z+=31) {
    const a=x+30*rng(),b=z+30*rng();
    if(!inside(crown,a,b) || rng()<.22) continue;
    plant(a,b,15+12*rng(),8);
    if(rng()<.45) plant(a+7,b-5,9+10*rng(),8);
  }
  for(const [wood,line] of [
    [crown,[[1020,-175],[1048,-262],[1085,-311],[1110,-360]]],
    [west,[[1310,110],[1220,180],[1140,245],[1089,244],[1020,275]]]
  ]) for(let i=1;i<line.length;i++) {
    const [x,z]=line[i-1],[a,b]=line[i],length=Math.hypot(a-x,b-z);
    for(let d=4;d<length;d+=6+10*rng()) {
      const u=x+(a-x)*d/length,v=z+(b-z)*d/length;
      for(const bank of [-1,1]) {
        const offset=bank*(3+13*rng())/length;
        const p=u-(b-z)*offset,q=v+(a-x)*offset;
        if(inside(wood,p,q) && rng()<.79) plant(p,q,7+11*rng(),8);
      }
    }
  }
  for(const field of ridgeFields) for(const [x,z] of field)
    if(rng()<.53) plant(x,z,7+7*rng(),3);
}
