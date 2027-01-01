// Survey coordinates are southings and westings. Keep this last planting
// pass independent of the older tree streams and the gate's formal files.
import {randomStream,TAU,surface,treeWind,tri,quad,ring,tint} from './mesh.js';
import {trees,terrain,treeWithin} from './estate.js';
import {reserve} from './parkGroves.js';
import {park} from './landPlan.js';
import {inside} from './groundcover.js';
import {estateTree} from './estateTrees.js';
import {sward,flowers,roots} from './botany.js';
import {spray} from './canopy.js';
import {fruitWalk} from './parkWalks.js';
import {eastDrive,northWoodDrive} from './eastPark.js';
import {limeDrive} from './parkroads.js';
import {northShelter,northFittings} from './northShelter.js';
import {crownHeight} from './belwederProspects.js';

const {cos,sin}=Math;
const ellipse=(x,z,u,v,a,b)=>((x-u)/a)**2+((z-v)/b)**2;
const glade=(x,z)=>ellipse(x,z,-587,716,47,67);
const soft=q=>Math.max(0,Math.min(1,2.3*(1-q)));

// Bake changes of mowing and soil into the existing terrain vertices.
// The open glade is warm grass, the floor under the dense beech is leaf
// mould. Narrow swaths turn with the hayfield rather than the road.
export function northTurf(x,z,col){
  if(x> -63 || x< -739 || z< -463 || z>1120)return col;
  let dry=0,cool=0,mould=0;
  if(z>400 && x< -380){
    const opening=soft(glade(x,z));
    const depth=Math.max(soft(ellipse(x,z,-573,738,160,332)),soft(ellipse(x,z,-527,570,105,130)));
    mould=depth*(1-opening)*(.78+.13*cos(x*.13+sin(z*.25))+.09*sin(z*.29+x*.16));
    dry=.63*opening;
  }else if(z< -120){
    const hay=soft(ellipse(x,z,-389,-237,78,117));
    dry=hay*(.82+.18*cos(.55*z-.27*x+.7*sin(.051*x)));
    cool=soft(ellipse(x,z,-155,-333,90,53))*(.53+.23*cos(.49*z-.047*x));
  }else{
    cool=.73*soft(ellipse(x,z,-366,154,58,94))+.42*soft(ellipse(x,z,-418,7,44,63));
  }
  return col+65536*Math.round(22*dry-19*cool-26*mould)
    +256*Math.round(8*dry-5*cool-49*mould)+Math.round(3*dry+3*cool-21*mould);
}

// Lobes, not a rectangular forestry grid. The east oak park has two
// gaps over the ha-ha. The timber road below the beech stays in sunlight.
export const northBelts=[
  [-607,536,58,80,-.64,52,'beech'],[-655,620,52,88,-.3,54,'beech'],
  [-669,760,45,99,.18,58,'beech'],[-610,859,77,117,.21,96,'beech'],
  [-583,972,71,86,.53,61,'beech'],[-519,895,51,110,.31,55,'beech'],
  [-493,766,56,106,-.25,78,'beech'],[-512,612,73,71,.25,61,'beech'],
  [-477,522,47,58,.73,29,'beech'],[-437,714,39,64,.57,23,'oak'],
  [-534,1040,63,47,.9,20,'oak'],[-449,477,41,39,0,10,'oak'],
  [-426,-121,26,30,.41,10,'hornbeam'],[-423,18,26,19,.1,7,'oak'],
  [-462,-185,23,32,.55,9,'hornbeam'],[-449,-286,19,34,.85,8,'oak'],
  [-345,-300,31,48,-.43,15,'oak'],[-269,-378,29,39,.41,13,'oak'],
  [-204,-271,36,28,-.7,13,'oak'],[-149,-434,49,16,-.16,12,'oak'],
  [-94,-402,23,32,.2,7,'oak'],[-286,142,19,29,.4,7,'beech'],
  [-205,110,18,29,.61,6,'beech'],[-359,10,23,32,-.43,9,'hornbeam'],
  [-404,218,14,52,-.18,12,'wet'],[-382,260,24,15,.42,7,'wet'],
  [-398,66,18,34,-.2,8,'wet'],[-332,172,14,26,.8,6,'wet']
];
const veterans=[
  [-446,-118],[-407,-12],[-393,-162],[-475,-247],[-437,-218],
  [-415,-288],[-377,-299],[-338,-260],[-313,-218],[-290,-354],
  [-256,-290],[-230,-401],[-176,-389],[-129,-391],[-91,-433],
  [-245,118],[-356,146],[-382,52],[-296,52],[-435,602],
  [-449,830],[-608,802],[-628,669],[-529,738],[-581,630]
];
const mixes={
  oak:['oak','oak','oak','lime','maple','beech','hornbeam'],
  hornbeam:['hornbeam','hornbeam','lime','beech','oak'],
  wet:['alder','alder','pollard','willow','alder','maple'],
  beech:['beech','beech','beech','beech','beech','oak','hornbeam']
};
const spreads={oak:.42,beech:.32,hornbeam:.24,lime:.32,alder:.25,willow:.42,
  pollard:.27,apple:.43,pear:.29,cherry:.32,walnut:.45,maple:.37};
