// The surviving curtain and ranges follow the earthworks. No animated
// objects or private buffers: foliage and stone use the estate batches.
import {register} from './exteriorDetail.js';
import {CASTLE,ruinWalls,castlePath,postern} from './castlePlan.js';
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
    i%=5;
    const a=angle+i*TAU/5,s=r*(k?.54+.14*Math.sin(2*i):1);
    return [X+x+Math.cos(a)*s,y+(k?h*(.74+.16*Math.cos(i)):-r*.58),Z+z+.73*Math.sin(a)*s];
  };
  for(let i=0;i<5;i++) {
    quad(side(i,0),side(i+1,0),side(i+1,1),side(i,1),colour);
    tri(side(i,1),side(i+1,1),[X+x,y+h,Z+z],tint(colour,1.11));
  }
}
// Draw a dark bedding face at all distances. Near the observer, irregular
// headers and stretchers stand proud of the mortar, chamfered at one end.
function facing(p,width,height,seed) {
  const random=randomStream(seed);
  const colours=[0x93836b,0xab9d84,0x8a8372,0xb1a489,0xc5b393,0x918570];
  surface(16);
  for(const side of [-1,1]) {
    let base=-.22;
    while(base<height-.08) {
      const h=Math.min(height-base-.035,.17+.19*random());
      let u=-width/2;
      while(u<width/2-.05) {
        let len=Math.min(width/2-u,.32+.40*random());
        if(width/2-u-len<.16) len=width/2-u;
        const z=.014+.037*random(),cut=.024+random()*.057;
        const a=p(u+.012,base+.009,side*z),b=p(u+len-.013,base+.016,side*z);
        const c=p(u+len-.013,base+h-.014,side*z);
        const e=p(u+cut,base+h-.013,side*z),f=p(u+.011,base+h-.071,side*z);
        const col=tint(colours[Math.floor(random()*colours.length)],.84+.18*random());
        quad(a,b,c,e,col);
        if(h>.09) tri(a,e,f,tint(col,.97));
        quad(c,e,p(u+cut,base+h,side*.001),p(u+len-.013,base+h,side*.001),tint(col,1.14));
        u+=len;
      }
      base+=h+.007;
    }
  }
  surface(0);
}

