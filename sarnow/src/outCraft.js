// Small working groups against the sheltered court elevations. Keep them in
// the first blind bays each side of the passage, away from the cart doors.
import {quad,tri,ring,surface,tint,TAU} from './mesh.js';

export function farmCraft({block,p,W,D,h,i,use,solid}) {
  const house=use==='house',timber=use==='shed'||use==='barn',v=D/2;
  const wood=0x725138,iron=0x403c34,deal=0xb08c5c;
  const paint=[0x596656,0x496362,0x765443,0x575d42,0x566869,0x694737,0x5e6652][i];
  const bay=W/(W>70?13:W>60?11:9),side=i%2?1:-1;
  const x=side*(house?5.8:bay);
  surface(0);
  // Fascias, returning wall plates and the projecting ends of the tie beams.
  for(const s of [-1,1]) {
    block(0,h-.215,s*(v+.695),W+1.44,.19,.075,house?paint:wood);
    block(s*(W/2+.695),h-.215,0,.075,.19,D+1.34,house?paint:wood);
    block(s*(W/2-.08),.32,v,.25,h-.56,.37,timber?0x59402e:0xead6b2);
  }
  const n=house?12:Math.round(W/bay);
  for(let j=0;j<=n;j++)
    block((j/n-.5)*(W-.38),h-.405,v+.33,.16,.18,.65,j%3?wood:0x8d6644);

  // A coopered tub with separate hoops, a dark inner rim and water.
  function tub(u,r) {
    const z=v+.64;
    solid(u,z,2*r,2*r);
    ring(...p(u,-.09,z),r*.81,.64,r,0x987049,12);
    // Open iron bands, with flat discs for the rim and water.
    for(const y of [.07,.44]) {
      const a=r*(.85+.3*y)+.012;
      ring(...p(u,y,z),a,.049,a+.004,iron,12,1,false);
    }
    for(const [h,R,col] of [[.553,r*.91,0x483627],[.556,r*.84,0x677473]]) {
      const edge=j=>p(u+R*Math.cos(j*TAU/12),h,z+R*Math.sin(j*TAU/12));
      const start=edge(0);
      for(let j=1;j<11;j++) tri(start,edge(j),edge(j+1),col);
    }
  }
  // Air gaps and transverse stickers separate the courses of sawn boards.
  function boards(u,rows) {
    solid(u,v+.71,3.5,.97);
    for(let j=0;j<rows;j++) {
      const y=j*.206;
      for(const s of [-1,1])
        block(u+s*1.17,j?y:-.12,v+.71,.14,j?.09:.21,.97,wood);
      surface(25);
      for(let k=0;k<3;k++)
        block(u+.09*Math.cos(k+j),y+.09,v+.4+k*.31,3.18+.13*Math.cos(j*7+k),
          .116,.29,tint(deal,.83+.15*Math.sin(k+j*3+i)));
      surface(0);
    }
  }
  function bench(u) {
    solid(u,v+.69,2.42,.54);
    for(const s of [-1,1]) {
      block(u+s*.94,-.14,v+.69,.16,.55,.46,wood);
      block(u,.41,v+.69+s*.134,2.42,.085,.25,tint(deal,s>0?.88:.81));
    }
    block(u,.19,v+.69,1.96,.09,.1,wood);
  }
  // Spare cart wheel with a projecting nave, wooden felloe and iron tyre.
  function wheel(u) {
    const z=v+.47;
    solid(u,z,1.42,.28);
    const pt=(a,r,d)=>p(u+r*Math.cos(a),.7+r*Math.sin(a),z+d);
    for(let j=0;j<24;j++) {
      const a=j*TAU/24,b=(j+1)*TAU/24;
      quad(pt(a,.71,-.055),pt(b,.71,-.055),pt(b,.71,.055),pt(a,.71,.055),iron);
      quad(pt(a,.71,.055),pt(b,.71,.055),pt(b,.617,.055),pt(a,.617,.055),wood);
      if(j%2===0) quad(pt(a-.35,.09,0),pt(a+.35,.09,0),pt(a+.037,.63,0),pt(a-.037,.63,0),deal);
    }
    block(u,.59,z,.22,.22,.3,wood);
    block(u,.65,z+.16,.1,.1,.04,iron);
  }
  function rack(u) {
    solid(u,v+.29,2.05,.18);
    block(u,1.3,v+.24,2.05,.12,.13,wood);
    for(let j=0;j<3;j++) {
      const a=u+(j-1)*.66;
      block(a,.06,v+.335,.05,1.58+.17*j,.05,deal);
      if(j===0) block(a,0,v+.335,.24,.32,.036,iron);
      else {
        const rake=j===2;
        block(a,.22,v+.335,rake?.58:.27,.055,.07,rake?wood:iron);
        // Two crossed faces keep the slender tines visible end-on.
        for(let t=-1;t<=1.001;t+=rake?.25:1) {
          const x=a+t*(rake?.265:.12),z=v+.335;
          for(const [dx,dz] of [[.0115,0],[0,.0125]])
            quad(p(x-dx,0,z-dz),p(x+dx,0,z+dz),p(x+dx,.225,z+dz),p(x-dx,.225,z-dz),rake?deal:iron);
        }
      }
    }
  }
  if(house) {
    bench(x);
    tub(-x,.39);
    boards(-side*13.55,3);
    // Stone feet for the posts and a painted lintel on the porch.
    block(0,2.54,v+1.5,3.08,.145,.163,paint);
    for(const s of [-1,1]) block(s*1.39,.14,v+1.49,.25,.29,.25,0xb3a18a);
  } else if(use==='shed') {
    boards(x,5+i%3);
    wheel(-x);
    rack(-x+1.86);
  } else if(use==='byre') {
    tub(x,.52);
    tub(x+1.05,.37);
    rack(-x);
  } else {
    wheel(x);
    if(use==='loft') bench(-x);
    else rack(-x);
  }
}
