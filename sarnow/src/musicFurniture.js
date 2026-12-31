import {cover} from './upholstery.js';
// Loose furniture in the Blue Room, in the same local frame as the piano.
// The small drawers take loose sheets flat. The adjoining pigeonholes
// are deep enough for the larger bound parts, stored in tied portfolios.
import {quad,TAU,tint,surface} from './mesh.js';
import {turning} from './stairCraft.js';
import {musicLabel} from './musicLabels.js';

const walnut=0x70422d, mahogany=0x603327, dark=0x41261e, bead=0x98613b;
const brass=0xb8914e, paper=0xead9b0, pairs=[-1,1];
const use=id=>surface(id,3);

function portfolio(B,x,z,h,w,d,t,colour) {
  use(0);
  B(x,z,h,w,d,.005,colour);
  B(x,z,h+.005,w-.012,d-.009,t-.01,paper);
  B(x,z,h+t-.005,w,d,.005,colour);
  B(x-w/2+.007,z,h,.016,d+.001,t,tint(colour,.73));
  // Narrow linen ties, with a short end turned under the front cover.
  B(x+w*.28,z,h+t,.012,d,.002,0xd3b37c);
  B(x+w*.28,z+d/2,h,.012,.003,t,0xc5a273);
}

export function musicCabinet({p,B},w,d) {
  const z=d/2-.063, bay=(w-.15)/2;
  use(61);
  for(const i of pairs) for(const j of pairs)
    turning(p,i*(w/2-.09),j*(d/2-.093),0,[[0,.033],[.02,.034,dark],
      [.064,.045,walnut],[.102,.032,mahogany]],8);
  B(0,0,.095,w-.014,d-.041,.042,dark);
  B(0,0,.137,w-.036,d-.071,.024,bead);
  B(0,-d/2+.043,.161,w-.055,.033,.746,dark);
  for(const i of [-1,0,1]) {
    const x=i*(bay+.032);
    B(x,-.012,.161,.032,d-.1,.746,mahogany);
    B(x,z+.006,.161,.02,.017,.746,bead);
  }
  B(0,0,.907,w-.04,d-.063,.026,mahogany);
  B(0,0,.933,w-.021,d-.031,.009,bead);
  B(0,0,.942,w,d,.032,walnut);
  const centre=(bay+.032)/2;
  for(let i=0;i<6;i++) {
    const y=.161+i*.124;
    use(61);
    B(-centre,z-.032,y,bay-.005,.057,.118,i%2?walnut:0x794630);
    B(-centre,z-.004,y+.009,bay-.031,.007,.098,bead);
    B(-centre,z,y+.013,bay-.039,.007,.09,walnut);
    use(69);
    B(-centre,z+.008,y+.046,.113,.011,.043,brass);
    B(-centre,z+.022,y+.036,.081,.025,.014,brass);
    use(0);
    B(-centre,z+.015,y+.057,.095,.005,.023,paper);
    const slip=(x,h)=>p(-centre+x,z+.019,y+h);
    musicLabel(8+i,slip(-.044,.059),slip(.044,.059),slip(.044,.078),slip(-.044,.078));
  }
  const covers=[0x514239,0x712e26,0x31493f,0x4b4657,0x775630];
  for(let i=0;i<4;i++) {
    const y=.161+i*.1865;
    use(61);
    B(centre,-.019,y,bay,d-.098,.017,walnut);
    B(centre,z-.001,y+.003,bay,.014,.006,bead);
    for(let j=0;j<2+(i%2);j++) {
      const k=i*3+j;
      portfolio(B,centre+.012*Math.sin(k*7),.023+.016*Math.cos(k),y+.017+j*.044,
        .358+.017*Math.cos(k),.382,.042,covers[k%5]);
    }
  }
  // A loose gathering and the family copy in half-bound green boards.
  use(0);
  for(let i=0;i<3;i++) B(-.239+i*.011,.024-.014*i,.974+i*.004,.289,.379,.004,
    [0xb9a684,0xf1e2bf,paper][i]);
  // Unused manuscript paper with a left-hand ruling margin.
  for(let staff=0;staff<12;staff++) {
    const v=-.145+staff*.028;
    for(let i=0;i<5;i++) {
      const edge=v+i*.0024;
      quad(p(-.334,edge,.987),p(-.095,edge,.987),
        p(-.095,edge+.00052,.987),p(-.334,edge+.00052,.987),0x8e8067);
    }
  }
  portfolio(B,.168,0,.974,.33,.427,.039,0x384c42);
  B(.157,-.061,1.013,.161,.103,.002,brass);
  B(.157,-.061,1.015,.153,.095,.002,paper);
  musicLabel(7,p(.081,-.015,1.018),p(.233,-.015,1.018),p(.233,-.107,1.018),p(.081,-.107,1.018));
}