// Rooted in pockets between courses. Keep the trailing ivy against the
// face so the leaves do not drift into a window or a freestanding patch.
function ivy(p,height,seed) {
  const random=randomStream(seed);
  surface(0);
  const side=random()<.5?-1:1;
  for(let j=0;j<3;j++) {
    let row=height+.03,u=(j-1)*.14;
    const count=3+Math.floor(random()*Math.min(11,height*9));
    for(let i=0;i<count;i++){
      const s=.075+random()*.10,k=i%2?1:-1;
      const at=(x,y,d)=>p(u+x*s*k,row+y*s,side*(.073+d*s));
      const a=at(0,0,0),b=at(.28,-.5,.38),c=at(.62,-1.08,.29);
      const col=tint(j%2?0x485334:0x475339,.66+.56*random());
      tri(a,b,at(.77,-.19,.25),col);
      tri(c,b,at(.77,-.19,.25),tint(col,1.07));
      tri(a,at(-.2,-.66,.27),c,tint(col,.79));
      row-=.094;u+=(random()-.5)*.075;
    }
  }
  surface(0);
}
function curtain([a,b,c,d,w,h,custom],random) {
  if(custom) return;
  const dx=c-a,dz=d-b,len=Math.hypot(dx,dz),n=Math.ceil(len/.96),yaw=Math.atan2(dz,dx);
  for(let i=0;i<n;i++) {
    const t=(i+.5)/n,u=a+t*dx,v=b+t*dz,y=ground(u,v);
    const height=h*(n===1?.98:.6+.43*Math.sin(t*Math.PI))*(.83+.26*random());
    const width=w*(.96+.085*random()),span=len/n+.048;
    const P=(l,h,f)=>[X+u+(l*dx-f*dz)/len,y+h,Z+v+(l*dz+f*dx)/len];
    const p=(l,h,f)=>P(l,h,(f<0?-1:1)*width/2+f);
    const seed=Math.floor(random()*1e7);
    surface(51);
    const bottom=Math.min(-.82,ground(u-.53*dx/n,v-.53*dz/n)-y-.18,ground(u+.53*dx/n,v+.53*dz/n)-y-.18);
    box(X+u,y+bottom,Z+v,span,height-bottom,width,tint(0x9c907c,.85+.22*random()),yaw);
    // The limewashed facing has fallen away from the broken crown.
    surface(16);
    for(const k of [-1,1]) {
      const s=height+.07+random()*.15,L=span*.51,D=width*.51;
      const face=k*D;
      const a=P(-L,height-.02,face),b=P(L,height-.02,face);
      const c=P(L-.03,s-.055,face*.94),d=P(-L+.06,s,face*.91);
      const e=P(-L+.034,height+.16,0),f=P(L-.045,height+.1,0);
      const col=tint(random()<.38?0x818251:stone,.79+random()*.38);
      quad(a,b,c,d,col);
      quad(d,c,f,e,tint(col,1.12));
      quad(d,e,P(-L,height-.024,0),a,tint(col,.87));
      quad(f,c,b,P(L,height-.024,0),tint(col,.82));
      // Broken blocks among the exposed capstones.
      if(random()<.50) {
        const l=(random()-.5)*span*.55;
        const q=P(l,s-.11,k*width*.22);
        box(...q,.21+.21*random(),.14+.14*random(),width*.35,tint(ashlar,.7+random()*.37),yaw+random()*.4);
      }
    }
    register([X+u,y+height*.5,Z+v],height*.5+1.6,
      ()=>facing(p,span-.055,height,seed),seed%4===0?()=>ivy(p,height,seed):undefined);
    if(random()<.095) ivy(p,height,seed+9);
    if(h<1 || random()<.23) continue;
    const r=(random()<.5?-1:1)*(.6*w+random()*1.21);
    surface(16);
    rubble(u-r*dz/len,v+r*dx/len,.14+random()*.36,.09+random()*.19,random);
  }
}

// A narrow secondary gate in a thicker stretch of the curtain. The lower
// courses continue under the banks. The exposed intrados is masonry
// throughout, with a shallow rebate for a lost timber leaf.
function posternArch(random) {
  const {x,z,r}=postern,base=ground(x,z),spring=base+1.84;
  const at=(u,y,v)=>[X+x+u,base+y,Z+z+v];
  for(const k of [-1,1]) {
    for(let i=-2;i<7;i++) {
      const width=1.26+random()*.06;
      surface(16);
      box(...at(0,i*.24,k*(r+width/2)),1.4+random()*.09,.235,width,tint(ashlar,.76+random()*.29));
    }
    box(...at(0,1.68,k*(r+.62)),1.55,.16,1.43,stone);
    box(...at(0,1.84,k*(r+.86)),1.32,1.02,1.14,stone);
    surface(51);
    for(let j=0;j<(k<0?4:2);j++) {
      const w=.94-.125*j;
      box(...at(.02,2.86+j*.27,k*(r+1.13)),1.36,.275,w,tint(stone,.82+.22*random()));
    }
    // Hinge stones and the iron pintles, still in the west jamb.
    if(k>0) for(const h of [.44,1.42]) {
      surface(17);
      box(...at(-.77,h,r+.18),.27,.065,.09,iron);
      ring(...at(-.86,h,r+.18),.044,.18,.044,iron,7);
    }
  }
  const point=(u,r,t)=>[X+x+u,spring+r*Math.sin(t),Z+z+r*Math.cos(t)];
  for(let i=0;i<17;i++) {
    const a=Math.PI*i/17,b=Math.PI*(i+1)/17;
    const large=i===8,depth=large?.87:.76+.052*random(),R=r+(large?.6:.44+random()*.095);
    const col=tint(ashlar,.78+random()*.29);
    surface(16);
    for(const k of [-1,1]) {
      const P=(s,t)=>point(depth*k,s,t);
      quad(P(r,a+.004),P(R,a+.004),P(R,b-.004),P(r,b-.004),col);
      quad(P(r,a+.004),P(R,a+.004),point(0,R,a),point(0,r,a),tint(col,.66));
      quad(P(r,b-.004),P(R,b-.004),point(0,R,b),point(0,r,b),tint(col,.64));
    }
    quad(point(depth,r,a),point(-depth,r,a),point(-depth,r,b),point(depth,r,b),tint(col,.83));
    quad(point(depth,R,a),point(-depth,R,a),point(-depth,R,b),point(depth,R,b),tint(col,1.07));
  }
  for(const side of [-1,1]) {
    const p=(l,h,f)=>at(f+(f<0?-.69:.69),h,side*(r+1.06)+l);
    ivy(p,side>0?3.22:3.75,side+1856);
  }
  // The cart rut has effaced the middle of the old sill.
  for(let j=0;j<3;j++)for(let i=-2;i<=2;i++) {
    const a=x-.74+.68*j,b=z+i*.43;
    surface(16);
    box(X+a,ground(a,b)-.12,Z+b,.65,.154-.014*(i===0),.41,tint(stone,.79+.24*random()),random()*.055);
  }
}

