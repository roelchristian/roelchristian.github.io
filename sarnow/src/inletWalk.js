// Two small oak spans on either side of the tongue between the brooks.
// Dimensions follow the surveyed cross sections at ordinary lake level.
import {box,quad,surface,tint} from './mesh.js';

function span(x,z,dx,dz,half,height){
  const k=1/Math.hypot(dx,dz),c=dx*k,s=dz*k;
  return {x,z,c,s,half,height,at:(along,across=0)=>[x+c*along-s*across,z+s*along+c*across]};
}
const upper=span(561.5,627.5,19,-23,5,2.22);
const wood=span(564,605.2,-8,-20,4,2.57);
const spans=[upper,wood];
export const inletView={label:'Inlet footbridges',slug:'inlet-footbridges',
  x:upper.x,z:upper.z,yaw:-.88,pitch:-.15,aliases:'upper brook wood brook confluence'};
const line=[[503,619],[507,620],[512,623],[518,628],[524,631],[531,633],
  [538,635],[545,636],[550,636],[554,635],upper.at(-7),upper.at(-5),upper.at(0),upper.at(5),
  upper.at(8),[568,618],[568,614],[567,612],wood.at(-4),wood.at(0),wood.at(4),
  wood.at(7),[560,595],[557,591],[553,587],[551,583],[551,578],[552,572]];
export const inletPaths=[[line,1.56]];

export function inletDeck(x,z,mounted=false){
  if(x<555||x>569||z<599||z>634)return null;
  for(const p of spans){
    const a=x-p.x,b=z-p.z;
    if(Math.abs(a*p.c+b*p.s)>p.half+.001)continue;
    const side=Math.abs(b*p.c-a*p.s);
    if(side<=1.02)return mounted||side>.72?false:p.height;
  }
  return null;
}

export function buildInletWalk(terrain){
  for(const {at,c,s,half,height:y} of spans){
    const angle=Math.atan2(s,c);
    function member(u,v,h,w,d,t,col){
      const [x,z]=at(u,v);
      box(x,h,z,w,d,t,col,angle);
    }
    const oak=0x654829;
    surface(52);
    member(0,0,y-.12,half*2,.11,1.76,oak);
    for(let i=-4*half;i<4*half;i++){
      const p=(k,v)=>{const [x,z]=at(k*.25,v);return [x,y,z];};
      quad(p(i,-.88),p(i,.88),p(i+1,.88),p(i+1,-.88),tint(0x967451,.9+.05*(Math.abs(i*7)%5)));
    }
    for(const dir of [-1,1]){
      const v=dir*.818;
      member(0,v,y-.29,half*2,.18,.16,oak);
      member(0,v,y+.94,half*2,.085,.115,0x856344);
      member(0,v,y+.35,half*2,.068,.08,oak);
      for(let i=-half;i<=half;i+=2)
        member(i*.93,v,y-.25,.12,1.32,.12,oak);
      surface(16);
      const u=dir*(half-.68),base=Math.min(terrain(...at(u))-.8,y-1.3);
      member(u,0,base,.86,y-.29-base,2.06,0x978972);
      surface(52);
    }
  }
  surface(0);
}
