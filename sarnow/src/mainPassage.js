// Plate XXXII. Keep all of the joinery within the clearance already
// reserved along the walls. The cross passage stays open on all four sides.
import {firstPlan} from './palaceFirst.js';
import {northKit} from './northKit.js';
import {carveBasRelief} from './sarnRelief.js';
import {quad,tri,TAU} from './mesh.js';

const gallery=northKit(true);
const {detail}=gallery;
export const buildMainPassage=gallery.build;
const ivory=0xffedd1, ochre=0xc5954e, gilt=0xeac57a, shade=0x80562f;
const bronze=0x563c28, sage=0xb2bcaa, pine=0x3e5f59, walnut=0x64412d;
const both=[-1,1];

// Narrow borders are mitred on the same plane so that they do not flicker
// along the long perspective. A raised bead slopes out from the field.
function field(p,w,y,h,col) {
  const a=w/2,b=y+h;
  const corner=(i,r,z)=>p((i===0||i===3?-1:1)*(a-r),z,i<2?y+r:b-r);
  let r=0,z=.006;
  for(const [t,k,c] of [[.028,.027,ivory],[.043,.034,ochre],[.068,.019,ivory]]) {
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(corner(i,r,z),corner(j,r,z),corner(j,t,k),corner(i,t,k),c);
    }
    r=t; z=k;
  }
  quad(...[0,1,2,3].map(i=>corner(i,r,z)),col);
}

// Ochre and plaster swags, fixed by two round bosses.
function festoon({p},width,y) {
  const point=(u,t)=>p(u*width,.058,y-t-.29*(1-u*u));
  for(let j=-8;j<8;j++) {
    const a=j/8,b=(j+1)/8;
    quad(point(a,0),point(b,0),point(b,.065),point(a,.065),j%2?ochre:gilt);
    tri(point(a,.065),point(b,.065),point((a+b)/2,.14),ivory);
  }
  for(const i of both) for(let j=0;j<10;j++) {
    const rim=t=>p(i*width+.073*Math.cos(t*TAU/10),.071,y+.073*Math.sin(t*TAU/10));
    tri(p(i*width,.097,y),rim(j),rim(j+1),j%2?gilt:ochre);
  }
}

// Pairs of facing profiles cut in dark paper, in oval mounts.
function cameo({p,use},variant) {
  const sign=variant<2?1:-1, bun=variant===1 || variant===2;
  const at=(x,y,z)=>p(sign*x,z,2.37+y);
  const oval=(x,y,w,h,z,c)=>{
    const rim=j=>at(x+w*Math.cos(j*TAU/32),y+h*Math.sin(j*TAU/32),z);
    for(let j=0;j<32;j++) tri(at(x,y,z+.002),rim(j),rim(j+1),c);
  };
  use(69);
  for(const [i,col] of [bronze,gilt,shade,ochre].entries())
    oval(0,0,.515-i*.022,.666-i*.022,.05+i*.009,col);
  use(0);
  oval(0,0,.424,.574,.088,ivory);
  const ink=variant%2?0x352e28:0x2f3334;
  if(bun) {
    oval(-.19,.165,.093,.113,.097,ink);
    oval(-.112,.292,.109,.095,.097,ink);
  } else if(variant===0) {
    oval(-.032,.274,.179,.12,.097,ink);
    oval(.113,-.068,.074,.139,.097,ink);
  }
  const edge=[[-.296,-.32],[-.103,-.19],[-.104,-.066],[-.191,.02],[-.222,.17],
    [-.152,.302],[-.031,.351],[.094,.321],[.163,.254],[.185,.15],[.165,.116],
    [.226,.025],[.181,.012],[.192,-.018],[.169,-.037],[.171,-.09],[.131,-.111],
    [.06,-.106],[.072,-.19],[.29,-.329],[.14,-.44],[-.125,-.44]];
  for(let j=0;j<edge.length;j++) {
    const v=k=>at(...edge[k%edge.length],.102);
    tri(at(0,-.047,.102),v(j),v(j+1),ink);
  }
  if(bun) {
    for(let i=-4;i<=4;i++) oval(i*.018,-.235+i*i*.003,.011,.012,.108,gilt);
    oval(-.048,.018,.019,.025,.112,ivory);
    if(variant===2) oval(.021,.332,.11,.042,.11,ink);
  } else {
    tri(at(-.132,-.154,.108),at(.096,-.18,.108),at(.126,-.317,.108),ivory);
    tri(at(-.054,-.193,.11),at(.091,-.255,.11),at(.134,-.17,.11),bronze);
    oval(.135,-.344,.023,.023,.109,gilt);
  }
}

