import {register} from './exteriorDetail.js';
// The collection shares the estate's wind and leaf atlas. Separate silhouettes
// distinguish the introductions without an extra texture or animation pass.
import {terrain,trees} from './estate.js';
import {spray} from './canopy.js';
import {treeWind,TAU,box,quad,tri,ring,tint,surface,randomStream} from './mesh.js';
import {gardenSurface} from './gardenYear.js';
import {estateTree} from './estateTrees.js';

const {sin,cos}=Math;
// Atlas leaf, summer colour, radius / height, lowest scaffold, habit.
const profiles={
  copper:['beech',0x76423c,.42,.19,'broad'],
  pendula:['beech',0x486336,.44,.26,'weeping'],
  tulip:['maple',0x669547,.29,.36,'spire'],
  redOak:['oak',0x53763c,.39,.22,'broad'],
  ginkgo:['birch',0x85a143,.22,.21,'spire'],
  pine:['fir',0x497362,.25,.36,'whorls'],
  larch:['spruce',0x779645,.19,.13,'larch'],
  nordmann:['fir',0x365337,.22,.09,'whorls'],
  magnolia:['cherry',0x587438,.51,.13,'flowering'],
  goldenAsh:['walnut',0x749441,.35,.31,'broad'],
  umbrella:['fir',0x3a6138,.24,.11,'whorls'],
  spruce:['spruce',0x48645e,.15,.13,'whorls']
};
function specimen(x,z,kind,h) {
  const [tile,leaf,spread,fork,habit]=profiles[kind],y=terrain(x,z),r=h*spread;
  const w=h*(spread>.32?.028:.019),rng=randomStream(1817+Math.round(x*921+z*364));
  const conic=habit==='whorls'||habit==='larch',ever=habit==='whorls';
  const bark=kind==='goldenAsh'?0x9b7c3b:tile==='beech'?0x726a60:0x604a35;
  const phase=rng()*TAU,threshold=kind==='larch'?70:72+Math.floor(7*rng());
  treeWind(tile,y,h,()=>{
    surface(39);
    ring(x,y-.14,z,w*1.3,h*fork+.14,w*.83,bark,6,1,false);
    ring(x,y+h*fork,z,w*.83,h*(.94-fork),.008,bark,6,1,false);
    const n=h<2?6:conic?16:11;
    for(let i=0;i<n;i++) {
      const a=phase+i*2.4,t=(i+.4*rng())/n;
      const len=r*(.8+.25*rng())*(conic?1-.86*t:habit==='spire'?1-.65*t:1-.44*t*t);
      const base=y+h*(fork+t*(.87-fork)),lift=conic?.085*len:h*(.28-.22*t);
      const p=(d,b,f=0)=>[x+d*cos(a)-f*sin(a),b,z+d*sin(a)+f*cos(a)];
      const end=p(len,base+lift),v=w*(.44-.29*t),col=tint(leaf,.77+.31*t+.16*rng());
      tri(p(0,base,v),p(0,base,-v),end,bark);
      tri([x,base-v,z],[x,base+v,z],end,bark);
      if(conic){
        spray(...p(len*.56,base+lift*.6),len*1.72,len*1.42,col,a+1.57,1.18,ever?1:0,threshold);
        if(i%2===0) spray(...end,len*.87,h*.15,col,a,.14,ever?1:0,threshold);
      }else{
        const flowering=habit==='flowering'?4:0;
        spray(...end,r*1.44,h*.39,col,a+1.57,.14,flowering,threshold);
        spray(...end,r*1.12,h*.31,tint(col,.87),a,-.46,flowering,threshold);
        if(habit==='weeping'&&i<7){
          const drop=h*(.41+.1*rng());
          tri(end,p(len-.06,end[1]),p(len+.25,end[1]-drop),bark);
          spray(...p(len+.13,end[1]-.47*drop),r*.65,drop*1.2,col,a+1.57,.04,0,threshold);
        }
      }
    }
    for(let i=0;i<3;i++)spray(x,y+.82*h,z,r*(conic?.68:1.37),h*.4,leaf,phase+i*2.09,.12,ever?1:0,threshold);
  });
  if(h>=2)trees.push([x,z,w+.37]);
  if(kind==='redOak'||kind==='ginkgo'||kind==='goldenAsh'){
    // A few leaves remain under the crown after the higher boughs are bare.
    gardenSurface(3,'autumn');
    for(let i=0;i<7;i++){
      const a=rng()*TAU,d=r*(.32+rng()*.67),u=x+d*cos(a),v=z+d*sin(a),b=terrain(u,v)+.029;
      for(let j=0;j<5;j++){
        const p=u+.16*sin(j*2.4),q=v+.16*cos(j*2.4);
        tri([p-.08,b,q],[p+.08,b,q],[p,b+.024,q+.1],tint(kind==='redOak'?0xac4621:0xc3a23a,.78+.29*rng()));
      }
    }
  }
}

