import {cover,squab} from './upholstery.js';
import {palaceFloor} from './palaceThresholds.js';
import {carpet,upholstered,faded} from './palaceTextiles.js';
// Joinery for the old wing. Work in the survey axes, rotating local +z
// towards the front of each piece. Heights are relative to its own floor.
import {box,ring,quad,tri,surface,tint,randomStream,TAU} from './mesh.js';
import {storey} from './palaceStairs.js';

const walnut=0x624130, dark=0x482b20, brass=0xa78250, gold=0xb39869;
const linen=0xf8edd5, ivory=0xf1e1be, blue=0x39566a, green=0x3a6154;
const sides=[-1,1], use=id=>surface(id,3);
const facing={S:[1,0],N:[-1,0],E:[0,1],W:[0,-1]};

// Reuse the library's printed sheets. UVs in the
// colour bytes are unpacked by the palace shader on these faces.
function sheet(a,b,c,d,id) {
  use(id);
  tri(a,b,c,0,0xff0000,0xffff00);
  tri(a,c,d,0,0xffff00,0x00ff00);
  use(0);
}

export function suite(upper) {
  const furniture=[], fixtures=[], lights=[], presses=[];
  function registerPress(e,s,face,w,d) {
    const [a,b]=facing[face],floor=palaceFloor+(upper?storey:0);
    const p=(u,y,t)=>[s+a*(d/2+t)-b*u,floor+y,-11-e-a*u-b*(d/2+t)];
    presses.push({p,w});
  }
  function detail(e,s,face,draw) {
    const [a,b]=facing[face];
    fixtures.push(()=>{
      const p=(x,z,y)=>[s+a*z-b*x,palaceFloor+(upper?storey:0)+y,-11-e-a*x-b*z];
      const B=(x,z,y,w,d,h,c)=>box(...p(x,z,y),a?d:w,h,a?w:d,c);
      const R=(x,z,y,r,h,t,c,n=10)=>ring(...p(x,z,y),r,h,t,c,n);
      use(61);
      draw({B,R,p,use});
    });
  }
  function place(e,s,face,w,d,kind,colour,covering) {
    const [u,v]=facing[face][0]?[w/2,d/2]:[d/2,w/2];
    if(kind!=='picture' && kind!=='mirror') furniture.push([e-u,s-v,e+u,s+v]);
    if(kind==='press') registerPress(e,s,face,w,d);
    const make=typeof kind==='function'?kind:pieces[kind];
    detail(e,s,face,f=>make({...f,covering},w,d,colour,kind));
  }
  function lamp(e,s,large=false) {
    lights.push([e,s]);
    detail(e,s,'S',f=>pendant(f,upper?5.6:4.95,large));
  }
  function rug(e,s,w,d,col,medallion=false,kind) {
    detail(e,s,'S',f=>carpet(f,w,d,col,medallion,kind));
  }
  return {furniture,lights,presses,registerPress,place,detail,lamp,rug,build(){for(const draw of fixtures) draw();surface(0);}};
}

function seat({B,p,covering='horsehair'},w,d,col=0x794138,kind) {
  const cloth=cover(covering,p);
  const a=w/2-.05,b=d/2-.052, stool=kind==='stool';
  for(const i of sides) {
    B(i*a,b,0,.059,.057,.394,walnut);
    B(i*a,-b,0,.062,.062,stool?.394:1.015,walnut);
  }
  B(0,0,.342,w,d,.062,dark);
  if(!stool) {
    B(0,-b,.52,w-.05,.06,.49,walnut);
    B(0,-b,1.01,w,.08,.041,walnut);
    use(cloth);
    B(0,-b+.034,.555,w-.14,.026,.402,col);
  }
  use(cloth);
  squab(p,0,.017,.404,w-.044,d-.04,.085,col);
  use(61);
}

function table({B},w,d,col,kind) {
  const desk=kind==='desk', wood=desk?walnut:col??walnut;
  for(const i of sides) for(const j of sides) {
    const x=i*(w/2-.086),z=j*(d/2-.082);
    B(x,z,0,.072,.072,.663,wood);
    B(x,z,.085,.084,.084,.045,dark);
  }
  B(0,0,.618,w-.109,d-.099,.108,wood);
  B(0,0,.726,w,d,desk?.053:.064,wood);
  if(desk) {
    B(0,0,.779,w-.14,d-.13,.006,brass);
    B(0,0,.785,w-.165,d-.155,.005,col??green);
    for(const i of sides) {
      B(i*w*.333,0,.422,w*.22,d-.11,.223,wood);
      for(const y of [.47,.57,.67]) {
        B(i*w*.333,d/2-.05,y-.04,w*.206,.033,.08,tint(wood,1.2));
        B(i*w*.333,d/2-.02,y,.08,.036,.026,brass);
      }
    }
  }
}

