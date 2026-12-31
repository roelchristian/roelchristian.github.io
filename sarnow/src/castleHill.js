// The surviving curtain and ranges follow the earthworks. No animated
// objects or private buffers: foliage and stone use the estate batches.
import {CASTLE,castleStand,ruinWalls,castlePath} from './castlePlan.js';
import {estateTree} from './estateTrees.js';
import {terrain,trees} from './estate.js';
import {box,quad,tri,ring,randomStream,tint,surface,TAU} from './mesh.js';

const {x:X,y:Y,z:Z}=CASTLE;
const stone=0xa89980, ashlar=0xc2b397, iron=0x413831;
const ground=(a,b)=>terrain(X+a,Z+b);

// Chipped caps and discontinuous courses break the silhouette above
// the lime joint texture. A few flags have tumbled beyond each face.
function rubble(x,z,r,h,random) {
  const y=ground(x,z),angle=random()*TAU,colour=tint(stone,.77+.29*random());
  const side=(i,k)=>{
    const a=angle+i*TAU/5,s=r*(k?.54+.14*Math.sin(2*i):1);
    return [X+x+Math.cos(a)*s,y+(k?h*(.74+.16*Math.cos(i)):-r*.58),Z+z+.73*Math.sin(a)*s];
  };
  for(let i=0;i<5;i++) {
    quad(side(i,0),side(i+1,0),side(i+1,1),side(i,1),colour);
    tri(side(i,1),side(i+1,1),[X+x,y+h,Z+z],tint(colour,1.11));
  }
}
function curtain([a,b,c,d,w,h],random) {
  const dx=c-a,dz=d-b,len=Math.hypot(dx,dz),n=Math.ceil(len/.91),yaw=Math.atan2(dz,dx);
  for(let i=0;i<n;i++) {
    const t=(i+.5)/n,u=a+t*dx,v=b+t*dz,y=ground(u,v);
    const height=h*(.57+.44*Math.sin(t*Math.PI))*(.84+.25*random());
    const width=w*(.96+.09*random());
    surface(51);
    box(X+u,y-.75,Z+v,len/n+.027,height+.75,width,tint(stone,.89+.14*random()),yaw);
    surface(16);
    const cap=height*.09+.04;
    box(X+u,y+height-.02,Z+v,len/n-.034,cap,width*.93,
      tint(random()<.3?0x8b8b5d:ashlar,.78+.22*random()),yaw+(random()-.5)*.12);
    if(h<1 || random()<.28) continue;
    const r=(random()<.5?-1:1)*(.6*w+random()*1.21);
    rubble(u-r*dz/len,v+r*dx/len,.14+random()*.42,.09+random()*.26,random);
  }
}

function vault() {
  // Open southern mouth above the sunken ramp. The spring line and
  // soffit leave standing room even at the high end of the tread.
  const y=Y-.23;
  surface(51);
  for(const s of [-1,1]) box(X-15,Y-2.1,Z+7+s*1.57,6,y-Y+2.1,.48,0x918373);
  box(X-18.12,Y-2.1,Z+7,.63,2.1,3.55,0x796e61);
  const point=(x,r,t)=>[X+x,y+r*Math.sin(t),Z+7+r*Math.cos(t)];
  for(let i=0;i<15;i++) {
    const a=Math.PI*i/15,b=Math.PI*(i+1)/15;
    surface(51);
    quad(point(-18,1.33,a),point(-12,1.33,a),point(-12,1.33,b),point(-18,1.33,b),0x786853);
    quad(point(-18,1.81,a),point(-12,1.81,a),point(-12,1.81,b),point(-18,1.81,b),0x8e846a);
    tri(point(-17.85,0,0),point(-17.85,1.81,a),point(-17.85,1.81,b),0x756955);
    tri(point(-18,0,0),point(-18,1.81,b),point(-18,1.81,a),stone);
    surface(16);
    const face=i===7?-11.86:-11.98;
    quad(point(face,1.33,a),point(face,1.81,a),point(face,1.81,b),point(face,1.33,b),tint(ashlar,.79+.18*(i*7%11)/10));
    for(const r of [1.33,1.81])
      quad(point(-12,r,a),point(face,r,a),point(face,r,b),point(-12,r,b),stone);
  }
}

function cistern() {
  const x=X+1.2,z=Z+11.5,y=ground(1.2,11.5);
  surface(51);
  ring(x,y-.47,z,1.07,1.09,.99,stone,14);
  surface(16);
  ring(x,y+.62,z,1.11,.16,1.09,ashlar,14);
  surface(17);
  ring(x,y+.78,z,.77,.007,.77,0x201f1c,14);
  for(let i=-4;i<=4;i++) {
    const offset=i*.17,length=2*Math.sqrt(.79**2-offset**2);
    box(x+offset,y+.79,z,.034,.04,length,iron);
    box(x,y+.825,z+offset,length,.034,.031,iron);
  }
}
function standing() {
  const [x,z]=castleStand;
  surface(42);
  const y=terrain(x-5,z+5);
  for(const dx of [-1.6,0,1.6]) {
    box(x-5+dx,y-.35,z+5,.17,1.65,.17,0x654632);
    surface(17);
    ring(x-5+dx,y+1.22,z+5,.125,.1,.126,iron,8);
    surface(42);
  }
  box(x-5,y+.97,z+4.88,3.77,.15,.13,0x876746);
  trees.push([x-6.1,z+5,.98],[x-5,z+5,.98],[x-3.9,z+5,.98]);
}

export function castleHill() {
  const random=randomStream(18051354);
  for(const wall of ruinWalls) curtain(wall,random);
  vault();
  cistern();
  standing();
  // Sandstone breaks through the scarp on the north side.
  surface(16);
  for(let i=0;i<16;i++) {
    const t=i*.064+.28;
    rubble(-25-11*Math.cos(t)-random()*2,-16+22*Math.sin(t),1.1+random()*1.76,.57+random()*1.3,random);
  }
  // Half-buried pavers survive just inside the breach.
  for(let i=5;i<castlePath.length-1;i+=2) {
    const [x,z]=castlePath[i],[a,b]=castlePath[i+1];
    box(x,terrain(x,z)-.18,z,.49+random()*.22,.221,1.16+random()*.24,
      tint(stone,.83+.25*random()),Math.atan2(b-z,a-x)+random()*.16);
  }
  for(const [a,b,h,kind] of [
    [-23,-3,5.4,'apple'],[-15,-5,6.2,'pear'],[-11,19,5.1,'apple'],
    [-25,13,3.5,'hazel'],[-28,6,3.3,'elder'],[-18,16,2.1,'hawthorn'],
    [6,22,2.6,'elder'],[14,22,2.1,'hazel'],[-6,15,1.8,'dogwood']
  ]) {
    estateTree(X+a,ground(a,b),Z+b,h,.021*h,kind,false);
    trees.push([X+a,Z+b,.51]);
  }
  surface(0);
}