// Projecting fireplace cheeks shelter a stone hearth. The pocketed upper
// wall preserves only the end of a range, with one narrow light.
function gable(random) {
  const x=X-19,z=Z+11.9,y=ground(-19,12);
  const B=(a,h,b,w,H,d,col)=>box(x+a,y+h,z+b,w,H,d,col);
  surface(51);
  B(0,-.58,0,1.02,3.18,4.24,0x968773);
  for(const k of [-1,1]){
    surface(51);
    B(0,2.6,k*1.31,.99,1.35,1.6,0xa99880);
    for(let j=0;j<6;j++) {
      surface(16);
      B(0,2.6+j*.225,k*.58,1.04,.217,.35,tint(ashlar,.73+.32*random()));
    }
    for(let i=0;i<4;i++){
      const offset=k*(.23+.48*i),height=(4-i+(k<0?1:0))*.22;
      surface(51);
      B(0,3.95,offset,1,height,.51,tint(stone,.92+.16*random()));
      surface(16);
      B(.03,3.95+height,offset,.83,.11+random()*.21,.34,tint(ashlar,.79+.13*random()));
    }
    // Four square sockets mark the vanished floor.
    for(const a of [-1.5,-.51,.5,1.46]) {
      surface(16);
      B(.557*k,2.08,a,.052,.21,.24,0x443a2a);
      B(.55*k,2.05,a,.145,.062,.33,ashlar);
    }
  }
  surface(16);
  B(0,2.51,0,1.16,.115,1.55,ashlar);
  B(0,3.94,0,1.14,.21,1.46,tint(ashlar,.93));
  B(.554,.028,.24,.063,1.55,1.37,0x4d4336);
  B(.88,1.56,.24,.78,.245,1.73,stone);
  B(.98,-.11,.24,1.26,.15,1.51,0x706354);
  for(let i=0;i<7;i++){
    const l=.76+.44*random(),u=.24+(random()-.5)*.69;
    B(l,.04,u,.16,.028,.12,0x534337);
    box(x+l,y+.065,z+u,.07,.035,.22,0x373126,random()*Math.PI);
  }
  for(const k of [-1,1]) {
    B(.82,1.32,.24+k*.62,.64,.244,.28,ashlar);
    ivy((l,h,f)=>[x+(f<0?-.52:.52)+f,y+h,z+1.4*k+l],4.1,52+k);
  }
  register([x,y+2,z],3.9,()=>{
    for(const d of [-1.5,-.5,.5,1.5]) {
      facing((l,h,f)=>[x+(f<0?-.511:.511)+f,y+h,z+d+l],.99,2.51,119+d*10);
    }
  });
}
function vault() {
  // Open southern mouth above the sunken ramp. The spring line and
  // soffit leave standing room even at the high end of the tread.
  const y=Y-.23;
  surface(51);
  for(const s of [-1,1]) box(X-15,Y-2.1,Z+7+s*1.57,6,y-Y+2.1,.48,0x918373);
  box(X-18.12,Y-2.1,Z+7,.63,2.1,3.55,0x796e61);
  const point=(x,r,t)=>[X+x,y+r*Math.sin(t),Z+7+r*Math.cos(t)];
  surface(16);
  for(const k of [-1,1]) for(let i=1;i<=5;i++)
    box(X-11.96,y-i*.3,Z+7+k*1.58,.22,.294,.51,tint(ashlar,.78+.035*i));
  // Two transverse ribs, each bedded into the soffit of the barrel.
  for(const x of [-14,-16.6]) for(let i=0;i<9;i++) {
    const a=i*Math.PI/9,b=(i+1)*Math.PI/9;
    const col=tint(stone,.73+.15*(i%3));
    quad(point(x-.09,1.27,a),point(x+.09,1.27,a),point(x+.09,1.27,b),point(x-.09,1.27,b),col);
    for(const k of [-1,1]) {
      const u=x+k*.09,v=x+k*.15;
      quad(point(u,1.27,a),point(v,1.36,a),point(v,1.36,b),point(u,1.27,b),tint(col,.87));
    }
  }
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
  const rim=(t,r,h)=>[x+r*Math.cos(t),y+h,z+r*Math.sin(t)];
  for(let i=0;i<14;i++) {
    const a=i*TAU/14,b=(i+1)*TAU/14;
    const col=tint(ashlar,.76+.075*(i*3%5));
    quad(rim(a,1.1,.62),rim(b,1.1,.62),rim(b,1.08,.78),rim(a,1.08,.78),col);
    quad(rim(a,1.08,.78),rim(b,1.08,.78),rim(b,.79,.78),rim(a,.79,.78),tint(col,1.09));
    quad(rim(a,.79,.78),rim(b,.79,.78),rim(b,.79,.62),rim(a,.79,.62),tint(col,.47));
    quad(rim(a,1.1,.62),rim(b,1.1,.62),rim(b,.98,.62),rim(a,.98,.62),tint(col,.63));
  }
  surface(17);
  ring(x,y+.625,z,.8,.007,.8,0x201f1c,14);
  for(const k of [-1,1]) {
    box(x+.76,y+.78,z+k*.34,.35,.065,.095,iron);
    ring(x+.87,y+.845,z+k*.34,.03,.023,.024,0x766452,6);
  }
  for(let i=-4;i<=4;i++) {
    const offset=i*.17,length=2*Math.sqrt(.83**2-offset**2);
    box(x+offset,y+.79,z,.034,.04,length,iron);
    box(x,y+.825,z+offset,length,.034,.031,iron);
  }
}
export function castleHill() {
  const random=randomStream(18051354);
  for(const wall of ruinWalls) curtain(wall,random);
  gable(random);
  posternArch(random);
  vault();
  cistern();
  // Sandstone breaks through the scarp on the north side.
  surface(16);
  for(let i=0;i<16;i++) {
    const t=i*.064+.28;
    rubble(-20-6*Math.cos(t)-random()*2,13+12*Math.sin(t),1.1+random()*1.76,.57+random()*1.3,random);
  }
  // Half-buried pavers survive just inside the breach.
  for(let i=5;i<castlePath.length-1;i+=2) {
    const [x,z]=castlePath[i],[a,b]=castlePath[i+1];
    box(x,terrain(x,z)-.18,z,.49+random()*.22,.221,1.16+random()*.24,
      tint(stone,.83+.25*random()),Math.atan2(b-z,a-x)+random()*.16);
  }
  for(const [a,b,h,kind] of [
    [-18,18,5.4,'apple'],[-5,18.9,6.2,'pear'],[-11,19,5.1,'apple'],
    [-25,13,3.5,'hazel'],[-28,6,3.3,'elder'],[-18,16,2.1,'hawthorn'],
    [6,22,2.6,'elder'],[15,21.5,2.1,'hazel'],[-6,15,1.8,'dogwood']
  ]) {
    estateTree(X+a,ground(a,b),Z+b,h,.021*h,kind,false);
    trees.push([X+a,Z+b,.51]);
  }
  surface(0);
}
