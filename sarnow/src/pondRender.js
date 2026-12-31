// A single shallow sheet per basin. Its buried margin lets the depth test
// find the bank even on a coarser patch of surrounding ground.
import {localMesh,surface,tri} from './mesh.js';
import {ponds,pondOutline} from './ponds.js';
import {longIndex,spill} from './longPond.js';
import {pondDrop} from './pondClimate.js';

const colours=[0x305752,0x506955,0x506953,0x68684a,0x254644,0x636c50,0x4d5740,0x284c48];
const turn=([x,z],[u,v],[a,b])=>(u-x)*(b-z)-(v-z)*(a-x);

export function pondMesh(i,drop) {
  const ring=pondOutline(i,drop,1.09);
  if(ring.length<3) return null;
  // A triangle fan would bridge the inside bend of the old river channel.
  const y=ponds[i].level-drop;
  const vertex=([x,z])=>[x,y,z];
  if(ring.reduce((sum,a,j)=>sum+turn([0,0],a,ring[(j+1)%ring.length]),0)>0) ring.reverse();
  return localMesh(()=>{
    surface(253);
    while(ring.length>2) {
      const n=ring.length;
      for(let j=0;j<n;j++) {
        const a=ring[(j+n-1)%n],b=ring[j],c=ring[(j+1)%n];
        const cross=turn(a,b,c);
        if(cross>1e-9) continue;
        if(cross< -1e-9) {
          if(ring.some(p=>p!==a && p!==b && p!==c &&
              turn(a,b,p)<=0 && turn(b,c,p)<=0 && turn(c,a,p)<=0)) continue;
          tri(vertex(a),vertex(b),vertex(c),colours[i]);
        }
        ring.splice(j,1);
        break;
      }
      if(ring.length===n) break;
    }
  });
}

// Both renderers retain only the latest visible stage of each pond. The
// broad-phase test is independent of the changing shoreline and water level.
export const pondDepth=ponds[longIndex].depth;
const longBounds={l:1760,r:2060,n:-430,f:-308,b:spill-pondDepth,t:spill};
// Only replace the distant mesh when the water plane can actually be seen.
export function longSurface(x,y,z,seen) {
  const level=spill-pondDrop(longIndex);
  return seen && y>level && y<level+175 && x>1530 && x<2290 &&
    z> -660 && z< -78 && seen(longBounds) ? level : 0;
}
export function pondPass(prepare,release) {
  const cache=ponds.map(({x,z,level,depth},i)=>{
    const box={l:x,r:x,n:z,f:z,b:level-depth,t:level};
    for(const [a,b] of pondOutline(i,0,1.09)) {
      box.l=Math.min(a,box.l);box.r=Math.max(a,box.r);
      box.n=Math.min(b,box.n);box.f=Math.max(b,box.f);
    }
    return {box};
  });
  return (seen,draw,localWater=0)=>{
    for(let i=0;i<cache.length;i++) {
      if(localWater && i===longIndex) continue;
      const item=cache[i];
      if(!seen(item.box)) continue;
      const drop=pondDrop(i);
      if(drop!==item.drop) {
        if(item.mesh) release?.(item.mesh);
        const sheet=pondMesh(i,drop);
        item.mesh=sheet && prepare(sheet);
        item.drop=drop;
      }
      if(item.mesh) draw(item.mesh);
    }
  };
}
