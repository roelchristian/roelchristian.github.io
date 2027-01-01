import {box,ring,quad,tri,tint,randomStream,surface,TAU} from './mesh.js';

const X=172,Z=111,R=4.5, throat=-R*Math.cos(TAU/20);
export const iceDoors=[X-8.35,X-4.65];
export const iceFloor=terrain=>terrain(163,Z)+.13;

// The roof covers the entrance step as well as the two sets of doors.
export function iceShelter(x,z,aerial=false) {
  if(aerial || x<162.71 || x>X+R || Math.abs(z-Z)>R) return false;
  return (x<X+throat && Math.abs(z-Z)<1.34) || Math.hypot(x-X,z-Z)<R;
}

// Allow for the walker at the retaining boards, bench and tool stand.
export function iceBlocked(x,z,mounted) {
  const u=x-X,v=Math.abs(z-Z);
  if(Math.hypot(u,v)>=9.6) return false;
  if(mounted) return true;
  if(u<throat+.25) return v>.89;
  if(u< -3.22 && v>.89 && v<1.45) return true;
  return Math.hypot(u,v)>R-.28 ||
    (u>-.98 && u<2.88 && v<1.96) ||
    (u> -2.88 && u<-.31 && v>2.24 && v<3.48);
}

export function buildIceVault(y) {
  const rng=randomStream(1877),oak=0x755138,iron=0x393832,straw=0xc29d59;
  const slab=(x,h,z,w,b,d,c,a=0)=>box(X+x,y+h,Z+z,w,b,d,c,a);
  const drum=(x,h,z,r,b,t,c,n=10)=>ring(X+x,y+h,Z+z,r,b,t,c,n);
  const polar=(i,r,h)=>[X+r*Math.cos(i*TAU/40),y+h,Z+r*Math.sin(i*TAU/40)];
  // The vestibule meets the drum on a chord. The two pairs of leaves
  // fold into separate recesses, leaving the centre free for a barrow.
  surface(37);
  for(const s of [-1,1]) slab(-4.96,-.18,s*1.56,1.46,2.68,.46,0x854c38);
  slab(-6.52,2.27,0,4.54,.18,2.74,0x613b2e);
  surface(16);
  slab(-6.72,-.22,0,5.15,.22,2.68,0x8c8272);
  for(let i=0;i<8;i++) slab(-9.26+i*.64,.001,0,.018,.003,2.64,0x534940);
  for(const x of iceDoors){
    for(const s of [-1,1]) slab(x-X,0,s*1.25,.24,2.28,.18,0x503424);
    slab(x-X,2.18,0,.27,.15,2.7,0xb09b7a);
    slab(x-X,-.04,0,.31,.056,2.66,0xb19f81);
  }
  // The stone walk runs up to a square well within the brick drum.
  // Its four corners fall on the 45-degree joints in the paving.
  const rim=i=>{
    const a=i*TAU/40;
    return polar(i,2.7/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),0);
  };
  for(let i=0;i<40;i++){
    const band=(r,h,t,k,c)=>quad(polar(i,r,h),polar(i+1,r,h),polar(i+1,t,k),polar(i,t,k),c);
    surface(16);
    quad(rim(i),polar(i,R+.02,0),polar(i+1,R+.02,0),rim(i+1),tint(0x81796b,.93+.09*rng()));
    if(i<18||i>=22){
      band(R-.03,-.04,R-.03,.34,0x554f48);
      band(R-.03,.34,R,.34,0x746957);
      surface(37);
      band(R,.32,R,2.38,tint(0x975f48,.84+.17*rng()));
    }
    surface(37);
    band(R,2.38,R-.18,2.54,0x6b4132);
    for(let j=0;j<7;j++){
      const h=k=>2.54+1.26*Math.sin(k*Math.PI/14);
      band(4.32-j*.57,h(j),4.32-(j+1)*.57,h(j+1),tint(0x834c37,.75+.21*rng()));
    }
    surface(0);
    band(.33,3.8,.33,4.1,0x342722);
    tri([X,y+4.1,Z],polar(i,.33,4.1),polar(i+1,.33,4.1),0x201d1b);
  }
  // Close the spandrel above the squared inner portal.
  slab(-4.31,2.27,0,.22,.29,2.86,0x693f30);
  // Below the removable working deck, a brick-lined well holds a single
  // packed mass (5 × 5 × 2.50 m) on sleepers over a drained stone invert.
  // Only the top course shows through the open lifting hatch. Keep the
  // buried stock solid to avoid drawing several hundred hidden blocks.
  surface(37);
  for(const s of [-1,1]){
    slab(s*2.8,-2.89,0,.2,2.88,5.8,0x734033);
    slab(0,-2.89,s*2.8,5.4,2.88,.2,0x734033);
  }
  surface(16);
  for(const s of [-1,1]) slab(0,-3,s*1.42,5.4,.11,2.56,0x605957);
  slab(0,-3.09,0,5.4,.09,.28,0x313639);
  surface(25);
  for(let i=-3;i<=3;i++) slab(i*.76,-2.89,0,.16,.19,5.18,0x4b3526);
  slab(0,-2.7,0,5.2,.1,5.2,oak);
  surface(0);
  slab(0,-2.6,0,5,2.5,5,0x69969f);
  for(const s of [-1,1]){
    slab(s*2.6,-2.7,0,.2,2.61,5.4,straw);
    slab(0,-2.7,s*2.6,5,2.61,.2,straw);
  }
  // Lift four short boards between the trimmers. The remaining deck is
  // level with the walk. Keep the opening within the guarded stand.
  surface(25);
  for(let i=0;i<24;i++){
    const x=(i-11.5)*.225,c=tint(oak,.85+.19*Math.cos(i*4));
    if(i>=9&&i<13) for(const s of [-1,1]) slab(x,-.085,1.7*s,.222,.085,2,c);
    else slab(x,-.085,0,.222,.085,5.4,c);
  }
  for(const s of [-1,1]) slab(-.225,-.1,.71*s,1.35,.09,.1,0x4b3321);
  surface(0);
  for(let i=0;i<2;i++)for(let k=0;k<3;k++)
    slab(-.45+i*.45,-.1,(k-1)*.437,.445,.045,.43,i===k?0xa2c4c9:0x87b1bb);
  // Catch surface drips at the edge of the stone walk by the door.
  slab(-2.95,.002,0,.36,.009,2.97,0x272929);
  for(let i=-10;i<=10;i++) slab(-2.95,.011,i*.14,.36,.015,.05,iron);
  surface(25);
  for(const s of [-1,1]){
    slab(1.39,0,s*1.24,2.32,.17,.16,oak);
    for(const x of [-.58,.94,2.48]) slab(x,0,s*1.46,.12,x<0?2.51:1.16,.12,0x533e2e);
    for(const h of [.29,.69]) slab(.95,h,s*1.53,3.2,.21,.062,oak);
  }
  for(let i=0;i<12;i++) slab(.32+i*.194,.17,0,.18,.09,2.76,oak);
  // Stack the four loose hatch boards on the adjacent side rail.
  for(let i=0;i<4;i++) slab(.2,.9+i*.085,1.59,.222,.085,1.4,0x926340,Math.PI/2);
  slab(-.58,2.51,0,.18,.2,3.25,oak);
  surface(0);
  for(const s of [-1,1]){
    slab(-.58,2.49,s*1.46,.19,.24,.07,iron);
    slab(-.58,2.27,s*.058,.17,.24,.025,iron);
  }
  slab(-.58,2.29,0,.09,.16,.1,0xb48146);
  for(const z of [-.035,.035]) drum(-.58,1.12,z,.017,1.18,.017,0xbd9d68,6);
  drum(-.58,1.04,0,.064,.1,.054,iron,8);
  for(const s of [-1,1]){
    slab(-.58,.83,s*.158,.045,.24,.036,iron);
    slab(-.58,1.04,s*.08,.045,.035,.16,iron);
    slab(-.58,.83,s*.118,.045,.028,.084,iron);
  }
  slab(1.39,.26,0,2.3,.13,2.76,straw);
  // Flush courses need only their exposed faces and frosted top skins.
  // Work back from the hatch, leaving a step in the last two courses.
  const start=(j,k)=>j===3?1+(k<0?1:0):j===2&&k<=0?1:0;
  for(let j=0;j<4;j++) for(let k=-2;k<=2;k++){
    for(let i=start(j,k);i<3;i++){
      const x=X+.65+i*.74,z=Z+k*.54,h=y+.39+j*.38;
      const c=tint([0x83adba,0xa4c6c9,0x96bcca,0xb7d5d7][j],.88+.14*rng());
      const a=[x-.37,h,z-.27],b=[x+.37,h,z-.27],d=[x-.37,h,z+.27],e=[x+.37,h,z+.27];
      const top=([u,v,w])=>[u,v+.38,w];
      if(i===start(j,k)){
        quad(a,d,top(d),top(a),c);
        tri([x-.371,h+.33,z-.16],[x-.371,h+.12,z+.11],[x-.371,h+.31,z-.09],0xc6dcdb);
      }
      if(i===2) quad(b,e,top(e),top(b),c);
      if(k===-2||i<start(j,k-1)) quad(a,b,top(b),top(a),c);
      if(k===2||i<start(j,k+1)) quad(d,e,top(e),top(d),c);
      if(j===3||i<start(j+1,k)) quad(top(a),top(b),top(e),top(d),tint(c,1.14));
    }
  }
  for(let i=0;i<74;i++){
    const x=X+.26+2.22*rng(),z=Z+(i%2?1:-1)*1.37;
    tri([x,y+.39,z],[x+.022,y+.39,z],[x+.14*rng(),y+.42+.17*rng(),z+.09*(rng()-.5)],straw);
  }
  // Cutting bench, iron-bound pail, wooden mallet and ice pick.
  surface(25);
  for(const x of [-2.4,-.8]) for(const z of [2.64,3.04]) slab(x,0,z,.1,.81,.1,oak);
  for(const z of [2.61,2.84,3.07]) slab(-1.6,.81,z,1.96,.09,.22,0x936840);
  slab(-1.63,.9,2.74,.51,.045,.045,0xb28c5b,.21);
  slab(-1.87,.9,2.69,.13,.14,.25,oak,.21);
  slab(-1.18,.9,3,.65,.043,.045,oak);
  surface(0);
  slab(-.86,.9,3,.047,.065,.31,iron);
  drum(-2.18,.01,2.85,.16,.39,.22,oak);
  for(const h of [.08,.34]) drum(-2.18,h,2.85,.155+h*.16,.034,.16+h*.16,iron);
  drum(-2.18,.402,2.85,.19,.004,.19,0x382d20);
  // Low crib for loose insulation, with a shovel and two ice bars.
  for(const z of [-3.16,-2.55]) for(const h of [.02,.23,.44]) slab(-1.6,h,z,1.93,.19,.055,oak);
  for(const x of [-2.53,-.67]) slab(x,0,-2.85,.08,.64,.62,0x573e2b);
  slab(-1.6,.53,-2.85,1.8,.1,.55,straw);
  for(let i=0;i<30;i++) {
    const x=X-2.42+rng()*1.63,z=Z-3+rng()*.3;
    tri([x-.095,y+.629,z-.06],[x+.11,y+.63,z+.05],[x,y+.66+rng()*.13,z-.04],tint(straw,.76+.48*rng()));
  }
  for(const x of [-1.85,-1.45,-1.12]){
    drum(x,.58,-2.89,.031,x===-1.85?1.25:1,.031,x===-1.85?oak:iron,6);
    slab(x,1.56,-2.89,.21,.05,.05,iron);
  }
  slab(-1.85,1.8,-2.89,.29,.33,.038,0x655f54);
  // A caged hand lantern on the bench.
  for(const h of [.9,1.24]) drum(-2.31,h,2.86,.118,.047,.12,iron,8);
  drum(-2.31,.947,2.86,.089,.293,.089,0xffcd76,8);
  for(const x of [-2.39,-2.23]) for(const z of [2.79,2.93]) slab(x,.94,z,.014,.31,.014,iron);
  drum(-2.31,1.287,2.86,.109,.08,.054,iron,8);
}
