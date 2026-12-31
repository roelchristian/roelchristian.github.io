// Plate XXXI, 8. The lower shelves of the press nearest the hall door.
// Local axes follow the case. Keep the portfolios clear of its beadwork.
import {surface,quad,tint} from './mesh.js';
import {musicLabel} from './musicLabels.js';

const use=id=>surface(id,3);
const sides=[-1,1],calf=0x632f25,morocco=0x304e46,linen=0xcfb88e,ink=0x3c3631;

export function musicShelf(p,B,centre,base,row) {
  const at=(u,z,y)=>p(centre+u,z,base+y);
  const block=(u,z,y,w,d,h,c)=>B(centre+u,z,base+y,w,d,h,c);
  const face=(u,z,y,w,h,c)=>quad(at(u-w/2,z,y),at(u+w/2,z,y),
    at(u+w/2,z,y+h),at(u-w/2,z,y+h),c);

  function label(id,u,z,y,w,h) {
    use(0);
    face(u,z,y-h/2-.004,w+.01,h+.008,0x764c2c);
    face(u,z+.001,y-h/2,w,h,0xe9d7af);
    const a=w*.5,b=h*.5,f=z+.0025;
    musicLabel(id,at(u-a,f,y-b),at(u+a,f,y-b),at(u+a,f,y+b),at(u-a,f,y+b));
  }

  // Linen ties run all the way round a packet. Uneven signatures remain
  // visible between the projecting boards, with two loose ends of tape.
  function parts(u,z,y,w,h,c) {
    use(107);
    for(const t of [0,h-.005]) block(u,z-.175,y+t,w,.35,.005,c);
    use(0);
    block(u,z-.175,y+.005,w-.013,.34,h-.01,linen);
    for(let j=1;j<5;j++) {
      const dz=.001*Math.sin(j*7+u*12);
      face(u+dz,z-.003+dz,y+.005+(h-.01)*j/5,w-.016,.0016,0xa48a62);
    }
    for(const sign of sides) {
      const x=u+sign*w*.30;
      face(x,z+.001,y,.014,h,0xbca87d);
      quad(at(x-.007,z,y+h+.0006),at(x+.007,z,y+h+.0006),
        at(x+.007,z-.35,y+h+.0006),at(x-.007,z-.35,y+h+.0006),0xd8c595);
      const end=x+.024*sign;
      quad(at(x-.006,z+.003,y+h*.61),at(x+.006,z+.003,y+h*.61),
        at(end+.006,z+.011,y+.004),at(end-.006,z+.011,y+.004),0xd0b98e);
    }
  }

  // Horizontal score bindings, with projecting bands and paired gilt fillets.
  function score(id,u,z,y,w,h,c) {
    use(107);
    block(u,z-.163,y,w,.326,h,c);
    for(const sign of sides) {
      const x=u+sign*(w/2-.042);
      block(x,z+.001,y+.002,.012,.006,h-.004,tint(c,1.25));
      for(const t of [-.012,.012]) face(x+t,z+.001,y+.003,.002,h-.006,0xc6a464);
      face(u+sign*(w/2-.009),z+.001,y+.003,.003,h-.006,0xc6a464);
    }
    if(id) label(id,u,z+.001,y+h/2,id<3?.22:.196,id<3?.038:.033);
  }

  if(row===0) {
    parts(-.245,.212,0,.419,.092,morocco);
    parts(-.257,.184,.092,.398,.075,0x7e5238);
    parts(-.24,.209,.167,.409,.063,ink);
    parts(.222,.204,0,.443,.107,calf);
    parts(.235,.191,.107,.42,.086,0x495461);
  } else if(row===1) {
    // Separate the Leipzig, Vienna and Warsaw editions by imprint.
    score(5,-.24,.201,0,.434,.08,0x384147);
    score(3,-.24,.184,.08,.414,.074,0x644329);
    parts(-.23,.207,.154,.406,.067,morocco);
    score(6,.244,.211,0,.425,.071,calf);
    score(4,.252,.195,.071,.412,.078,0x503d32);
    parts(.243,.181,.149,.39,.084,0x735c39);
  } else {
    // A framed slip on the shelf edge, below the upright scores.
    use(61);
    block(0,.267,-.098,.491,.042,.104,0x422618);
    use(69);
    block(0,.293,-.090,.474,.016,.088,0xb08b4e);
    for(const side of sides) face(side*.222,.302,-.051,.009,.009,0x59472b);
    label(0,0,.302,-.046,.408,.066);
    score(7,-.258,.183,0,.405,.058,0x4e362b);
    score(2,-.26,.193,.058,.395,.083,morocco);
    score(1,-.248,.21,.141,.39,.074,calf);
    // Half-bound volumes, grouped in short sets with paper markers.
    use(107);
    let x=-.026;
    for(const [count,w,h,c] of [[3,.069,.271,morocco],[2,.056,.247,calf],[3,.074,.276,ink]]) {
      for(let i=0;i<count;i++,x+=w) {
        const u=x+w/2,z=.187+.012*Math.sin(42*x);
        block(u,z-.153,0,w-.003,.306,h,tint(c,1+i*.06));
        quad(at(x+.005,z-.005,h+.001),at(x+w-.005,z-.005,h+.001),
          at(x+w-.005,z-.3,h+.001),at(x+.005,z-.3,h+.001),linen);
        for(const t of [.05,.27,.54,.82,.94]) face(u,z+.001,t*h,w-.007,.003,0xb19159);
        face(u,z+.001,.575*h,w-.009,h*.21,0x803b27);
        for(let j=0;j<=i;j++) face(u+.006*(j-i/2),z+.002,.33*h,.002,.014,0xe6c589);
        if(i===1) quad(at(u-.008,z-.024,h),at(u+.008,z-.024,h),
          at(u+.012,z-.03,h+.016),at(u-.004,z-.03,h+.017),0xe6d9b5);
      }
    }
  }
  use(61);
}
