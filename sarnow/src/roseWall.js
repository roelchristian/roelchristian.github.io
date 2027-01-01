// The enclosure stands on the level rose terrace. Only the bays behind
// the climbing roses show the old, limewashed brickwork.
import {roseGate,roseEnd,roseLeft,roseRight,roseLevel} from './roseWalk.js';
import {walls,wickets,wicketLeaves} from './grounds.js';
import {box,quad,tri,ring,surface,TAU,tint} from './mesh.js';

const floor=roseLevel, chalk=0xeae0c9, stone=0xd4c4a8, shade=0xb5a389;
const iron=0x213832, brass=0xb49356;
export const firstLeaf=80;

export function wicketAngles(x,z,still=false) {
  return wickets.map(w=>{
    const t=still?1:Math.max(0,Math.min(1,(9-Math.hypot(w.x-x,w.z-z))/5.5));
    return Math.PI/2*t*t*(3-2*t);
  });
}

function panel({block,p},width,inside,climber,age) {
  surface(44);
  block(0,-.42,0,width,2.163,.34,0xdecba6);
  surface(16);
  block(0,-.36,0,width,.627,.4,shade);
  block(0,.267,0,width,.068,.435,stone);
  block(0,.335,0,width,.034,.379,chalk);
  // A shallow recessed panel with an ivory bead on each face.
  for(const sign of [-1,1]) {
    const inner=sign===inside && climber;
    const w=width-.83;
    surface(inner?37:44);
    // One recently renewed length, with the softer old wash retained
    // behind the climbing roses. Each bay has its own exposure.
    const wash=inner?0xcfb397:age>.83?0xe3d5b8:0xd6c4a4;
    block(0,.509,sign*.177,w,1.027,.021,tint(wash,.968+.039*age+.012*sign));
    // Rain trails start below the coping joints and taper into the wash.
    if(age<.83) {
      const d=sign*.19,t=sign*age-.15;
      const tone=inner?0xbfa487:0xc8b898;
      tri(p(t,1.505,d),p(t+.057,1.505,d),p(t+.049,1.17+.23*age,d),tone,tone,wash);
      tri(p(t+.064,1.505,d),p(t+.09,1.505,d),p(t+.083,1.094+.24*age,d),tone,tone,wash);
    }
    if(inner) {
      // Match the three iron wires at the back of the trained fans. A
      // doubled bast tie catches the central cane and runs behind the wire.
      surface(0);
      for(const h of [.51,1.03,1.56]){
        const t=.107*Math.sin(8*h/2.04);
        const band=(u,v,w)=>p(t+u,h+v,sign*w);
        for(const k of [-1,1]) {
          quad(band(-.024,k*.019,.263),band(-.024,k*.005,.263),
            band(.024,-k*.019,.405),band(.024,-k*.005,.405),0xa58049);
          tri(band(.024,-k*.018,.405),band(.024,-k*.005,.405),band(.058*k,-.064,.413),0xb8935e);
        }
      }
    }
    surface(16);
    for(const u of [-w/2,w/2]) block(u,.488,sign*.191,.044,1.07,.055,chalk);
    for(const y of [.488,1.515]) block(0,y,sign*.191,w,.044,.055,chalk);
    block(0,1.563,sign*.181,w+.074,.021,.036,shade);
  }
  block(0,1.648,0,width,.044,.385,shade);
  block(0,1.692,0,width,.055,.408,chalk);
  block(0,1.747,0,width,.028,.439,shade);
  block(0,1.775,0,width,.069,.492,stone);
  // Slight fall either side of the ridge. Stagger the joints in the coping.
  const n=Math.round(width/.92);
  for(let i=0;i<n;i++) {
    const a=width*(i/n-.5),b=width*((i+1)/n-.5)-.008;
    for(const s of [-1,1]) {
      const colour=tint(chalk,.93+.042*Math.sin(i*5+age)+.024*age);
      if(age<.5 && s===inside && i%3===1) {
        // A ragged fringe on the damp edge, clear of the pale drip.
        const e=(u,t)=>p(a+u,1.848+t*.036,s*.246*(1-t));
        tri(e(0,.01),e(.196,.01),e(.058,.32),0x78784f,0x99956b,0xbcb18c);
        tri(e(.196,.01),e(.285,.01),e(.222,.14),0x99956b,0x827d58,0xa19b75);
      }
      quad(p(a,1.844,s*.246),p(b,1.844,s*.246),p(b,1.88,0),p(a,1.88,0),colour);
      for(const u of [a,b]) tri(p(u,1.844,s*.246),p(u,1.844,0),p(u,1.88,0),shade);
    }
  }
}

function pier(x,z,gate,finial) {
  const w=gate?.5:.437,h=gate?2.068:1.86;
  surface(44);
  box(x,floor-.18,z,w,h+.18,w,0xe9dabb);
  surface(16);
  for(const [y,d,extra,c] of [[-.16,.394,.12,shade],[.234,.072,.146,stone],
    [.306,.064,.062,chalk],[h-.168,.053,.062,stone],[h-.115,.097,.034,chalk],
    [h-.018,.059,.093,shade],[h+.041,.085,.155,chalk],[h+.126,.074,.076,stone]])
    box(x,floor+y,z,w+extra,d,w+extra,c);
  if(gate) {
    for(let j=0;j<5;j++) box(x,floor+.38+j*.301,z,w+.015,.285,w+.015,0xe1d2b5);
    finial(x,floor+h+.2,z,false);
  }
}

