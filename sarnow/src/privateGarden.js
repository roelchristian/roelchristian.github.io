// The screen follows the chancel and the chaplain's path. Keep the west
// door and belfry open from the south wicket, and the lime seat in sun.
import {terrain,trees} from './estate.js';
import {estateTree} from './estateTrees.js';
import {flowers,sward,foldedLeaf} from './botany.js';
import {quad,box,ring,surface,randomStream,tint,TAU,tri} from './mesh.js';

export const chapelGrove=[
  [76,16,11,'hornbeam'],[81,12,14,'lime'],[89,17,10,'hornbeam'],
  [95,33,12,'hornbeam'],[96,40,14,'lime'],[97,54,9,'hornbeam'],
  [87,88,8,'pear'],[89,92,7,'apple'],[96,91,6,'apple'],
  [78,104,10,'hornbeam'],[78,109,11,'lime'],[77,117,9,'hornbeam'],
  [72,113,9,'hornbeam'],[72,128,10,'lime'],[53,132,11,'hornbeam']
];

// Short, irregular drifts between the trees. The ends of the drifts
// feather out before the paving, leaving the path to the sacristy clear.
function chapelMargins(){
  const {cos,sin}=Math,rand=randomStream(187718);
  // Cool leaf mould beneath the limes. Let the outer clay meet the grass
  // irregularly, with a low colony of lily of the valley at each edge.
  for(const [x,z] of [[76,103],[77,114],[72,117],[74,130]]){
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
    const z=104.1+rand()*3.2,x=55.25+.28*(rand()-.5);
    const p=(u,v)=>[x+u,terrain(x+u,z+v)+.021,z+v];
    tri(p(-.047,0),p(.069,.005),p(.036,.133),0xa28e75,0xb8a387,0xb09d80);
  }
  surface(0);
}
export function buildPrivateGarden(){
  chapelMargins();
  chapelTerrace();
  outerRosary();
  readingWalk();
  const rand=randomStream(185211);
  for(const [x,z,h,kind] of chapelGrove){
    const w=.019*h;
    if(trees.some(([u,v])=>Math.hypot(u-x,v-z)<1.9)) continue;
    trees.push([x,z,w+.37]);
    estateTree(x,terrain(x,z),z,h,w,kind);
  }
  for(const [x,z,u,v,n] of [
    [75.4,17,80,16,5],[88.6,25,89.7,30,4],
    [75,99,76,111,7],[71.3,21.8,71,36.6,8],
    [71,47,71.5,61.7,7],[82,83,82,94,5],
    [73,115,73,119,3],[95,91,99,93,4]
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

// A break in the low parapet leaves the western path and the prospect open.
function chapelTerrace(){
  const stone=0xd8c7aa, cap=0xe5d7bc, y=terrain(61,123);
  surface(16);
  for(const side of [-1,1]){
    const x=61+side*3.65;
    for(const z of [121.75,123.25,124.75,126.25])
      box(x,y-.085,z,4.64,.112,1.49,stone);
    box(x,y-.06,126.8,4.63,.61,.32,stone);
    box(x,y+.55,126.8,4.74,.086,.42,cap);
    for(const d of [-1.5,-.75,0,.75,1.5])trees.push([x+d,126.8,.48,'fixture']);
    for(const end of [-1,1]){
      const u=x+end*2.19;
      box(u,y-.06,126.8,.42,.79,.42,stone);
      box(u,y+.73,126.8,.53,.076,.53,cap);
      trees.push([u,126.8,.45,'fixture']);
    }
  }
  // Second bench opposite the old lime seat, both clear of the door.
  box(66,y+.416,124,.64,.10,2.8,cap);
  for(const z of [123,125])box(66,y-.06,z,.43,.48,.42,stone);
  for(const z of [123,124,125])trees.push([66,z,.48,'fixture']);
  surface(0);
}

// Two crescents flank the central path. Keep the rose heads low so the
// lancets of the apse remain visible from both wickets in the old wall.
function outerRosary(){
  const rand=randomStream(170688);
  const point=(t,r,h)=>{
    const x=61+5.6*r*Math.cos(t),z=83+12*r*Math.sin(t);
    return [x,terrain(x,z)+h,z];
  };
  for(const s of [0,Math.PI])for(let j=0;j<26;j++){
    const a=s-1.27+2.54*j/26,b=s-1.27+2.54*(j+1)/26;
    surface(36);
    quad(point(a,.747,.04),point(a,1,.04),point(b,1,.04),point(b,.747,.04),0x785331);
    surface(34);
    for(const r of [.747,1])quad(point(a,r-.03,.09),point(a,r+.03,.09),point(b,r+.03,.09),point(b,r-.03,.09),0x547036);
    const [x,y,z]=point((a+b)/2,.87,.047);
    trees.push([x,z,.62,'fixture']);
    ring(x,y,z,.27,.51,.47,0x526135,5);
    for(let i=0;i<5;i++){
      const t=i*2.4,h=y+.54+.11*rand();
      surface(33,6+(j%9));
      const u=x+.3*Math.cos(t),v=z+.3*Math.sin(t);
      tri([u-.108,h-.07,v],[u+.106,h-.074,v],[u,h+.08,v],j%4?0xcf6976:0xf0d2bc);
      tri([u,h-.07,v-.09],[u,h-.07,v+.1],[u,h+.08,v],j%4?0xea9891:0xffeed1);
    }
  }
  surface(0);
}

function readingWalk(){
  const oak=0x846749,olive=0x536347;
  const y=terrain(79,26.5);
  surface(0);
  for(const x of [77.35,80.65]){
    for(const z of [23.3,25.4,27.6,29.7]){
      box(x,y-1.35,z,.145,3.71,.145,oak);
      trees.push([x,z,.32,'fixture']);
    }
    box(x,y+2.36,26.5,.166,.157,7.25,oak);
  }
  for(let i=0;i<=13;i++){
    const z=23+i*7/13;
    box(79,y+2.52,z,3.84,.107,.113,oak);
    surface(34);
    for(const x of [77.7,80.2]) box(x,y+2.6,z,.98,.22+.088*Math.sin(i),.58,olive);
    surface(0);
  }
  box(79,y+.41,23.65,2.45,.092,.55,oak);
  for(const x of [78.1,79.9])box(x,y-.68,23.65,.13,1.11,.35,oak);
  for(const x of [78,79,80])trees.push([x,23.65,.42,'fixture']);
  // Narrow kitchen beds inside the rectory hedge.
  for(const x of [84.2,97.8])for(const z of [102,107,112]){
    const h=terrain(x,z);
    surface(36); box(x,h-.15,z,1.5,.21,4,0x735332);
    surface(34);
    for(let j=-2;j<=2;j++)box(x,h+.04,z+j*.71,1.32,.16,.39,olive);
  }
  surface(0);
}
