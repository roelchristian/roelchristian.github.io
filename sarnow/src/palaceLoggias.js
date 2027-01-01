// Garden additions share the two existing floor datums. Use the same
// column centres for the colonnade, its openings and the walk.
import {box,quad,tri,ring,surface} from './mesh.js';
import {register} from './exteriorDetail.js';
import {palette as C} from './palacePalette.js';
import {palaceFloor as Y} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {loggiaBounds,loggiaStair,loggiaPiers,loggiaPairs,ionicBays,outerBays,returnBays,balconyColumns,arcadePoint,arcadeBays,summerOctagon} from './loggiaPlan.js';

const {ivory,stone,plinth,ground}=C,deck=Y+storey,brass=0xb18843;

const {inner,outer,back,front,opening}=loggiaBounds;
const {axis}=loggiaStair;
const span=outer-inner,midway=(back+front)/2,left=axis-opening/2,right=axis+opening/2;
const bronze=0x645342,porphyry=0x874f41,verde=0x47645e;
function pier(x,z,interior=false){
  box(x,Y,z,1.02,3.06,1.02,stone);
  box(x,Y,z,1.15,.29,1.15,ivory);
  box(x,Y+2.88,z,1.19,.18,1.19,ivory);
  if(interior)box(x,Y+3.06,z,.75,1.56,.75,stone);
  register([x,Y+1.5,z],2,()=>{
    surface(16);
    box(x,Y+.29,z,1.09,.09,1.09,plinth);
    box(x,Y+2.76,z,1.10,.12,1.10,stone);

    for(let i=0;i<7;i++) box(x,Y+.39+i*.337,z,1.068,.312,1.068,i%2?stone:ivory);
  });
}
function column(x,z,along){
  box(x,Y,z,.64,.17,.64,stone);
  ring(x,Y+.17,z,.32,.15,.24,ivory,8,1,false);
  ring(x,Y+.32,z,.24,2.39,.193,ivory,10,1,false);
  ring(x,Y+2.71,z,.193,.19,.33,stone,8,1,false);
  box(x,Y+2.90,z,.73,.16,.72,ivory);
  register([x,Y+1.5,z],1.6,()=>{
    surface(16);
    // Narrow shadow cuts between the fillets of the tapered shaft.
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,b=a+Math.PI/5;
      const at=(t,y,r)=>[x+r*((1-t)*Math.cos(a)+t*Math.cos(b)),Y+y,z+r*((1-t)*Math.sin(a)+t*Math.sin(b))];
      for(const t of [.25,.75])quad(at(t-.08,.39,.243),at(t+.08,.39,.243),at(t+.08,2.65,.199),at(t-.08,2.65,.199),0xbfb39d);
    }
    for(const [h,r] of [[.285,.275],[2.65,.216]])ring(x,Y+h,z,r,.042,r,stone,10,1,false);
  });
  for(const side of [-1,1]){
    const v=.22*side;
    // Horizontal volutes, with the scrolls facing the terrace.
    function bead(t,a,r){
      const u=v+r*Math.cos(a);
      return [x+(along?t:u),Y+2.82+r*Math.sin(a),z+(along?u:t)];
    }
    register(bead(0,0,0),.52,()=>{
      surface(16);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3,b=a+Math.PI/3;
        quad(bead(-.32,a,.126),bead(.32,a,.126),bead(.32,b,.126),bead(-.32,b,.126),ivory);
        for(const t of [-.32,.32])tri(bead(t,a,.126),bead(t,b,.126),bead(t,0,0),stone);
      }
      for(const t of [-.323,.323])for(let j=0;j<19;j++){
        const a=j*.49,b=a+.49,r=.12-j*.005;
        quad(bead(t,a,r),bead(t,b,r-.005),bead(t,b,r-.023),bead(t,a,r-.018),plinth);
      }
    });
  }
}
// Build through arches, including both spandrels and the soffit. The
// larger centre arch spans the landing at the head of the garden stair.
function arch(x,z,w,along,curve){
  const r=w/2-.42,h=Math.min(1.46,r*.84);
  const pt=curve??((u,v,t)=>[x+(along?t:u),Y+v,z+(along?u:t)]);
  const path=(a,t,d=0)=>pt((r+d)*Math.cos(a),3.06+(h+d)*Math.sin(a),t);
  const segments=w>6?12:w>4?8:6;
  for(let i=0;i<segments;i++){
    const a=i*Math.PI/segments,b=(i+1)*Math.PI/segments;
    quad(path(a,-.34),path(a,.34),path(b,.34),path(b,-.34),stone);
    for(const t of [-.34,.34]){
      quad(path(a,t),path(b,t),pt(r*Math.cos(b),4.94,t),pt(r*Math.cos(a),4.94,t),ground);
    }
  }
  for(const s of [-1,1]){
    // Adjacent spandrels meet over the capital. Only their faces show.
    const a=s*r,b=s*(r+.42);
    for(const t of [-.34,.34])quad(pt(a,3.06,t),pt(b,3.06,t),pt(b,4.94,t),pt(a,4.94,t),ground);
  }
  // Projecting wedge and a second, narrower order outside the arch ring.
  for(const t of [-.405,.405]){
    quad(pt(-.13,3+h,t),pt(.13,3+h,t),pt(.22,3.40+h,t),pt(-.22,3.40+h,t),ivory);
  }
  for(const side of [-1,1])
    quad(pt(side*.13,3+h,-.405),pt(side*.13,3+h,.405),pt(side*.22,3.40+h,.405),pt(side*.22,3.40+h,-.405),stone);
  register(pt(0,3.9,0),w/2+.7,()=>{
    surface(16);
    for(const t of [-.37,.37])for(let i=0;i<segments;i++){
      const a=i*Math.PI/segments,b=(i+1)*Math.PI/segments;
      const edge=t*.946;
      quad(path(a,edge),path(b,edge),path(b,edge,.18),path(a,edge,.18),i%2?ivory:stone);
      quad(path(a,t,.18),path(b,t,.18),path(b,t,.215),path(a,t,.215),plinth);
      quad(path(a,t,.215),path(b,t,.215),path(b,t,.28),path(a,t,.28),ivory);
    }
  });
}

