// Local east fronts are at negative z. Heights, including the two level
// landings, are absolute metres above the lake. No stored floor on teleport.
export const chalet={x:178,z:1560,y:62.4,w:15,d:10,sill:.96},
  lodge={x:-274,z:1430,y:54,w:13,d:9,sill:.51};
export const sheds=[
  [-296,1449,7,14,'hay'],[-285,1451,6,9,'stall'],[-298,1436,10,4,'logs']
];
export const westFootprints=[...[chalet,lodge].map(h=>[h.x,h.z,h.w,h.d]),...sheds.map(p=>p.slice(0,4))];
export const rise=3,run=4.5,start=-1.1,finish=start+run;
const pads=[[178,1558,9,8,62.4],[-274,1429,8,6,54],[-292,1445,13,13,54.86]];
export function westGrade(x,z,h){
  if(z<1410||z>1577||x< -316||x>198)return h;
  for(let i=pads.length-1;i>=0;i--){
    const [X,Z,a,b,y]=pads[i];
    const d=Math.hypot(Math.max(0,Math.abs(x-X)-a),Math.max(0,Math.abs(z-Z)-b));
    if(d<8){
      const f=d/8;
      h=y+(h-y)*f*f*(3-2*f);
    }
  }
  return h;
}
export function westClear(x,z,r=0){
  return pads.some(([X,Z,a,b])=>Math.abs(x-X)<a+r+1 && Math.abs(z-Z)<b+r+1);
}
export function westInside(x,z){
  return (Math.abs(x-178)<7.5 && z>=1552 && z<=1565) ||
    (Math.abs(x+274)<6.5 && Math.abs(z-1430)<4.5);
}
export function westFloor(x,z){
  if(z<1423||z>1566)return null;
  for(const h of [chalet,lodge]){
    const u=Math.abs(x-h.x),v=z-h.z;
    if(u>h.w/2||v>h.d/2)continue;
    const front=h===chalet?-8:-4.5;
    if(v>=front)return h.y+h.sill;
    const n=h===chalet?6:3;
    if(u<1.5 && v>=front-.32*n)return h.y+h.sill*Math.ceil((v-front)/.32+n)/n;
  }
  return null;
}
// Shared furniture footprints, in local metres. Each room retains a free
// route between its door and at least one opening on the outer wall.
export const sitting=[
 ['settee',-6.38,-2.58,.94,2.46],['tea',-4.72,-2.55,.86,1.46],
 ['case',-2.37,-.42,.6,1.56],['stove',-5.8,.45,1.06,.94],
 ['table',4.8,-2.35,1.21,2.65],['dresser',6.88,-2.25,.66,2.28],
 ['chair',3.95,-2.43,.56,.55],['chair',5.83,-2.43,.56,.55],
 ['chair',4.79,-4.04,.55,.56],['chair',4.79,-.65,.55,.56],
 ['range',5.88,1.77,1.89,.96],['sink',6.79,3.55,.79,1.55],
 ['work',4.78,4.15,2.27,.86],['dresser',-6.86,2.86,.7,2.66],
 ['work',-4.84,4.2,2.3,.78],['case',-2.44,1.93,.63,1.32],
 ['chair',-5.87,-6.3,.59,.65],['tea',-4.65,-6.31,.77,.85],['chair',-3.4,-6.31,.59,.65]
];
export const bedchambers=[-1,1].flatMap(s=>[
 ['bed',s*5.28,-2.15,1.62,2.35],['night',s*6.54,-1.37,.61,.6],
 ['wardrobe',s*2.48,.02,.74,1.55],['desk',s*6.68,.08,.78,1.63],
 ['chair',s*5.8,.1,.54,.57],['sink',s*6.71,3.62,.79,1.52],['trunk',s*4.54,4.2,1.97,.78]
]);
export const forester=[
 ['desk',-4.6,-2.85,2.02,.95],['chair',-4.62,-1.94,.55,.56],
 ['case',-5.92,-.83,.64,1.76],['stove',-2.29,-.12,.88,.91],
 ['bed',-5.17,2.47,1.52,2.28],['wardrobe',-2.06,3.18,.81,1.59],
 ['table',4.35,-2.03,1.26,1.65],['chair',3.36,-2.03,.58,.54],
 ['chair',5.38,-2.03,.58,.54],['dresser',2.03,-3.29,.72,1.43],
 ['range',5.01,1.22,1.96,.92],['work',3.88,3.76,2.48,.82],
 ['sink',5.9,2.98,.66,1.56],['trunk',0,3.8,1.72,.78]
];
export const rooms=h=>h===chalet?[1.86,-2.35,1.08,3.1]:[1.44,-1.82,.46,3.07];
function access(h,x,z,mounted,up){
  const c=h===chalet,u=Math.abs(x),a=h.w/2,b=h.d/2;
  if(u>a+.28||z>b+.28||z<(c?-10:-6))return null;
  if(mounted)return false;
  if(z< -b-.31){
    if(!c)return Math.abs(u-1.26)>.28 || Math.abs(z+5.43)>.29;
    if(z< -8.2)return true;
    if(u>a-.28||z< -7.66 && u>1.2)return false;
    if(z< -7.32 && Math.abs(u-4.44)<.3)return false;
  } else {
    if(u>a-.36||z>b-.36||z< -b+.36 && (up||u>.67))return false;
    const [wall,door,cross,gap]=rooms(h);
    if(Math.abs(u-wall)<.31 && Math.abs(z-door)>.58)return false;
    if(u>wall && Math.abs(z-cross)<.31 && Math.abs(u-gap)>.58)return false;
    if(c){
      if(z>start-.17 && z<finish+.15 && Math.abs(u-.86)<.24)return false;
      if(u<.88 && (up?Math.abs(z-start)<.22:z>finish-.12))return false;
    }
  }
  return !(c?(up?bedchambers:sitting):forester).some(([,X,Z,w,d])=>
    Math.abs(x-X)<w/2+.2 && Math.abs(z-Z)<d/2+.2);
}
export function westAccess(x,z,mounted=false){
  if(z<1423||z>1566)return null;
  if(x>168)return access(chalet,x-178,z-1560,mounted,false);
  if(x< -267){
    for(const [X,Z,w,d] of sheds){
      if(Math.abs(x-X)<w/2+.24 && Math.abs(z-Z)<d/2+.24)return false;
    }
  }
  return access(lodge,x+274,z-1430,mounted,false);
}
function onStair(x,z){
  return Math.abs(x)<.86 && z>=start && z<=finish;
}
function high(camera){
  return camera.y>chalet.y+chalet.sill+rise/2+1.69;
}
export function westStep(camera,x,z){
  if(z<1554||z>1566||x<170||x>186)return null;
  const u=x-178,v=z-1560;
  if(onStair(u,v)){
    if(!onStair(camera.x-178,camera.z-1560) && (high(camera)?v<finish-.2:v>start+.2))return false;
    return Math.abs(u)<.62;
  }
  return access(chalet,u,v,false,high(camera));
}
export function westHeight(camera){
  const x=camera.x-178,z=camera.z-1560;
  if(Math.abs(x)>7.5||Math.abs(z)>5)return null;
  return chalet.y+chalet.sill+rise*(onStair(x,z)?(z-start)/run:Number(high(camera)));
}