function casework({B},w,d,c=walnut,kind) {
  const low=kind==='chest', open=kind==='shelf'||kind==='books', h=low?.95:open?2.055:2.24;
  B(0,0,.072,w,d,.09,dark);
  B(0,0,h-.074,w+.035,d+.029,.074,c);
  for(const i of sides) B(i*(w/2-.033),0,.132,.066,d,h-.202,c);
  if(open) {
    B(0,-d/2+.02,.16,w-.08,.04,h-.2,dark);
    const colours=[0x80402b,0x544434,0x5f2621,0x3e5141,0x975d35,0x3e3432];
    for(let j=0;j<5;j++) {
      const y=.2+j*.44;
      B(0,0,y-.043,w-.13,d,.043,c);
      if(kind==='books' && j<4) {
        const n=Math.max(1,Math.floor((w-.14)/.109)), t=(w-.14)/n;
        for(let i=0;i<n;i++) {
          const x=(i+.5-n/2)*t, height=.255+((13*i+7*j)%9)*.016;
          B(x,.018,y,t-.008,d-.06,height,colours[(j+i*5)%6]);
          B(x,d/2-.011,y+height-.068,t-.018,.008,.012,gold);
        }
      }
    }
    return;
  }
  B(0,-.023,.154,w-.085,d-.05,h-.227,dark);
  const n=low?Math.ceil(w/1.3):Math.max(2,Math.round(w/.58)), m=low?3:1;
  const dx=(w-.14)/n, dy=(h-.255)/m;
  for(let i=0;i<n;i++) for(let j=0;j<m;j++) {
    const x=(i+.5-n/2)*dx, y=.169+j*dy;
    B(x,d/2-.024,y,dx-.01,.05,dy-.01,c);
    B(x,d/2+.002,y+.043,dx-.083,.012,dy-.095,tint(c,.76));
    B(x,d/2+.01,y+.062,dx-.123,.014,dy-.132,tint(c,1.06));
    B(x+(low?0:(i%2?-.34:.34)*dx),d/2+.034,y+.46*dy,.063,.056,.039,brass);
  }
}

function bed({B,R,p},w,d,c=0x855552) {
  const wide=w>=1.2, timber=wide?walnut:0x81563a;
  for(const i of sides) {
    const h=i===1?.8:1.34, z=i*(d/2-.053);
    B(0,z,.235,w-.09,.078,h-.235,timber);
    B(0,z,h,w,.119,.072,dark);
    for(const face of sides) {
      B(0,z+face*.041,.323,w-.246,.015,h-.403,tint(timber,1.25));
      B(0,z+face*.05,.354,w-.314,.009,h-.465,timber);
      if(wide) B(0,z+face*.055,h-.139,w-.33,.004,.009,gold);
    }
    for(const j of sides) {
      const x=j*(w/2-.049);
      B(x,z,.116,.098,.098,h-.008,dark);
      R(x,z,0,.041,.075,.057,timber);
      R(x,z,.075,.057,.041,.046,dark);
      use(69);
      R(x,z,h+.108,.064,.025,.058,brass);
      if(wide) {
        R(x,z,h+.133,.029,.047,.058,brass);
        R(x,z,h+.18,.058,.051,.019,gold);
      }
      use(61);
    }
  }
  B(0,0,.247,w-.03,d-.112,.161,timber);
  use(cover('linen',p));
  B(0,0,.408,w-.074,d-.19,.195,linen);
  const pillows=w>1.3?2:1;
  for(let i=0;i<pillows;i++) {
    const width=(w-.17)/pillows;
    squab(p,(i-(pillows-1)/2)*width,.358-d/2,.603,width-.018,.45,.162+i*.013,linen);
  }
  // Follow the rounded edge of the mattress down to a rippled woven hem.
  const dye=faded(c,.18), t=w/2, length=d-.69;
  const edge=[[0,.684],[.49*t,.682],[t-.102,.673],[t-.047,.66],
    [t-.014,.625],[t-.008,.535],[t-.008,.394],[t-.008,.379],[t-.008,.337]];
  for(const sign of sides) {
    use(cover(wide?'damask':'wool',p));
    const fold=(j,k)=>{
      const [x,y]=edge[k],u=j/14;
      const wave=Math.sin(29*u+sign)+.37*Math.cos(65*u);
      const drop=Math.max(0,(.625-y)/.288);
      return p(sign*(x+drop*.004*wave),.583-d/2+length*u,
        y+.006*Math.sin(u*17+x*8)*x+.012*drop*wave);
    };
    for(let j=0;j<14;j++) for(let k=0;k<edge.length-1;k++)
      quad(fold(j,k),fold(j,k+1),fold(j+1,k+1),fold(j+1,k),k===6?ivory:dye);
  }
  use(cover('linen',p));
  squab(p,0,.68-d/2,.65,w-.061,.224,.062,ivory);
}
function wash(f,w,d,c=walnut) {
  const {B,R}=f;
  table(f,w,d,c,'table');
  use(0);
  B(0,0,.79,w+.015,d+.015,.052,linen);
  B(0,.04-d/2,.842,w,.074,.213,ivory);
  R(-w*.169,.046,.842,.114,.135,.218,linen,14);
  R(-w*.169,.046,.977,.193,.004,.193,0xabbfc1,14);
  const x=w*.294;
  R(x,0,.842,.082,.136,.104,linen);
  R(x,0,.978,.104,.109,.049,linen);
  R(x,0,1.087,.049,.08,.063,linen);
  R(x,0,1.167,.064,.012,.068,blue);
  B(x+.114,0,.997,.032,.029,.142,linen);
  B(x+.08,0,1.12,.08,.029,.028,linen);
}