// Surveyed clear of road verges, former plantings and open prospects.
// The older introductions stand alone. Young evergreens share a shelter.
export const specimens=[
  [-103,138,'copper',17],[-88,155,'pendula',9],[-162,149,'tulip',15],
  [-199,128,'redOak',18],[-191,154,'pine',16],[-111,132,'magnolia',5],
  [-142,36,'goldenAsh',11],[-119,38,'ginkgo',5],[-124,40,'magnolia',4],
  [-265,174,'larch',16],[-235,109,'nordmann',11],[-255,165,'nordmann',8],
  [-215,135,'pine',19],[161,181,'goldenAsh',12],[157,208,'redOak',14],
  [168,188,'larch',20],[187,206,'pine',16],[172,219,'nordmann',10]
].map(([x,z,kind,h])=>({x,z,kind,h,r:h*profiles[kind][2]}));

export const trialBed=[-237.85,-37,1.8,5.4];
function trials(){
  const [x,z,w,d]=trialBed,y=terrain(x,z);
  surface(36);
  box(x,y-.08,z,w,.15,d,0x544130);
  for(const s of [-1,1]){
    box(x+s*w/2,y-.05,z,.052,.17,d,0x77624a);
    box(x,y-.05,z+s*d/2,w,.17,.052,0x77624a);
  }
  // Slightly stagger the courses of the straw screen and bind them
  // to the stakes. The winter mask keeps the bindings with the mat.
  register([x,y+.55,z],3,()=>{
    gardenSurface(61,'frameWinter');
    for(const height of [.27,.77])
      box(x-.692,y+height,z,.024,.029,d-.19,0x755334);
    for(let i=-2;i<=2;i++)for(const h of [.25,.75])
      box(x-.74,y+h,z+i*1.18,.154,.068,.032,0x806038);
    surface(61);
    for(let i=0;i<4;i++){
      const v=z+(i-1.5)*1.27;
      // Each zinc label is held by two small copper nails.
      for(const t of [-1,1]){
        const X=x-.501,Y=y+.365,Z=v+t*.066;
        quad([X,Y-.006,Z],[X,Y,Z-.006],[X,Y+.006,Z],[X,Y,Z+.006],0x795942);
      }
      box(x+.058,y+(i===0?.33:.51),v,.184,.036,.062,0x69533d);
    }
    surface(0);
  });
  // A windbreak of straw mats comes out for the first hard frosts.
  gardenSurface(61,'frameWinter');
  box(x-.73,y,z,.055,1.09,d-.24,0xb19159);
  for(let j=-2;j<=2;j++)box(x-.77,y,z+1.18*j,.07,1.17,.07,0x715739);
  ['umbrella','spruce','nordmann','pine'].forEach((kind,i)=>{
    const v=z+(i-1.5)*1.27;
    specimen(x,v,kind,[.61,.94,1.44,.82][i]);
    surface(61);
    box(x+.12,y,v,.042,1.06,.042,0x906840);
    box(x-.49,y,v,.025,.34,.026,0x695d48);
    box(x-.49,y+.32,v,.017,.076,.18,0x959795);
  });
  for(let i=-3;i<=3;i++)trees.push([x,z+.74*i,1.02,'fixture']);
}

// Preserve the long view across the old oaks. The thicket and pole wood
// occupy the margins beyond the feeding hurdles. Coppice is cut in rotation.
export const woodLots=[
  [394,1477,'cover',[[394,1477],[390,1477],[398,1476],[396,1481],[400,1480],[403,1478],[387,1480],[396,1472],[390,1482],[383,1480],[394,1485]]],
  [328,1420,'poles',[[328,1420],[332,1419],[323,1421],[334,1423],[337,1421],[330,1415],[319,1418],[324,1425],[318,1422],[334,1415],[320,1425],[322,1414]]],
  [329,1462,'coppice',[[329,1462],[333,1461],[327,1459],[335,1465],[338,1463],[320,1460],[325,1467],[319,1464],[321,1467]]],
  [253,186,'cover',[[253,186],[249,186],[257,185],[251,183],[255,190],[259,189],[245,186],[262,187],[255,181],[249,191]]]
].map(([x,z,kind,sites])=>({x,z,kind,sites,rx:13,rz:8}));

export function deerColour(x,z,col){
  if(x<308||x>420||z<1400||z>1506)return col;
  const dx=x-366,dz=z-1450;
  const worn=Math.max(0,1-dx*dx/219-dz*dz/112);
  const graze=Math.max(0,1-dx*dx/1380-dz*dz/885)*(.68+.29*sin(x*.51+z*.3));
  return col+65536*Math.round(8*worn+10*graze)-256*Math.round(34*worn-5*graze)-Math.round(14*worn+6*graze);
}

