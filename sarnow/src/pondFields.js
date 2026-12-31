import {pondPlots} from './pondFieldPlan.js';
import {quad,ring,surface,randomStream,tint} from './mesh.js';
import {drying,sheaves,stubble} from './harvestSeason.js';
export {pondPlots,pondFieldTint,pondClearing} from './pondFieldPlan.js';

// Put the detail at the road end of each strip. Grass, cut straw and earth
// follow the hillside independently, without a second skin over the turf.
export function buildPondFields(terrain) {
  const random=randomStream(18850717);
  for(const {points:[a,b,,d],kind,left,right,a:depth} of pondPlots){
    const hay=kind==='meadow',grain=kind==='grain';
    function at(u,v) {
      const x=a[0]+(b[0]-a[0])*u/(right-left)+(d[0]-a[0])*v/depth;
      const z=a[1]+(b[1]-a[1])*u/(right-left)+(d[1]-a[1])*v/depth;
      return [x,terrain(x,z),z];
    }
    // Short, uneven windrows after the scythe, standing stubble on the
    // middle strip, a group of ridged potato beds at the southern headland.
    const [count,pitch,radius,rise,base,top]=hay?[3,3.1,.73,.41,0x837242,0xb6a45b]:
      grain?[6,1.4,.23,.2,0x958047,0xc6ae66]:[9,.84,.36,.21,0x68452f,0x846240];
    surface(hay?drying:grain?stubble:16);
    for(let i=0;i<count;i++){
      const start=3.8+random()*1.6,run=13+random()*8;
      let last;
      for(let j=0;j<=7;j++){
        const u=4+pitch*i+(random()-.5)*(hay?.53:.09),v=start+j*run/7;
        const l=at(u-radius,v),m=at(u,v),r=at(u+radius,v);
        l[1]-=.15;r[1]-=.15;
        m[1]+=rise*(j===0||j===7?.2:.84+.33*random());
        if(last){
          quad(last[0],l,m,last[1],base);
          quad(last[1],m,r,last[2],tint(top,.94+.12*random()));
        }
        last=[l,m,r];
      }
    }
    if(!hay&&!grain)continue;
    surface(hay?drying:sheaves);
    for(let j=0;j<(hay?3:6);j++){
      const [x,y,z]=at(18+random()*1.5,6+j*(hay?7:3.2)+random());
      const h=1.06+.32*random();
      if(hay){
        ring(x,y-.35,z,1.48,h+.35,.89,0x96884a,6,.94,false);
        ring(x,y+h,z,.89,.52,0,0xb5a360,6,.94);
      }else{
        ring(x,y-.29,z,.71,h*.6+.29,.26,0xa98644,5,1,false);
        ring(x,y+h*.6,z,.26,h*.38,.43,0xb99952,5,1,false);
        ring(x,y+h*.98,z,.43,.24,0,0xd1b771,5);
      }
    }
  }
  surface(0);
}
