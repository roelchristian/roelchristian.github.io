import {holdingAt} from './holdingCover.js';
import {holdingRoads} from './holdingRoads.js';
import {yardRoofs,yardRoads} from './villageYardsPlan.js';
import {workerLots,workerRoads} from './villageWorkersPlan.js';
import {fieldRoads,fieldClearing} from './villageFieldsPlan.js';
import {fieldTint,fieldHay,fieldTracks,fieldViews} from './bereznicaPlan.js';
import {burns} from './foothillWater.js';
import {pondPost} from './pondFieldPlan.js';
import {buildPondFields} from './pondFields.js';
import {buildPondVerges} from './pondVerges.js';
import {pondLink,pondDrive,pondPath,keeperWalk,brookRide} from './valleyPlan.js';
import {keeper,skiff,section} from './longPond.js';
import {growthLots,growthRoads} from './villageGrowthPlan.js';
import {worksLots,worksRoads} from './economyWorksPlan.js';
import {medRoads,medPins} from './medPlan.js';
import {medViews,medClearing} from './medHoldings.js';
import {medChannels} from './valleyWater.js';
import {forestOpening,forestViews} from './medForest.js';
import {pondMargin} from './ponds.js';
import {buildFarmCountry} from './farmCountry.js';
import {inscription} from './lettering.js';
import {pathIndex} from './groundcover.js';
import {timberRoad} from './valleyPlan.js';
import {castleClearing} from './castlePlan.js';
import {standGrowth} from './woodland.js';
import {register} from './exteriorDetail.js';
import {grassWind} from './herbs.js';
import {bush,sward,flowers} from './botany.js';
import {harvest} from './harvest.js';
import {hillTree} from './hillLandscape.js';
// Plate II. Native stands give way to pollards by the water and to
// individual trees along the old field divisions.
import {terrain,trees,views,shore} from './estate.js';
import {countryLots,countryTracks,beeStands,outRoads,outCentres,hillTracks,hillLots,bereznicaTracks,bereznicaLots} from './outfarmPlan.js';
import {roads,villageLots} from './grounds.js';
import {channels,bank} from './waterways.js';
import {cropStrips,furrowRuns,landFences,landLots,landRoads,woodSeats,woodStacks,crossSite,postSite,
  wolkaRoads,wolkaLots,shelterView,valleyWoods as woods,valleyFields as fields,ridgeWoods,ridgeFields,meadows,park} from './landPlan.js';
