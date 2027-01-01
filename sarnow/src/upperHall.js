// Plate XXXII, no. 1. Two waiting bays on the court side leave both
// the stair axis and the passage to the great saloon unobstructed.
import {northKit} from './northKit.js';
import {lustre} from './greatSaloon.js';
import {clock} from './halls.js';
import {quad,tri} from './mesh.js';

const {place,detail,build,furniture}=northKit(true);
export {build as buildUpperHall,furniture as upperHallFurniture};
const walnut=0x594032, ebony=0x3d231b, gold=0x95754e, bright=0xb7996c;
const velvet=0x405b5e, marble=0xefe5ce, pair=[-1,1];

function bouquet({R,p,use}) {
  use(69);
  for(const [y,r,h,t,c] of [[1,.13,.05,.09,gold],[1.05,.09,.21,.19,0x496563],
    [1.26,.19,.04,.19,bright],[1.3,.19,.16,.092,0x52706b],[1.46,.092,.07,.13,gold]])
    R(0,.055,y,r,h,t,c,16);
  use(0);
  for(let i=0;i<19;i++) {
    const a=i*2.4,r=.086*Math.sqrt(i),x=r*Math.cos(a),z=r*Math.sin(a);
    const h=2.02-r*.9+.068*Math.cos(i*4);
    const at=(k,u,v)=>p(k*x-u*Math.sin(a),.055+k*z+u*Math.cos(a),v);
    quad(at(.12,-.006,1.5),at(.12,.006,1.5),at(1,.006,h),at(1,-.006,h),0x385539);
    for(const j of pair) {
      const tip=at(1.42,.09*j,h-.14);
      tri(at(.53,0,1.62),at(.97,.13*j,h-.12),tip,0x577043);
      tri(at(.53,0,1.62),at(.97,.03*j,h-.11),tip,0x324f35);
    }
    R(x,z+.055,h-.068,.028,.07,.085,i%3?0xb18b81:0xe7cba1,7);
    R(x,z+.055,h,.085,.06,.042,i%3?0xdebfb4:0xfff7e3,7);
  }
}

function consoleTable(f,w,d) {
  const {B,R,p,use}=f;
  for(const i of pair) for(const j of pair) {
    const x=i*(w/2-.12),z=j*(d/2-.09);
    R(x,z,0,.047,.07,.061,gold);
    R(x,z,.07,.051,.61,.077,walnut);
    R(x,z,.68,.093,.088,.078,gold);
  }
  B(0,0,.768,w-.08,d-.064,.156,walnut);
  B(0,0,.799,w-.065,d-.052,.075,ebony);
  use(69);
  for(const i of pair) B(0,0,.814+i*.035,w-.049,d-.038,.016,gold);
  B(0,0,.914,w,d,.026,walnut);
  use(0);
  B(0,0,.94,w,d,.06,marble);

  // Recessed glass, stepped frame and a fan of gilt leaves.
  use(69);
  for(const [i,c] of [ebony,walnut,gold,walnut,bright].entries())
    B(0,-.32+.028*i,1.18+i*.04,w-.08*i,.055,3.19-.08*i,c);
  use(111);
  B(0,-.163,1.38,w-.4,.04,2.79,0x95aaa4);
  use(69);
  for(const i of pair) {
    B(i*(w/2-.09),-.212,1.22,.035,.07,3.11,bright);
    B(0,-.26,4.32+i*.049,w+.11,.215,.054,gold);
  }
  for(let i=-3;i<=3;i++) {
    const a=i*.253;
    const at=(t,r,z)=>p(Math.sin(a+t)*r,z,4.36+Math.cos(a+t)*r*.74);
    for(const j of pair)
      tri(at(0,.03,-.13),at(.119*j,.31,-.095),at(0,.435,-.13),j>0?bright:gold);
  }
  bouquet(f);
}

function stand({R,B,use},w,d,album) {
  R(0,0,0,.25,.058,.22,ebony,16);
  R(0,0,.058,.18,.112,.069,walnut);
  R(0,0,.17,.069,.41,.052,walnut);
  R(0,0,.58,.052,.105,.185,gold);
  R(0,0,.685,w/2,.06,w/2,walnut,24);
  use(69);
  R(0,0,.745,w/2,.012,w/2,gold,24);
  R(0,0,.757,w/2-.01,.017,w/2-.01,ebony,24);
  use(0);
  if(album) {
    B(0,0,.774,.46,.31,.02,0x64342c);
    for(const i of pair) {
      B(.112*i,0,.794,.215,.293,.032,marble);
      B(.112*i,0,.826,.149,.117,.002,0xa09076);
      for(let j=0;j<4;j++) B(.112*i,.073+.012*j,.826,.135-.013*j,.002,.002,walnut);
    }
  } else {
    R(0,0,.774,.155,.034,.179,0xb6aa93,18);
    for(let i=0;i<4;i++) B(.025*i-.044,.021*(i%2),.808+.006*i,.112,.07,.006,marble);
  }
}

for(const i of pair) {
  const face=i>0?'N':'S';
  place(1.89,3.02*i,'E',1.78,.64,consoleTable);
  place(8.62,12.25*i,face,2.34,.84,'sofa',velvet);
  detail(8.62,12.76*i,face,2.48,1.62,'picture',i>0?0x526b56:'palace');
  place(8.62,10.87*i,face,.78,.78,stand,i>0);
  place(11.58,2.02*i,'W',.77,.77,'armchair',velvet);
}
place(2.22,-5.18,'S',1.03,.94,'stove',0xb7c9b9);
place(2.24,5.34,'N',1.23,.61,clock);
for(const s of [-3.714,0,3.714]) detail(14.74,s,'W',s?1.59:1.85,0,'drapes',0x6e827d);
detail(6.9,0,'S',4.25,7.7,'rug',0x65524b,true);
detail(6.9,0,'S',0,0,lustre);
