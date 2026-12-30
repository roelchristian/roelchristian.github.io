// The two outer rings of the inn's rail are occupied. One visitor has
// ridden in, the other has taken the bay out of the shafts of his cart.
import {pair,delivery,repair} from './innYardPlan.js';
import {world,innFloor} from './innPlan.js';
import {horse} from './studRooms.js';
import {terrain} from './estate.js';
import {box,ring,quad,tri,unit,cross,surface,tint,randomStream,TAU} from './mesh.js';

const oak=0x92643e,ash=0xc19a68,dark=0x583824,iron=0x3b3831,hemp=0xc3a16b,
      leather=0x45251a,brass=0xba8f49,signs=[-1,1];

// Triangular-section cord, also used for narrow tool handles and thongs.
function cord(a,b,r,col) {
  const axis=unit(b.map((v,i)=>v-a[i]));
  const u=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),v=cross(axis,u);
  const face=(p,j)=>p.map((x,k)=>x+r*(u[k]*Math.cos(j*TAU/3)+v[k]*Math.sin(j*TAU/3)));
  for(let i=0;i<3;i++) quad(face(a,i),face(a,i+1),face(b,i+1),face(b,i),col);
}
function line(r,col,...points) {
  for(let i=1;i<points.length;i++) cord(points[i-1],points[i],r,col);
}

function halter(head,tie) {
  const nose=a=>head(.114*Math.cos(a),1.565,2.006+.147*Math.sin(a));
  for(let i=0;i<12;i++) cord(nose(i*TAU/12),nose((i+1)*TAU/12),.024,leather);
  for(const s of signs) {
    line(.022,leather,head(.109*s,1.565,2.006),head(.16*s,1.776,1.84),
      head(.144*s,1.925,1.681),head(0,2.091,1.651));
    line(.015,dark,head(.161*s,1.776,1.84),head(.132*s,1.684,1.682),head(0,1.648,1.659));
    ring(...head(.154*s,1.768,1.84),.029,.036,.025,brass,6);
  }
  const a=nose(1.5*Math.PI),[x,z]=world(tie,10.39),b=[x,innFloor(terrain)+.541,z];
  for(let j=0;j<9;j++) {
    const pt=t=>a.map((q,i)=>q+(b[i]-q)*t-(i===1?.92*t*(1-t):0));
    cord(pt(j/9),pt((j+1)/9),.016,hemp);
  }
  ring(...b,.038,.046,.031,hemp,7);
  line(.014,hemp,b,[x+.039,b[1]-.136,z],[x+.027,b[1]-.234,z-.045]);
}

function saddle(p) {
  // A faded saddle cloth, raised cantle, girth and a pair of hanging irons.
  for(const s of signs) {
    let prev;
    for(const [u,y] of [[0,1.581],[.19,1.502],[.318,1.36],[.354,1.184]]) {
      const row=[.175,.895].map(v=>p(u*s,y,v));
      if(prev) quad(...prev,row[1],row[0],0x5d4741);
      prev=row;
    }
    const edge=(v,y)=>p(.357*s,y,v);
    quad(edge(.175,1.205),edge(.895,1.205),edge(.895,1.228),edge(.175,1.228),0xc1ab7c);
    const pt=(u,y)=>p(u*s,y,.78);
    line(.04,leather,pt(.286,1.393),pt(.365,1.153),pt(.31,.905),pt(.19,.79),pt(0,.715));
    line(.017,dark,p(.25*s,1.488,.63),p(.377*s,1.293,.56),p(.375*s,.99,.586));
    line(.014,iron,p(.375*s,.99,.586),p(.377*s,.864,.493),
      p(.377*s,.864,.666),p(.375*s,.99,.586));
    const panel=(u,y,v)=>p(u*s,y,v);
    let last;
    for(const [v,y] of [[.22,1.692],[.327,1.603],[.644,1.59],[.782,1.673],[.877,1.589]]) {
      const row=[panel(0,y,v),panel(.195,y-.039,v),panel(.266,1.41,v)];
      if(last) for(let i=0;i<2;i++) quad(last[i],last[i+1],row[i+1],row[i],leather);
      if(!last) quad(...row,p(0,1.453,v),dark);
      last=row;
    }
  }
}

// The turf between the road and the rail survives in ragged tufts.
// Keep the churned earth low enough to leave the shoe walls visible.
function standing(at,rnd) {
  const point=(u,v,h)=>{
    const [x,z]=at(u,v);
    return [x,terrain(x,z)+h,z];
  };
  surface(5);
  for(const v of [0,1.04]) {
    const center=point(0,v,.014),rim=[];
    for(let j=0;j<34;j++) {
      const a=j*TAU/34,r=.51+.43*rnd();
      rim.push(point(r*Math.cos(a),v+r*Math.sin(a),.009));
    }
    for(let j=0;j<rim.length;j++) {
      const edge=tint(0x998650,.87+.21*rnd());
      tri(center,rim[j],rim[(j+1)%rim.length],0x6d5036,edge,edge);
    }
    for(const side of signs) {
      const x=side*(.22+rnd()*.16),a=rnd()-.5;
      const tip=(j,r)=>point(x+r*Math.sin(a+j*.48),v+r*Math.cos(a+j*.48),.02);
      for(let j=-4;j<5;j++) if(rnd()>.15)
        quad(tip(j,.102),tip(j+1,.102),tip(j+1,.07),tip(j,.07),0x523c2c);
    }
  }
  surface(0);
}