import {estateTree} from './estateTrees.js';
import {box,ring,quad,tri,surface,tint,randomStream,TAU} from './mesh.js';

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
// Keep local clearings separate from the sequence which seeds the
// whole valley. A felled tree still uses its draw and former spacing.
const newRides=new Set([...holdingRoads,...fieldTracks,...growthRoads,...workerRoads,...yardRoads,...fieldRoads,...worksRoads,...wolkaRoads,...hillTracks,...bereznicaTracks,...countryTracks,...medRoads,...medChannels,...channels.slice(11),...burns].map(([p])=>p));
for(const line of [pondLink,pondDrive,pondPath,keeperWalk,brookRide]) newRides.add(line);
const workLots=new Set([...fieldHay,keeper,skiff,...growthLots,...workerLots,...yardRoofs,...worksLots,...wolkaLots,...hillLots,...bereznicaLots,...countryLots]);
function clearance() {
  const openings=new Map(),cells=new Map(), key=(i,j)=>128*i+j;
  function reserve(x,z,r,index=cells) {
    const item=[x,z,r*r];
    for(let i=Math.floor((x-r)/48);i<=Math.floor((x+r)/48);i++)
      for(let j=Math.floor((z-r)/48);j<=Math.floor((z+r)/48);j++) {
        const k=key(i,j);
        if(!index.has(k)) index.set(k,[]);
        index.get(k).push(item);
      }
  }
  for(const [line,width] of [...roads,...channels,...burns]) for(let i=1;i<line.length;i++) {
    const [x,z]=line[i-1],[a,b]=line[i],n=Math.ceil(Math.hypot(a-x,b-z)/7)||1;
    if(newRides.has(line)) {
      for(let j=0;j<=n;j++) reserve(x+(a-x)*j/n,z+(b-z)*j/n,width/2+5,openings);
      continue;
    }
    for(let j=0;j<=n;j++) reserve(x+(a-x)*j/n,z+(b-z)*j/n,width/2+5);
  }
  for(const lot of villageLots) {
    const [x,z,w,d]=lot;
    if(workLots.has(lot)) reserve(x,z,Math.hypot(w,d)/2+7,openings);
    else reserve(x,z,Math.hypot(w,d)/2+9);
  }
  const additions=new Set([...fieldViews,...medPins,...medViews,...forestViews]);
  for(const view of views) {
    const {x,z}=view;
    if(additions.has(view)){reserve(x,z,8,openings);continue;}
    if((x===shelterView.x && z===shelterView.z) || (x===1810 && z===-365)) reserve(x,z,8,openings);
    else reserve(x,z,8);
  }
  for(const [x,z] of trees) reserve(x,z,5);
  // The outermost roe rest 21.95 m from the centre. Allow for trunks
  // when changed paths or viewpoints shift the planting sequence.
  reserve(366,1450,24);
  const clear=(x,z)=>{
    if(x> -365 && x<35 && z< -480 && z> -755)return false;
    if(Math.abs(x)>2190 || Math.abs(z)>2190 || inside(park,x,z) ||
       (x>-540 && x<365 && z>-359 && z<820)) return false;
    if(outCentres.some(([a,b])=>Math.abs(x-a)<59 && Math.abs(z-b)<79)) return false;
    const cell=cells.get(key(Math.floor(x/48),Math.floor(z/48)));
    if(cell) for(const [a,b,r] of cell) if((a-x)**2+(b-z)**2<r) return false;
    return true;
  };
  const cut=(x,z)=>openings.get(key(Math.floor(x/48),Math.floor(z/48)))
    ?.some(([a,b,r])=>(x-a)**2+(z-b)**2<r);
  return {reserve,clear,cut};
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
  buildFarmCountry();
  woodcraft();
  woodcamp();
  fingerpost(postSite,[['WÓLKA',-48,156,2.85],['ZWIERZYNIEC',20,19,2.5],['JEZIORO',9,-112,2.15]]);
  fingerpost(pondPost,[['NAHUJOWICE',-18,100,2.85],['UNIATYCZE',3,-100,2.5],['SARNÓW',-60,-8,2.15]]);
  rideMargins();
  slopeApiary();
  const rng=randomStream(250001895),{clear,reserve,cut}=clearance();
  function plant(x,z,h,wood,waterside=false) {
    if(!clear(x,z)) return;
    if(x>260 && x<1470 && z<380 && z> -850) [x,z,h]=hillTree(x,z,h);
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
    if(!waterside && !(x>255 && x<1475 && z<385 && z> -855)) {
      const growth=standGrowth(x,z);
      const crown=kind==='hornbeam'?.72:kind==='oak'?.93:1.04;
      h*=crown*(1+(growth-1)*(h<14?.4:1));
    }
    if(x>360 && x<550 && z>400 && z<525 && shore(x,z)<3){reserve(x,z,5.5);return;}
    if(holdingAt(x,z) || fieldClearing(x,z) || fieldTint(x,z) || cut(x,z) || medClearing(x,z,4) || forestOpening(x,z) || pondMargin(x,z)<1.7) {reserve(x,z,5.5);return;}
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
    if(newRides.has(line)) continue;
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
  // Low boundary stones, sometimes with a hazel stake. Use the
  // surveyed headlands so the markers also agree with the map.
  surface(0);
  for(const plot of cropStrips()){
    const step=plot.tenure==='village'?4:2;
    for(let i=1;i<plot.strips.length;i+=step){
      const strip=plot.strips[i];
      for(const [[x,z],[a,b]] of furrowRuns(plot,strip.a+strip.baulk/2)){
        if(!clear(x,z)||cut(x,z)||pondMargin(x,z)<4||Math.hypot(a-x,b-z)<24) continue;
        const y=terrain(x,z);
        box(x,y+.12,z,.31,.45,.28,0x938775,plot.angle);
        box(x,y+.352,z,.24,.055,.23,0xb8ab93,plot.angle);
        if(i%3===0) box(x+.24,y+.41,z,.054,1.1,.064,0x755237,plot.angle);
      }
    }
  }
  harvest((x,z)=>clear(x,z) && !cut(x,z) && pondMargin(x,z)>4,reserve,inside);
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
  const [crown,west,east]=ridgeWoods;
  for(let x=982;x<1315;x+=36) for(let z=-277;z<6;z+=36) {
    const a=x+35*rng(),b=z+35*rng();
    if(!inside(crown,a,b) || rng()<.22) continue;
    plant(a,b,15+12*rng(),8);
    if(rng()<.45) plant(a+7,b-5,9+10*rng(),8);
  }
  for(const [wood,line] of [
    [crown,[[1020,-175],[1048,-262],[1085,-311],[1110,-360]]],
    [east,[[593,-419],[645,-500],[678,-567]]],
    [east,[[731,-436],[785,-528],[808,-592]]],
    [east,[[930,-399],[949,-515],[962,-563]]],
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
  // Beech and hornbeam coppice on the dry bank. Leave the lakeward
  // opening below each seat and the approaches to the worksite clear.
  const growth=randomStream(55178);
  for(const [x,z] of [[-291,882],[-285,951],[-265,1014],[-250,1054],
    [-201,1107],[-165,1076],[-145,1101],[-106,1126],[-60,1121],[-26,1175],
    [16,1191],[23,1248],[19,1300],[78,1369],[115,1428],[205,1440]]) {
    for(let j=0;j<4;j++) {
      const a=growth()*TAU,r=3+growth()*11;
      plant(x+r*Math.cos(a),z+r*Math.sin(a),8+growth()*13,1);
    }
  }
  // A narrow screen of alder at the neck breaks the view down the water.
  // Keep the approach and the stretch in front of the landing open.
  for(const [x,side,gap] of [[1782,-1,4],[1806,-1,3],[1828,1,4],[1840,1,6],
      [1866,-1,3],[1894,-1,4],[1907,1,4],[1913,1,6],[1919,-1,3],
      [1922,1,4],[1937,-1,4],[1978,-1,4],[1982,1,5],[2035,1,5],[2045,-1,4]]) {
    const [c,b]=section(x),z=c+side*(b+gap);
    if(clear(x,z) && !cut(x,z)) plant(x,z,7+growth()*5,6,true);
  }
  // Coppice on the far bank and behind the hut. Place the taller firs
  // uphill and leave two openings across the water from the drive.
  const fishery=randomStream(18850608);
  for(let i=0;i<33;i++) {
    const x=1759+9.6*i,[mid,r]=section(x);
    for(let k=0;k<4;k++) {
      const a=x+(fishery()-.5)*8;
      if(k===0 && (i%10<2 || i===32)) continue;
      const b=k===3?mid+r+48+fishery()*33:mid-r-[4,29,55][k]-fishery()*(k?16:2);
      if(!clear(a,b) || cut(a,b) || pondMargin(a,b)<2) continue;
      plant(a,b,k===0?7+fishery()*7:14+fishery()*12,k===2?6:8,k===0);
    }
  }
  for(const [x,z] of [[1790,-351],[1913,-339],[2004,-307],[2028,-306],[2054,-320],[2074,-430],[1863,-323],[1845,-295]]) {
    for(let j=0;j<7;j++){
      const a=x+fishery()*20-10,b=z+fishery()*20-10;
      if(clear(a,b) && !cut(a,b) && pondMargin(a,b)>2) plant(a,b,8+fishery()*11,j%3?6:8);
    }
  }
  for(let j=3;j<pondDrive.length-3;j+=3) {
    const [x,z]=pondDrive[j];
    for(const side of [-1,1]) {
      const a=x+(growth()-.5)*14,b=z+side*(9+growth()*15);
      if(clear(a,b) && !cut(a,b)) plant(a,b,10+growth()*9,8);
    }
  }
  buildPondFields(terrain);
  buildPondVerges();
}
// An open work bay on the high ride. The uphill wall is closed against
// weather, with split rails on either side and no sill across the entrance.
function woodcamp() {
  const oak=0x735033,cut=0xbc9360,dark=0x49362a,iron=0x393631;
  const rng=randomStream(47731);
  const x=-225,z=1097,y=terrain(x,z);
  const p=(u,h,v)=>[x+u,y+h,z+v];
  const beam=(u,h,v,w,H,d,c)=>box(...p(u,h,v),w,H,d,c);
  surface(52);
  for(const s of [-1,1]) {
    for(const v of [-1.6,2]) beam(s*2.65,-.61,v,.21,3.09,.21,dark);
    beam(0,2.35,s<0?-1.6:2,5.97,.2,.21,oak);
    beam(s*2.65,2.51,.2,.19,.17,4.59,oak);
    quad(p(s*2.6,1.69,-1.72),p(s*2.6,1.96,-1.72),p(s*2.08,2.4,-1.72),p(s*1.8,2.4,-1.72),oak);
    tri(p(2.7*s,2.63,-1.97),p(2.7*s,2.63,2.37),p(2.7*s,3.91,.2),dark);
  }
  for(let j=0;j<24;j++) beam((j-11.5)*.22,-.25,2,.217,2.64,.14,tint(oak,.75+rng()*.38));
  for(const h of [.4,1.83]) beam(0,h,1.89,5.35,.13,.12,dark);
  beam(0,3.87,.2,6.57,.16,.18,dark);
  for(const s of [-1,1]) {
    const r=(u,t,h=0)=>p(u,3.95-1.46*t+h,.2+s*2.62*t);
    surface(52);
    quad(r(-3.23,0,-.1),r(3.23,0,-.1),r(3.23,1,-.1),r(-3.23,1,-.1),dark);
    for(let i=-4;i<=4;i++) {
      const u=i*.76;
      quad(r(u,0,-.09),r(u,0,-.23),r(u,1,-.23),r(u,1,-.09),oak);
    }
    surface(42);
    for(let i=0;i<9;i++) {
      const a=i/9,b=(i+1)/9;
      quad(r(-3.23,a),r(3.23,a),r(3.23,b,.026),r(-3.23,b,.026),tint(0x68533e,.84+.24*rng()));
      quad(r(-3.23,b,.026),r(3.23,b,.026),r(3.23,b,-.1),r(-3.23,b,-.1),dark);
    }
  }
  surface(52);
  for(const s of [-1,1]) beam(s*1.44,-.18,1.37,.18,1.08,.49,dark);
  beam(0,.88,1.37,3.6,.12,.56,cut);
  // Frame saw hung from the back rail, axe and sharpening stone.
  for(const s of [-1,1]) beam(.74*s,1.18,1.76,.064,.79,.067,cut);
  beam(0,1.56,1.76,1.52,.065,.067,oak);
  beam(0,1.88,1.76,1.53,.021,.03,dark);
  surface(0);
  beam(0,1.22,1.76,1.55,.086,.016,iron);
  beam(-.85,1.01,1.31,1.04,.046,.06,oak);
  beam(-1.35,1,1.31,.17,.114,.25,iron);
  ring(...p(1.24,1,1.37),.122,.071,.119,0x989077,9);
  register(p(0,1.2,1.43),2.2,()=>{
    surface(0);
    for(let i=0;i<42;i++) {
      const u=i*.033-.69;
      tri(p(u,1.22,1.75),p(u+.024,1.22,1.75),p(u+.019,1.197,1.75),iron);
    }
    for(let i=0;i<34;i++) {
      const u=1.34*Math.sin(i*13),v=1.2+.31*Math.cos(i*5);
      tri(p(u,1.002,v),p(u+.072,1.006,v-.014),p(u+.046,1.016,v+.015),cut);
    }
  });
  for(const [a,b] of woodSeats) {
    const h=terrain(a,b);
    surface(52);
    for(const s of [-1,1]) {
      box(a+s*.95,h-.32,b+.19,.125,1.27,.13,dark);
      box(a+s*.95,h-.32,b-.18,.12,.79,.12,oak);
      box(a+s*.95,h+.34,b,.12,.1,.53,dark);
    }
    for(const v of [-.115,.115]) box(a,h+.44,b+v,2.6,.075,.214,oak);
    box(a,h+.72,b+.116,2.54,.18,.067,oak);
  }
  // Split billets between end stakes, with cut faces at both ends.
  for(const [i,[a,b]] of woodStacks.entries()) {
    const h=terrain(a,b),rows=3+(i%3);
    surface(52);
    for(const t of [-1,1]) {
      box(a,h-.24,b+t*.38,3.84,.37,.15,dark);
      for(const s of [-1,1]) box(a+1.81*s,h-.34,b+t*.49,.11,.65+rows*.236,.12,oak);
    }
    for(let j=0;j<rows;j++) for(let k=0;k<12-j%2;k++) {
      const u=a+.289*(k-5.5+.5*(j%2)),v=h+.26+j*.234,r=.49+rng()*.105;
      const end=(n,s)=>[u+.146*Math.cos(n*TAU/5),v+.141*Math.sin(n*TAU/5),b+s*r];
      const bark=tint(dark,.83+.62*rng()),heart=tint(cut,.72+.42*rng());
      for(let n=0;n<5;n++) {
        quad(end(n,-1),end(n+1,-1),end(n+1,1),end(n,1),bark);
        for(const s of [-1,1]) tri(end(n,s),end(n+1,s),[u,v,b+s*r],heart);
      }
    }
  }
  // Low coppice stools beside the stacks, bleached cuts and fresh shoots.
  for(const [u,v] of woodStacks) for(let j=0;j<3;j++) {
    const a=u+2.7+j*1.06,b=v+1.5*Math.sin(j*2.4),h=terrain(a,b),r=.14+.14*rng();
    if(Math.hypot(a+225,b-1097)<4) continue;
    surface(52);
    ring(a,h-.17,b,1.4*r,.38,r,dark,8);
    ring(a,h+.21,b,r,.016,.87*r,cut,8);
    for(let k=0;k<5;k++) {
      const t=k*TAU/5;
      tri([a,h+.18,b],[a+2*r*Math.cos(t),h-.05,b+2*r*Math.sin(t)],
        [a+r*Math.cos(t+.6),h-.05,b+r*Math.sin(t+.6)],oak);
    }
    sward(a+r,h,b,.21);
  }
  const [a,b]=crossSite,h=terrain(a,b);
  surface(51);
  box(a,h-.26,b,.76,.49,.76,0x887f6e);
  box(a,h+.23,b,.55,.42,.55,0xac9e83);
  surface(52);
  box(a,h+.6,b,.19,2.93,.19,dark);
  box(a,h+2.62,b,1.66,.16,.2,oak);
  for(const s of [-1,1]) {
    quad([a,h+3.65,b-.4],[a,h+3.65,b+.4],[a+s*1.05,h+2.86,b+.4],[a+s*1.05,h+2.86,b-.4],dark);
    box(a,h+1.21,b+s*.112,.16,.18,.04,0xc8b28c);
  }
  surface(0);
}

function rideMargins() {
  const rand=randomStream(188531),onPath=pathIndex();
  // Interrupted clumps, with open grass in the bends and at the forks.
  for(const [line,width] of [...landRoads.slice(0,3),[timberRoad,5.4],outRoads[2]]) {
    for(let j=1;j<line.length;j++) {
      const [x,z]=line[j-1],[a,b]=line[j];
      const farm=line===outRoads[2][0];
      if(z>1555 || b>1555 || farm && (x>=847 || x<406)) continue;
      const d=Math.hypot(a-x,b-z),c=(a-x)/d,s=(b-z)/d;
      for(let t=2+rand()*6;t<d;t+=5+rand()*10) {
        const side=rand()<.5?1:-1,r=width/2+1.35+rand()*4;
        const X=x+t*c-side*r*s,Z=z+t*s+side*r*c;
        if(Math.hypot(X-366,Z-1450)<25 || Math.hypot(X+225,Z-1096)<14) continue;
        const dense=rand()<.36;
        for(let k=0;k<7;k++) {
          const u=X+3.6*(rand()-.5),v=Z+3.6*(rand()-.5);
          if(onPath(u,v) || farm && (bank(u,v)<1.4 ||
             bereznicaLots.some(([x,z,w,d])=>Math.abs(x-u)<w/2+1 && Math.abs(z-v)<d/2+1))) continue;
          const h=terrain(u,v);
          if(dense && k<2) bush(u,h,v,.52+rand()*.82);
          else if(k%3===0) flowers(u,h,v,.17+rand()*.22,k%2?0:2);
          else sward(u,h,v,.16+rand()*.24);
        }
      }
    }
  }
}
// Fingerboards stand on the shoulder, beyond the turning circle.
// Paint both faces so the lower return is legible from the high ride.
function fingerpost([x,z],arms) {
  const y=terrain(x,z);
  surface(52);
  box(x,y-.4,z,.17,3.55,.17,0x604630);
  for(const [label,dx,dz,h] of arms) {
    const a=Math.atan2(dz,dx),c=Math.cos(a),s=Math.sin(a);
    const at=(u,v,t)=>[x+u*c-t*s,y+h+v,z+u*s+t*c];
    const L=.52+.087*label.length;
    surface(52);
    box(...at(L/2,-.125,0),L,.25,.087,0x4e4736,a);
    for(const side of [-1,1]) {
      const t=side*.0435;
      tri(at(L,-.125,t),at(L,.125,t),at(L+.17,0,t),0x4e4736);
      surface(0);
      inscription(label,(u,v)=>at(.055+L/2+side*u*.011,v*.012-.052,side*.048),0xe6d9b5,9*label.length,true);
    }
  }
}

// Based on the Łanowce account in Bartnik (pp. 332–334). Two colonies
// share one cap, with their flight boards on opposite faces. Each pair
// stands level on four stakes cut to the fall of the ground.
function slopeApiary() {
  const rng=randomStream(88534);
  for(const [i,[x,z]] of beeStands.entries()) {
    const y=terrain(x,z),fir=tint(0xb58a58,.81+rng()*.22);
    const p=(u,h,v)=>[x+u,y+h,z+v];
    surface(52);
    for(const s of [-1,1]) {
      for(const t of [-1,1]) box(...p(.286*s,-.46,t*.39),.093,.88,.093,0x614431);
      box(...p(0,.4,.27*s),.728,.91,.53,fir);
      box(...p(0,.47,.541*s),.226,.048,.019,0x302c22);
      box(...p(0,.438,.61*s),.37,.033,.19,0x79543b);
      const edge=(v,h)=>p(s*.488,1.29+h,v),ridge=(v,h)=>p(0,1.61+h,v);
      quad(edge(-.7,0),edge(.7,0),ridge(.7,0),ridge(-.7,0),0x6e543c);
      quad(edge(-.7,0),edge(.7,0),edge(.7,-.052),edge(-.7,-.052),0x49382a);
      tri(p(-.46,1.28,.54*s),p(.46,1.28,.54*s),p(0,1.6,.54*s),0x87643f);
    }
    register(p(0,.9,0),1.2,()=>{
      surface(52);
      for(const s of [-1,1]) {
        for(let j=1;j<5;j++) box(...p(0,.42+j*.17,.54*s),.72,.009,.013,0x765536);
        for(const t of [-1,1]) box(...p(.314*t,.42,.554*s),.044,.864,.034,0x89643e);
        box(...p(0,.95,.566*s),.156,.04,.035,0x49392a);
      }
      surface(0);
    });
    for(let j=0;j<16;j++) {
      const a=x+2*rng()-1,b=z-2.8+1.72*rng(),h=terrain(a,b);
      if(j%3) flowers(a,h,b,.19+.19*rng(),(i+j)%3);
      else sward(a,h,b,.23);
    }
  }
  surface(0);
}