// Build one half of a gate in the closed position. The same hinge transform
// is used for depth, reflections and the ordinary camera pass.
function leaf({x,z,dx,dz,span},id) {
  const p=(u,y,v=0)=>[x+dx*u-dz*v,floor+y,z+dz*u+dx*v];
  const bar=(u,y,w,h,d,c=iron)=>box(...p(u,y),dx?w:d,h,dx?d:w,c);
  const length=span-.012;
  const height=t=>1.47+.221*t*t*(3-2*t);
  surface(16);
  for(const y of [.335,1.311]) {
    bar(-.047,y,.141,.06,.055,iron);
    ring(...p(0,y-.027),.041,.115,.041,iron,8);
    ring(...p(0,y+.088),.042,.018,.039,brass,8);
  }
  surface(firstLeaf+id);
  for(const u of [0,length-.023]) bar(u,.088,.044,height(u/length)+.02,.048);
  for(const y of [.115,.306,1.179]) bar(length/2,y,length,.038,.044);
  // Flat forged strap following the rise of the head.
  for(let i=0;i<14;i++) {
    const a=i/14,b=(i+1)/14;
    const q=(t,h,v)=>p(t*length,height(t)+h,v);
    for(const s of [-1,1])
      quad(q(a,0,s*.025),q(b,0,s*.025),q(b,.056,s*.025),q(a,.056,s*.025),iron);
    quad(q(a,.056,.025),q(b,.056,.025),q(b,.056,-.025),q(a,.056,-.025),0x41574a);
    quad(q(a,0,.025),q(b,0,.025),q(b,0,-.025),q(a,0,-.025),iron);
  }
  const n=Math.round(length/.137);
  for(let i=0;i<=n;i++) {
    const t=i/n,u=t*(length-.023),h=height(t);
    if(i && i<n) bar(u,.31,.02,h-.303,.022);
    bar(u,h+.047,.02,.071,.021);
    bar(u,1.132,.036,.05,.033,brass);
    ring(...p(u,h+.103),.025,.039,.041,iron,4);
    ring(...p(u,h+.142),.041,.105,.003,i===n?brass:iron,4);
    if(i===n) continue;
    const centre=(i+.5)*(length-.023)/n;
    const edge=(j,r)=>p(centre+Math.cos(j*TAU/12)*r,.228+Math.sin(j*TAU/12)*.07*r/.059);
    for(let j=0;j<12;j++) quad(edge(j,.048),edge(j,.064),edge(j+1,.064),edge(j+1,.048),iron);
  }
  // Paired C-scrolls with a small bronze boss at the crown.
  const centre=length*.5;
  for(const sign of [-1,1]) {
    const pt=(t,r)=>p(centre+sign*(length*.204+length*r*Math.cos(t)),1.332+.72*r*Math.sin(t));
    for(let j=0;j<21;j++) {
      const a=.13+j*.26,b=a+.26,r=.203-.117*(j/21)**4,q=.203-.117*((j+1)/21)**4;
      quad(pt(a,r),pt(b,q),pt(b,q-.021),pt(a,r-.021),iron);
    }
  }
  for(let j=0;j<10;j++) {
    const edge=k=>p(centre+.047*Math.cos(k*TAU/10),1.353+.047*Math.sin(k*TAU/10));
    for(const s of [-1,1]) tri(edge(j),edge(j+1),p(centre,1.353,s*.029),brass);
  }
  bar(length-.039,.929,.062,.142,.059,iron);
  bar(length-.073,1.031,.116,.023,.083,brass);
  surface(0);
}

export function buildRoseWall(frame,finial) {
  const piers=new Set();
  for(const [a,b,c,d,,kind] of walls) {
    if(kind!=='rose') continue;
    const angle=Math.atan2(d-b,c-a),n=a===c?4:2,width=Math.hypot(c-a,d-b)/n;
    const point=t=>[a+(c-a)*t/n,b+(d-b)*t/n];
    const inside=a===c?(a===roseLeft?-1:1):(b===roseGate?1:-1);
    for(let i=0;i<n;i++) {
      const [x,z]=point(i+.5);
      const trained=a===c && i!==1;
      panel(frame(x,floor,z,angle),width,inside,trained,.5+.5*Math.sin(x*3.49+z*1.82));
    }
    for(let i=0;i<=n;i++) {
      const [x,z]=point(i),key=x+','+z;
      if(piers.has(key)) continue;
      piers.add(key);
      pier(x,z,(i===0||i===n) && !((x===roseLeft || x===roseRight) && (z===roseGate || z===roseEnd)),finial);
    }
  }
  wicketLeaves.forEach(leaf);
  surface(0);
}