function urn(x,z){
  box(x,deck,z,.55,1.27,.55,stone);
  box(x,deck+1.22,z,.65,.1,.65,ivory);
  register([x,deck+1.7,z],.58,()=>{
    surface(16);
    for(const [y,r,h,t] of [[1.32,.2,.22,.11],[1.54,.11,.22,.32],[1.76,.32,.19,.21],[1.95,.23,.18,.025]])
      ring(x,deck+y,z,r,h,t,ivory,6,1,false);
  });
}

function rail(x,z,u,v,y){
  const dx=u-x,dz=v-z,len=Math.abs(dx+dz),n=Math.ceil(len/.495);
  for(const [h,w,d,c] of [[0,.32,.19,stone],[.98,.39,.14,ivory]])
    box((x+u)/2,y+h,(z+v)/2,dx?len:w,d,dz?len:w,c);
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,a=x+t*dx,b=z+t*dz;
    // The slim turnings are read in silhouette from both directions.
    for(const side of [-1,1]){
      const at=(w,h)=>[a+w,y+h,b+w*side];
      quad(at(-.115,.19),at(.115,.19),at(.051,.46),at(-.051,.46),stone);
      quad(at(-.051,.46),at(.051,.46),at(.115,.98),at(-.115,.98),ivory);
    }
  }
}
function stair(sign){
  const {axis,half,steps,top,foot,lower}=loggiaStair;
  const x=sign*axis,run=(foot-top)/steps,rise=(Y-lower)/steps;
  for(let j=0;j<steps;j++){
    const z=top+(j+.5)*run,y=Y-(j+.5)*rise;
    // Tread, riser and exposed cheeks only. Adjacent steps share edges.
    const p=(side,h,t)=>[x+side*half,h,z+run*t];
    quad(p(-1,y,-.5),p(1,y,-.5),p(1,y,.5),p(-1,y,.5),ivory);
    const base=j===steps-1?19.88:y-rise;
    quad(p(-1,y,.5),p(1,y,.5),p(1,base,.5),p(-1,base,.5),stone);
    for(const s of [-1,1])quad(p(s,19.88,-.5),p(s,19.88,.5),p(s,y,.5),p(s,y,-.5),stone);
    if(!j)quad(p(-1,y,-.5),p(1,y,-.5),p(1,Y,-.5),p(-1,Y,-.5),stone);
    for(const side of [-1,1]){
      const a=x+side*half;
      if(j%5===0)box(a,y,z,.49,1.07,.49,stone);
      else box(a,y,z,.32,.88,.135,stone);
    }
  }
  for(const side of [-1,1]){
    const a=x+side*half;
    for(const h of [.1,.91]){
      const p=(t,w,d)=>[a+w,Y+h+d+(lower-Y)*t,top+(foot-top)*t];
      for(const s of [-1,1])quad(p(0,s*.22,0),p(1,s*.22,0),p(1,s*.22,.12),p(0,s*.22,.12),stone);
      quad(p(0,-.22,.12),p(1,-.22,.12),p(1,.22,.12),p(0,.22,.12),ivory);
    }
  }
}