export const northCanopy=[];

// High forest has clean boles. A four-sided trunk, three forks and four
// pairs of crossing sprays keep the back ranks light on phones. Each
// crown shares one shedding date. Roadside trees use the full profiles.
function highTree(x,y,z,h,w,kind,r,rand){
  const phase=TAU*rand(),leaf=70+Math.floor(10*rand());
  const oak=kind==='oak',bark=oak?0x574535:0x716c5d;
  const hue=tint(oak?0x536f35:kind==='hornbeam'?0x70813c:0x506c37,.86+.24*rand());
  roots(x,y,z,w);
  treeWind(kind,y,h,()=>{
    surface(39);
    ring(x,y-.58,z,w*1.13,h*.82,w*.24,bark,4,1,false);
    for(let j=0;j<4;j++){
      const a=phase+j*2.4,u=cos(a),v=sin(a),reach=j===3?0:r*.55;
      const X=x+u*reach,Z=z+v*reach,Y=y+h*(.58+j*.095);
      if(j<3){
        const f=y+h*(.34+.077*j);
        tri([x-v*w*.48,f,z+u*w*.48],[x+v*w*.48,f,z-u*w*.48],[X,Y,Z],bark);
      }
      const col=tint(hue,.76+.09*j);
      spray(X,Y,Z,1.58*r,h*.43,col,a+1.49,.19,0,leaf);
      spray(X,Y,Z,1.38*r,r*1.6,col,a+.45,.93,0,leaf);
    }
    surface(0);
  });
}

// The torn end of a low oak bough shows pale wood inside a darker
// collar. Vary its bearing and break, never bringing it down to head height.
function splinter(x,y,z,h,w,rand){
  const a=rand()*TAU,c=cos(a),s=sin(a),length=2.1+1.65*rand();
  const start=y+.16*h,r=w*.36;
  function edge(i,tip){
    const t=TAU*i/7,v=sin(t)*r*(tip?.61:1),u=tip?length+.26*sin(3*t):.4*w;
    return [x+c*u-s*v,start+(tip?1.24:.0)+r*cos(t)*(tip?.61:1),z+s*u+c*v];
  }
  treeWind('oak',y,h,()=>{
    surface(39);
    for(let i=0;i<7;i++){
      const p=edge(i,true),q=edge(i+1,true);
      quad(edge(i,false),edge(i+1,false),q,p,tint(0x544331,.78+.33*rand()));
      tri(p,q,[x+c*length,start+1.24,z+s*length],i%2?0x938161:0xb19b74);
    }
    surface(0);
  });
}

