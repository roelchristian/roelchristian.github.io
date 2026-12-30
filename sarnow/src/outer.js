// Gate lodges and the weir lodge. Only footprints
// are given on XVI. The shutters and hipped roofs follow the upper court.
import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {ring} from './mesh.js';
import {lodges} from './grounds.js';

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
      for(const u of [-2.67,0,2.67]) end.bay(u,1,-s*w/2,1.05,1.79,-s,'shutter');
      bay(0,.1,s*d/2,1.45,2.7,s,'door');
      for(const u of [-2.95,2.95]) bay(u,1,s*d/2,1.1,1.8,s,'shutter');
    }
  }
  for(const z of [-30.8,-40.4]) {
    const {block}=frame(-467,terrain(-467,z),z);
    block(0,-.2,0,1.14,3.72,1.14,0xd7bc88);
    block(0,3.5,0,1.47,.31,1.47,0xf4dfb8);
    ring(-467,terrain(-467,z)+3.81,z,.16,.47,.51,0xd4c6a4);
    ring(-467,terrain(-467,z)+4.28,z,.51,.55,.04,0xefddbd);
  }
}
