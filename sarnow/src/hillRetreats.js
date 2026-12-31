// Three places to turn back. Local +v is behind the seat, towards the
// bank. The shelter opens towards the lake and has no front balustrade.
import {retreatCentres,hillDistance,southernPromenade,woodlandWalk} from './hillPlan.js';
import {sedgeWind} from './herbs.js';
import {register} from './exteriorDetail.js';
import {box,quad,tri,ring,surface,tint,randomStream,TAU} from './mesh.js';

const prospects=[[0,0],[-91,436],[-698,-96]];
export const retreatSites=retreatCentres.map(([x,z],i)=>{
  const [a,b]=prospects[i],yaw=Math.atan2(a-x,z-b);
  return {x,z,yaw,c:Math.cos(yaw),s:Math.sin(yaw)};
});
const [oak,swiss,rock]=retreatSites;
const rise=.14;
export function retreatFloor(x,z,ground) {
  const {x:a,z:b,c,s}=swiss,dx=x-a,dz=z-b;
  if(Math.abs(dx)>3.4 || Math.abs(dz)>3.4)return;
  if(Math.abs(dx*c+dz*s)<=2.53 && Math.abs(dz*c-dx*s)<=2.04)return ground(a,b)+rise;
}
export function retreatsBlocked(x,z,mounted=false) {
  const r=mounted?.56:.2;
  for(const site of retreatSites) {
    const {x:a,z:b,c,s}=site,dx=x-a,dz=z-b;
    if(Math.abs(dx)>4.1 || Math.abs(dz)>4.1)continue;
    const u=Math.abs(dx*c+dz*s),v=dz*c-dx*s;
    if(site===swiss) {
      if(u>2.5+r || Math.abs(v)>2+r)continue;
      if(mounted || u>2.25-r || v>1.7-r)return true;
      // Fixed table with two long benches. Leave both ends accessible.
      if(u<1.08+r && v>-.63-r && v<1.23+r)return true;
    } else {
      if(u<(site===oak?1.47:1.04)+r && Math.abs(v)<.32+r)return true;
      if(site===rock && u<1.68+r && v>.4-r && v<1.42+r)return true;
    }
  }
  return false;
}

function frame({x,z,c,s,yaw},terrain,lift=0) {
  const y=terrain(x,z)+lift;
  const p=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v];
  const block=(u,h,v,w,l,d,col)=>box(...p(u,h,v),w,l,d,col,yaw);
  // A square timber in a vertical plane parallel to the gable.
  function beam(a,b,h,k,v,w,d,col) {
    const f=w*.5/Math.hypot(b-a,k-h),du=(k-h)*f,dh=(a-b)*f;
    const end=t=>[p(a-du,h-dh,t),p(a+du,h+dh,t),p(b+du,k+dh,t),p(b-du,k-dh,t)];
    const front=end(v-d*.5),back=end(v+d*.5);
    quad(...front,col);quad(...back,col);
    for(let j=0;j<4;j++){
      const n=(j+1)%4;
      quad(front[j],front[n],back[n],back[j],tint(col,j===1?1.09:.87));
    }
  }
  return {p,block,beam};
}
const dark=0x523625,oakBrown=0x815639,honey=0xb58a56,red=0x8d402c,green=0x335248;
const signs=[-1,1];

