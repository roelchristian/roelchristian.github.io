import {roseAxis} from './roseWalk.js';
// The screen follows the chancel and the chaplain's path. Keep the west
// door and belfry open from the south wicket, and the lime seat in sun.
import {terrain,trees} from './estate.js';
import {estateTree} from './estateTrees.js';
import {flowers,sward,foldedLeaf} from './botany.js';
import {quad,box,ring,surface,randomStream,tint,TAU,tri} from './mesh.js';

export const chapelGrove=[
  // A staggered screen from the palace to the reading walk.
  [120,10,9,'apple'],[131,3,14,'lime'],[125,-8,12,'hornbeam'],[127,-2,15,'lime'],
  [118,16,11,'hornbeam'],[124,16,12,'lime'],[133,34,10,'hornbeam'],
  [134,40,14,'lime'],[134,54,9,'hornbeam'],[54,32,7,'apple'],
  [54,86,8,'pear'],[64,89,10,'hornbeam'],
  // The orchard loosens into the chaplain’s garden. Keep the middle
  // lane clear for baskets and barrows through the east hedge.
  [113,103,6,'pear'],[119,105,7,'apple'],[124,102,6,'apple'],[131,105,8,'pear'],
  [112,112,7,'apple'],[118,111,6,'pear'],[125,111,7,'apple'],[132,113,6,'apple'],
  [114,119,7,'pear'],[120,118,6,'apple'],[124.5,119,7,'pear'],[132,120,6,'apple'],
  [99,131,10,'hornbeam'],[98,144,9,'hornbeam'],[95,140,9,'hornbeam'],
  [74,159,11,'lime']
];

