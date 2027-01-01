// Garden additions share the two existing floor datums. Use the same
// column centres for the colonnade, its openings and the walk.
import {box,quad,tri,ring,surface} from './mesh.js';
import {register} from './exteriorDetail.js';
import {palette as C} from './palacePalette.js';
import {palaceFloor as Y} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {loggiaBounds,loggiaStair,loggiaPiers,loggiaPairs,ionicBays,outerBays,returnBays,loggiaTables,loggiaTubs,loggiaBenches} from './loggiaPlan.js';

const {ivory,stone,plinth,ground}=C,deck=Y+storey,brass=0xb18843;

const {inner,outer,back,front,recess,opening}=loggiaBounds;
const {axis,top}=loggiaStair;
const span=outer-inner,midway=ionicBays[2],left=axis-opening/2,right=axis+opening/2;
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
function arch(x,z,w,along){
  const r=w/2-.42,h=Math.min(1.46,r*.84);
  const pt=(u,v,t)=>[x+(along?t:u),Y+v,z+(along?u:t)];
  const path=(a,t,d=0)=>pt((r+d)*Math.cos(a),3.06+(h+d)*Math.sin(a),t);
  const segments=w>6?12:8;
  for(let i=0;i<segments;i++){
    const a=i*Math.PI/segments,b=(i+1)*Math.PI/segments;
    quad(path(a,-.34),path(a,.34),path(b,.34),path(b,-.34),stone);
    for(const t of [-.34,.34]){
      quad(path(a,t),path(b,t),pt(r*Math.cos(b),4.94,t),pt(r*Math.cos(a),4.94,t),ground);
      const edge=t*1.025;
      quad(path(a,edge),path(b,edge),path(b,edge,.18),path(a,edge,.18),i%2?ivory:stone);
    }
  }
  for(const s of [-1,1])box(...pt(s*(r+.21),3.06,0),along?.68:.42,1.88,along?.42:.68,ground);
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
      quad(path(a,t,.18),path(b,t,.18),path(b,t,.215),path(a,t,.215),plinth);
      quad(path(a,t,.215),path(b,t,.215),path(b,t,.28),path(a,t,.28),ivory);
    }
  });
}

function urn(x,z){
  box(x,deck,z,.55,1.27,.55,stone);
  box(x,deck+1.22,z,.65,.1,.65,ivory);
  for(const [y,r,h,t] of [[1.32,.2,.22,.11],[1.54,.11,.22,.32],[1.76,.32,.19,.21],[1.95,.23,.18,.025]])
    ring(x,deck+y,z,r,h,t,ivory,6,1,false);
}