function shelter(terrain) {
  const {p,block,beam}=frame(swiss,terrain,rise);
  surface(248);
  block(0,-.76,0,5.04,.66,4.06,0x908473);
  surface(24);
  block(0,-.11,0,5.06,.094,4.08,dark);
  for(let i=0;i<20;i++)block(0,-.04,-1.938+i*.204,5.04,.04,.201,tint(0xa58058,.90+(7*i%9)*.022));
  // Boarded rear wall, open sides with broad handrails and crossed braces.
  surface(17);
  block(0,.05,1.855,4.7,2.36,.106,0x70503a);
  for(let i=-8;i<=8;i++)block(i*.264,.06,1.799,.046,2.33,.038,0x986c46);
  for(const k of signs) {
    const u=k*2.35;
    for(const v of [-1.84,0,1.84]) {
      block(u,0,v,.176,2.46,.176,oakBrown);
      block(u,.02,v,.23,.24,.23,dark);
      for(const h of [.26,1.01,1.88,2.24])block(u,h,v,.21,.062,.21,h===1.88?red:honey);
      beam(u,u-k*.63,1.89,2.43,v,.12,.12,dark);
    }
    block(u,.18,0,.096,.095,3.68,dark);
    block(u,.93,0,.18,.082,3.87,green);
    for(const a of signs)for(const t of signs){
      const v=a*.92,b=.84*t;
      quad(p(u,.27,v-b),p(u,.27,v-b*.79),p(u,.93,v+b),p(u,.93,v+b*.79),oakBrown);
    }
    block(u,2.36,0,.21,.19,5.12,dark);
    block(k*1.26,2.82,0,.14,.15,5.1,oakBrown);
  }
  for(const v of [-1.84,0,1.84]) {
    block(0,2.38,v,5.37,.16,.2,oakBrown);
    block(0,2.49,v,.14,.84,.14,dark);
    for(const k of signs)beam(0,2.94*k,3.32,2.31,v,.135,.14,oakBrown);
  }
  block(0,3.24,0,.16,.15,5.16,dark);
  for(const k of signs) {
    // Overlapping larch shingle courses on a dark continuous soffit.
    const roof=(u,v,h)=>p(k*u,3.49-.344*u+h,v);
    quad(roof(0,-2.56,-.07),roof(3.07,-2.56,-.07),roof(3.07,2.56,-.07),roof(0,2.56,-.07),dark);
    for(let i=0;i<15;i++){
      const a=i*.205,b=a+.219;
      quad(roof(a,-2.56,0),roof(b,-2.56,.027),roof(b,2.56,.027),roof(a,2.56,0),tint(0x766657,.87+(i*3%7)*.036));
      quad(roof(b,-2.56,.027),roof(b,-2.56,-.012),roof(b,2.56,-.012),roof(b,2.56,.027),0x483d34);
    }
    block(k*3.05,2.26,0,.09,.193,5.16,green);
    for(const t of signs)beam(0,k*3.11,3.405,2.336,t*2.55,.218,.096,green);
  }
  block(0,3.47,0,.152,.1,5.23,0x514a3d);
  // Trestle table, stretcher and two fixed forms.
  for(const k of signs){
    const u=k*.77;
    block(u,0,.3,.152,.72,.56,dark);
    block(u,.02,.3,.2,.092,.83,oakBrown);
    block(u,.655,.3,.19,.065,.78,oakBrown);
    for(const t of signs)block(u,0,.3+t*.73,.12,.41,.38,dark);
  }
  block(0,.19,.3,1.88,.13,.094,oakBrown);
  for(let i=-1;i<=1;i++)block(0,.71,.30+i*.258,2.12,.065,.254,tint(honey,1+i*.054));
  for(const k of signs)for(const t of signs)block(0,.41,.3+.73*k+.098*t,2.16,.06,.192,0x9e7249);
  register(p(0,1,0),5,()=>{
    surface(24);
    // Pierced verge trim, pendants and the painted ends of the purlins.
    for(const k of signs){
      beam(0,k*3.11,3.42,2.351,-2.61,.035,.026,honey);
      for(let i=1;i<=14;i++){
        const u=i*.203*k,h=3.34-.344*Math.abs(u);
        tri(p(u-.094,h+.033*k,-2.56),p(u+.094,h-.033*k,-2.56),p(u,h-.136,-2.56),i%3?honey:red);
      }
      for(const [u,h] of [[1.26,2.89],[2.35,2.46]])block(u*k,h-.047,-2.565,.105,.094,.082,red);
      beam(0,k*1.76,2.51,2.78,-1.95,.068,.068,honey);
    }
    for(const [h,w,d,l] of [[2.84,.044,.11,.11],[2.95,.11,.11,.058],[3.008,.067,.36,.066],[3.37,.072,.23,.13]])
      ring(...p(0,h,-2.628),w,d,l,red,8);
    surface(0);
  });
  surface(0);
}

