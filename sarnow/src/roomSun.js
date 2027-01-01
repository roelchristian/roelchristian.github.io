import {upperHouse} from './seeLevels.js';
import {seeRooms} from './seePlan.js';
import {house} from './grounds.js';
import {lower,upper,attic,flight} from './servicePlan.js';
import {windows as innWindows,inn,back,left,right} from './innPlan.js';
import {bay,rise} from './millPlan.js';
import {villageRooms,stair} from './villageRoomsPlan.js';

// Only upload apertures facing the current source. Centres and normals
// are relative to the building origin, in world axes, including rotated lots.
export function roomWindows() {
  const rooms=new Map(),buffer=new Float32Array(48*12);
  function room(id,a=0,areas=[]) {
    const c=Math.cos(a),s=Math.sin(a),list=[];
    rooms.set(id,list);
    return (x,z,u,v,w,b,t,arch=0,bounds=areas)=>{
      // Record the room in the plane of the window. Depth and lateral
      // limits stop an oblique ray crossing a solid partition.
      const X=x-.55*u,Z=z-.55*v;
      const rect=bounds.find(([l,n,r,f])=>X>=l && X<=r && Z>=n && Z<=f);
      let limits=[-50,50,50];
      if(rect) {
        const [l,n,r,f]=rect, A=u?(n-z)*u:(x-l)*v,B=u?(f-z)*u:(x-r)*v;
        limits=[Math.min(A,B),Math.max(A,B),u?(u>0?x-l:r-x):(v>0?z-n:f-z)];
      }
      list.push([x*c-z*s,x*s+z*c,b,t,u*c-v*s,u*s+v*c,w/2,arch,...limits,id==='see-upper'?4.18:b>3 && id==='apothecary'?stair.rise-.02:0]);
    };
  }
  for(const p of villageRooms.values()) {
    const add=room(p.id,p.a);
    p.levels.forEach(({windows,rooms},i)=>{
      const bounds=rooms.map(({l,b,r,f})=>[l,b,r,f]);
      const b=.736+i*stair.rise;
      for(const [x,z,u,v,w] of windows) {
        if(p.id==='halpern' && z< -4.9 && Math.abs(x+3.4)<.02) continue;
        add(x,z,u,v,w,b,b+(p.holding!==undefined?(u?.89:1.31):i?1.19:p.id==='school' && x<1 && !u?2.142:1.666),0,bounds);
      }
    });
  }
  const tavern=room('inn',inn[4],[[left,back,right,-5.25],[-13.5,-5.25,4.45,5.25],
    [4.45,-5.25,8.85,-.96],[8.85,-5.25,13.5,-.96],[4.45,.96,8.85,5.25],[8.85,.96,13.5,5.25]]);
  const annexe=room('annexe');
  for(const p of [lower,upper,attic]) {
    const bounds=p.rooms.map(({l,n,r,s})=>[n,-r,s,-l]);
    bounds.push([0,-8.575,p.d,-6.425]);
    const h=p.attic?2*flight:p.upper?flight:0;
    for(const {e,s,dx,dz,width} of p.windows) annexe(s,-e,dx,dz,width,h+.79,h+(p.attic?2.29:2.55),0,bounds);
  }
  for(const w of innWindows) tavern(...w,1.24,.74,2.31);
  const mill=room('mill'),latin=room('latin'),greek=room('greek'),chapel=room('chapel');
  const apartments=rooms=>rooms.map(([l,n,r,s])=>[n,10.4-r,s,10.4-l]);
  const lake=room('see',house.angle,apartments(seeRooms));
  const guests=room('see-upper',house.angle,apartments(upperHouse.rooms));
  const funeral=room('funeral');
  for(const k of [-1,1]) {
    for(const z of [-2.64,0,2.64]) funeral(k*3,z,k,0,.9,1.63,3.61,1);
    for(let i=0;i<3;i++) {
      const b=i*rise+.804;
      for(let j=-4;j<=4;j++) {
        if((!i && j===(k===1?0:-1)) || (k===-1 && !j)) continue;
        mill(k*5.99,j*bay,k,0,1.412,b,b+1.68);
      }
      for(const x of [-4.25,0,4.25]) if(k<0 || x) mill(x,k*15.412,0,k,1.412,b,b+1.68);
    }
    for(let j=0;j<5;j++) latin(k*5.56,9.49-j*4.92,k,0,1.93,3.19,7.42,1);
    latin(k*3.58,-16.13,k,0,1.78,2.6,7.,1);
    for(const z of [-2.45,2.45]) greek(k*5.71,z,k,0,1.13,3.64,5.28);
    for(const z of k<0?[3.7,1]:[3.7,1,-1.65]) chapel(k*3.45,z,k,0,1.32,1.27,4.96,1);
    chapel(k*1.22,-7.45,0,-1,.81,1.56,4.735,1);
    for(const x of [7.47,10.18,13.87,16.75,20.45,23.19]) lake(k*x,10.4,0,1,1.4,x===7.47?0:.82,3.3);
    for(const [x,w] of [[7.42,1.13],[12.08,1.22],[15.91,.9],[18.59,1.16],[22.76,1.32]])
      if(k*x!==-7.42) lake(k*x,-10.4,0,-1,w,x===15.91?1.46:.82,3.3);
    for(const z of [2.76,7.95,12.73,17.8]) lake(k*25.5,10.4-z,k,0,1.38,.82,3.3);
    // Select one storey at a time so the lower rooms cannot borrow
    // sunlight through the upstairs windows or vice versa.
    for(const x of [7.47,10.18,13.87,16.75,20.45,23.19]) guests(k*x,10.4,0,1,1.04,4.87,6.32);
    for(const x of [7.42,12.08,15.91,18.59,22.76]) guests(k*x,-10.4,0,-1,x===15.91?.9:1.02,4.87,6.32);
    for(const z of [2.76,7.95,12.73,17.8]) guests(k*25.5,10.4-z,k,0,1.11,4.87,6.32);
    lake(k*3.32,6.4,0,1,1.79,0,3.2);
    lake(k*3.6,-6.4,0,-1,1.03,.78,3.1);
  }
  lake(0,6.4,0,1,1.79,0,3.2);
  let last,dir,count=0;
  return (id,sun)=>{
    if(id===last && sun===dir) return;
    last=id;dir=sun;count=0;
    for(const w of rooms.get(id)??[]) if(w[4]*sun[0]+w[5]*sun[2]>.085) {
      buffer.set(w,count*12);count++;
    }
    return buffer.subarray(0,count*12);
  };
}

