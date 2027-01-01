import {box,ring,quad,tri,tint,TAU,randomStream,surface} from './mesh.js';
import {terrain,trees} from './estate.js';
import {palaceFloor as floor} from './palaceThresholds.js';
import {estateTree} from './estateTrees.js';
import {loggiaPlantingClear} from './loggiaPlan.js';
import {boxSprig,foldedLeaf} from './botany.js';
const {sin,cos}=Math;
const iron=0x324d45,paint=0x648070,edge=0xae9158;

// Painted slats on a light folding frame. The sets go into store at the
// same time as the citrus tubs. Their ground clearances follow that calendar.
function chair(x,z,a) {
  const p=(u,v,h)=>[x+u*cos(a)-v*sin(a),floor+h,z+u*sin(a)+v*cos(a)];
  const strap=(u,v,h,b,k,w)=>{
    const t=(v,h,s)=>p(u+s*w,v,h);
    quad(t(v,h,-1),t(v,h,1),t(b,k,1),t(b,k,-1),iron);
    quad(p(u,v-.014,h),p(u,v+.014,h),p(u,b+.014,k),p(u,b-.014,k),iron);
  };
  for(const sign of [-1,1]){
    const u=.218*sign;
    strap(u,-.237,.012,.206,.46,.018);
    strap(u,.228,.012,-.197,.458,.018);
    strap(u,-.197,.446,-.322,.938,.017);
    for(const v of [-.237,.228]) ring(...p(u,v,0),.039,.022,.026,iron,6);
    box(...p(u+.019*sign,0,.22),.019,.029,.03,edge,a);
  }
  for(let j=-2;j<=2;j++)
    box(...p(0,.089*j,.454),.51,.025,.078,tint(paint,1+.032*j),a);
  for(let j=0;j<3;j++)
    box(...p(0,-.255-.026*j,.658+.101*j),.505,.076,.028,tint(paint,1+.055*j),a);
  trees.push([x,z,.56,true]);
}

function teaTable(x,z){
  for(const [h,b,r,t,c] of [[0,.043,.29,.235,iron],[.04,.084,.155,.067,paint],
    [.119,.50,.055,.039,iron],[.60,.073,.046,.173,paint],[.668,.043,.438,.44,iron],
    [.71,.019,.446,.446,edge],[.729,.022,.431,.433,0xede3c9]])
    ring(x,floor+h,z,r,b,t,c,18);
  trees.push([x,z,.68,true]);
}

// Deep green cones retired from the garden walk, clipped with a slight
// shoulder at the base. The dense evergreen stays in place over winter.
export function cone(x,z,h,r) {
  if(!loggiaPlantingClear(x,z,r*1.15))return;
  const y=terrain(x,z),rnd=randomStream(Math.round(x*296+z*78));
  surface(36);
  ring(x,y-.19,z,r,.23,r,0x4d3d2c,12);
  surface(39);
  ring(x,y,z,.095,.35,.073,0x514236,7);
  surface(34);
  let prev;
  for(const [height,width] of [[.08,.64],[.16,1],[.39,.93],[.82,.39],[1,.085]]){
    const row=Array.from({length:13},(_,i)=>{
      const t=TAU*i/13,b=r*width*(.92+.14*rnd());
      return [x+cos(t)*b,y+h*height+.064*rnd(),z+sin(t)*b];
    });
    if(prev) for(let i=0;i<row.length;i++) {
      const j=(i+1)%row.length;
      quad(prev[i],prev[j],row[j],row[i],tint(0x315439,.69+.36*height+.24*rnd()));
      if(i%2 && height<1) boxSprig(...row[i],1.52);
      if(height===1) tri(row[i],row[j],[x,y+h+.092,z],0x4b6941);
    }
    prev=row;
  }
  trees.push([x,z,r+.19,'fixture']);
}

function bay(x,z){
  const rand=randomStream(Math.round(x*125+z*461));
  surface(102);
  for(const [h,b,r,t,c] of [[0,.084,.34,.34,iron],[.079,.56,.315,.411,paint],
    [.247,.036,.351,.363,iron],[.58,.051,.412,.423,iron],[.632,.018,.395,.397,0x46382b],
    [.64,.93,.045,.032,0x6d5540]]) ring(x,floor+h,z,r,b,t,c,12);
  // Tapered staves darken towards the damp foot of the tub.
  for(let i=0;i<12;i++) {
    const p=(j,h)=>[x+cos(j*TAU/12)*(.318+.172*h),floor+.079+h,z+sin(j*TAU/12)*(.318+.172*h)];
    const c=tint(paint,.87+.21*rand());
    const a=p(i+.019,0),b=p(i+.981,0),d=p(i+.019,.548),e=p(i+.981,.548);
    tri(a,b,d,tint(c,.64),tint(c,.69),c);
    tri(d,b,e,c,tint(c,.69),c);
  }
  // A bay trained as a standard. Forks radiate from the head, with
  // a dark inner ball visible between the lighter outer sprays.
  const core=[x,floor+1.55,z],phase=rand()*TAU;
  let last;
  for(let j=-2;j<=2;j++){
    const ring=Array.from({length:9},(_,i)=>{
      const a=phase+i*TAU/9,span=.345*cos(j*.7)*(.91+.15*rand());
      return [x+span*cos(a),core[1]+.33*sin(j*.7),z+span*sin(a)];
    });
    if(last) for(let i=0;i<9;i++){
      const k=(i+1)%9;
      quad(last[i],last[k],ring[k],ring[i],tint(0x364a2e,.76+.09*j+.15*rand()));
    }
    last=ring;
  }
  for(let i=0;i<18;i++){
    const a=i*2.4+phase,latitude=(i-8.5)/9;
    const r=(.31+.064*rand())*Math.sqrt(1-latitude*latitude);
    const u=x+cos(a)*r,v=z+sin(a)*r,h=core[1]+.36*latitude;
    const k=tint(0x425831,.8+.5*rand());
    tri(core,[core[0]+.043*sin(a),core[1]-.04,core[2]-.043*cos(a)],[u,h,v],0x6d5540);
    for(let j=0;j<4;j++) foldedLeaf([u,h,v],a+(j-1.5)*.91,.14+.064*rand(),.19,.65*latitude+.52*rand()-.17,tint(k,.87+.33*rand()));
  }
  trees.push([x,z,.65,true]);
}

export function buildFormalGardens() {
  for(const side of [-1,1]) {
    // Keep the full cross-walk through both balustrade returns open.
    const x=side*35.65;
    surface(102);
    teaTable(x,7.62);
    chair(x-1.21,7.08,-.69);
    chair(x+1.19,7.25,.82);
    bay(side*39.56,8.43);
    if(side<0) bay(-32.91,8.36);
    // Low flowering stools at the returns stop well short of the eaves.
    for(const [u,z,h] of [[26.9,-29.8,1.85],[26.7,-31.2,1.22],[25.8,-28.8,1.42],
      [24.1,-28.6,.95],[27.2,-32.3,.89],[23,-29.1,.67]])
      estateTree(side*u,terrain(side*u,z),z,h,.031,h>1.6?'elder':'spindle');
  }
  // These former terrace positions now lie beneath the new arcades.
  cone(-67.8,12.5,2.27,.8);
  cone(-67.8,16.8,1.76,.71);
  cone(-67.8,21.3,1.29,.61);
  surface(0);
}