function pavement(sign,y){
  surface(16);
  const p=(x,z)=>[sign*x,y+.014,z];
  const line=(a,b,c,d,col)=>quad(p(a,b),p(c,b),p(c,d),p(a,d),col);
  const dye=sign<0?verde:porphyry;
  for(const [inset,width,col] of [[0,.105,dye],[.18,.038,plinth]]) {
    const l=inner+1.38+inset,r=outer-1.38-inset,n=back+1.48+inset,f=front-1.48-inset;
    for(const x of [l,r-width])line(x,n,x+width,f,col);
    for(const z of [n,f-width])line(l+width,z,r-width,z+width,col);
  }
  const point=(a,r)=>p(axis+r*Math.cos(a),midway+r*Math.sin(a));
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,b=a+Math.PI/8;
    quad(point(a,1.95),point(b,1.95),point(b,2.1),point(a,2.1),dye);
    const t=point(a,i%2?1.38:1.88);
    tri(p(axis,midway),point(a-Math.PI/16,.63),t,dye);
    tri(p(axis,midway),t,point(a+Math.PI/16,.63),ivory);
  }
  register([axis*sign,y,midway],14,()=>{
    surface(16);
    for(let j=0;j<2;j++)for(let i=0;i<12;i++){
      const x=j?outer-1.82:inner+1.82,z=back+2+i*1.42;
      quad(p(x-.132,z),p(x,z-.132),p(x+.132,z),p(x,z+.132),dye);
    }
  });
}
function ceiling(sign){
  surface(16);
  const blue=0x657e87;
  // The beam runs on the axes of the two intermediate masonry piers.
  for(const u of [left-.52,right+.52])
    box(sign*u,Y+4.56,midway,.54,.36,front-back,stone);
  for(const z of [44.3,53.7])box(sign*axis,Y+4.57,z,span,.35,.49,ivory);
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const u=inner+(i+.5)*span/5,r=span/10;
    const x=sign*u,z=back+(j+.5)*5;
    const panel=(w,d,h,c)=>quad([x-w,Y+h,z-d],[x+w,Y+h,z-d],[x+w,Y+h,z+d],[x-w,Y+h,z+d],c);
    panel(r-.06,1.395,4.909,stone);
    panel(r-.155,1.29,4.896,ivory);
    register([x,Y+4.79,z],r+1,()=>{
      surface(16);
      box(x,Y+4.79,z,2*r-.48,.11,2.42,blue);
      box(x,Y+4.78,z,2*r-.60,.014,2.30,0xe3dfc8);
      ring(x,Y+4.71,z,.27,.07,.39,brass,12);
      ring(x,Y+4.67,z,.145,.04,.23,ivory,8);
    });
    if(i===2 && (j===0||j===3)){
      // Suspended hexagonal lanterns over the unobstructed centre walk.
      ring(x,Y+4.02,z,.022,.89,.022,bronze,5,1,false);
      ring(x,Y+4.01,z,.28,.22,.038,bronze,6);
      ring(x,Y+3.53,z,.19,.48,.265,0xe5ce93,6,1,false);
      ring(x,Y+3.39,z,.045,.14,.213,bronze,6);
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3;
        const at=(v,r,h)=>[x+r*Math.cos(a+v),Y+h,z+r*Math.sin(a+v)];
        quad(at(-.07,.2,3.53),at(.07,.2,3.53),at(.07,.273,4.01),at(-.07,.273,4.01),bronze);
      }
    }
  }
}
function coping(x,z,w,d) {
  surface(16);
  box(x,Y+4.92,z,w,.39,d,ivory);
  box(x,Y+4.95,z,w+.15,.077,d+.15,plinth);
  box(x,Y+5.18,z,w+.28,.105,d+.28,stone);
  surface(14);
  box(x,deck-.07,z,w+.08,.07,d+.08,stone);
  surface(16);
}

