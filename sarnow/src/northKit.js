// Both ranges were fitted by the same joiner. Reuse the old wing's
// frames, cases and light fittings, with a common working height of .80 m.
import {suite,pieces} from './southFittings.js';
import {tint,quad} from './mesh.js';

const walnut=0x73432d, dark=0x452a1c, gilt=0xd3a558, porcelain=0xfff4dc;
const pair=[-1,1];

function closet({B,R,use},w,d,c=walnut) {
  B(0,0,0,w,d,.41,c);
  B(0,0,.41,w+.02,d+.02,.045,dark);
  R(0,.025,.455,.202,.018,.202,porcelain,16);
  R(0,.025,.473,.18,.031,.18,c,16);
  B(0,-d/2+.04,.455,w,.064,.61,c);
  B(0,-d/2+.075,.59,w-.13,.046,.394,dark);
  B(0,-d/2+.098,.62,w-.19,.028,.329,tint(c,1.17));
  use(0);
  R(0,.025,.504,.025,.022,.032,gilt);
}
function oilLamp({R,use},w,d,c=0x487269) {
  use(69);
  R(0,0,.8,.117,.034,.105,gilt);
  R(0,0,.834,.084,.16,.027,gilt);
  R(0,0,.994,.056,.076,.102,c);
  R(0,0,1.07,.102,.051,.069,c);
  R(0,0,1.121,.072,.058,.047,gilt);
  use(100);
  R(0,0,1.179,.067,.14,.162,porcelain,14);
  R(0,0,1.319,.162,.112,.081,porcelain,14);
  use(69);
  R(0,0,1.431,.062,.13,.046,0xd0b981);
  R(0,0,1.56,.046,.012,.051,gilt);
}
function hangings({B,p,use},w,top,c=0x743538) {
  use(69);
  B(0,.21,top,w+.73,.054,.057,gilt);
  use(0);
  for(const i of pair) {
    const fold=(j,k,t,y)=>p(i*(w*.5+k+(j-2.5)*t),.26+.064*(j%2),y);
    for(let j=0;j<6;j++) {
      const edge=k=>[fold(k,.056,.104,top),fold(k,.23,.05,1.58),fold(k,.095,.101,.12)];
      const [a,b,f]=edge(j), [g,h,l]=edge(j+1);
      const shade=tint(c,j%2?.82:1.14);
      quad(a,b,h,g,shade);
      quad(b,f,l,h,shade);
    }
    B(i*(w*.5+.257),.295,1.55,.326,.106,.066,gilt);
    B(i*(w*.5+.17),.337,1.28,.033,.032,.28,gilt);
    B(i*(w*.5+.17),.337,1.22,.063,.064,.083,gilt);
  }
  B(0,.293,top-.15,w+.66,.09,.181,c);
  B(0,.332,top-.15,w+.68,.036,.023,gilt);
}
// Buttoned backs and separate seat cushions in the private rooms.
function upholstery(f,w,d,c,kind) {
  const {B,use}=f;
  pieces[kind](f,w,d,c,kind);
  use(107);
  const n=kind==='sofa'?3:1, dx=(w-.20)/n;
  for(let j=0;j<n;j++) {
    const x=dx*(j+.5-n/2);
    B(x,.035,.479,dx-.009,d-.12,.068,tint(c,1.06));
    B(x,.035,.511,dx-.004,d-.112,.008,tint(c,1.31));
    B(x,.134-d/2,.52,dx-.006,.09,.456,c);
    B(x,.178-d/2,.56,dx-.049,.016,.371,tint(c,1.09));
    for(const i of pair) for(const y of [.646,.821])
      B(x+i*dx*.212,.192-d/2,y,.021,.016,.021,tint(c,.57));
  }
  use(61);
  for(const i of pair) {
    B(i*(w/2-.05),.045,.622,.112,d-.09,.037,walnut);
    B(i*(w/2-.05),d/2-.047,.37,.081,.082,.283,walnut);
    B(i*(w/2-.05),d/2-.047,.653,.089,.085,.019,gilt);
  }
}
// The washrooms share a turned rail. A shorter fold falls behind the bar,
// with a woven double stripe just above the longer hem.
function towel({B,p,use},w,d,c=0x74534a) {
  for(const side of pair) B(side*(w/2-.05),.073,1.638,.052,.146,.114,walnut);
  B(0,.13,1.68,w,.034,.035,walnut);
  use(0);
  const edge=(i,h,z)=>p((i/8-.5)*(w-.23),z+.012*(i%2),h-.009*Math.sin(i*1.8));
  for(let i=0;i<8;i++) {
    const strip=(a,b,h,k,col)=>quad(edge(i,a,h),edge(i+1,a,h),edge(i+1,b,k),edge(i,b,k),col);
    const shade=i%2?0xe4d8bd:0xfbf0db;
    strip(1.265,1.71,.1,.096,0xcbbea3);
    strip(1.71,1.71,.096,.152,shade);
    strip(1.71,1.197,.152,.166,shade);
    strip(1.197,1.181,.166,.166,c);
    strip(1.181,1.16,.166,.166,shade);
    strip(1.16,1.151,.166,.166,c);
    strip(1.151,1.112,.166,.166,shade);
  }
}
function linen({B,use},w,d,c=0x81332e) {
  use(0);
  for(let i=0;i<4;i++) {
    const x=i%2*.024;
    B(x,0,.8+i*.064,.501,.336,.062,i%2?0xede0c2:0xfff5dd);
    B(x-.146,0,.801+i*.064,.018,.341,.062,c);
  }
}

