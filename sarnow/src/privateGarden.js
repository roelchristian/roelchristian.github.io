// The screen follows the chancel and the chaplain's path. Keep the west
// door and belfry open from the south wicket, and the lime seat in sun.
import {terrain,trees} from './estate.js';
import {estateTree} from './estateTrees.js';
import {flowers,sward,foldedLeaf} from './botany.js';
import {surface,randomStream,tint,TAU} from './mesh.js';

export const chapelGrove=[
  [78,18,11,'hornbeam'],[82,16,15,'lime'],[86.2,18.7,10,'hornbeam'],
  [89.6,25.8,12,'hornbeam'],[90.9,30.8,16,'lime'],[89,35.6,9,'hornbeam'],
  [101,32,13,'hornbeam'],[104,28,17,'beech'],[108,33,12,'lime'],
  [103,39,9.5,'hornbeam'],[71.5,23.4,7.8,'hornbeam'],[71,32,8.5,'hornbeam'],
  [71.3,54,9,'hornbeam'],[72.6,60,13,'lime'],[66,68.8,10,'hornbeam']
];

// Short, irregular drifts between the trees. The ends of the drifts
// feather out before the paving, leaving the path to the sacristy clear.
export function buildPrivateGarden(){
  const rand=randomStream(185211);
  for(const [x,z,h,kind] of chapelGrove){
    const w=.019*h;
    if(trees.some(([u,v])=>Math.hypot(u-x,v-z)<1.9)) continue;
    trees.push([x,z,w+.37]);
    estateTree(x,terrain(x,z),z,h,w,kind);
  }
  for(const [x,z,u,v,n] of [
    [77.9,20.2,85.8,19.1,8],[87.9,23.9,89.1,34.6,9],
    [102,26,104.8,36.6,8],[71.3,21.8,70.8,36.6,10],
    [70.6,47,71.2,61.7,10],[60.4,67.1,66.5,68,6],
    [43.1,67.4,49.9,67.1,6],[42.8,16.9,47.3,16.2,5]
  ]) {
    for(let i=0;i<n;i++) {
      const t=(i+.28+.4*rand())/n,a=x+(u-x)*t+rand()-.5,b=z+(v-z)*t+rand()-.5;
      const h=.68+.88*Math.sin(t*Math.PI)+.56*rand();
      estateTree(a,terrain(a,b),b,h,.038,i%3===0?'elder':i%3===1?'hazel':'spindle');
      for(let j=0;j<4;j++) {
        const r=rand()*TAU,p=a+Math.cos(r)*1.03,q=b+Math.sin(r)*1.03,y=terrain(p,q);
        sward(p,y,q,.16);
        if(rand()<.43) flowers(p,y,q,.6,rand()<.7?0:1);
        surface(93);
        for(let k=0;k<3;k++)
          foldedLeaf([p,y+.015,q],r+k*1.93,.19+rand()*.24,.18,.19+.55*rand(),tint(0x517044,.8+.34*rand()));
      }
    }
  }
  surface(0);
}
