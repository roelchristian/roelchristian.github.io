import {build as northwest} from './northwestYard.js';
import {build as oak} from './oakYard.js';
import {build as wolka} from './wolkaYard.js';
import {build as upper} from './upperYard.js';
import {countryRails} from './outfarmPlan.js';
import {terrain} from './estate.js';
import {box,quad,surface,tint} from './mesh.js';

export function buildFarmCountry() {
  northwest(); oak(); wolka(); upper();
  surface(52);
  const planted=new Set();
  for(const [x,z,a,b] of countryRails) {
    const n=Math.ceil(Math.hypot(a-x,b-z)/3.45);
    let last;
    for(let i=0;i<=n;i++) {
      const u=x+(a-x)*i/n,v=z+(b-z)*i/n,y=terrain(u,v),key=u+','+v;
      const top=y+1.07+.045*Math.sin(u+v);
      if(!planted.has(key)) {
        box(u,y-.19,v,.133,top-y+.22,.133,0x604633);
        planted.add(key);
      }
      const p=h=>[u,top+h,v];
      if(last) for(const h of [-.24,-.68])
        quad(last(h),p(h),p(h+.115),last(h+.115),tint(0x856547,.92+.06*(i%4)));
      last=p;
    }
  }
  surface(0);
}
