// The stone stair at the western end of the winter gallery. Each corner
// has its own survey correction so the sloping garden does not tilt the
// treads, vases or rails. The two landings share the same joint pattern.
import {quad,ring,surface,tint} from './mesh.js';
import {lift} from './gradeField.js';
import {flights,stairGoing,stairRun,stairPoint,stairTop,drop} from './gardenGrade.js';

function point(s,u,y){
  const [x,z]=stairPoint(s,u);
  return [x,y-lift(x,z),z];
}
const stone=0xd9c9ac,shade=0xb6a58b,light=0xecddc2,iron=0x32463e;
function slab(a,b,l,r,y,h,col){
  const p=point(a,l,y),q=point(a,r,y),v=point(b,r,h),w=point(b,l,h);
  quad(p,q,v,w,col);
}
function wall(s,u,t,v,y,h,col){
  quad(point(s,u,y),point(t,v,y),point(t,v,h),point(s,u,h),col);
}
function pier(s,u,y,vase){
  const a=s-.32,b=s+.32,l=u-.32,r=u+.32;
  for(const [d,e] of [[a,l],[b,r]]){
    wall(d,l,d,r,y-.47,y+.65,stone);
    wall(a,e,b,e,y-.47,y+.65,shade);
  }
  slab(a-.04,b+.04,l-.04,r+.04,y+.67,y+.67,light);
  wall(a-.04,l-.04,a-.04,r+.04,y+.58,y+.67,stone);
  wall(b+.04,l-.04,b+.04,r+.04,y+.58,y+.67,stone);
  for(const k of [l-.04,r+.04])wall(a-.04,k,b+.04,k,y+.58,y+.67,stone);
  if(!vase)return;
  const [x,z]=stairPoint(s,u);
  let level=y+.67-lift(x,z),radius=.23;
  for(const [rise,top,col] of [[.08,.23,stone],[.1,.11,shade],[.12,.15,stone],
    [.1,.295,stone],[.23,.36,light],[.05,.39,stone],[.043,.39,light],[.025,.32,shade]]){
    ring(x,level,z,radius,rise,top,col,10,1,false);
    level+=rise;radius=top;
  }
  ring(x,level-.015,z,.32,.015,.32,0x65523a,10);
}

export function buildGardenStair(){
  surface(16);
  let start=0;
  for(let i=0;i<=3;i++){
    const y=stairTop+.028-i*12*drop,end=flights[i]??stairRun;
    const n=Math.ceil((end-start)/.87);
    for(let j=0;j<n;j++){
      const a=start+j*(end-start)/n,b=start+(j+1)*(end-start)/n;
      for(let k=0;k<4;k++){
        const u=-1.83+.915*k;
        slab(a,b,u,u+.915,y,y,(j+k)%2?stone:0xd2c3a8);
      }
    }
    if(i===3)break;
    for(let j=0;j<12;j++){
      const a=end+j*stairGoing,b=a+stairGoing,h=y-j*drop;
      slab(a,b,-1.64,1.64,h,h,tint(stone,1-.012*(j%3)));
      wall(b,-1.64,b,1.64,h-drop-.003,h,shade);
      wall(b+.014,-1.64,b+.014,1.64,h-.039,h,light);
      slab(b,b+.014,-1.64,1.64,h,h,light);
    }
    start=end+12*stairGoing;
    for(const side of [-1,1]){
      const u=side*1.81,foot=y-12*drop;
      pier(end,u,y,i===0);pier(start,u,foot,false);
      for(const v of [u-.205,u+.205]){
        quad(point(end,v,y-.54),point(end,v,y+.38),point(start,v,foot+.38),point(start,v,foot-.54),v<u?stone:shade);
      }
      slab(end,start,u-.23,u+.23,y+.38,foot+.38,light);
      for(let j=1;j<6;j++){
        const k=j/6,p=end+(start-end)*k,h=y-12*drop*k;
        wall(p-.022,u,p+.022,u,h+.37,h+.84,iron);
      }
      for(const v of [u-.036,u+.036])
        quad(point(end,v,y+.78),point(end,v,y+.85),point(start,v,foot+.85),point(start,v,foot+.78),iron);
      slab(end,start,u-.036,u+.036,y+.85,foot+.85,iron);
      for(const [p,h] of [[end,y],[start,foot]])wall(p-.039,u,p+.039,u,h+.64,h+.85,iron);
    }
  }
  surface(0);
}
