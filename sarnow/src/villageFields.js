import {fieldGardens} from './villageFieldsPlan.js';
import {terrain,canStand,treeWithin,trees} from './estate.js';
import {bank} from './waterways.js';
import {pathIndex} from './groundcover.js';
import {register} from './exteriorDetail.js';
import {treeWind,winterBoughs,quad,tri,ring,surface,tint} from './mesh.js';
import {spray} from './canopy.js';

// Open-centred standards with short boles. Keep winter scaffolds and
// the existing seasonal spray material, without individual fruit meshes.
function standard(x,z,pear,seed){
  const h=(pear?5.1:4.15)+.61*Math.sin(seed),y=terrain(x,z),r=h*(pear?.31:.43);
  trees.push([x,z,.41]);
  treeWind(pear?'pear':'apple',y,h,()=>{
    const leaf=winterBoughs(x,y,z,h,r);
    surface(39);
    ring(x,y-.38,z,.148,h*.53+.38,.071,0x584639,5);
    const c=pear?0x537337:0x738541;
    for(let j=0;j<5;j++){
      const a=seed+2.4*j;
      spray(x+Math.cos(a)*r*.43,y+h*(.63+.052*j),z+Math.sin(a)*r*.43,
        1.6*r,h*.56,tint(c,.88+j*.048),a+1.57,j%2?.51:-.62,4,leaf);
    }
  });
  surface(0);
}

// Three raised beds, a narrow grass passage and bean poles. Bed edges
// follow the crossfall as well as the slope away from the cottage.
function kitchenGarden([x,z,w,d,a],i){
  const c=Math.cos(a),s=Math.sin(a);
  const at=(u,v,h)=>{
    const X=x+c*u-s*v,Z=z+s*u+c*v;
    return [X,terrain(X,Z)+h,Z];
  };
  const colours=[0x70543b,0x655238,0x866345,0x806140];
  for(let row=-1;row<=1;row++){
    const u=row*w*.29,soil=colours[(i+row+1)%4],end=d*.43-.25*((i+row+1)%3);
    const left=u-w*.105,right=u+w*.105;
    for(const v of [-end,0]){
      const peak=at(u,v,.145),top=at(u,v+end,.145);
      quad(at(left,v,-.065),peak,top,at(left,v+end,-.065),soil);
      quad(peak,at(right,v,-.065),at(right,v+end,-.065),top,tint(soil,.88));
    }
    if(row===1 && i%3!==0){
      surface(52);
      for(let j=-1;j<=1;j++){
        const [X,Y,Z]=at(u,j*1.55,0);
        ring(X,Y-.24,Z,.036,2.14+.12*j,.019,0x866540,3,1,false);
      }
      surface(0);
    }
  }
  register(at(0,.01,.6),6,()=>{
    for(let row=-1;row<=1;row++){
      const u=row*w*.29;
      for(let j=-4;j<=4;j++){
        const v=.59*j,leaf=73+(j+4+i)%6;
        const [X,Y,Z]=at(u,v,.147);
        const colour=[0x688345,0x75924f,0x778843,0x839968][(row+1+i)%4];
        spray(X,Y+.048,Z,.53,.47,colour,a+j*.9,1.09,0,leaf);
        spray(X,Y+.094,Z,.47,.38,tint(colour,1.13),a+j*.9+1.76,-.58,0,leaf);
        if(row===1 && i%3 && j%3===0){
          for(let k=1;k<=5;k++)spray(X,Y+.26*k,Z,.45,.5,colour,k*2.4,.41,0,leaf);
        }
      }
      for(const v of [-3.3,3.3]){
        const p=at(u,v,.14);
        tri(at(u-.32,v,-.04),p,at(u+.32,v,-.04),0x6f5239);
      }
    }
  });
}

export function buildVillageFields(){
  const path=pathIndex();
  // Plant the shoulders above the damp hollow, with a break for the
  // press lane. The gaps across the lower pasture open towards the house.
  for(const [x,z,n,m] of [[-1312,1142,5,3],[-1415,1211,6,4],[-1265,1262,5,3],
    [-1060,947,4,2],[-856,875,4,3],[-1527,1407,3,3]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const seed=x+17*i+7*j,X=x-7*i+2*j+Math.sin(seed),Z=z+2*i+7*j+Math.cos(seed);
      if(treeWithin(X,Z,4.9)||!canStand(X,Z,true)||path(X,Z))continue;
      if([[-2,0],[2,0],[0,-2],[0,2]].some(([a,b])=>path(X+a,Z+b)||!canStand(X+a,Z+b)))continue;
      if(fieldGardens.some(({lot:[a,b]})=>(X-a)**2+(Z-b)**2<44))continue;
      standard(X,Z,(i+2*j)%3===1,seed);
    }
  }
  for(const [i,{lot,use}] of fieldGardens.entries()){
    kitchenGarden(lot,i);
    if(i%2 && !use)continue;
    const [x,z,,,a]=lot,c=Math.cos(a),s=Math.sin(a);
    const rows=use==='orchardist'?4:use==='teacher'?2:1;
    for(let j=0;j<rows;j++)for(let k=-1;k<=1;k++){
      const u=k*6.4+.54*Math.sin(i+2*j),v=-8-j*6.2+.51*Math.cos(k+i);
      const X=x+c*u-s*v,Z=z+s*u+c*v;
      if(treeWithin(X,Z,4.8)||bank(X,Z)<4||path(X,Z)||!canStand(X,Z,true))continue;
      if([[-2,0],[2,0],[0,-2],[0,2]].some(([p,q])=>path(X+p,Z+q)||!canStand(X+p,Z+q)))continue;
      if(fieldGardens.some(({lot:[b,t]})=>(X-b)**2+(Z-t)**2<36))continue;
      standard(X,Z,(i+j+k)%3===0,i+3*j+k);
    }
  }
  surface(0);
}
