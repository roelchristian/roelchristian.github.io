import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {register} from './exteriorDetail.js';
import {bush,sward,flowers} from './botany.js';
import {ring,surface,tint,quad} from './mesh.js';
import {dairy,edges} from './wolkaPlan.js';

const oak=0x64452f,pine=0xa77e50,iron=0x473e32;
export function build() {
  const [x,z]=dairy,{p,block,roof}=frame(x,terrain(x,z),z);
  surface(51);
  block(0,-.18,0,11.23,.24,6.31,0x928776);
  surface(50,Math.min(127,Math.round((terrain(x,z)+12)*2)));
  block(0,0,-3,11,2.88,.2,0xeee2c8);
  for(const s of [-1,1]) block(s*5.5,0,0,.2,1.44,6,0xddd0b5);
  surface(52);
  for(const u of [-5.5,-1.8,1.8,5.5]) {
    block(u,.05,3,.2,2.82,.2,oak);
    block(u,2.73,0,.19,.21,6.65,oak);
    for(const s of [-1,1]) {
      if(Math.abs(u+s)>5.6) continue;
      const at=(t,h)=>p(u+s*t,h,3);
      quad(at(0,1.96),at(0,2.2),at(.64,2.72),at(.92,2.72),pine);
    }
  }
  for(const s of [-1,1]) {
    block(0,2.68,s*3,11.55,.23,.22,oak);
    block(5.5*s,1.42,0,.28,.11,6,oak);
    for(let j=0;j<6;j++) block(5.5*s,1.58+j*.195,0,.09,.125,6,0x936846);
  }
  roof(0,2.94,0,12.46,7.85,2.51,7.8,.14,0x6e5a48,false,42);
  surface(52);
  for(const h of [.72,1.41]) block(0,h,-2.37,9.6,.092,.82,pine);
  for(const u of [-4.6,-1.56,1.56,4.6]) block(u,0,-2.08,.1,1.6,.11,oak);
  block(-4.71,.83,.72,1,.11,3,pine);
  for(const s of [-1,1]) for(const t of [-1,1]) block(-4.71+s*.4,0,.72+t*1.36,.12,.85,.12,oak);
  surface(0);
  // Scalding tub on the wash bench, two upright dash churns on the flags.
  for(const [u,h,v,r,H] of [[-4.71,.94,1.53,.33,.36],[3.31,.06,.94,.23,.85],[4.19,.06,1,.27,.97]]) {
    const tub=h>.5;
    ring(...p(u,h,v),r,H,r*(tub?1.22:.73),pine,12);
    for(const f of [.12,.79]) ring(...p(u,h+H*f,v),r*(1.05+f*(tub?.22:-.27)),.04,r*(1.05+f*(tub?.22:-.27)),iron,12);
    if(tub) ring(...p(u,h+H,v),.37,.006,.37,0x615346,12);
    else {
      ring(...p(u,h+H,v),r*.8,.05,r*.8,oak,12);
      ring(...p(u,h+H+.05,v),.024,.61,.024,0xc29562,7);
    }
  }
  register(p(0,1,-2),6,()=>{
    for(let j=0;j<17;j++) {
      const u=-4.2+j*.525,v=-2.36+.044*Math.sin(j);
      const clay=tint(j%3?0x994e2e:0xb38a54,.9+j%4*.064);
      for(const h of [.812,1.502]) {
        if(j>11 && h>1) continue;
        ring(...p(u,h,v),.145,.134,.222,clay,14);
        ring(...p(u,h+.134,v),.231,.018,.231,clay,14);
        ring(...p(u,h+.152,v),.207,.002,.207,h<1?0xffefca:0x5d3824,14);
      }
    }
    for(let i=0;i<5;i++) block(-4.68,.94+i*.022,-.21,.63,.021,.75,i%2?0xc0ae90:0xe7ddc7);
    surface(0);
  });
  for(const line of edges) for(let i=1;i<line.length;i++) {
    const [a,b]=line[i-1],[c,d]=line[i];
    for(let j=1;j<8;j++) {
      const u=a+(c-a)*j/8+.66,v=b+(d-b)*j/8+.34*Math.sin(j),y=terrain(u,v);
      if((i+j)%5===0) bush(u,y,v,.83+.26*Math.sin(v));
      else sward(u,y,v,.34+.14*Math.cos(u));
      if(j===3) flowers(u,y,v,.41,i%3);
    }
  }
}