// Narrow columned balconies keep the original French doors and leave the
// lake promenade open beneath them.
function balcony(sign) {
  surface(16);
  const x=55*sign;
  for(const u of balconyColumns) {
    const a=u*sign,z=6.17;
    box(a,Y,z,.59,.33,.59,stone);
    ring(a,Y+.33,z,.274,.2,.21,ivory,8,1,false);
    ring(a,Y+.53,z,.21,4.05,.169,ivory,8,1,false);
    ring(a,Y+4.58,z,.17,.27,.33,stone,8,1,false);
    box(a,Y+4.85,z,.66,.15,.66,ivory);
  }
  box(x,deck-.38,4.25,13,.38,4.5,stone);
  box(x,deck-.29,4.25,13.12,.085,4.69,ivory);
  rail(sign*48.7,6.25,sign*61.3,6.25,deck);
  for(const u of [48.7,61.3])rail(sign*u,2.14,sign*u,6.25,deck);
}

// Seven arches follow a quadratic centreline, flattened towards the
// octagon. Build the two decks and substructure from the survey edges.
function arcade(sign){
  const P=(u,h,r)=>{
    const [x,z]=arcadePoint(u,r);
    return [sign*x,Y+h,z];
  };
  const count=arcadeBays*3;
  for(let j=0;j<count;j++) {
    const a=j/count,b=(j+1)/count;
    surface(14);
    for(const h of [0,4.94,storey])quad(P(a,h,-1),P(a,h,1),P(b,h,1),P(b,h,-1),h===4.94?ivory:stone);
    for(const side of [-1,1]){
      surface(13);
      quad(P(a,-3.8,side),P(b,-3.8,side),P(b,0,side),P(a,0,side),plinth);
      surface(16);
      quad(P(a,4.94,side),P(b,4.94,side),P(b,storey,side),P(a,storey,side),ivory);
      // Continuous coping with a solid foot and open balusters.
      for(const y of [0,storey]) {
        for(const [h,t,c] of [[0,.18,stone],[.88,.15,ivory]]){
          const l=side,r=.93*side;
          for(const s of [l,r])quad(P(a,y+h,s),P(b,y+h,s),P(b,y+h+t,s),P(a,y+h+t,s),c);
          quad(P(a,y+h+t,l),P(a,y+h+t,r),P(b,y+h+t,r),P(b,y+h+t,l),c);
        }
        for(let k=0;k<3;k++){
          const u=a+(b-a)*(k+.5)/3,s=.966*side;
          quad(P(u-.0035,y+.18,s),P(u+.0035,y+.18,s),P(u+.002,y+.88,s),P(u-.002,y+.88,s),stone);
        }
      }
    }
  }
  for(const side of [-1,1])for(let j=0;j<arcadeBays;j++) {
    const a=j/arcadeBays,b=(j+1)/arcadeBays;
    const [x,z]=arcadePoint(a,side),[u,v]=arcadePoint(b,side),len=Math.hypot(u-x,v-z);
    const pt=(d,h,t)=>{
      const f=a+(b-a)*(.5+d/len),[s,r]=arcadePoint(f,side);
      return [sign*(s-t*(v-z)/len),Y+h,r+t*(u-x)/len];
    };
    arch(0,0,len,false,pt);
    box(u*sign,Y,v,.78,4.94,.78,stone);
    box(u*sign,Y+2.84,v,.96,.22,.96,ivory);
    box(u*sign,deck,v,.56,1.13,.56,stone);
    box(u*sign,deck+1.13,v,.67,.095,.67,ivory);
  }
}
// Octagonal salons remain closed. The glazed leaves and the high roof
// belong to the exterior shell. Each flat is eight metres off the centre.
function summerHouse(sign) {
  for(let i=0;i<8;i++){
    const [x,z]=summerOctagon[i],[u,v]=summerOctagon[(i+1)%8];
    const P=(f,h,r=0)=>{
      const k=1+r/8;
      return [sign*(140+k*(x+(u-x)*f-140)),Y+h,64+k*(z+(v-z)*f-64)];
    };
    const panel=(l,t,b,h,r,c)=>quad(P(l,t,r),P(b,t,r),P(b,h,r),P(l,h,r),c);
    surface(13);panel(0,-4,1,.05,0,plinth);
    surface(12);panel(0,.05,1,8.3,0,C.plaster);
    surface(16);
    for(const [l,h,c] of [[.03,.41,stone],[7.7,8.02,stone],[8.02,8.39,ivory]]) {
      panel(0,l,1,h,.18,c);
      for(const y of [l,h])quad(P(0,y),P(1,y),P(1,y,.18),P(0,y,.18),c);
    }
    for(const l of [0,.91])panel(l,.43,l+.09,7.7,.055,ivory);
    const atArcade=i===3;
    for(const [base,top] of atArcade?[[.06,3.42],[storey,7.63]]:[[.64,6.72]]){
      panel(.235,base,.765,top,.079,ivory);
      surface(15,121);panel(.29,base+.06,.71,top-.26,.094,C.glass);
      surface(16);
      for(const l of [.39,.495,.6])panel(l,base+.07,l+.01,top-.25,.108,C.frame);
      for(let h=base+.98;h<top-.28;h+=.98)panel(.29,h,.71,h+.058,.11,C.frame);
      panel(.21,top,.79,top+.13,.145,stone);
    }
    surface(11);
    quad(P(0,8.39,.18),P(1,8.39,.18),P(1,12.68,-4.37),P(0,12.68,-4.37),C.slate);
    tri(P(0,12.68,-4.37),P(1,12.68,-4.37),[140*sign,Y+13.61,64],C.slate);
    register(P(.5,3.4),5,()=>{
      surface(16);
      for(const l of [.017,.926])panel(l,.44,l+.055,7.54,.078,stone);
      for(const t of [.48,7.44])panel(.005,t,.995,t+.108,.112,ivory);
    });
  }
  surface(16);
  ring(sign*140,Y+13.55,64,.22,1.23,.052,brass,8);
  ring(sign*140,Y+14.54,64,.19,.29,.025,brass,8);
}