function stove({B},w,d,c=0xd1d5be) {
  use(0);
  B(0,0,0,w,d,.21,tint(c,.7));
  for(let i=0;i<9;i++) {
    const k=i<4?.94:.81;
    B(0,0,.21+i*.284,w*k,d*k,.28,c);
    for(let j=-1;j<=1;j++) {
      B(w*k*j/3,d*k/2,.23+i*.284,w*k/3-.03,.014,.235,tint(c,.92));
      for(const t of sides) B(w*k*t/2,d*k*j/3,.23+i*.284,.013,d*k/3-.029,.235,tint(c,.92));
    }
  }
  for(const y of [.21,1.33,2.72]) B(0,0,y,w,d,.092,tint(c,1.08));
  B(0,0,2.812,w*.89,d*.89,.07,tint(c,.78));
  B(0,d*.48,.376,w*.52,.065,.471,0x373130);
  B(0,d*.52,.417,w*.42,.028,.385,0x564435);
  B(w*.15,d*.55,.64,.076,.046,.044,brass);
}

function frame({B,p},w,d,c=0x546752,kind) {
  const mirror=kind==='mirror', y=mirror?1.14:1.53, print=({world:131,estate:104,palace:108})[c];
  const h=mirror?1.67:print===104?w:print?w*.5+.08:w*.69;
  B(0,0,y,w,d,h,dark);
  B(0,d/2,y+.034,w-.068,.023,h-.068,gold);
  B(0,d/2+.015,y+.068,w-.136,.016,h-.136,dark);
  use(0);
  B(0,d/2+.025,y+.084,w-.168,.01,h-.168,mirror?0x94abad:0xf0c793);
  const at=(u,v,k=0)=>p((u-.5)*(w-.17),d/2+.032+k,y+.085+v*(h-.17));
  if(mirror) {
    quad(at(.06,.45),at(.06,.58),at(.94,.88),at(.94,.75),0xb2c4c8);
  } else if(print) {
    sheet(at(0,1),at(1,1),at(1,0),at(0,0),print);
  } else {
    // Successive ridges, a reach of water and a wooded shore.
    const rng=randomStream(c+Math.round(w*1000));
    for(let j=0;j<4;j++) {
      const phase=rng()*7;
      const ridge=x=>.69-j*.086+.079*Math.sin(phase+6*x)+.026*Math.sin(phase+21*x);
      let h=ridge(0);
      for(let i=1;i<=24;i++) {
        const u=(i-1)/24,v=i/24,t=ridge(v)+rng()*.026;
        quad(at(u,0,j*.001),at(v,0,j*.001),at(v,t,j*.001),at(u,h,j*.001),tint(c,1.49-.187*j));
        h=t;
      }
    }
    quad(at(0,0,.005),at(1,0,.005),at(1,.325,.005),at(0,.325,.005),0x93a4a4);
    const right=rng()>.5;
    const shore=(u,v,k)=>at(right?u:1-u,v,k);
    tri(shore(0,0,.006),shore(1,.386,.006),shore(1,0,.006),tint(c,.64));
    for(let i=0;i<9;i++) {
      const x=.57+.38*rng(), y=.13+.14*rng(), h=.19+rng()*.44;
      for(let j=0;j<4;j++) {
        const z=.007+.0005*i+.0001*j, t=y+j*h*.182, r=h*(.14-j*.022);
        tri(shore(x-r,t,z),shore(x,t+h*.44,z),shore(x+r,t,z),tint(c,.39+.12*rng()));
      }
    }
  }
}

function pendant({p,R},top,large) {
  const y=large?3.44:3.12;
  R(0,0,y,.018,top-y,.018,dark,6);
  R(0,0,top-.12,.065,.12,.237,brass);
  R(0,0,y-.22,.042,.29,.162,brass);
  R(0,0,y+.07,.163,.24,.045,gold);
  const n=large?8:1;
  for(let i=0;i<n;i++) {
    const a=TAU*i/n,x=large?.65*Math.sin(a):0,z=large?.65*Math.cos(a):0;
    use(0);
    if(large) {
      box(...p(x/2,z/2,y),.69,.037,.042,gold,-a);
      R(x,z,y-.142,.038,.268,.023,brass,6);
      R(x,z,y+.126,.112,.042,.076,gold,8);
    }
    const h=large?y+.168:y-.39,r=large?.103:.212;
    use(100);
    R(x,z,h,.057,r,r,linen,8);
    R(x,z,h+r,r,r,.061,linen,8);
    use(0);
    R(x,z,h+2*r,.065,.025,.067,brass,8);
  }
}
export const pieces={chair:seat,armchair:upholstered,sofa:upholstered,stool:seat,desk:table,table,
  press:casework,chest:casework,shelf:casework,books:casework,bed,wash,stove,picture:frame,mirror:frame};

