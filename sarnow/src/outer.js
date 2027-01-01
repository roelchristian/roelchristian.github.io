// Gate lodges and the weir lodge. Only footprints
// are given on XVI. The shutters and hipped roofs follow the upper court.
import {lantern as lightAt} from './illumination.js';
import {ring,surface} from './mesh.js';
import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {lodges,porters,lodgeEaves,lodgeRidge} from './lodgePlan.js';
import {palette} from './palacePalette.js';
import {lodgeCraft} from './lodgeCraft.js';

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
    const y=terrain(x,z),gate=i<2,h=gate?lodgeEaves:3.6;
    const {block,roof,bay}=frame(x,y,z);
    if(gate) lodgeCraft(porters[i],y);
    else {
      block(0,-2,0,w,2.52,d,0xb0a187);
      block(0,.5,0,w,h-.5,d,0x9e7858);
      block(0,h-.36,0,w+.29,.36,d+.29,0xe5d6bc);
    }
    // The built cornice carries the blue slate directly. The weir
    // cottage retains its timber soffit and its original covering.
    roof(0,h,0,w+.8,d+.8,gate?lodgeRidge-h:3,Math.max(.1,w-d),Math.max(.1,d-w),
      gate?palette.slate:0x725849,false,gate?11:4,!gate);
    if(!gate){
      block(-2,h,2,.78,3.5,.81,0xb0795e);
      block(-2,h+3.44,2,.93,.23,.95,0xcbb495);
    }
    for(const s of [-1,1]) {
      if(!gate){
        const end=frame(x,y,z,Math.PI/2);
        for(const u of [-2.67,0,2.67]) end.bay(u,1,-s*w/2,1.05,1.79,-s,'shutter');
        bay(0,.1,s*d/2,1.45,2.7,s,'door');
        for(const u of [-2.95,2.95]) bay(u,1,s*d/2,1.1,1.8,s,'shutter');
        continue;
      }
      // On the park side of the screen, just beyond the village corner.
      const inside=s===-porters[i].sign;
      if(inside) {
        lantern(x-1.65,y,z+s*d/2,s);
        for(let j=0;j<2;j++) block(-3,-.3,s*(d/2+.205+j*.36),1.93,.54-j*.13,.41,0xb8a98f);
        for(const dir of [-1,1]) {
          block(-3+dir*.78,.24,s*(d/2+.074),.175,2.6,.19,0xf1dfb8);
          block(-3+dir*.78,2.72,s*(d/2+.09),.24,.17,.24,0xd3bd99);
        }
      }
      {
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