// Short, irregular drifts between the trees. The ends of the drifts
// feather out before the paving, leaving the path to the sacristy clear.
function chapelMargins(){
  const {cos,sin}=Math,rand=randomStream(187718);
  // Cool leaf mould beneath the limes. Let the outer clay meet the grass
  // irregularly, with a low colony of lily of the valley at each edge.
  for(const [x,z] of [[97,130],[98,144],[95,144],[95,157]]){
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
    const z=131.1+rand()*3.2,x=roseAxis-5.75+.28*(rand()-.5);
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
  flowerPromenade();
  const rand=randomStream(185211);
  for(const [x,z,h,kind] of chapelGrove){
    const w=.019*h;
    if(trees.some(([u,v])=>Math.hypot(u-x,v-z)<1.9)) continue;
    trees.push([x,z,w+.37]);
    estateTree(x,terrain(x,z),z,h,w,kind);
  }
  for(const [x,z,u,v,n] of [
    [115,9,115,14,3],[122,11,129,14,5],
    [96,126,97,138,6],[98,31,98,43,5],
    [98,61,99,76,6],[110,100,110,113,4],
    [94,142,94,146,3],[126,122,130,123,3]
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

// A break in the low parapet leaves the western path and the prospect open.
function chapelTerrace(){
  const stone=0xd8c7aa, cap=0xe5d7bc, y=terrain(roseAxis,150);
  surface(16);
  for(const side of [-1,1]){
    const x=roseAxis+side*3.86;
    for(const z of [148.75,150.25,151.75,153.25])
      box(x,y-.085,z,4.64,.112,1.49,stone);
    box(x,y-.06,153.8,4.63,.61,.32,stone);
    box(x,y+.55,153.8,4.74,.086,.42,cap);
    for(const d of [-1.45,-.75,0,.75,1.45])trees.push([x+d,153.8,.48,'fixture']);
    for(const end of [-1,1]){
      const u=x+end*2.19;
      box(u,y-.06,153.8,.42,.79,.42,stone);
      box(u,y+.73,153.8,.53,.076,.53,cap);
      trees.push([u,153.8,.45,'fixture']);
    }
  }
  // Second bench opposite the old lime seat, both clear of the door.
  box(roseAxis+5,y+.416,151,.64,.10,2.8,cap);
  for(const z of [150,152])box(roseAxis+5,y-.06,z,.43,.48,.42,stone);
  for(const z of [150,151,152])trees.push([roseAxis+5,z,.48,'fixture']);
  surface(0);
}

// Two crescents flank the central path. Keep the rose heads low so the
// lancets of the apse remain visible from both wickets in the old wall.
function outerRosary(){
  const rand=randomStream(170688);
  const point=(t,r,h)=>{
    const x=roseAxis+8*r*Math.cos(t),z=104+15*r*Math.sin(t);
    return [x,terrain(x,z)+h,z];
  };
  for(const s of [0,Math.PI])for(let j=0;j<26;j++){
    const a=s-1.27+2.54*j/26,b=s-1.27+2.54*(j+1)/26;
    surface(36);
    quad(point(a,.84,.04),point(a,1,.04),point(b,1,.04),point(b,.84,.04),0x785331);
    surface(34);
    for(const r of [.84,1])quad(point(a,r-.03,.09),point(a,r+.03,.09),point(b,r+.03,.09),point(b,r-.03,.09),0x547036);
    const [x,y,z]=point((a+b)/2,.92,.047);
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

// Leave the cross walk to the east and west wickets open. Each border
// has a low band of foliage with scattered taller heads and standards.
function flowerPromenade(){
  const rand=randomStream(188508);
  for(const x of [54,65])for(const start of [36,62]){
    const p=(z,d,h)=>{
      const u=x+.63*Math.sin(.28*z)+d;
      return [u,terrain(u,z)+h,z];
    };
    for(let j=0;j<16;j++){
      const z=start+j,w=t=>.33+1.19*Math.sin(Math.PI*t/16)**.52;
      surface(36);
      quad(p(z,-w(j),.031),p(z,w(j),.031),p(z+1,w(j+1),.031),p(z+1,-w(j+1),.031),0x826747);
      for(const side of [-1,1]){
        const [u,y,v]=p(z+.5,side*w(j+.5)*.52,.036);
        surface(73);
        ring(u,y,v,.44,.38+rand()*.24,.36,side===1?0x688451:0x7b9553,5);
        flowers(u,y,v,.91+rand()*.26,(j>>2)%3);
      }
      if(j%5!==2)continue;
      const [u,y,v]=p(z+.5,0,.031);
      surface(39);
      ring(u,y,v,.034,1.02,.026,0x665537,4);
      surface(74);
      ring(u,y+.84,v,.37,.38,.31,0x57713d,6);
      surface(33,6+j%9);
      for(let k=0;k<7;k++){
        const a=k*TAU/7,h=y+1.22+rand()*.1;
        const b=u+.24*Math.cos(a),d=v+.24*Math.sin(a),c=j===7?0xf7e5c9:0xdc8990;
        tri([b-.08,h-.07,d],[b+.08,h-.07,d],[b,h+.07,d],c);
        tri([b,h-.07,d-.08],[b,h-.07,d+.08],[b,h+.07,d],c);
      }
      trees.push([u,v,.66,'fixture']);
    }
  }
  surface(0);
}

function readingWalk(){
  const oak=0x846749,olive=0x536347,y=terrain(114,23);
  // The two open bays at the transverse walk are wide enough for
  // the breakfast path to pass through without crossing a post.
  surface(0);
  for(const z of [21.2,24.8]){
    for(const x of [103,106,109,112,115,120,122.5,125]){
      box(x,y-.19,z,.155,2.61,.155,oak);
      box(x,y-.10,z,.27,.36,.27,0xb7a58d);
      box(x,y+2.21,z,.32,.15,.26,oak);
      trees.push([x,z,.32,'fixture']);
    }
    box(114,y+2.36,z,22.32,.157,.166,oak);
  }
  for(let i=0;i<=33;i++){
    const x=103+i*22/33;
    box(x,y+2.52,23,.113,.107,4.16,oak);
    surface(74);
    for(const z of [21.68,24.32]){
      if(i%5===2)continue;
      box(x,y+2.59,z,.77,.22+.088*Math.sin(i),1.15+.29*Math.cos(i),olive);
    }
    surface(0);
  }
  for(const x of [110.5,121.25]){
    for(const z of [24.15,24.32,24.49])box(x,y+.41,z,2.1,.085,.156,oak);
    for(const u of [x-.78,x+.78])box(u,y-.08,24.32,.14,.49,.35,oak);
    for(const u of [x-.75,x,x+.75])trees.push([u,24.32,.42,'fixture']);
  }
  // Narrow kitchen beds inside the rectory hedge.
  for(const x of [115.2,128.8])for(const z of [131,136,141]){
    const h=terrain(x,z);
    surface(36); box(x,h-.15,z,1.5,.21,4,0x735332);
    surface(34);
    for(let j=-2;j<=2;j++)box(x,h+.04,z+j*.71,1.32,.16,.39,olive);
  }
  surface(0);
}
