// Gate lodges and the weir lodge. Only footprints
// are given on XVI. The shutters and hipped roofs follow the upper court.
import {lantern as lightAt} from './illumination.js';
import {ring,surface} from './mesh.js';
import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {lodges} from './grounds.js';

// Glazed lanterns hung from brackets, with ventilated copper caps.
function lantern(x,y,z,side) {
  const {block}=frame(x,y,z);
  const metal=0x34413e;
  block(0,2.59,side*.05,.135,.44,.105,metal);
  block(0,2.92,side*.33,.063,.07,.67,metal);
  const v=side*.48;
  surface(0,lightAt([x,y+2.39,z+v],.21));
  block(0,2.18,v,.30,.42,.30,0xd4bf89);
  surface(0);
  for(const a of [-1,1]) for(const b of [-1,1])
    block(a*.15,2.16,v+b*.15,.029,.46,.029,metal);
  for(const h of [2.13,2.55]) block(0,h,v,.39,.057,.39,metal);
  ring(x,y+2.61,z+v,.292,.15,.089,0x485a50,8);
  ring(x,y+2.76,z+v,.073,.113,.064,metal,8);
  ring(x,y+2.87,z+v,.082,.08,.039,metal,8);
  ring(x,y+2.01,z+v,.036,.126,.094,metal,8);
}

export function buildLodges() {
  for(const [i,[x,z,w,d]] of lodges.entries()) {
    const y=terrain(x,z),gate=i<2,h=gate?4.35:3.6;
    const {block,roof,bay}=frame(x,y,z);
    block(0,-2,0,w,2.52,d,0xb0a187);
    block(0,.5,0,w,h-.5,d,gate?0xe3ca96:0x9e7858);
    block(0,h-.36,0,w+.29,.36,d+.29,0xe5d6bc);
    roof(0,h,0,w+.8,d+.8,3,Math.max(.1,w-d),Math.max(.1,d-w),gate?0x505e60:0x725849);
    block(-2,h,2,.78,3.5,.81,0xb0795e);
    block(-2,h+3.44,2,.93,.23,.95,0xcbb495);
    for(const s of [-1,1]) {
      const end=frame(x,y,z,Math.PI/2);
      if(gate) {
        end.block(0,h-.48,-s*(w/2+.045),d+.13,.11,.19,0xb7a480);
        end.block(0,.45,-s*(w/2+.024),d+.13,.11,.13,0xc8b596);
      }
      for(const u of [-2.67,0,2.67]) end.bay(u,1,-s*w/2,1.05,1.79,-s,'shutter');
      // The fixed grille meets the wall in the central bay. Give the
      // porter a door clear of the grille, overlooking the approach.
      const inside=gate && (i===0?s<0:s>0);
      if(inside) {
        lantern(x-1.65,y,z+s*d/2,s);
        bay(-3,.24,s*d/2,1.31,2.53,s,'door');
        bay(3,1,s*d/2,1.1,1.8,s,'shutter');
        for(let j=0;j<2;j++) block(-3,-.3,s*(d/2+.23+j*.36),1.93,.54-j*.13,.41,0xb8a98f);
        block(-3,2.94,s*(d/2+.19),1.97,.13,.46,0xf5e6c7);
        block(-2.58,1.19,s*(d/2+.145),.085,.18,.066,0xa17b43);
        for(const dir of [-1,1]) {
          block(-3+dir*.78,.28,s*(d/2+.074),.175,2.64,.19,0xf1dfb8);
          block(-3+dir*.78,2.72,s*(d/2+.09),.24,.17,.24,0xd3bd99);
        }
      } else {
        // Only the detached weir lodge has a second entrance.
        if(!gate) bay(0,.1,s*d/2,1.45,2.7,s,'door');
        for(const u of [-2.95,2.95]) bay(u,1,s*d/2,1.1,1.8,s,'shutter');
      }
      if(gate) {
        block(0,h-.48,s*(d/2+.045),w+.13,.11,.19,0xb7a480);
        if(inside) {
          for(const sign of [-1,1]) {
            const len=w/2+3*sign-.83;
            block(-3+sign*(.83+len/2),.45,s*(d/2+.024),len,.11,.13,0xc8b596);
          }
        } else {
          // The boundary pier is bonded into a solid pier between the windows.
          // Keep the water table continuous beneath the shallow pilaster.
          block(0,.45,s*(d/2+.024),w,.11,.13,0xc8b596);
          block(0,.56,s*(d/2+.042),.83,h-1.04,.095,0xefe0c1);
          block(0,h-.62,s*(d/2+.06),.96,.14,.135,0xe5d6bc);
        }
        for(const dir of [-1,1]) {
          for(let j=0;j<8;j++) {
            const a=j%2?.49:.73;
            block(dir*(w/2-a/2+.045),.58+.42*j,s*(d/2-.18),a,.395,.48,0xefe0c1);
            block(dir*(w/2-.17),.58+.42*j,s*(d/2-a/2+.045),.43,.395,a,0xefe0c1);
          }
        }
      }
    }
  }
}