// At the higher seat the bedding planes show through in the back of the
// cutting. A shallow projection on either side shelters the ends.
function sandstone(p) {
  const rng=randomStream(54172);
  surface(248);
  for(const k of [-1,0,1]){
    const h=k?1.22:1.64,w=k?.47:.93,a=k*1.14;
    const rim=Array.from({length:9},(_,j)=>{
      const t=(j+.4*rng())*TAU/9;
      return [w*Math.cos(t),.45*Math.sin(t),.12*rng()];
    });
    let last;
    for(const [y,r,col] of [[-.63,1,0x8d806d],[.38,1,0x897f6c],[.43,.86,0x5c5243],
      [.49,1,0x978e7a],[.8,.97,0xa0967c],[.94,.72,0x92906d]]){
      const row=rim.map(([u,v,t])=>p(a+u*r,y*h+t-.143*u,.91+r*v));
      if(last)for(let i=0;i<9;i++){
        const j=(i+1)%9;
        quad(last[i],last[j],row[j],row[i],tint(col,.81+.33*rng()));
      }
      last=row;
    }
    for(let i=0;i<9;i++)tri(last[i],last[(i+1)%9],p(a,h+.06,.94),0xafa38a);
  }
}
function seat(site,terrain) {
  const {p,block,beam}=frame(site,terrain),w=site===oak?2.9:2;
  if(site===rock)sandstone(p);
  surface(24);
  for(const k of signs){
    const u=k*(w/2-.14);
    block(u,-.46,-.18,.112,1.105,.12,dark);
    block(u,-.46,.206,.112,1.47,.092,dark);
    block(u,.318,0,.135,.084,.54,oakBrown);
    block(u,.634,0,.12,.065,.61,oakBrown);
    beam(u,u*.58,.074,.34,.11,.082,.078,dark);
  }
  for(let i=-1;i<=1;i++)block(0,.4,.146*i,w,.061,.14,tint(0xa6784d,1+.061*i));
  block(0,.56,.188,w-.23,.096,.068,oakBrown);
  block(0,.878,.188,w,.11,.078,oakBrown);
  const n=site===oak?9:6,step=(w-.32)/n;
  for(let i=0;i<n;i++){
    const u=step*(i-n/2);
    beam(u,u+step,.65,.883,.189,.036,.037,dark);
    if(site===oak)beam(u+step,u,.65,.883,.216,.036,.032,oakBrown);
  }
  surface(0);
}

export function buildRetreats(tree,terrain) {
  seat(oak,terrain);shelter(terrain);seat(rock,terrain);
  plantVerge(terrain);
  // The high cutting is kept low on the side of the prospect. The two
  // park oaks give way to beech and hornbeam at the shingled shelter.
  for(const [site,u,v,h,name] of [[oak,-4.7,2.6,16,'oak'],[oak,3.6,6,19,'oak'],
    [swiss,-8,11,12,'beech'],[swiss,-11,13,8,'hornbeam'],[swiss,9.2,6.9,10,'beech']]){
    const [x,,z]=frame(site,terrain).p(u,0,v);
    if(hillDistance(x,z)>3)tree(x,z,h,true,name==='oak'?0x596b39:0x506538,name);
  }
  surface(0);
}

// The grassy verge beyond the deer walk gives way to broad leaves on
// damp banks. Bare stone reappears above the last bend.
function plantVerge(terrain) {
  const rng=randomStream(1874);
  for(const line of [southernPromenade,woodlandWalk]) {
    const pasture=line===southernPromenade;
    for(let i=pasture?24:3;i<line.length-1;i+=pasture?4:2){
      if(!pasture && i>line.length*.72 && rng()<.6)continue;
      const [a,b]=line[i],[c,d]=line[i+1],scale=(rng()<.5?-1:1)*(1.82+rng()*.92)/Math.hypot(c-a,d-b);
      const x=a+(d-b)*scale,z=b-(c-a)*scale;
      if(hillDistance(x,z)<1.64 || retreatSites.some(t=>Math.hypot(t.x-x,t.z-z)<(t===swiss?5:2.7)))continue;
      const y=terrain(x,z),h=(pasture?.22:.49)*(.62+.62*rng());
      sedgeWind(3,y);
      for(let j=0;j<8;j++){
        const angle=TAU*rng(),u=h*Math.sin(angle),v=h*Math.cos(angle),w=pasture?.054:.112;
        const mid=y+h*(.67+.35*rng()),col=tint(pasture?0x829047:0x516b34,.84+.42*rng());
        const p=[x+.4*u-v*w,mid,z+.4*v+u*w],q=[x+.4*u+v*w,mid,z+.4*v-u*w];
        tri([x,y-.11,z],p,q,col);
        tri(p,q,[x+u,mid+(pasture?.32:-.2)*h,z+v],tint(col,1.13));
      }
    }
  }
  surface(0);
}