export const roomSunGLSL=`
uniform vec4 lightsInWall[144];
uniform int openingCount;
float transmitted(vec3 q,vec3 N,float building) {
  float facing=dot(N,sun);
  if(beam.b<.0001 || facing<=0. || sun.y<.005 || sunBand.w<.001) return 0.;
  float result=0.;
  for(int i=0;i<openingCount;i++) {
    vec4 pane=lightsInWall[3*i],wall=lightsInWall[3*i+1];
    vec2 delta=pane.xy-q.xz;
    float incidence=dot(wall.xy,sun.xz);
    float depth=dot(delta,wall.xy);
    if(depth<.06 || depth>incidence*13. || q.y>pane.w) continue;
    vec4 bounds=lightsInWall[3*i+2];
    vec2 tangent=vec2(-wall.y,wall.x);
    float across=-dot(delta,tangent);
    if(depth>bounds.z || across<bounds.x || across>bounds.y || q.y<bounds.w) continue;
    float t=depth/incidence, y=q.y+t*sun.y;
    if(y<pane.z || y>pane.w+.1) continue;
    if(building==10. && floor((q.y+.01)/3.1)!=floor(pane.z/3.1)) continue;
    if(building==12. && floor((q.y+.001)/3.32)!=floor(pane.z/3.32)) continue;
    float x=dot(sun.xz*t-delta,tangent);
    float cut=(building<=2.?.45:.26)/incidence;
    float dx=abs(x-cut*dot(sun.xz,tangent));
    float edge=max(max(abs(x),dx)-wall.z,max(pane.z-y+cut*sun.y,y-pane.w));
    if(wall.w>.5) edge=max(edge,length(vec2(x,max(0.,y-pane.w+wall.z)))-wall.z);
    float blur=.012+.007*t;
    float pitch=(pane.w-pane.z)/3.;
    float bar=min(dx-.03,abs(mod(y-pane.z+.5*pitch,pitch)-.5*pitch)-.022);
    float pass=(1.-smoothstep(-blur,blur,edge))*(.24+.76*smoothstep(-blur,blur,bar));
    result=max(result,pass*(1.-smoothstep(building<=2.?8.:3.,building<=2.?13.:6.,t)));
  }
  return result*facing*sunBand.w*smoothstep(.005,.09,sun.y);
}
`;