// Plain holland blinds over the servants’ and washroom windows.
function blind({B,use},w,h) {
  B(0,.193,4.76,w+.24,.076,.09,walnut);
  use(0);
  B(0,.205,4.76-h,w+.04,.025,h,0xe6dbc0);
  B(0,.205,4.76-h,w+.097,.048,.04,walnut);
  B(w/2+.08,.206,1.82,.012,.012,2.99,0xbd9e6e);
  B(w/2+.08,.206,1.76,.037,.037,.082,walnut);
}
const fittings={...pieces,towel,linen,blind,armchair:upholstery,sofa:upholstery,washstand:pieces.wash,bench:pieces.stool,wc:closet,lamp:oilLamp};

export function northKit(upper) {
  const room=suite(upper);
  function detail(e,s,face,w,d,kind,...args) {
    if(kind==='rug') {
      const across=face==='W'||face==='E';
      return room.rug(e,s,across?d:w,across?w:d,...args);
    }
    room.detail(e,s,face,f=>{
      if(typeof kind==='function') return kind(f,w,d,...args);
      if(kind==='drapes') return hangings(f,w,upper?5.01:4.33,...args);
      if(kind==='picture') {
        const height=args[0]==='estate'?w:args[0]==='palace'?w*.5+.08:w*.69;
        const scale=d/height, y=h=>2.15+(h-1.53-height/2)*scale;
        return pieces.picture({...f,p:(x,z,h)=>f.p(x,z+.04,y(h)),
          B:(x,z,h,u,v,t,c)=>f.B(x,z+.04,y(h),u,v,t*scale,c)},w,.055,args[0],'picture');
      }
      const height={chest:.95,table:.79,desk:.79,washstand:.842}[kind];
      if(height) {
        const k=.8/height, {B,R}=f;
        f.B=(x,z,h,u,v,t,c)=>B(x,z,h*k,u,v,t*k,c);
        f.R=(x,z,h,r,t,...rest)=>R(x,z,h*k,r,t*k,...rest);
      }
      fittings[kind](f,w,d,args[0],kind);
    });
  }
  function place(e,s,face,w,d,...args) {
    const [a,b]=face==='W'||face==='E'?[d/2,w/2]:[w/2,d/2];
    room.furniture.push([e-a,s-b,e+a,s+b]);
    detail(e,s,face,w,d,...args);
  }
  return {...room,place,detail};
}
