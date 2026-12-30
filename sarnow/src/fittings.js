import {surface,quad,tri,ring,TAU} from './mesh.js';

export const gold=0xe3b556, bronze=0x9f7136, ebony=0x49291c, walnut=0x885434;
export const red=0x863326, ivory=0xffefd5, green=0x355753;

// UVs occupy the red and green bytes only on the painted faces. Keep the
// surrounding moulding separate, so its arrises cast real relief in profile.
export function panel({block,p},u,y,v,w,h,index) {
  const edge=Math.min(.08,w*.055);
  surface(17);
  block(u+.08,y-edge*1.7,v,.15,h+3.4*edge,w+3.4*edge,ebony);
  surface(18);
  block(u,y-edge,v,.051,h+edge*2,w+edge*2,gold);
  block(u-.031,y-edge*.36,v,.027,h+edge*.72,w+edge*.72,bronze);
  const row=Math.floor(index%12/4), col=index%4;
  const edges=index<12?[0,85,159,255]:[0,85,170,255];
  const uv=(x,t)=>((Math.round((col+x)*255/4)+(x?-2:2))<<16)|((edges[row+t]+(t?-2:2))<<8);
  const at=(x,t)=>p(u-.048,y+(1-t)*h,v+(x-.5)*w);
  surface(index<12?60:63);
  tri(at(0,0),at(0,1),at(1,1),uv(0,0),uv(0,1),uv(1,1));
  tri(at(0,0),at(1,1),at(1,0),uv(0,0),uv(1,1),uv(1,0));
  surface(0);
}

export function shaft(f,u,y,v,r,h,c=green) {
  surface(18);
  for(const [t,a,b,k,col] of [[0,1.45,1.45,.055,bronze],[.055,1.4,1,.064,gold],
    [.119,1,.86,.754,c],[.873,.9,1.37,.073,gold],[.946,1.5,1.5,.054,bronze]]) {
    surface(col===c?16:18);
    ring(...f.p(u,y+t*h,v),a*r,k*h,b*r,col,10);
  }
  surface(0);
}

export function cross(f,u,y,v,h,c=gold) {
  f.block(u,y,v,h*.064,h,h*.071,c);
  f.block(u,y+h*.63,v,h*.07,h*.075,h*.63,c);
}

export function candle(f,u,y,v,h,lit=false) {
  surface(18);
  ring(...f.p(u,y,v),h*.16,h*.15,h*.061,bronze,8);
  ring(...f.p(u,y+h*.15,v),h*.04,h*.35,h*.082,gold,8);
  ring(...f.p(u,y+h*.5,v),h*.13,h*.06,h*.144,gold,8);
  surface(0);
  ring(...f.p(u,y+h*.56,v),h*.048,h*.44,h*.046,ivory,8);
  if(lit) {
    surface(62);
    ring(...f.p(u,y+h,v),h*.034,h*.133,0,0xffd57a,7);
    surface(0);
  }
}

// Gilt rosettes, laid against the vertical face of the screen.
export function rosette(f,u,y,v,r,count=12) {
  const pt=(a,k)=>f.p(u,y+k*r*Math.sin(a),v+k*r*Math.cos(a));
  surface(18);
  for(let i=0;i<count;i++) {
    const a=i*TAU/count;
    quad(pt(a,0),pt(a-2.3/count,.41),pt(a,1),pt(a+2.3/count,.41),i%2?gold:bronze);
  }
  surface(0);
}

export function chandelier(f,u,top,y,r,n) {
  const {p}=f;
  surface(18);
  ring(...p(u,y,0),.024,top-y,.024,bronze,7);
  for(const [dy,a,h,b] of [[-.41,.034,.25,.18],[-.16,.18,.16,.09],[0,.08,.39,.12],[.39,.12,.23,.02]])
    ring(...p(u,y+dy,0),a,h,b,gold,10);
  for(let i=0;i<n;i++) {
    const a=TAU*i/n, x=r*Math.cos(a),z=r*Math.sin(a);
    const pt=(k,t)=>p(u+k*x,y+t,k*z);
    surface(18);
    for(let j=0;j<6;j++) {
      const k=j/6,l=(j+1)/6,level=t=>.25-.44*Math.sin(Math.PI*t*.91);
      quad(pt(k,level(k)),pt(l,level(l)),pt(l,level(l)+.042),pt(k,level(k)+.042),gold);
    }
    ring(...pt(1,-.14),.027,.31,.028,bronze,6);
    candle(f,u+x,y+.14,z,.37);
  }
  surface(0);
}
