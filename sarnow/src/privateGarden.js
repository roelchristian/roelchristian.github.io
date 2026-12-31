// The screen follows the chancel and the chaplain's path. Keep the west
// door and belfry open from the south wicket, and the lime seat in sun.
import {terrain,trees} from './estate.js';
import {estateTree} from './estateTrees.js';
import {flowers,sward,foldedLeaf} from './botany.js';
import {surface,randomStream,tint,TAU,tri} from './mesh.js';

export const chapelGrove=[
  [78,18,11,'hornbeam'],[82,16,15,'lime'],[86.2,18.7,10,'hornbeam'],
  [89.6,25.8,12,'hornbeam'],[90.9,30.8,16,'lime'],[89,35.6,9,'hornbeam'],
  [101,32,13,'hornbeam'],[104,28,17,'beech'],[108,33,12,'lime'],
  [103,39,9.5,'hornbeam'],[71.5,23.4,7.8,'hornbeam'],[71,32,8.5,'hornbeam'],
  [71.3,54,9,'hornbeam'],[72.6,60,13,'lime'],[66,68.8,10,'hornbeam']
];

// Short, irregular drifts between the trees. The ends of the drifts
// feather out before the paving, leaving the path to the sacristy clear.
function chapelMargins(){
  const {cos,sin}=Math,rand=randomStream(187718);
  // Cool leaf mould beneath the limes. Let the outer clay meet the grass
  // irregularly, with a low colony of lily of the valley at each edge.
  for(const [x,z] of [[72.2,34.9],[72,47.3],[74,30.8],[88.4,32.2]]){
    const y=terrain(x,z);
    surface(36);
    const edge=i=>{
      const a=i*TAU/9,r=.56+.13*sin(4*a+x),u=x+r*cos(a),v=z+r*sin(a);
      return [u,terrain(u,v)-.019,v];
    };
    for(let j=0;j<9;j++)tri([x,y+.036,z],edge(j),edge(j+1),0x463b29,0x615737,0x574d34);
    for(let j=0;j<3;j++){
      const a=j*2.4+rand(),u=x+.36*cos(a),v=z+.38*sin(a),h=terrain(u,v)+.008;
      const p=(t,k,w=0)=>[u+t*cos(a)-w*sin(a),h+k,v+t*sin(a)+w*cos(a)];
      surface(71);
      for(const s of [-1,1])foldedLeaf(p(0,-.026),a+s*1.26,.14+.05*rand(),.22,1.07+.32*rand(),0x427132);
      surface(249);
      tri(p(0,-.025,-.004),p(0,-.025,.004),p(.029,.257),0x61823d);
      for(let i=0;i<4;i++){
        const d=.026+i*.022,b=.256-.005*i*i;
        const next=p(d+.022,.256-.005*(i+1)**2);
        tri(p(d,b,-.004),p(d,b,.004),next,0x628449);
        const top=p(d,b),tip=p(d,b-.028,.014);
        tri(top,p(d-.014,b-.025,-.008),tip,0xd7dfba,0xfffae5,0xf5f6d9);
        tri(top,tip,p(d+.014,b-.025,-.01),0xe7ead9,0xfffee9,0xebefd8);
      }
    }
  }
  // On the gravel, an intermittent pressed line where the chaplain
  // turns off for the sacristy. End before the threshold.
  surface(36);
  for(let j=0;j<25;j++){
    const z=20.04+rand()*6,x=75.2-.458*Math.max(0,23.9-z)+.28*(rand()-.5);
    const p=(u,v)=>[x+u,terrain(x+u,z+v)+.021,z+v];
    tri(p(-.047,0),p(.069,.005),p(.036,.133),0xa28e75,0xb8a387,0xb09d80);
  }
  surface(0);
}
export function buildPrivateGarden(){
  chapelMargins();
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
        if(rand()<.43) {
          const kind=rand()<.7?0:1;
          if(p<68 || p>95 || j===0 && kind===0) flowers(p,y,q,.6,kind);
        }
        surface(93);
        for(let k=0;k<3;k++)
          foldedLeaf([p,y+.015,q],r+k*1.93,.19+rand()*.24,.18,.19+.55*rand(),tint(0x517044,.8+.34*rand()));
      }
    }
  }
  surface(0);
}