function panel(f,w,d,subject,index) {
  const {B,p,use}=f;
  use(0);
  field(p,w,.28,.696,sage);
  field(p,w,1.24,3.49,subject?0xd7d9c4:0xebe2cb);
  B(0,.026,4.88,w+.066,.057,.052,ochre);
  if(!subject) return;
  festoon(f,w*.32,4.34);
  if(subject==='profile') cameo(f,index%4);
}

// Subdivide only intact wall, allowing for the architraves and the returns
// of the two transverse screens. The print subjects change with the wing.
function run(west,start,end) {
  const e=west?-1.08:1.16, face=west?'E':'W';
  const subjects=west?['profile',0x576657,'palace',0x87694d]:[0x6a7772,'profile',0x707846,'estate'];
  let index=west?0:1;
  function panels(a,b) {
    if(b-a<.5) return;
    const n=Math.max(1,Math.round((b-a)/2.32)),pitch=(b-a)/n;
    for(let j=0;j<n;j++) {
      const s=a+pitch*(j+.5),w=pitch-.086;
      const subject=w<1.35?null:Math.abs(s)<5.4?'profile':subjects[index%4];
      detail(e,s,face,w,0,panel,subject,(west?2:0)+(s>0?1:0));
      index++;
      if(subject && subject!=='profile') {
        const width=Math.min(w-.34,subject==='estate'?1.36:1.72);
        detail(e,s,face,width,subject==='estate'?width:width*.69,'picture',subject);
      }
    }
  }
  const openings=firstPlan.openings.filter(([x,s,axis])=>axis==='S' &&
    x===(west?-1.25:1.33) && s>start && s<end).sort((a,b)=>a[1]-b[1]);
  let from=start;
  for(const [,s,,w] of openings) {
    panels(from,s-w/2-.255);
    from=s+w/2+.255;
  }
  panels(from,end);
}
for(const west of [true,false]) for(const [a,b] of [[-33.78,-28.36],[-27.64,-5.61],[-5.19,5.19],[5.61,27.63]])
  run(west,a,b);

// Cut brass lantern with six opal panes and a fluted cup below the glass.
function lantern({p,R,use},w,d,large) {
  const r=large?.343:.241, y=large?3.22:2.91;
  use(69);
  R(0,0,5.46,.096,.134,.313,ochre,12);
  R(0,0,y+.57,.017,5.46-y-.57,.017,bronze,6);
  R(0,0,y-.23,.02,.085,.079,gilt,6);
  R(0,0,y-.145,.079,.145,r,bronze,6);
  for(const h of [y,y+.469]) R(0,0,h,r+.022,.047,r+.022,ochre,6);
  R(0,0,y+.516,r,.16,.056,bronze,6);
  R(0,0,y+.676,.064,.062,.051,gilt,6);
  const at=(j,h,k=1)=>p(r*k*Math.cos(j*TAU/6),r*k*Math.sin(j*TAU/6),y+h);
  for(let j=0;j<6;j++) {
    use(100);
    quad(at(j,.047),at(j+1,.047),at(j+1,.469),at(j,.469),j%2?0xffe0ac:0xffefcb);
    use(69);
    quad(at(j-.05,0,1.07),at(j+.05,0,1.07),at(j+.05,.5,1.07),at(j-.05,.5,1.07),bronze);
    for(const side of both) {
      const lo=side===1?.035:.48;
      quad(at(j,lo,1.02),at(j+.5,.251,1.02),at(j+.5,.275,1.02),at(j,lo+.024,1.02),ochre);
      quad(at(j+1,lo,1.02),at(j+.5,.251,1.02),at(j+.5,.275,1.02),at(j+1,lo+.024,1.02),ochre);
    }
  }
}
for(let i=-6;i<=5;i++) detail(.04,i*4.87,'S',0,0,lantern,!i);