// The lower shoots reaching into the feeding lawn stop at browsing height.
function browsedOak(x,z,h){
  const y=terrain(x,z);
  estateTree(x,y,z,h,h*.036,'oak');
  trees.push([x,z,h*.036+.37]);
  treeWind('oak',y,h,()=>{
    surface(39);
    for(let i=0;i<4;i++){
      const a=2.4*i+x,u=x+cos(a)*h*.23,v=z+sin(a)*h*.23;
      const top=y+h*.39,foot=terrain(u,v)+1.77+.11*sin(a);
      tri([x,y+h*.29,z],[x,y+h*.31,z],[u,top-.91,v],0x564333);
      for(const side of [0,1.57])spray(u,(top+foot)/2,v,h*.26,top-foot,0x50642e,a+side,0,0,74);
    }
  });
}
// The close-set pole crop has long clean boles and small high crowns.
// A handful of irregular branch whorls suffices for these younger trees.
function poleHornbeam(x,y,z,h){
  const phase=x*.43+z;
  treeWind('hornbeam',y,h,()=>{
    surface(39);
    ring(x,y-.22,z,.12,h*.86+.22,.031,0x726858,5,1,false);
    for(let j=0;j<6;j++){
      const a=phase+j*2.4,r=h*(.154-.017*j),u=x+cos(a)*r,v=z+sin(a)*r;
      const Y=y+h*(.52+.066*j),tip=Y+.105*h;
      tri([x,Y-.041,z],[x,Y+.04,z],[u,tip,v],0x645644);
      spray((u+x)*.5,tip,(v+z)*.5,r*1.84,h*.231,tint(0x68833d,.78+.061*j),a+.32,-.19,0,74);
    }
    // A pale blaze left on alternate stems when the next cut was marked.
    if(x%2===0){
      surface(39);
      tri([x-.05,y+1.32,z+.092],[x+.05,y+1.31,z+.092],[x,y+1.53,z+.103],0xc0a780);
    }
  });
}
function deerWoods(){
  const rand=randomStream(188509);
  for(const [x,z,h] of [[254,154,20],[234,177,15],[222,188,21],[390,1427,18],[348,1426,23],[384,1473,17],[406,1446,16],[344,1478,21]]){
    browsedOak(x,z,h);
  }
  for(const {sites,kind} of woodLots)for(const [i,[x,z]] of sites.entries()){
    const y=terrain(x,z);
    if(kind==='coppice'){
      surface(39);
      ring(x,y-.15,z,.26,.4,.22,0x68533b,5);
      for(let j=0;j<5;j++){
        const a=j*2.4;
        const u=x+.15*cos(a),v=z+.15*sin(a),cut=y+.31+.14*rand();
        // Taper down into the stool and leave a pale, oblique axe cut.
        const base=[u,y+.22,v],a0=[u+.059,cut+.018,v],b=[u-.031,cut,v+.05],c=[u-.031,cut,v-.05];
        tri(base,a0,b,0x68452b);tri(base,b,c,0x755033);tri(base,c,a0,0x58412b);
        tri(a0,b,c,0xc69a63);
      }
      if(i%3===0)estateTree(x,y,z,1.18,.04,'hazel');
    }else{
      const pole=kind==='poles',h=pole?8+rand()*2:2.5+rand()*3;
      if(pole)poleHornbeam(x,y,z,h);
      else estateTree(x,y,z,h,.06,['hawthorn','fir','hazel','dogwood'][i%4]);
      trees.push([x,z,x===323?.93:pole?.48:.43]);
    }
  }
  // Winter work. Bind the shorter rods alongside the stools, against
  // the edge of the coppice, and lift the bundles before spring growth.
  gardenSurface(61,'frameWinter');
  for(let j=0;j<3;j++){
    const x=329+j*.235,z=1462.56;
    for(let k=0;k<5;k++){
      const u=x+.034*cos(k*2.4),v=z+.03*sin(k*2.4),a=v-.47,b=v+.69+.03*k;
      const y=terrain(u,a)+.07+.025*k,h=terrain(u,b)+.07+.025*k;
      quad([u-.021,y,a],[u+.021,y,a],[u+.026,h,b],[u-.026,h,b],k%2?0x63432d:0x996846);
      quad([u,y-.02,a],[u,y+.02,a],[u,h+.023,b],[u,h-.023,b],0x86603d);
    }
    for(const v of [z-.21,z+.45]){
      const y=terrain(x,v);
      quad([x-.066,y+.198,v-.021],[x+.066,y+.198,v-.021],
        [x+.066,y+.198,v+.021],[x-.066,y+.198,v+.021],0xab8a51);
    }
  }
  // Two rails around a young standard. Bottom rail set below the browse line.
  for(const [x,z] of [[414,1461],[323,1421],[193,190]]){
    const y=terrain(x,z);
    if(x!==323){estateTree(x,y,z,3.3,.057,'oak');trees.push([x,z,.93]);}
    surface(61);
    for(const s of [-1,1])for(const t of [-1,1]){
      box(x+.49*s,y-.23,z+.49*t,.09,1.97,.09,0x695235);
      const base=y+(t===1?1.46:.71);
      box(x+.54*s,base,z,.053,.103,1.16,0x886542);
      box(x,base,z+.54*s,1.16,.103,.053,0x886542);
    }
  }
}

export function buildParkCollection(){
  for(const {x,z,kind,h} of specimens)specimen(x,z,kind,h);
  trials();
  deerWoods();
  surface(0);
}
