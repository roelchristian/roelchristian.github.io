import {cover} from './upholstery.js';
// Small joinery and personal effects. All coordinates here are in the
// local frame of the supporting table or case, in metres.
import {quad,tri,tint,TAU,randomStream,surface} from './mesh.js';
import {fauteuil} from './jozefEffects.js';
import {glass} from './jozefLight.js';

const use=id=>surface(id,3), {sin,cos,PI}=Math, sides=[-1,1];
const walnut=0x68412c, edge=0x936343, dark=0x38251d, gold=0xb79355, brass=0x987744;
const page=0xe8dab9, leather=0x64372c, steel=0x929491, ink=0x3c3630, tape=0x7b4036;

// Continuous sections avoid the internal caps of stacked cylinders.
export function lathe(p,x,z,h,sections,n=12) {
  let prev;
  for(const [y,r,c] of sections) {
    const row=Array.from({length:n},(_,i)=>p(x+r*cos(TAU*i/n),z+r*sin(TAU*i/n),h+y));
    if(prev) for(let i=0;i<n;i++) {
      const k=(i+1)%n;
      if(!r) tri(prev[i],prev[k],row[i],c);
      else quad(prev[i],prev[k],row[k],row[i],c);
    }
    prev=row;
  }
}

export function seat({p,block:B,turn:R},wide) {
  if(wide) {
    // The deep chairs beside the windows are upholstered in morocco.
    fauteuil({p,B,R,use},.76,.78,0x67352c,'morocco');
    return;
  }
  // A straighter chair with the front arms cut short to clear the table.
  use(61);
  for(const sign of sides) {
    const x=sign*.256;
    for(const z of [-.236,.223])
      lathe(p,x,z,0,[[0,.024],[.018,.032,dark],[.041,.034,edge],[.082,.021,walnut],
        [.231,.028,walnut],[.263,.04,edge],[.285,.034,dark],[.345,.045,walnut],[.391,.041,edge]],9);
    B(x,-.239,.382,.059,.061,.667,walnut);
    B(x,-.269,.542,.021,.009,.49,edge);
    lathe(p,x,-.239,1.043,[[0,.042],[.026,.04,edge],[.043,.022,dark],[.069,.033,walnut],[.098,0,edge]]);
    lathe(p,x,.155,.447,[[0,.036],[.034,.031,dark],[.105,.018,walnut],[.145,.034,edge],[.188,.029,walnut]],9);
    B(x,-.022,.619,.073,.485,.046,walnut);
    B(x,-.022,.626,.078,.487,.008,edge);
    use(cover('morocco',p));
    B(x,-.034,.665,.071,.336,.031,leather);
    use(61);
  }
  B(0,0,.353,.57,.56,.076,walnut);
  B(0,.278,.372,.496,.014,.013,edge);
  // The screen of leather follows the crest on both sides.
  const back=(u,v,s)=>p(.241*u,-.239+s*(.035+.019*(1-u*u)*sin(v*PI)),
    .535+v*(.497+.06*(1-u*u)));
  const rise=u=>1.032+.06*(1-u*u);
  for(let j=0;j<12;j++) {
    const a=j/6-1,b=(j+1)/6-1;
    use(61);
    for(const sign of sides) {
      const crest=(u,h)=>p(.244*u,-.239+sign*.051,rise(u)+h);
      quad(crest(a,-.016),crest(b,-.016),crest(b,.025),crest(a,.025),walnut);
      quad(crest(a,.025),crest(b,.025),crest(b,.033),crest(a,.033),edge);
      use(cover('morocco',p));
      for(let k=0;k<6;k++) {
        const l=k/6,r=(k+1)/6;
        quad(back(a,l,sign),back(b,l,sign),back(b,r,sign),back(a,r,sign),
          tint(leather,1-.16*a*a+.063*cos(k)));
      }
      use(61);
    }
    quad(p(a*.244,-.29,rise(a)+.033),p(b*.244,-.29,rise(b)+.033),
      p(b*.244,-.188,rise(b)+.033),p(a*.244,-.188,rise(a)+.033),edge);
  }
  use(cover('morocco',p));
  B(0,0,.429,.554,.548,.037,leather);
  B(0,0,.46,.56,.552,.008,0x48261e);
  const seat=(u,v)=>p(u*.277,v*.274,.468+.064*(1-u*u)*(1-v*v));
  for(let i=0;i<10;i++) for(let j=0;j<8;j++) {
    const u=i/5-1,v=j/4-1;
    quad(seat(u,v),seat(u+.2,v),seat(u+.2,v+.25),seat(u,v+.25),leather);
  }
  use(69);
  for(const sign of sides) {
    const stud=(u,v)=>{
      const [x,y,z]=back(u,v,sign);
      const at=j=>[x+sign*.004,y+.007*cos(j*PI/3),z+.007*sin(j*PI/3)];
      for(let j=0;j<6;j++) tri(at(j),at(j+1),[x+.009*sign,y,z],j<3?brass:gold);
    };
    for(let i=-5;i<=5;i++) for(const v of [.073,.928]) stud(i*.17,v);
    for(let i=1;i<9;i++) for(const u of [-.85,.85]) stud(u,.073+.095*i);
  }
  use(61);
}

