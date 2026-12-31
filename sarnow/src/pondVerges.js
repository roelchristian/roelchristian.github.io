// The eastern side falls away below the dam. Leave the western shoulder
// open here and keep both sight lines through the last bend onto the Bar road.
import {pondLink} from './valleyPlan.js';
import {terrain,trees} from './estate.js';
import {estateTree} from './estateTrees.js';
import {flowers,sward} from './botany.js';
import {sedgeWind} from './herbs.js';
import {leafQuad,randomStream,ring,surface,tint,treeWind,tri,winterBoughs} from './mesh.js';

// Chainage from the return bend. Positive offsets lie to the driver's right.
const chain=[0];
for(let i=1;i<pondLink.length;i++){
  const [x,z]=pondLink[i-1],[a,b]=pondLink[i];
  chain.push(chain[i-1]+Math.hypot(a-x,b-z));
}
function verge(s,d){
  const i=chain.findIndex(m=>m>=s);
  const [a,b]=pondLink[i-1],[c,e]=pondLink[i],span=chain[i]-chain[i-1];
  const u=(c-a)/span,v=(e-b)/span,ds=s-chain[i-1];
  const x=a+ds*u-d*v,z=b+ds*v+d*u;
  return [x,terrain(x,z),z,Math.atan2(v,u)];
}

export function buildPondVerges(){
  const rand=randomStream(18851027);
  // The oldest willow has been cut back more recently than its neighbours.
  for(const [s,d,h,r] of [[22,-9,6.4,.21],[30,-11,4.2,.28],[46,-13,7.6,.24],[62,-6.8,5.8,.18]]){
    const [x,y,z]=verge(s,d);
    estateTree(x,y,z,h,r,'pollard');
    trees.push([x,z,r*1.7+.19]);
  }
  for(const [s,d] of [[19,-6],[27,-9],[42,-12],[47,-7],[58,-10],[76,-8],[83,-6]]){
    for(let i=0;i<10;i++){
      const [x,y,z]=verge(s+rand()*7,d+3*rand()-1.5);
      const h=.31+.41*rand();
      sward(x,y,z,.36);
      if(i%3===0)flowers(x,y,z,.3,2);
      sedgeWind(3,y);
      for(let j=0;j<5;j++){
        const a=2.4*j+i,u=Math.cos(a),v=Math.sin(a),w=.17+.29*rand();
        tri([x-v*.055,y-.09,z+u*.055],[x+v*.055,y-.09,z-u*.055],
          [x+w*u,y+h*(.61+.39*rand()),z+w*v],0x464f30,0x708043,0xa5ad64);
      }
    }
  }

  // Short stools of thorn, with an occasional taller hazel. The gaps
  // between runs keep the heads of the strips accessible to a cart.
  for(const [start,d,count] of [[96,6,7],[182,-6,6],[257,6.5,5],
      [312,-6,8],[379,-6.5,7],[438,6,6],[498,-6,5]]){
    let s=start;
    for(let i=0;i<count;i++){
      const [x,y,z,bearing]=verge(s,d+rand()-.5);
      const hazel=rand()<.18,h=(hazel?2.15:1.03)+.65*rand(),r=.86+.51*rand();
      treeWind(hazel?'hazel':'hawthorn',y,h,()=>{
        surface(39);
        ring(x,y-.17,z,.095,h*.55+.17,.034,0x59432e,4,1,false);
        const leaf=winterBoughs(x,y,z,h,r);
        for(let j=0;j<3;j++){
          const a=bearing+j*Math.PI/3,u=r*Math.cos(a),v=r*Math.sin(a);
          const top=y+h*(.88+.12*rand());
          leafQuad([x-u,y+.08,z-v],[x+u,y+.08,z+v],
            [x+u,top,z+v],[x-u,top,z-v],tint(hazel?0x768645:0x526632,.91+.26*rand()),4,leaf,j%2);
        }
      });
      s+=1.61+rand()*.7;
    }
  }
  // Fieldstones thrown clear of the plough, half buried in long grass.
  surface(16);
  for(const [s,d] of [[231,-6],[329,-6],[391,-6.5],[465,6]]){
    for(let j=0;j<7;j++){
      const [x,y,z]=verge(s+rand()*3,d+rand()-.5),r=.12+rand()*.25;
      ring(x,y-r*.54,z,r,1.28*r,.46*r,tint(0x91866e,.76+.36*rand()),5,.75+.25*rand());
      sward(x,y,z,.32);
    }
  }
  surface(0);
}
