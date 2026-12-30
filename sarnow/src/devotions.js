// Fittings beneath the west gallery and the Stations in the window bays.
import {quad,tri,ring,surface} from './mesh.js';
import {bronze,ebony,gold,walnut,cross,rosette} from './fittings.js';
import {naveFloor as floor} from './churchPlan.js';

function confessional(f,v) {
  const {block,p}=f;
  surface(17);
  block(-12.39,floor,v,1.23,.105,2.63,ebony);
  block(-12.94,.84,v,.15,2.4,2.56,walnut);
  block(-12.45,3.19,v,1.13,.13,2.66,ebony);
  block(-12.45,3.32,v,1.21,.074,2.74,walnut);
  // The central compartment is curtained above a panelled half door.
  block(-11.99,.84,v,.11,1.16,.91,walnut);
  block(-11.925,.94,v,.04,.94,.72,ebony);
  block(-11.89,1.01,v,.04,.8,.6,walnut);
  block(-11.95,2,v,.19,.072,1.04,ebony);
  for(const s of [-1,1]) {
    const t=v+s*.49;
    block(-12.44,.84,t,1.05,1,.095,walnut);
    block(-12.44,2.37,t,1.05,.82,.095,walnut);
    for(const u of [-12.81,-12.11]) block(u,1.83,t,.31,.57,.095,walnut);
    for(let i=0;i<7;i++) {
      block(-12.64+i*.058,1.84,t,.022,.53,.05,ebony);
      block(-12.46,1.86+i*.079,t,.4,.02,.05,ebony);
    }
    // Penitent's kneeler, elbow rest and turned front post.
    block(-12.43,.855,v+s*.88,.79,.16,.54,walnut);
    block(-12.43,1.015,v+s*.88,.79,.05,.54,0x642e29);
    block(-12.47,1.745,v+s*.61,.81,.07,.24,ebony);
    block(-12.48,.84,v+s*1.22,.96,.69,.097,walnut);
    block(-12.87,1.53,v+s*1.22,.19,1.66,.1,walnut);
    for(const k of [.485,1.22]) {
      block(-11.92,.84,v+s*k,.135,2.36,.12,ebony);
      for(const y of [.85,2.94,3.09]) block(-11.92,y,v+s*k,.18,.083,.17,walnut);
    }
    block(-12.02,3,v+s*.85,.12,.2,.79,walnut);
  }
  surface(0);
  for(let i=0;i<24;i++) {
    const edge=(n,y)=>p(-12.06+.036*Math.cos(n*Math.PI/2),y,v-.43+.86*n/24);
    quad(edge(i,2.04),edge(i+1,2.04),edge(i+1,3.21),edge(i,3.21),[0x632236,0x893448,0x783044,0x561c2f][i%4]);
  }
  tri(p(-11.84,3.39,v-.79),p(-11.84,3.39,v+.79),p(-11.84,3.93,v),ebony);
  rosette(f,-11.815,3.57,v,.14);
  cross(f,-11.88,3.85,v,.32,bronze);
}

// Each local frame has its back against a long wall. V increases to the
// visitor's right when looking straight at the picture.
function wallFrame(f,s) {
  const p=(u,y,v)=>f.p(-s*v,y,s*u);
  const block=(u,y,v,w,h,d,c)=>f.block(-s*v,y,s*u,d,h,w,c);
  return {p,block};
}

function station(f,v,i) {
  const {p,block}=f;
  const y=1.976,w=.606,h=.824;
  surface(17);
  block(5.48,y-.108,v,.136,h+.21,w+.19,ebony);
  block(5.42,y-.048,v,.044,h+.096,w+.096,walnut);
  surface(18);
  block(5.386,y-.02,v,.034,h+.04,w+.04,gold);
  surface(0);
  cross(f,5.43,y+h+.075,v,.18,ebony);
  // The lettering sits on the frame, so the numbers remain legible
  // independently of the resolution of the Passion scenes.
  const roman=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV'][i];
  block(5.382,y-.114,v,.047,.099,.28,ebony);
  const line=(a,b)=>{
    const pt=(x,t)=>p(5.35,y-.099+t*.071,v+x);
    quad(pt(a-.006,0),pt(a+.006,0),pt(b+.006,1),pt(b-.006,1),gold);
  };
  [...roman].forEach((letter,j)=>{
    const c=(j-(roman.length-1)/2)*.057;
    if(letter==='I') line(c,c);
    if(letter==='V') {line(c,c-.019);line(c,c+.019);}
    if(letter==='X') {line(c+.02,c-.02);line(c-.02,c+.02);}
  });
  stationPainting(p,v,i,w,h,y);
}

export function devotionalFurniture(f) {
  const {block,p}=f;
  for(const s of [-1,1]) {
    confessional(f,3.92*s);
    const frame=wallFrame(f,s);
    const positions=s<0?[6.47,4.05,1.5,-.96,-3.63,-6.04,-9.03]:[-9.03,-5.52,-3.21,.29,4.09,6.39,10.03];
    positions.forEach((u,i)=>station(frame,-s*u,i+(s<0?0:7)));
    // The stair occupies the north side of the vestibule.
    if(s>0) {
      // A stone bénitier just within the outer doors.
      const bowl=(y,r,h,t,c)=>ring(...p(-14.3,y,s*2.08),r,h,t,c,12);
      surface(16);
      bowl(.74,.325,.105,.325,0xab9d84);
      bowl(.845,.22,.17,.116,0xe6d1ac);
      bowl(1.015,.116,.48,.089,0xd3c3ab);
      bowl(1.495,.105,.198,.35,0xe3d3bb);
      bowl(1.693,.35,.067,.35,0xc3b290);
      surface(0);
      bowl(1.76,.291,.008,.291,0x62716c);
    }
    // Separate prie-dieu, with a worn red cushion and sloping book rest.
    const v=s*2.57;
    surface(17);
    for(const k of [-1,1]) {
      block(9.81,.74,v+k*.317,.77,.093,.079,ebony);
      block(10.09,.816,v+k*.317,.106,.78,.085,walnut);
    }
    block(9.656,.835,v,.405,.1,.694,walnut);
    block(10.09,1.31,v,.085,.2,.64,ebony);
    block(10.09,1.586,v,.286,.065,.78,walnut);
    surface(0);
    block(9.656,.934,v,.401,.065,.687,0x80332f);
    cross(f,10.032,1.32,v,.176,gold);
  }
}

// Five panels per row. End at the Entombment, the fourteenth Station.
function stationPainting(p,v,i,w,h,y) {
  const row=Math.floor(i/5),col=i%5,edges=[0,85,167,255];
  const corners=[];
  for(const [x,t] of [[0,0],[0,1],[1,1],[1,0]]) {
    const pt=p(5.362,y+(1-t)*h,v+(x-.5)*w);
    const uv=((51*(col+x)+(x?-1:1))<<16)|((edges[row+t]+(t?-1:1))<<8);
    corners.push({pt,uv});
  }
  surface(64);
  for(const [a,b,c] of [[0,1,2],[0,2,3]]) {
    const A=corners[a],B=corners[b],C=corners[c];
    tri(A.pt,B.pt,C.pt,A.uv,B.uv,C.uv);
  }
  surface(0);
}