export function buildLoggias(){
  for(const sign of [-1,1]){
    balcony(sign);
    const x=sign*axis;
    surface(13);box(x,19.4,midway,span,Y-19.4,front-back,plinth);
    surface(14);box(x,Y,midway,span,.008,front-back,stone);
    surface(16);
    for(const [a,z] of loggiaPiers)pier(a*sign,z,z===44.3 || z===53.7);
    for(const [a,z,along] of loggiaPairs)for(const off of [-.37,.37])
      column((a+(along?0:off))*sign,z+(along?off:0),along);
    for(const [u,list] of [[inner+.56,ionicBays],[outer-.56,outerBays]]){
      for(let i=1;i<list.length;i++)arch(u*sign,(list[i]+list[i-1])/2,list[i]-list[i-1],true);
    }
    arch(x,front-.56,opening+1.04,false);
    coping(x,midway,span,front-back);
    for(const [a,b] of returnBays) {
      const centre=(a+b)/2;
      for(const u of [a,b]){
        arch(sign*(u+centre)/2,front-.56,(b-a)/2,false);
        urn(u*sign,front-.30);
      }
      rail(a*sign,front-.3,b*sign,front-.3,Y);
    }
    rail(sign*(inner+.3),front-.3,sign*(outer-.3),front-.3,deck);
    rail(sign*(inner+.3),back+.3,sign*(inner+.3),front-.3,deck);
    for(const y of [Y,deck]){
      for(const [l,r] of [[back+.3,42.6],[55.4,front-.3]])rail(sign*(outer-.3),l,sign*(outer-.3),r,y);
      for(const [l,r] of [[inner+.3,90],[112,outer-.3]])rail(sign*l,back+.3,sign*r,back+.3,y);
      pavement(sign,y);
    }
    stair(sign);
    ceiling(sign);
    arcade(sign);
    summerHouse(sign);
  }
  surface(0);
}
