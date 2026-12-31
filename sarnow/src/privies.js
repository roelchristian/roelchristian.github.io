import {privies,privyDatum} from './privyPlan.js';
import {box,quad,ring,tri,surface,tint,TAU} from './mesh.js';
import {register} from './exteriorDetail.js';
import {bush,boxSprig} from './botany.js';

const iron=0x3b3c35, sill=0xb4a590, oak=0x865a38, board=0xa78259;
const finishes={
  domestic:[0xe0d3b8,0x546359,0x955f47],
  stable:[0xd1c5a8,0x715339,0x705848],
  garden:[0xded5b6,0x54644d,0x855742]
};

function buildRange(p,terrain) {
  const {x,z,w,d,id,bays,pitch}=p;
  const y=privyDatum(p,terrain), a=x-w/2, b=x+w/2, screen=b+1.64;
  const [lime,paint,tile]=finishes[id], H=2.42, ridge=H+.34*w;
  const block=(u,h,v,r,t,s,col)=>box(u,y+h,v,r,t,s,col);
  const point=(u,h,v)=>[u,y+h,v];

  // A single flag threshold, separate louvres for every compartment
  // and a rear row of iron-strapped service hatches below the seats.
  surface(51);
  block(x,-.46,z,w+.18,.46,d+.14,sill);
  for(const [u,v,r,s,kind] of p.rects) {
    surface(17);
    if(kind==='seat') {
      block(u,0,v,r,.412,s,oak);
      block(u,.412,v,r+.044,.046,s+.029,board);
      surface(0);
      ring(u,y+.458,v,.188,.007,.188,0x4c3220,16,.83);
      ring(u,y+.465,v,.164,.004,.164,0x201c17,16,.82);
      block(u-.258,.458,v,.052,.174,s,oak);
    } else if(kind==='partition') {
      block(u,.045,v,r,1.99,s,0xb99b71);
      block(u,2.035,v,r,.046,s+.027,oak);
    } else if(kind==='leaf') {
      block(u,.093,v,r,1.88,s,paint);
      for(const h of [.27,1.68]) block(u,h,v+.04,r,.099,.03,tint(paint,.75));
    } else if(kind==='screen') {
      surface(id==='domestic'?13:17);
      block(u,-.38,v,r,2.18,s,id==='domestic'?0xc5b39b:paint);
      block(u,1.8,v,r+.095,.072,s+.111,id==='domestic'?sill:oak);
    } else if(u===a+.09) {
      surface(13);
      block(u,0,v,r,1.84,s,lime);
      block(u,2.17,v,r,H-2.17,s,lime);
      for(const m of bays) {
        for(const sign of [-1,1])
          block(u,1.84,m+sign*(pitch+.72)/4,r,.33,(pitch-.72)/2,lime);
        surface(17);
        for(let i=0;i<3;i++) block(u,1.866+i*.113,m,.175,.049,.72,paint);
        block(a-.028,.026,m,.056,.405,.86,tint(paint,.85));
        surface(0);
        for(const h of [.09,.338]) block(a-.064,h,m-.139,.018,.04,.64,iron);
        surface(13);
      }
    } else {
      surface(13);
      block(u,0,v,r,u>b-.18?2.085:H,s,lime);
    }
  }
  surface(13);
  block(b-.09,2.085,z,.18,H-2.085,d,lime);
  for(const m of bays) {
    surface(17);
    for(const sign of [-1,1]) block(b-.077,0,m+sign*.54,.236,2.082,.05,paint);
    block(b-.077,2.046,m,.236,.076,1.13,paint);
  }
  // Two continuous tiled slopes with a lined underside and gable returns.
  const eave=w/2+.235;
  for(const sign of [-1,1]) {
    const v=z+sign*(d/2-.001), u=x+sign*eave;
    surface(13);
    tri(point(a,H,v),point(b,H,v),point(x,ridge,v),lime);
    surface(17);
    block(u,H-.24,z,.069,.134,d+.46,oak);
    for(const under of [0,.076]) {
      const edge=(k,l,h)=>point(k,h-under,z+l*(d/2+.23));
      surface(under?17:54);
      quad(edge(x,-1,ridge),edge(x,1,ridge),edge(u,1,H-.16),edge(u,-1,H-.16),under?oak:tile);
    }
    surface(17);
    block(x+sign*(w/2-.125),H-.085,z,.16,.085,d+.3,oak);
  }
  block(x,ridge-.047,z,.145,.104,d+.54,tint(tile,.88));
  surface(0);
  // Vent stacks rise through the rear slope with a narrow weather hood.
  for(const m of bays.filter((_,i)=>i%2===0)) {
    const u=a+.25,v=m+pitch*.39;
    ring(u,y+.49,v,.061,ridge+.09,.061,iron,8);
    ring(u,y+ridge+.52,v,.085,.067,.085,iron,8);
    for(const k of [-1,1]) block(u+k*.065,ridge+.58,v,.014,.067,.017,iron);
    ring(u,y+ridge+.64,v,.127,.084,.023,0x605e55,8);
  }
  if(id!=='stable') for(let i=0;i<d;i++) {
    const m=z-d/2+i+.39, u=screen+.37;
    if(id==='domestic' && m> -64.7) continue; // north corner of the annexe
    bush(u,terrain(u,m),m,1.22+.19*Math.sin(m*16));
    boxSprig(u+.13,terrain(u,m)+.38,m,1.27);
  }

  register([x,y+1.44,z],5.3,()=>{
    surface(17);
    for(const m of bays) {
      // Rebates on the open leaves and the back of the pail cupboards.
      const q=m-.451;
      for(let i=1;i<6;i++) {
        block(b-.18-i*1.03/6,.095,q,.009,1.875,.013,tint(paint,.55));
        block(a-.057,.03,m-.43+i*.86/6,.008,.391,.009,tint(paint,.5));
      }
      block(a+.09,1.795,m,.275,.045,.84,sill);
      for(const h of [.14,1.56]) block(b-.212,h,q,.049,.198,.061,iron);
      block(b-1.07,.938,q,.233,.064,.024,iron);
      block(b-1.106,.912,q+.022,.028,.124,.051,iron);
      block(a-.073,.188,m+.367,.028,.121,.074,iron);
      // A rounded, worn inner margin around the aperture.
      const lip=(i,r,h)=>point(a+.48+r*Math.cos(i*TAU/20),h,m+.825*r*Math.sin(i*TAU/20));
      for(let i=0;i<20;i++)
        quad(lip(i,.197,.459),lip(i+1,.197,.459),lip(i+1,.16,.471),lip(i,.16,.471),tint(board,1.1));
    }
    for(let j=0;j<=d;j++)
      block(x,H-.145,z-d/2+j,w+.36,.087,.084,oak);
    surface(0);
  },()=>{
    for(const m of bays) {
      for(const h of [.09,.338]) for(const offset of [-.37,-.2,.08])
        block(a-.08,h+.011,m+offset,.018,.02,.02,0x757164);
      for(const s of [-1,1])
        block(b+.05,.023,m+s*.54,.022,.149,.054,iron);
    }
    for(let i=0;i<d*3;i++) block(x,ridge+.045,z-d/2+i/3,.151,.017,.023,tint(tile,.7));
  });
}
export function buildPrivies(terrain) {
  for(const p of privies) buildRange(p,terrain);
  surface(0);
}
