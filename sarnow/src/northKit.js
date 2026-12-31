import {drop,swag,textile} from './looms.js';
import {faded} from './palaceTextiles.js';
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
  use(61);
  B(0,.21,top,w+.73,.054,.057,walnut);
  c=faded(c,.22);
  const fabric=top>4.7?'damask':'rep';
  for(const i of pair) {
    drop(p,use,i,.29,[[.12,w/2+.146,.605,.049],[.37,w/2+.17,.54,.043],
      [1.58,w/2+.257,.295,.022],[top-.08,w/2+.109,.62,.049]],c,fabric);
    B(i*(w*.5+.257),.295,1.55,.326,.106,.05,tint(c,.77));
    B(i*(w*.5+.17),.337,1.28,.022,.021,.25,tint(c,.81));
    B(i*(w*.5+.17),.337,1.22,.046,.046,.071,tint(c,.84));
  }
  swag(p,use,w+.67,.348,top+.02,.214,c,fabric);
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
function blind({B,p,use},w,h) {
  B(0,.193,4.76,w+.24,.076,.09,walnut);
  textile(use,p,'holland');
  for(let i=0;i<10;i++){
    const at=(j,t)=>p((j/10-.5)*(w+.04),.205+.009*Math.sin(1.7*j+t),4.76-h*t-.015*Math.sin(j*Math.PI/10)*t);
    quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),0xe6dbc0);
  }
  use(61);
  B(0,.205,4.76-h,w+.097,.048,.04,walnut);
  B(w/2+.08,.206,1.82,.012,.012,2.99,0xbd9e6e);
  B(w/2+.08,.206,1.76,.037,.037,.082,walnut);
}
const fittings={...pieces,towel,linen,blind,washstand:pieces.wash,bench:pieces.stool,wc:closet,lamp:oilLamp};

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
      fittings[kind]({...f,covering:args[1]},w,d,args[0],kind);
    });
  }
  function place(e,s,face,w,d,...args) {
    const [a,b]=face==='W'||face==='E'?[d/2,w/2]:[w/2,d/2];
    if(args[0]==='press') room.registerPress(e,s,face,w,d);
    room.furniture.push([e-a,s-b,e+a,s+b]);
    detail(e,s,face,w,d,...args);
  }
  return {...room,place,detail};
}