// The centre is left in marble. Alternate the lengths of the eight
// compass points and carry the two colours through to the runner borders.
function windRose({p,use}) {
  use(0);
  const at=(i,r,y=.021)=>p(r*Math.cos(i*TAU/16),r*Math.sin(i*TAU/16),y);
  for(let i=0;i<16;i++) {
    for(const [r,t,c] of [[1,.946,pine],[.946,.905,ochre],[.905,.852,pine],[.852,.31,ivory]])
      quad(at(i,r),at(i+1,r),at(i+1,t),at(i,t),c);
    tri(at(i,.31),at(i+1,.31),p(0,0,.021),pine);
    if(i%2) continue;
    const tip=at(i,i%4?.615:.813,.024);
    for(const j of both)
      tri(at(i+j,.295,.024),tip,at(i,0,.024),j>0?shade:gilt);
  }
}

function runner({p,use},w,d) {
  use(0);
  const a=w/2,b=d/2;
  for(const [i,c] of [walnut,gilt,pine,ochre,0x833c34].entries()) {
    const r=a-[0,.036,.064,.147,.169][i], y=.007+i*.002;
    quad(p(-r,-b,y),p(r,-b,y),p(r,b,y),p(-r,b,y),c);
  }
  const n=Math.round(d/1.14),step=d/n;
  for(let j=0;j<n;j++) {
    const z=step*(j+.5)-b;
    for(const [i,c] of [ochre,pine,ivory,0xa45941].entries()) {
      const y=.017+i*.002, r=[.398,.331,.193,.122][i];
      quad(p(0,z-r,y),p(r,z,y),p(0,z+r,y),p(-r,z,y),c);
    }
    for(const sign of both) for(const k of [-1,0,1]) {
      const x=sign*(a-.105),u=z+k*step/3;
      quad(p(x-.035,u,.017),p(x,u+.106,.017),p(x+.035,u,.017),p(x,u-.106,.017),gilt);
    }
  }
}
detail(.04,0,'S',0,0,windRose);
for(const side of both) for(const [a,b] of [[1.59,5.15],[5.66,27.54],...(side<0?[[28.44,33.70]]:[])])
  detail(.04,side*(a+b)/2,'S',1.34,b-a,runner);

// Over the saloon entrance, a low, unpainted rendering of the family arms.
detail(-1.08,0,'E',0,0,({p,use})=>{
  use(0);
  carveBasRelief((x,y,z)=>p(x*.00053,z*.00059,4.87+y*.00053),0xe8d6b6);
});

// A simpler finish along the household return, interrupted at the cross door.
for(const e of [2.82,7.94,13.06,18.18,23.3,28.42,32.26]) gallery.lamp(e,35.11);
for(const [a,b] of [[1.1,4.52],[5.06,32.66]]) detail((a+b)/2,35.11,'E',1.18,b-a,runner);
for(const [e,subject] of [[8.1,'palace'],[15.92,0x657568],[22.5,'estate'],[28.7,0x647780]])
  detail(e,34.21,'S',1.38,subject==='estate'?1.38:.96,'picture',subject);

export const passageLighting=`
  if(upper && pos.x> -33.87 && pos.x<27.83 && abs(pos.z+11.04)<1.2) {
    vec3 ray=vec3(pos.x-4.87*clamp(round(pos.x/4.87),-6.,5.),h-3.18,pos.z+11.04);
    lit+=base*vec3(1.,.76,.46)*(.33+1.54*dusk)/(1.+.31*dot(ray,ray));
  }
  if(upper && abs(pos.x-35.11)<1. && pos.z< -11.8) {
    float along=clamp(round((-pos.z-13.82)/5.12),0.,6.);
    vec3 ray=vec3(pos.x-35.11,h-3.0,pos.z+min(43.26,13.82+5.12*along));
    lit+=base*vec3(1.,.73,.42)*(.18+1.1*dusk)/(1.+.31*dot(ray,ray));
  }`;