function rail(x,z,u,v,y){
  const dx=u-x,dz=v-z,len=Math.abs(dx+dz),n=Math.ceil(len/.495);
  for(const [h,w,d,c] of [[0,.32,.19,stone],[.98,.39,.14,ivory]])
    box((x+u)/2,y+h,(z+v)/2,dx?len:w,d,dz?len:w,c);
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,a=x+t*dx,b=z+t*dz;
    // A closed triangular turning uses twelve faces, with one arris
    // turned towards the walk and its broad side towards the garden.
    const corners=[[0,1],[-.96,-.65],[.96,-.65]];
    const at=(j,w,h)=>{
      const [u,v]=corners[j%3];
      return [a+w*(dx?u:v),y+h,b+w*(dx?v:u)];
    };
    for(let j=0;j<3;j++){
      quad(at(j,.15,.19),at(j+1,.15,.19),at(j+1,.066,.46),at(j,.066,.46),stone);
      quad(at(j,.066,.46),at(j+1,.066,.46),at(j+1,.15,.98),at(j,.15,.98),ivory);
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

function table(x,y,z,c){
  surface(0);
  ring(x,y,z,.38,.13,.15,C.iron,6);
  ring(x,y+.13,z,.09,.6,.065,C.iron,6,1,false);
  surface(16);
  ring(x,y+.73,z,.89,.076,.89,stone,10);
  for(const s of [-1,1]){
    const a=x+s*1.35;
    surface(0);
    box(a,y+.425,z,.57,.105,.62,c);
    box(a+s*.27,y+.48,z,.058,.535,.585,c);
    for(const t of [-1,1]){
      surface(17);
      box(a+s*.24,y,z+t*.24,.07,1.04,.07,C.oak);
      box(a-s*.24,y,z+t*.24,.07,.46,.07,C.oak);
    }
  }
  register([x,y+.7,z],2.2,()=>{
    surface(16);
    ring(x,y+.806,z,.14,.27,.185,ivory,9);
    ring(x,y+1.076,z,.19,.09,.039,brass,8);
    box(x,y+.807,z+.37,.36,.022,.25,0x6a4835);
    box(x,y+.83,z+.37,.327,.014,.22,0xd7bd93);
    box(x,y+.843,z+.37,.36,.016,.25,0x45645c);
    for(const s of [-1,1]){
      const a=x+s*.61;
      ring(a,y+.806,z,.15,.024,.158,ivory,10);
      ring(a,y+.83,z,.062,.09,.084,ivory,9);
      ring(a,y+.92,z,.069,.006,.069,0x6f4737,9);
      box(x+s*1.665,y+.96,z,.04,.047,.581,brass);
    }
  });
}
// Sheltered oak seats and a lighter painted terrace pattern. Long
// axes parallel the arcade, clear of door and stair approaches.
function bench(x,y,z,sign,upper){
  const w=.68,d=1.94,wood=upper?0x58736c:C.oak,metal=upper?0x394941:0x74513c;
  const rear=x-sign*.28;
  surface(0);
  for(const a of [-1,1]){
    const v=z+a*(d/2-.16);
    for(const b of [-1,1])box(x+b*.26,y,v,.067,.43,.07,metal);
    box(rear,y+.42,v,.064,.58,.074,metal);

  }
  box(x,y+.43,z,.61,.058,d,wood);
  box(rear,y+.64,z,.065,.348,d,wood);
  if(!upper){
    box(x+sign*.045,y+.49,z,.44,.072,d-.24,sign<0?0x526b65:0x936054);
    box(x-sign*.192,y+.56,z,.09,.36,d-.24,sign<0?0x526b65:0x936054);
  }
  register([x,y+.5,z],1.25,()=>{
    surface(0);
    for(const a of [-1,1])box(x,y+.66,z+a*(d/2-.085),w,.058,.089,wood);
    surface(18);
    for(let i=0;i<4;i++)box(x+(i-1.5)*.125,y+.489,z,.009,.008,d,metal);
    for(let i=0;i<2;i++)box(rear+sign*.04,y+.744+i*.128,z,.012,.014,d,metal);
    for(const a of [-1,1])ring(x+sign*.22,y+.72,z+a*(d/2-.085),.035,.044,.035,brass,6);
    if(!upper){
      surface(0);
      box(x+sign*.05,y+.568,z-.53,.33,.056,.37,0xe2c8a7);
      for(let i=0;i<3;i++)box(x+sign*.05,y+.625,z-.64+i*.083,.34,.008,.02,0x8c5145);
    }
  });
}
function tub(x,y,z){
  surface(0);
  ring(x,y,z,.34,.74,.47,0xad6641,8,1,false);
  ring(x,y+.66,z,.5,.115,.5,plinth,8);
  ring(x,y+.73,z,.055,1.1,.043,C.oak,5,1,false);
  ring(x,y+1.32,z,.26,.53,.68,0x597140,8,1,false);
  ring(x,y+1.85,z,.68,.58,.19,0x67874a,8);
  register([x,y+1.8,z],1,()=>{
    surface(16);
    for(let i=0;i<10;i++){
      const a=i*2.39,r=.62-.11*Math.sin(i);
      ring(x+r*Math.cos(a),y+1.78+.21*Math.sin(i),z+r*Math.sin(a),.071,.1,.052,0xdc9338,5);
    }
  });
}
// The same border returns along the stair recess on the upper terrace.
// Keep the field flat. A single inlaid compass lies on the stair axis.
function pavement(sign,y){
  surface(16);
  const p=(x,z)=>[sign*x,y+.014,z];
  const line=(a,b,c,d,col)=>quad(p(a,b),p(c,b),p(c,d),p(a,d),col);
  const dye=sign<0?verde:porphyry;
  for(const [inset,width,col] of [[0,.105,dye],[.18,.038,plinth]]) {
    const l=inner+1.38+inset,r=outer-1.38-inset,n=3.48+inset,f=15.62-inset;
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
      const x=j?outer-1.82:inner+1.82,z=4.07+i;
      quad(p(x-.132,z),p(x,z-.132),p(x+.132,z),p(x,z+.132),dye);
    }
  });
}
function ceiling(sign){
  surface(16);
  const blue=0x657e87;
  // The beam runs on the axes of the two intermediate masonry piers.
  for(const u of [left-.52,right+.52])
    box(sign*u,Y+4.56,midway,.54,.36,recess-back,stone);
  box(sign*axis,Y+4.57,midway,span,.35,.49,ivory);
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const u=[46.44,49.62,axis,62.38,65.56][i],r=i===2?3.94:1.54;
    const x=sign*u,z=(ionicBays[j]+ionicBays[j+1])/2;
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

export function buildLoggias(){
  for(const sign of [-1,1]){
    const x=sign*axis;
    // Existing flags stop at |x|=62 and z=10.09. Build solid returns
    // either side of the stair without a second face over those flags.
    const slab=(a,b,n,f,y,h,c)=>box(sign*(a+b)/2,y,(n+f)/2,b-a,h,f-n,c);
    surface(13);
    slab(62,outer,back,10.09,19.84,Y-19.84,plinth);
    slab(inner,outer,10.09,recess,19.84,Y-19.84,plinth);
    slab(left,right,recess,top,19.84,Y-19.84,plinth);
    surface(14);
    slab(inner,outer,back,recess,Y+.001,.007,stone);
    slab(left,right,recess,top,Y+.001,.007,stone);
    surface(16);
    for(const [a,z] of loggiaPiers)pier(a*sign,z,z===midway);
    for(const [a,z,along] of loggiaPairs)for(const off of [-.37,.37])
      column((a+(along?0:off))*sign,z+(along?off:0),along);
    const side=(u,list)=>{
      for(let i=1;i<list.length;i++) arch(u*sign,(list[i]+list[i-1])/2,list[i]-list[i-1],true);
    };
    side(inner+.56,ionicBays);
    side(outer-.56,outerBays);
    arch(x,recess-.54,opening+1.04,false);
    coping(x,(back+recess)/2,span,recess-back);
    for(const [a,b] of returnBays) {
      const end=a<axis?left:right,centre=(a+b)/2;
      const l=a<axis?inner:right,r=a<axis?left:outer;
      surface(13);
      slab(l,r,recess,front,19.84,Y-19.84,plinth);
      surface(14);
      slab(l,r,recess,front,Y+.001,.007,stone);
      coping(sign*(l+r)/2,(recess+front)/2,r-l,front-recess);
      for(const u of [a,b]) {
        arch(sign*(u+centre)/2,front-.55,(b-a)/2,false);
        side(u,[recess-.54,front-.55]);
        urn(u*sign,front-.30);
      }
      for(const y of [Y,deck]) {
        rail(a*sign,front-.30,b*sign,front-.30,y);
        rail(end*sign,recess-.28,end*sign,front-.30,y);
      }
    }
    for(const u of [inner+.3,outer-.3]){
      rail(sign*u,back+.3,sign*u,front-.3,deck);
      rail(sign*u,u<axis?9.8:6.6,sign*u,front-.3,Y);
      urn(sign*u,midway);
    }
    for(const y of [Y,deck])rail(62*sign,back+.3,(outer-.3)*sign,back+.3,y);
    rail((inner+.3)*sign,back+.3,48*sign,back+.3,deck);
    rail(left*sign,recess-.28,right*sign,recess-.28,deck);
    stair(sign);
    ceiling(sign);
    for(const y of [Y,deck]){
      pavement(sign,y);
      for(const [u,z] of loggiaTables)table(u*sign,y+.008,z,sign>0?0x934e41:0x47625d);
      for(const [u,z] of loggiaTubs)tub(u*sign,y+.008,z);
      for(const [u,z] of loggiaBenches)bench(u*sign,y+.008,z,(u<loggiaStair.axis?1:-1)*sign,y===deck);
    }
  }
  surface(0);
}