// On the reader's left, an open spectacle case, a paper knife and
// a few slips for the catalogue. Leave the central opening unobscured.
export function readersTools({p,block:B,turn:R}) {
  use(107);
  B(-.415,.856,.854,.29,.114,.032,dark);
  B(-.415,.808,.882,.29,.015,.078,leather);
  B(-.415,.857,.887,.27,.09,.003,0x26342e);
  B(-.415,.819,.894,.263,.008,.059,0x26342e);
  use(69);
  for(const x of [-.50,-.33]) B(x,.814,.884,.03,.015,.01,brass);
  B(-.415,.915,.866,.026,.009,.014,gold);
  // Folded temples, wire bridge and a pair of very shallow lenses.
  for(const side of sides) {
    const x=-.414+side*.035;
    const v=(a,r,h)=>p(x+r*cos(a),1.015+.87*r*sin(a),h);
    for(let i=0;i<20;i++) {
      const a=i*TAU/20,b=(i+1)*TAU/20;
      use(69);
      quad(v(a,.028,.86),v(b,.028,.86),v(b,.0255,.86),v(a,.0255,.86),gold);
      quad(v(a,.028,.855),v(b,.028,.855),v(b,.028,.86),v(a,.028,.86),brass);
      use(glass);
      tri(v(a,.0255,.859),v(b,.0255,.859),p(x,1.015,.861),0x66837a);
    }
    use(69);
    B(-.414+.063*side,1.014,.855,.006,.009,.008,brass);
    const arm=(u,t)=>p(-.414+side*(.063-.118*u),1.014+u*.043+t,.862+u*.002);
    quad(arm(0,0),arm(1,0),arm(1,.003),arm(0,.003),gold);
  }
  B(-.414,1.015,.859,.021,.003,.004,gold);
  // Ivory folder and a cluster of hand-cut slips.
  use(0);
  const knife=(x,z)=>p(x,z,.855);
  quad(knife(-.199,.842),knife(-.178,.85),knife(-.214,1.011),knife(-.227,1.05),0xeadcba);
  B(-.184,.833,.854,.029,.058,.009,0xe6d7b5);
  use(69);
  B(-.184,.857,.854,.032,.009,.01,brass);
  use(61);
  B(.338,.433,.854,.354,.251,.022,walnut);
  for(const x of [.176,.50]) B(x,.433,.876,.019,.251,.088,edge);
  for(const z of [.32,.546]) B(.338,z,.876,.326,.024,.068,walnut);
  use(0);
  const random=randomStream(918);
  for(let i=0;i<21;i++) {
    const x=.211+.02*random(),z=.357+.0078*i,h=.928+.035*random();
    const card=(u,v)=>p(x+u,z+.027*v,h-.049+.105*v);
    quad(card(0,0),card(.228,0),card(.228,1),card(0,1),tint(page,.84+.16*random()));
    if(i%5===0) quad(card(.008,1),card(.083,1),card(.083,1.16),card(.008,1.16),i%2?tape:0xaa844e);
  }
  use(69);
  B(.338,.561,.891,.119,.007,.039,brass);
  use(0);
  B(.338,.566,.898,.104,.005,.025,page);
  B(.338,.569,.909,.047,.001,.003,ink);
  use(61);
}

