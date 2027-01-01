// The alder garden on the west bank. Both jetties on this shore take the
// same skiffs. The landing is just south of the axis of the salon steps.
import {box,quad,tri,surface} from './mesh.js';

// Local u follows the façade northward, v looks out over open water.
export const seeSite={x:-57,z:706,angle:Math.PI+24*Math.PI/180,floor:3.21};
const c=Math.cos(seeSite.angle),s=Math.sin(seeSite.angle);
export const seePoint=(u,v)=>[seeSite.x+u*c-v*s,seeSite.z+u*s+v*c];

export const seePier={label:'Lake house landing',slug:'seehaus-landing',x:-46,z:659,length:15.75,yaw:0,pitch:-.12,
  aliases:'Seehaus jetty pier skiff mooring przystań łódka Bootssteg'};
export function seeDeck(x,z) {
  const u=Math.abs(x-seePier.x),v=z-seePier.z;
  return (u<=2.39 && Math.abs(v)<=.87 || u<=.75 && v>=0 && v<=seePier.length) ? .62 : null;
}

export function seePaths(toHill) {
  const {x,z,length}=seePier;
  return {
    arcade:[[-93,718],[-89,715.85],[-86.4,711.2],toHill(24.5,-12.9),toHill(6,-12.9),toHill(0,-12.9)],
    stage:[toHill(0,20.55),[-47.2,684],[-46.6,681],[-46,678],[x,z+length]],
    bank:[[0,20.55],[5.6,20.6],[12,17.4],[24.5,17.4],[28,15.3],[28,12.6],[28,10.2],[27.25,9.1],[26.95,7.2],[26.95,5],[28,-6],
      [27.4,-10.2],[26.35,-11.8],[24.5,-12.9]].map(([u,v])=>toHill(u,v)),
    exedra:[toHill(-3,-13.4),toHill(-18,-13.4),toHill(-24,-13.4),toHill(-27,-12.6),
      toHill(-29,-10.5),toHill(-30,-7.2),toHill(-31,-3),[-25,719],[-21,719.4],
      [-17,722.5],[-14,724.2],[-11,725],[-7,725]]
  };
}

// A rising, open-sided timber gallery with a zinc roof. Carry the eaves
// around the bends by cutting both pitches on the angle bisector. Leave
// the main porch and the crossing at the north gable free of uprights.
const line=seePaths(seePoint).arcade;
const bays=[];
for(let i=1;i<line.length;i++) {
  const [x,z]=line[i-1],[a,b]=line[i],dx=a-x,dz=b-z;
  const length=Math.hypot(dx,dz),n=i===line.length-1?1:Math.ceil(length/3.3);
  for(let j=0;j<n;j++) {
    const t=j/n;
    bays.push({x:x+dx*t,z:z+dz*t,u:dx/length,v:dz/length,
      posts:!(j===0 && (i===1 || i===4))});
  }
}
const end=bays.at(-1);
bays.push({...end,x:end.x+end.u*1.8,z:end.z+end.v*1.8,posts:false});
export const seeArcadePlan=bays.map(({x,z})=>[x,z]);
const posts=[];
for(const [i,row] of bays.entries()){
  const prev=bays[i-1]??row;
  const dot=1+prev.u*row.u+prev.v*row.v;
  row.nx=-(prev.v+row.v)/dot;
  row.nz=(prev.u+row.u)/dot;
  row.angle=Math.atan2(-row.nx,row.nz);
  if(row.posts)for(const sign of [-1,1])
    posts.push([row.x+1.08*sign*row.nx,row.z+1.08*sign*row.nz,row]);
}

export function seeArcadeRoof(x,z) {
  if(x< -95 || x> -60 || z<706 || z>720)return false;
  for(let i=1;i<seeArcadePlan.length;i++){
    const [a,b]=seeArcadePlan[i-1],[c,d]=seeArcadePlan[i],u=c-a,v=d-b;
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    if((x-a-t*u)**2+(z-b-t*v)**2<1.39**2)return true;
  }
  return false;
}

export function seeArcadeBlocked(x,z,mounted) {
  if(x< -95 || x> -60 || z<705 || z>720)return false;
  return mounted && seeArcadeRoof(x,z) || posts.some(([a,b])=>(x-a)**2+(z-b)**2<.39**2);
}

export function buildSeeWalk(toHill,terrain) {
  const zinc=0x546562, trim=0xbec4ac, timber=0x536354, dark=0x3d5047;
  // A steady rake follows the garden slope past the loggia, then a
  // level run beside the wing. Each stone shoe meets its own ground.
  const [turnX,turnZ]=toHill(24.5,-12.9),y0=terrain(...line[0]),y1=terrain(turnX,turnZ);
  const run=Math.hypot(turnX-line[0][0],turnZ-line[0][1]);
  for(const row of bays){
    const t=Math.min(1,Math.hypot(row.x-line[0][0],row.z-line[0][1])/run);
    row.eave=2.98+y0+(y1-y0)*t;
  }
  for(const [x,z,row] of posts){
    const foot=terrain(x,z),top=row.eave;
    const block=(y,w,h,d,col)=>box(x,y,z,w,h,d,col,row.angle);
    surface(16);
    block(foot-.32,.34,.55,.34,0xa69478);
    block(foot+.23,.38,.074,.38,0xd9c8aa);
    surface(0);
    block(foot+.304,.154,top-foot-.454,.154,timber);
    block(foot+.304,.197,.15,.197,dark);
    block(top-.702,.177,.062,.177,0xb89652);
    block(top-.36,.205,.07,.205,trim);
    block(top-.29,.235,.115,.235,timber);
    block(top-.175,.37,.115,.31,trim);
  }
  for(const [i,row] of bays.entries()){
    const at=(r,w,h)=>[r.x+w*r.nx,r.eave+h,r.z+w*r.nz];
    const p=(w,h)=>at(row,w,h);
    const gable=i===0 || i===bays.length-1;
    if(gable){
      tri(p(-1.39,.06),p(0,.62),p(1.39,.06),timber);
      const face=(w,h)=>[row.x+row.nx*w+(i ? .01 : -.01)*row.u,row.eave+h,row.z+row.nz*w+(i ? .01 : -.01)*row.v];
      tri(face(-1.16,.108),face(0,.574),face(1.16,.108),trim);
    }
    if(row.posts || gable)box(row.x,row.eave-.14,row.z,.134,.143,2.62,dark,row.angle);
    if(!i)continue;
    const prev=bays[i-1],q=(w,h)=>at(prev,w,h);
    const strip=(a,b,c,d,col)=>quad(q(a,b),p(a,b),p(c,d),q(c,d),col);
    for(const side of [-1,1]){
      strip(0,.62,1.39*side,.06,zinc);
      strip(1.39*side,.06,1.39*side,-.048,trim);
      strip(1.39*side,-.048,0,.51,timber);
      strip(.996*side,-.16,.996*side,.127,dark);
      strip(1.16*side,.099,1.16*side,-.16,timber);
      strip(.996*side,-.16,1.16*side,-.16,trim);
      if(gable)continue;
      // Cast knee braces beneath the eaves. A small brass boss marks the pin.
      const w=side*1.08;
      for(const [r,k] of [[row,-1],[prev,1]])if(r.posts){
        const x=r.x+w*r.nx,z=r.z+w*r.nz;
        const f=(l,h)=>[x+k*prev.u*l,r.eave+h,z+k*prev.v*l];
        quad(f(0,-.73),f(.67,-.09),f(.51,-.09),f(0,-.58),timber);
      }
    }
  }
  surface(0);
}