// A splayed tripod made from three bent pieces. The section narrows at
// the foot and broadens to a small shoe resting flat on the parquet.
function tripod(p,r,h,wood) {
  use(61);
  for(let i=0;i<3;i++) {
    const a=TAU*i/3, c=Math.cos(a),s=Math.sin(a);
    const at=(t,y,u)=>p(t*r*c-u*s,t*r*s+u*c,y*h);
    let prev;
    for(const [t,y,w,b] of [[.06,1,.027,.18],[.45,.83,.023,.146],
      [.72,.56,.018,.12],[.88,.17,.016,.12],[1,.097,.02,.097]]) {
      const row=[at(t,y-b,-w),at(t,y+b,-w),at(t,y+b,w),at(t,y-b,w)];
      if(prev) for(let j=0;j<4;j++) {
        const k=(j+1)%4;
        quad(prev[j],prev[k],row[k],row[j],j===1?wood:dark);
      }
      prev=row;
    }
    quad(...prev,mahogany);
  }
}

export function pianoStool({p}) {
  tripod(p,.216,.225,mahogany);
  turning(p,0,0,0,[[.137,.014],[.152,.034,mahogany],[.17,.042,dark],
    [.188,.038,bead],[.239,.052,mahogany],[.259,.049,dark],[.288,.03,walnut],
    [.339,.029,mahogany],[.35,.037,bead],[.362,.037,dark],[.362,0,mahogany]],12);
  use(69);
  turning(p,0,0,.362,[[0,.016],[.037,.016,brass],[.048,.061,brass]],10);
  use(61);
  turning(p,0,0,.408,[[0,.048],[.013,.187,dark],[.029,.192,mahogany],
    [.033,.194,bead],[.044,.191,mahogany]],24);
  use(cover('velvet',p));
  turning(p,0,0,.452,[[0,.19],[.024,.199,0x4a6478],[.029,.2,0x95a5aa],
    [.043,.194,0x577388],[.058,.169,0x607c90],[.064,.033,0x607c90],
    [.057,.019,0x455f73],[.061,0,0x486275]],24);
}

export function musicStand({p,B}) {
  tripod(p,.241,.176,walnut);
  turning(p,0,0,0,[[.084,.012],[.104,.034,dark],[.133,.042,walnut],
    [.188,.047,mahogany],[.232,.029,bead],[.264,.039,walnut],[.346,.026,mahogany],
    [.84,.019,walnut],[.858,.031,bead],[.889,.031,mahogany]],12);
  use(69);
  turning(p,0,0,.889,[[0,.031],[.025,.031,brass],[.028,.013,brass],[.296,.013,brass]],10);
  B(.038,0,.896,.04,.012,.009,brass);
  B(.062,0,.886,.013,.016,.03,brass);
  B(0,0,1.148,.095,.048,.047,brass);
  // Pierced, raked desk. Rails are cut in the inclined plane, including
  // the two mirrored fans. The bottom lip projects towards the player.
  use(61);
  const at=(x,y,z)=>p(x,.071-.34*y+z,1.026+y+.34*z);
  function rail(a,b,c,d,w,col=walnut) {
    const f=w/(2*Math.hypot(c-a,d-b)),u=(b-d)*f,v=(c-a)*f;
    const side=z=>[at(a-u,b-v,z),at(c-u,d-v,z),at(c+u,d+v,z),at(a+u,b+v,z)];
    const back=side(-.012),front=side(.012);
    quad(...back,dark);
    quad(...front,col);
    for(let j=0;j<4;j++) {
      const k=(j+1)%4;
      quad(back[j],back[k],front[k],front[j],j===2?bead:mahogany);
    }
  }
  for(const y of [0,.29]) rail(-.266,y,.266,y,.036);
  rail(0,.017,0,.273,.048);
  for(const i of pairs) {
    rail(i*.25,.017,i*.25,.273,.031);
    for(const x of [.059,.139,.22]) rail(i*.135,.016,i*x,.274,.013);
  }
  B(0,.107,1.016,.555,.092,.019,mahogany);
  B(0,.149,1.035,.555,.011,.015,bead);
  use(69);
  for(const x of [-.207,.207]) B(x,.11,1.035,.012,.065,.006,brass);
}