export function buildNorthCanopy({put,clear}=reserve(true)){
  northCanopy.length=0;
  // Sightlines from the mill seat, the meadow halt and the two openings
  // of the wood drive. Leave the tower glimpse and entrance court alone.
  put(northShelter.x,northShelter.z,northShelter.x,northShelter.z,13);
  for(const {x,z,kind} of northFittings)put(x,z,x,z,kind==='seat'?6:5);
  put(-404,-277,-371,-266,9);
  put(-285,110,-468,105,12);
  put(-438,-289,-362,-188,16);
  put(-484,773,-363,597,13);
  put(-482,496,-391,426,11);
  for(let i=1;i<limeDrive.length;i++)put(...limeDrive[i-1],...limeDrive[i],21);

  function plant(x,z,h,kind,rand,mode=''){
    if(x> -64 || glade(x,z)<1 || !inside(park,x,z))return false;
    if(x> -246 && z<0 && z> -253)return false;
    const spacing=mode==='old'?10:mode==='fruit'?6:8;
    if(treeWithin(x,z,spacing)||!clear(x,z))return false;
    const y=terrain(x,z);
    h=crownHeight(x,y,z,h);
    if(h<4.5)return false;
    const w=h*(mode==='old'?.041:kind==='oak'?.031:.021);
    const radius=h*spreads[kind];
    put(x,z,x,z,mode==='old'?12:spacing);
    trees.push([x,z,.37+(kind==='pollard'?Math.max(.24,w*1.48):w),undefined,radius]);
    northCanopy.push([x,z,h,kind,radius]);
    if(mode==='high')highTree(x,y,z,h,w,kind,radius,rand);
    else estateTree(x,y,z,h,w,kind,mode==='old'&&rand()<.29);
    if(mode==='old'&&rand()<.68)splinter(x,y,z,h,w,rand);
    return true;
  }
  // Preserve individual old oaks even when a new fork moves their boles
  // a few metres. Search only within their own piece of turf.
  for(const [x,z] of veterans){
    const rand=randomStream(9387+x*417+z*91);
    for(let i=0;i<12;i++){
      const a=TAU*rand(),r=Math.sqrt(i)*4.6;
      if(plant(x+r*cos(a),z+r*sin(a),21+rand()*6,'oak',rand,'old'))break;
    }
  }
  // The walk winds between old pear standards and walnuts. Concentrate
  // the tallest fruit on the verge so that branches reach over the turf.
  const orchard=randomStream(186812);
  for(let i=4;i<fruitWalk.length-3;i+=5){
    const [x,z]=fruitWalk[i],[u,v]=fruitWalk[i-1];
    const [kind,h]=[['walnut',15],['pear',15],['apple',11],['walnut',16]][(i-4)/5%4];
    for(const side of [1,-1]){
      const d=side*(3.55+.38*orchard())/Math.hypot(x-u,z-v);
      if(plant(x+d*(v-z),z+d*(x-u),h+orchard(),kind,orchard,'fruit'))break;
    }
  }
  // Staggered oak groups on the eastern drive alternate with broad
  // openings over the ha-ha. Keep the outer edge clear at both breaks.
  for(let i=4;i<eastDrive.length-3;i+=4){
    const [x,z]=eastDrive[i],[u,v]=eastDrive[i-1];
    if(x> -86||x< -275 || (x< -214&&x> -258)|| (x> -163&&x< -133))continue;
    const d=(5.3+orchard()*2.1)/Math.hypot(x-u,z-v);
    plant(x+d*(v-z),z+d*(x-u),19+orchard()*5,'oak',orchard);
  }
  // Interrupted rows follow the older field bank above the fruit walk.
  for(let j=0;j<5;j++){
    const rand=randomStream(185105+j);
    for(let i=0;i<14;i++){
      if(rand()<.19)continue;
      const x=-77-11.1*i+rand()*3,z=-295-12*j-2.1*i+rand()*4;
      const kind=['apple','pear','apple','cherry','walnut'][j];
      plant(x,z,(j===4?11:j===1?9:6)+rand()*3,kind,rand,'fruit');
    }
  }
  // Follow both verges at changing distances, opening at the halt. The
  // crowns meet well above the carriage while the trunks clear the wheels.
  const row=randomStream(188510);
  for(let i=1;i<northWoodDrive.length;i+=3){
    const [x,z]=northWoodDrive[i],[u,v]=northWoodDrive[i-1];
    if(x> -431||z<451)continue;
    for(const sign of [-1,1]){
      const d=sign*(5.05+row()*2.85)/Math.hypot(x-u,z-v);
      plant(x+d*(v-z),z+d*(x-u),22+row()*6,row()<.85?'beech':'oak',row);
    }
  }
  for(const [x,z,a,b,t,n,k] of northBelts){
    const rand=randomStream(1013*x+821*z),mix=mixes[k];
    for(let j=0,m=0;j<n*5 && m<n;j++){
      const angle=TAU*rand(),distance=Math.sqrt(rand())*(1+.083*sin(3*angle));
      const p=a*distance*cos(angle),q=b*distance*sin(angle);
      const u=x+p*cos(t)-q*sin(t),v=z+p*sin(t)+q*cos(t);
      const kind=mix[Math.floor(rand()*mix.length)];
      const height=(kind==='pollard'?8:k==='wet'?16:kind==='hornbeam'?17:k==='beech'?26:22)
        *(.90+rand()*.23-distance*.13);
      if(!plant(u,v,height,kind,rand,k==='beech'&&z>400?'high':''))continue;
      m++;
      if(distance>.74 && m%5===0){
        const X=u+5*cos(angle+t),Z=v+5*sin(angle+t);
        if(!inside(park,X,Z)||!clear(X,Z)||glade(X,Z)<1)continue;
        estateTree(X,terrain(X,Z),Z,1.1+rand()*1.3,.042,k==='wet'?'dogwood':'hazel');
      }
    }
  }
  // Seed only small islands of grass and meadow flowers. These instances
  // share the existing near-view botanical buffers and seasonal shaders.
  for(const [x,z,a,b] of [[-414,-239,43,63],[-366,-198,34,53],[-413,27,29,47],
    [-366,157,35,69],[-158,-323,70,34],[-587,716,36,55]]){
    const rand=randomStream(2231*x+73*z);
    for(let j=0;j<42;j++){
      const t=rand()*TAU,r=Math.sqrt(rand()),u=x+a*r*cos(t),v=z+b*r*sin(t);
      if(!clear(u,v)||!inside(park,u,v))continue;
      for(let i=0;i<5;i++){
        const X=u+rand()*2-1,Z=v+rand()*2-1,y=terrain(X,Z);
        sward(X,y,Z,.17+rand()*.21);
        if(i===0)flowers(X,y,Z,.62+.43*rand(),j%3);
      }
    }
  }
  surface(0);
}