// A ruling pen, compasses and an extension bar nested in a fitted case.
export function instrumentTray({p,block:B,turn:R}) {
  const velvet=0x313e3d;
  use(61);
  B(0,0,1.04,.482,.243,.052,dark);
  B(0,-.115,1.092,.481,.022,.224,walnut);
  use(107);
  B(0,0,1.092,.46,.21,.006,velvet);
  B(0,-.102,1.105,.452,.009,.198,velvet);
  use(69);
  for(const s of sides) {
    B(.156*s,-.103,1.087,.046,.03,.017,brass);
    B(.21*s,-.095,1.116,.003,.006,.171,brass);
    B(0,-.095,1.198+s*.084,.42,.004,.003,brass);
  }
  B(0,.122,1.066,.06,.008,.019,gold);
  B(0,.127,1.068,.011,.003,.013,ink);
  // Recess the tools between velvet bolsters and bind the corners.
  use(107);
  for(const z of [-.088,.019,.057,.095]) B(-.023,z,1.098,.404,.009,.008,0x1d302d);
  B(.153,0,1.098,.012,.2,.011,0x23322b);
  use(69);
  for(const side of sides) {
    B(side*.225,.121,1.05,.029,.005,.039,brass);
    B(side*.241,.105,1.05,.004,.031,.039,gold);
    for(const z of [-.075,.075]) R(side*.233,z,1.092,.003,.002,.003,gold,8);
  }
  // A box joint, tapered metal shanks and a fine adjustment wheel.
  for(const sign of sides) {
    const at=(t,w,h)=>p(-.185+t,-.038+.133*sign*t+w,1.098+h);
    let prev;
    for(const [t,w,h,c] of [[0,.009,.015],[.028,.009,.015,brass],[.035,.006,.013,gold],
      [.201,.004,.011,brass],[.207,.007,.012,gold],[.226,.007,.012,brass],
      [.23,.004,.009,ink],[.291,.002,.005,steel],[.317,.0006,.001,0xbfc0b7]]) {
      const row=[at(t,-w,0),at(t,-w,h),at(t,w,h),at(t,w,0)];
      if(prev) for(let j=0;j<3;j++) quad(prev[j],row[j],row[j+1],prev[j+1],c);
      prev=row;
    }
    R(.031,-.038+.0287*sign,1.11,.004,.002,.004,steel,8);
  }
  lathe(p,-.185,-.038,1.098,[[0,.017],[.016,.017,brass],[.019,.013,gold],
    [.019,.007,dark],[.021,.006,steel],[.021,0,steel]],16);
  B(-.185,-.038,1.119,.009,.0015,.001,ink);
  B(-.062,-.038,1.104,.004,.051,.004,steel);
  for(let i=-3;i<=3;i++) B(-.062,-.038+.002*i,1.099,.014,.002,.014,i%2?brass:gold);
  for(const z of [.039,.076]) {
    // Turned ebony and brass handles, ferrules and split steel nibs.
    const axis=(u,v,t)=>p(-.185+t,z+u,1.107+v);
    lathe(axis,0,0,0,[[0,.004],[.005,.008,gold],[.015,.009,brass],[.02,.007,gold],
      [.135,.006,z>.05?brass:dark],[.151,.008,brass],[.166,.008,gold],
      [.168,.004,dark],[.285,.004,steel],[.29,0,steel]],10);
    for(const i of sides) {
      B(.118,z+i*.003,1.103,.031,.002,.009,steel);
      tri(p(.133,z+i*.003,1.103),p(.133,z+i*.003,1.112),p(.145,z,1.105),steel);
    }
    B(.12,z,1.106,.003,.015,.003,brass);
    B(.12,z-.007,1.103,.008,.003,.009,gold);
  }
  for(const z of [-.066,-.015,.037]) {
    lathe(p,.187,z,1.098,[[0,.017],[.013,.017,brass],[.017,.014,gold],[.017,.009,brass],
      [.013,.008,dark],[.013,0,ink]]);
  }
  use(61);
}

