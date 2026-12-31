import {collector,drains} from './waterPlan.js';
// Supply fittings use palace survey coordinates. The full tank bears on
// the old cross wall (34.04) and the return beneath the airing room.
import {box,ring,quad,surface} from './mesh.js';
import {palaceFloor} from './palaceThresholds.js';

const iron=0x383e3b,lead=0x78817c,green=0x334f42,brass=0xb38a41,oak=0x795436;

// Octagonal runs in survey space, including inclined pump handle.
function pipe(p,a,b,r,c=iron) {
  const [u,v,h]=b.map((x,i)=>x-a[i]),l=Math.hypot(u,v),k=Math.hypot(l,h);
  if(!l) return ring(...p(...(h>0?a:b)),r,k,r,c,8);
  const pt=(q,t)=>{
    const f=r*Math.cos(t),g=r*Math.sin(t);
    return p(q[0]-v/l*f-u/l*h/k*g,q[1]+u/l*f-v/l*h/k*g,q[2]+l/k*g);
  };
  for(let j=0;j<8;j++) {
    const t=j*Math.PI/4,s=t+Math.PI/4;
    quad(pt(a,t),pt(a,s),pt(b,s),pt(b,t),c);
  }
}

export function cistern(B,R,p,w,d) {
  // Planked cover with a hinged inspection leaf and a zinc overflow tray.
  surface(61,3);
  for(const e of [-.72,0,.72]) B(e,0,0,.16,d,.29,oak);
  surface(0,3);
  B(0,0,.29,w,d,.08,lead);
  B(0,0,.37,w-.32,d-.24,1.08,0x586866);
  for(const y of [.37,.89,1.395]) B(0,0,y,w-.26,d-.18,.063,iron);
  for(const x of [-.82,0,.82]) {
    B(x,0,.4,.044,d-.19,1.01,iron);
    for(const y of [.5,.83,1.18,1.35]) B(x,-.598,y,.027,.025,.025,lead);
  }
  surface(61,3);
  for(let i=-4;i<=4;i++) B(i*.19,0,1.458,.186,d-.13,.055,i%2?oak:0x906942);
  surface(0,3);
  for(const x of [-.64,-.15]) B(x,.4,1.513,.045,.36,.019,iron);
  B(-.4,-.41,1.54,.204,.026,.025,iron);
  for(const x of [-.49,-.31]) B(x,-.41,1.51,.028,.026,.04,iron);
  for(const sign of [-1,1]) {
    const x=sign*.903, y=sign===1?1.29:.49;
    R(x,.26,0,.04,y,.04,iron);
    pipe(p,[x,.26,y],[sign*.79,.26,y],.04);
    for(const h of [.16,y-.05]) R(x,.26,h,.057,.055,.057,brass);
  }
}

// Plunger pump with a delivery valve, an upright air vessel, a pivoted
// lever and a rising main turned into the masonry below the springing.
export function pump(p,B,R) {
  surface(112,3);
  B(0,0,0,1.24,1.42,.23,0x9e927f);
  surface(0,3);
  B(.13,.04,.23,.76,.94,.08,iron);
  for(const [x,z,r,h] of [[.02,.18,.138,.78],[.27,-.19,.112,.96]]) {
    R(x,z,.31,r,h,r,green);
    for(const k of [.31,.46,h+.23]) R(x,z,k,r+.033,.082,r+.033,iron);
    R(x,z,h+.31,r,.061,r*.52,brass);
  }
  R(.27,-.19,1.331,.058,.055,.014,green);
  R(.02,.18,1.151,.026,.36,.026,brass);
  B(.32,.18,.31,.075,.077,1.27,green);
  pipe(p,[.32,.18,1.58],[-.36,.18,1.335],.039);
  pipe(p,[-.36,.18,1.335],[-.56,.18,1.263],.052,oak);
  pipe(p,[.32,.1,1.58],[.32,.26,1.58],.06,brass);
  pipe(p,[.02,.18,.61],[.27,-.19,.61],.057,green);
  pipe(p,[.27,-.19,.61],[.48,-.19,.61],.048);
  pipe(p,[.48,-.19,.61],[.48,-.19,2.29],.044);
  pipe(p,[.48,-.19,2.29],[.48,-.84,2.29],.044);
  pipe(p,[.48,-.84,2.29],[.48,-.84,3.78],.044);
  for(const y of [.58,1.27,2.23]) R(.48,-.19,y,.067,.073,.067,brass);
  B(.48,-.19,1.39,.03,.29,.03,brass);
  pipe(p,[.02,.18,.39],[.02,.56,.39],.062);
  R(.02,.56,0,.062,.45,.062,iron);
}

export function sink({B,R,use}) {
  use(0);
  const glaze=0xe7dfc8;
  B(0,-.305,.54,1.02,.063,.86,0xcfcbb9);
  B(0,0,.45,1,.63,.084,glaze);
  for(const i of [-1,1]) {
    B(i*.464,0,.534,.072,.63,.234,glaze);
    B(0,i*.282,.534,.857,.066,.234,glaze);
    B(i*.39,0,0,.064,.47,.45,iron);
    B(i*.29,0,.768,.036,.625,.023,iron);
  }
  R(0,0,0,.071,.45,.071,iron);
  R(0,0,.534,.094,.011,.094,lead);
  R(0,0,.545,.071,.005,.071,iron);
  B(0,-.218,1.02,.049,.29,.049,brass);
  R(0,-.076,.964,.03,.09,.03,brass);
  R(0,-.198,1.05,.021,.081,.021,brass);
  B(0,-.198,1.124,.136,.03,.027,brass);
}

export function inspectionCovers(terrain) {
  surface(0);
  function cover(x,z,r) {
    const y=terrain(x,z);
    ring(x,y-.11,z,r+.115,.14,r+.091,0xa1947e,12);
    ring(x,y+.03,z,r,.021,r,iron,14);
    ring(x,y+.051,z,r-.034,.009,r-.034,0x555550,14);
    for(const i of [-1,0,1]) box(x+i*r*.37,y+.06,z,.023,.008,r*1.44,iron);
    for(const sign of [-1,1]) box(x+sign*r*.59,y+.06,z,.052,.009,.114,0x262624);
  }
  for(const {eye} of drains) cover(...eye,.26);
  const {x,z,length}=collector;
  for(const i of [-1,1]) cover(x,z+i*length*.27,.443);
}

// Match the pitch beside each of the two short service chimneys.
export function vents(sign,pitch) {
  surface(16);
  const x=sign*34.05,z=-32.04,y=palaceFloor+18.32-.95*pitch;
  const at=(u,v)=>[x+u*sign,y+pitch*u+.022,z+v];
  quad(at(-.24,-.22),at(.24,-.22),at(.24,.22),at(-.24,.22),lead);
  ring(x,y-.13,z,.119,.345,.079,lead,10);
  ring(x,y+.215,z,.075,1.14,.075,iron,10);
  ring(x,y+1.34,z,.103,.072,.103,lead,10);
  for(const s of [-1,1]) box(x+.066*s,y+1.4,z,.023,.126,.026,iron);
  ring(x,y+1.512,z,.15,.093,.014,iron,10);
}
