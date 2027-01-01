import {roseAxis} from './roseWalk.js';
// The screen follows the chancel and the chaplain's path. Keep the west
// door and belfry open from the south wicket, and the lime seat in sun.
import {terrain,trees} from './estate.js';
import {estateTree} from './estateTrees.js';
import {flowers,sward,foldedLeaf} from './botany.js';
import {quad,box,ring,surface,randomStream,tint,TAU,tri} from './mesh.js';

export const chapelGrove=[
  // A staggered screen from the palace to the reading walk.
  [120,10,9,'apple'],[131,3,14,'lime'],[122,-8,12,'hornbeam'],[127,-2,15,'lime'],
  [118,16,11,'hornbeam'],[124,16,12,'lime'],[133,34,10,'hornbeam'],
  [139,45,14,'lime'],[144,46,9,'hornbeam'],
];
export function buildPrivateGarden(){
  readingWalk();

  const rand=randomStream(185211);
  for(const [x,z,h,kind] of chapelGrove){
    const w=.019*h;
    if(trees.some(([u,v])=>Math.hypot(u-x,v-z)<1.9)) continue;
    trees.push([x,z,w+.37]);
    estateTree(x,terrain(x,z),z,h,w,kind);
  }
  for(const [x,z,u,v,n] of [
    [115,9,115,14,3],[122,11,129,14,5],
    [116,30,116,39,5]
  ]) {
    for(let i=0;i<n;i++) {
      const t=(i+.28+.4*rand())/n,a=x+(u-x)*t+rand()-.5,b=z+(v-z)*t+rand()-.5;
      const h=.68+.88*Math.sin(t*Math.PI)+.56*rand();
      estateTree(a,terrain(a,b),b,h,.038,i%3===0?'elder':i%3===1?'hazel':'spindle');
      for(let j=0;j<4;j++) {
        const r=rand()*TAU,p=a+Math.cos(r)*1.03,q=b+Math.sin(r)*1.03,y=terrain(p,q);
        sward(p,y,q,.16);
        if(rand()<.43) {
          const kind=rand()<.7?0:1;
          if(p<89 || p>116 || j===0 && kind===0) flowers(p,y,q,.6,kind);
        }
        surface(93);
        for(let k=0;k<3;k++)
          foldedLeaf([p,y+.015,q],r+k*1.93,.19+rand()*.24,.18,.19+.55*rand(),tint(0x517044,.8+.34*rand()));
      }
    }
  }
  surface(0);
}

function readingWalk(){
  const oak=0x846749,olive=0x536347,y=terrain(120,23);
  // The two open bays at the transverse walk are wide enough for
  // the breakfast path to pass through without crossing a post.
  surface(0);
  for(const z of [21.2,24.8]){
    for(const x of [115,117.5,120,122.5,125]){
      box(x,y-.19,z,.155,2.61,.155,oak);
      box(x,y-.10,z,.27,.36,.27,0xb7a58d);
      box(x,y+2.21,z,.32,.15,.26,oak);
      trees.push([x,z,.32,'fixture']);
    }
    box(120,y+2.36,z,10.32,.157,.166,oak);
  }
  for(let i=0;i<=15;i++){
    const x=115+i*10/15;
    box(x,y+2.52,23,.113,.107,4.16,oak);
    surface(74);
    for(const z of [21.68,24.32]){
      if(i%5===2)continue;
      box(x,y+2.59,z,.77,.22+.088*Math.sin(i),1.15+.29*Math.cos(i),olive);
    }
    surface(0);
  }
  for(const x of [121.25]){
    for(const z of [24.15,24.32,24.49])box(x,y+.41,z,2.1,.085,.156,oak);
    for(const u of [x-.78,x+.78])box(u,y-.08,24.32,.14,.49,.35,oak);
    for(const u of [x-.75,x,x+.75])trees.push([u,24.32,.42,'fixture']);
  }
  surface(0);
}