// The scroll winds twice before it reaches the outside. A faded band
// around the middle holds it taut. The ends sit a little out of register.
export function scroll({p},z,x,r,tilt,colour) {
  const at=(u,a,d)=>p(x+u-tilt*d*cos(a),z+u*tilt+d*cos(a),.854+r+d*sin(a));
  const l=-.467,rgt=.491;
  for(let i=0;i<20;i++) {
    const a=i*TAU/20,b=a+TAU/20;
    use(0);
    const c=tint(page,.9+.052*cos(21*z)+.02*cos(a*5));
    quad(at(l,a,r),at(rgt,a,r),at(rgt,b,r),at(l,b,r),c);
    quad(at(l,a,r*.68),at(rgt,a,r*.68),at(rgt,b,r*.68),at(l,b,r*.68),0x876d48);
    for(const end of [l,rgt]) {
      const layer=(angle,k)=>at(end+k*.002,angle,r*(.68+.16*k));
      for(let k=0;k<2;k++) {
        quad(layer(a,k),layer(b,k),layer(b,k+1),layer(a,k+1),k?c:0xbba780);
      }
    }
    use(122);
    quad(at(-.153,a,r+.002),at(-.129,a,r+.002),at(-.129,b,r+.002),at(-.153,b,r+.002),colour);
  }
  use(0);
  for(const end of [l,rgt]) for(let j=0;j<36;j++) {
    const coil=(t,d)=>at(end+Math.sign(end)*.006,t*TAU/18,r*(.68+t*.32/36)+d);
    quad(coil(j,0),coil(j+1,0),coil(j+1,.0013),coil(j,.0013),0x977952);
  }
  use(122);
  for(const side of sides) {
    const tie=(u,t)=>p(x-.14+side*u*.089,z-.14*tilt+t+.036*u*side,
      .857+2*r+.01*sin(PI*u)-.012*u);
    quad(tie(0,-.007),tie(1,-.006),tie(1,.005),tie(0,.007),colour);
  }
  use(61);
}

export function prismLamp({p,block:B},h,small) {
  const scale=small?.78:1;
  use(69);
  lathe(p,0,0,h,[[0,.11],[.012,.122,dark],[.023,.123,brass],[.03,.108,gold],
    [.054,.101,brass],[.082,.058,brass],[.102,.039,gold],[.125,.045,brass],
    [.143,.026,brass],[.245,.024,brass],[.257,.035,gold],[.278,.031,brass],[.29,.056,brass]],16);
  use(glass);
  lathe(p,0,0,h,[[.29,.056],[.303,.075,0x40564a],[.344,.09,0x385344],
    [.371,.083,0x4e675b],[.393,.042,0x344a43]],16);
  use(69);
  lathe(p,0,0,h,[[.393,.042],[.401,.048,brass],[.421,.043,gold],[.445,.058,brass]],16);
  B(.057,0,h+.406,.043,.008,.008,brass);
  B(.082,0,h+.397,.005,.026,.026,gold);
  use(100);
  const r=.158*scale;
  lathe(p,0,0,h,[[.448,.056],[.468,r,0xe2ceb0],[.492,r,0xf7e7cf],[.537,.98*r,0xf9ecd2],
    [.59,.84*r,0xffefd6],[.635,.58*r,0xfae5ba],[.66,.057,0xf1dfc9],[.66,.035,0xd8c4aa]],22);
  use(69);
  for(const [y,rad] of [[.444,.06],[.464,r+.004],[.656,.059]])
    lathe(p,0,0,h,[[y,rad-.003],[y+.006,rad,gold],[y+.012,rad-.003,brass]],22);
  use(glass);
  lathe(p,0,0,h,[[.66,.034],[.746,.029,0xb8b5a8],[.758,.031,0xe0dbbd],
    [.761,.027,0xe2e4d8],[.73,.025,0x5f665a]],14);
  use(61);
}

// A leather-edged portfolio left on top of the plan drawers.
export function dispatch({p,block:B,turn:R}) {
  use(107);
  B(0,0,1.04,.55,.394,.04,0x3e5147);
  B(0,0,1.08,.541,.382,.025,0xb4a077);
  B(0,0,1.105,.554,.395,.014,0x364e46);
  for(const i of sides) {
    B(.245*i,0,1.119,.003,.34,.001,brass);
    B(0,.17*i,1.119,.49,.003,.001,brass);
  }
  use(0);
  B(.013,.018,1.121,.264,.196,.003,page);
  for(let j=0;j<6;j++) B(-.017,.003+j*.014,1.124,.156-.03*cos(j),.002,.001,0x827660);
  const corner=(x,z,h)=>p(x,z,1.124+h);
  tri(corner(-.119,-.08,0),corner(.145,-.08,0),corner(.013,.001,.012),0xd2c29e);
  R(.014,0,1.135,.017,.005,.016,0x82382e,11);
  use(61);
}