function tether({at,coat,scale,tie},i) {
  const y=terrain(...at(0,0)),slope=terrain(...at(0,1))-y;
  // Hooves follow the grade. The bedding in the loose boxes is 7 cm deep.
  function P(x,h,z) {
    const [u,v]=at(scale*x,scale*z);
    return [u,y+scale*(h-.073+z*slope),v];
  }
  function motion(joint,pt,head) {
    if(joint!==7 && joint!==3 && joint!==4) return surface(0);
    const root=joint===7?pt(0,1.47,-.25):head(0,2.008,1.717);
    surface(122+i*3+(joint===7?0:joint-2),Math.round((root[1]+11)*40));
  }
  horse({P,motion,tack:(pt,head)=>{
    halter(head,tie);
    if(!i) saddle(pt);
  }},coat,!!i,randomStream(i?9182:101));
  const rnd=randomStream(8921+i);
  standing(at,rnd);
  for(let j=0;j<55;j++) {
    const [x,z]=at((rnd()-.5)*1.66,rnd()*2.58-.46),h=terrain(x,z)+.024;
    const a=TAU*rnd(),r=.038+.131*rnd();
    tri([x,h,z],[x+.017,h,z+.009],[x+r*Math.sin(a),h+.008,z+r*Math.cos(a)],
      tint(0xb89353,.73+rnd()*.51));
  }
}

function joinery({at,a}) {
  const p=(u,h,v)=>{
    const [x,z]=at(u,v);
    return [x,terrain(x,z)+h,z];
  };
  return {p,b:(u,h,v,w,H,d,col)=>box(...p(u,h,v),w,H,d,col,a)};
}

function cart() {
  const {p,b}=joinery(delivery);
  b(0,.537,0,2.07,.155,.151,dark);
  for(let i=-3;i<=3;i++) b(i*.182,.717,0,.178,.071,2.47,tint(oak,1+.084*Math.sin(i*2)));
  for(const s of signs) {
    b(.474*s,.64,0,.103,.091,2.57,dark);
    for(const v of [-1.076,.014,1.04]) b(.67*s,.666,v,.091,.72,.088,dark);
    for(let j=0;j<3;j++) b(.661*s,.816+.18*j,0,.062,.135,2.45,tint(oak,.81+.11*j));
    const tip=p(.522*s,.033,3.345);
    line(.064,oak,p(.476*s,.694,1.18),tip);
    cord(p(.522*s,.069,3.238),tip,.068,iron);
    const pt=(a,r,u)=>p(s*u,.626+Math.sin(a)*r,Math.cos(a)*r);
    for(let j=0;j<24;j++) {
      const a=j*TAU/24,k=(j+1)*TAU/24;
      quad(pt(a,.63,.831),pt(k,.63,.831),pt(k,.63,.936),pt(a,.63,.936),iron);
      for(const u of [.831,.936])
        quad(pt(a,.618,u),pt(k,.618,u),pt(k,.551,u),pt(a,.551,u),oak);
      if(!(j%2)) cord(pt(a,.08,.884),pt(a,.581,.884),.038,ash);
    }
    b(.901*s,.529,0,.209,.183,.184,oak);
    b(1.039*s,.557,0,.034,.125,.109,iron);
  }
  for(let j=0;j<3;j++) b(0,.804+.182*j,-1.181,1.32,.138,.068,dark);
  // Iron-hooped casks, one taller than the rest, lashed against the side.
  for(const [x,z,r,h] of [[-.268,-.657,.324,.814],[.306,.46,.274,.653],[-.295,.22,.245,.59]]) {
    const hoop=(y,R,H,T,col)=>ring(...p(x,.788+h*y,z),r*R,h*H,r*T,col,12);
    hoop(0,.865,.47,1,oak);
    hoop(.47,1,.531,.866,0x996e46);
    for(const y of [.08,.29,.695,.884]) {
      const width=1.02-.26*Math.abs(.48-y);
      hoop(y,width,.041,width,iron);
    }
    hoop(1,.79,.01,.79,ash);
  }
  line(.021,hemp,p(-.67,1.32,-1.05),p(-.239,1.626,-.64),p(.03,1.455,.307),p(.678,1.29,1.041));
}

function farmTools() {
  const {p,b}=joinery(repair);
  // The plough is resting on its share. The mouldboard curls outwards
  // from the sole and the separate coulter lies just ahead of it.
  b(0,.472,.398,2.22,.113,.109,oak);
  b(-.374,.07,.4,.135,.465,.089,dark);
  b(.236,.02,.4,.056,.497,.081,iron);
  for(const s of signs)
    line(.057,ash,p(-.331,.214,.4),p(-1.166,.938,.407+s*.292),p(-1.517,1.061,.4+s*.328));
  cord(p(-1.076,.86,.124),p(-1.076,.86,.688),.035,oak);
  const tip=p(.129,.013,.374),heel=p(-.79,.01,.423),corner=p(-.52,.018,.85);
  tri(tip,heel,corner,iron);
  quad(tip,corner,p(-.696,.224,.783),p(.013,.187,.376),0x534b3c);
  quad(p(.013,.187,.376),p(-.696,.224,.783),p(-.804,.396,.674),p(-.113,.266,.37),0x766955);
  // A short section of spike-tooth harrow, teeth upwards for resetting.
  for(let i=-2;i<=2;i++) {
    b(i*.504,.077,-.496,.105,.087,.792,oak);
    for(let j=-1;j<=1;j++) {
      const x=i*.504+j*.02;
      cord(p(x,.143,-.496+j*.29),p(x-.036,.347,-.499+j*.29),.023,iron);
    }
  }
  for(const k of signs) b(0,.003,-.491+.25*k,2.175,.117,.107,dark);
}

export function addInnYard() {
  pair.forEach(tether);
  cart();
  farmTools();
}
