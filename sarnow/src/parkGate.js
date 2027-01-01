// Main park gate, scheme III. Local heights are above the carriage sill.
import {box,quad,ring,tri,TAU,surface,tint} from './mesh.js';
import {carveShield} from './sarnRelief.js';
import {lantern} from './illumination.js';
import {huntFigure} from './gateSculpture.js';

export const gateX=-467, gateZ=-35.5, halfSpan=6.7/2, pierWidth=2.25;
export const pierOffset=halfSpan+pierWidth/2, hinge=halfSpan-.19;
const iron=0x26312e, edge=0x445049, bronze=0x98713d, brass=0xd0a35c;
const stone=0xe3d3b6, light=0xf4e5c7, shade=0xb8a98e;

// At walking distance the leaves are fully back, even at the fastest pace.
// The whole sweep is inside this radius, so the walker can only touch
// a stationary leaf. The gate remains open for reduced-motion visitors.
export function gateAngle(x,z,still) {
  if(still) return Math.PI/2;
  const t=Math.max(0,Math.min(1,(13-Math.hypot(x-gateX,z-gateZ))/7));
  return Math.PI/2*t*t*(3-2*t);
}
// Both screens run from a buttress to the solid village corner of a
// lodge. Use one curve for the coping, the obstacle and the estate map.
const quadrant=Array.from({length:13},(_,i)=>{
  const t=i/12;
  return [3.16*t*t,7.96+7*t-2.36*t*t];
});
export const gateScreens=[-1,1].map(s=>quadrant.map(([u,v])=>[gateX+u,gateZ+s*v]));
const apronEdge=[[-503,-39.9,3],[-496,-38.55,3.35],[-490,-37.75,3.98],
  [-483,-37,4.84],[-478,-36.44,5.22],[-474,-36,5.08],[-470,-35.69,4.22],[-467,-35.5,3.12]];
export const gateApron=[...apronEdge.map(([x,z,r])=>[x,z-r]),
  ...apronEdge.map(([x,z,r])=>[x,z+r]).reverse()];
export const gateFurniture=[-1,1].flatMap(s=>[
  [-474,-36+s*5.53,.55],[-470.1,-35.7+s*4.31,.30],[-481,-36.78+s*5.19,.30]
]);

export function gateBlocked(x,z,mounted=false) {
  const u=x-gateX,v=Math.abs(z-gateZ);
  if(v>13.4 || u< -15.3 || u>4.4) return false;
  const margin=mounted?.58:.25;
  if(Math.abs(u)<1.26+margin && Math.abs(v-pierOffset)<1.2+margin)return true;
  if(Math.abs(u)<.62+margin && v>5.54-margin && v<8+margin)return true;
  if(u>-.15 && u<hinge+.33 && Math.abs(v-hinge)<.11+margin)return true;
  if(u< -2)return gateFurniture.some(([a,b,r])=>(x-a)**2+(z-b)**2<(r+margin)**2);
  if(v<7) return false;
  for(let i=1;i<quadrant.length;i++){
    const [a,b]=quadrant[i-1],[c,d]=quadrant[i],dx=c-a,dz=d-b;
    const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)));
    if((u-a-t*dx)**2+(v-b-t*dz)**2<(.27+margin)**2)return true;
  }
  return false;
}

function screen(points,y) {
  const courses=[[-.32,.95,.44,stone],[.63,.12,.54,light],[.86,.06,.06,iron],
    [2.06,.05,.06,iron],[2.23,.06,.07,iron]];
  // Shared normals keep the courses mitred around the bend.
  const edges=points.map(([x,z],i)=>{
    const [a,b]=points[Math.max(0,i-1)],[c,d]=points[Math.min(points.length-1,i+1)];
    const k=.5/Math.hypot(c-a,d-b);
    return (h,w)=>[x+(b-d)*k*w,y+h,z+(c-a)*k*w];
  });
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i];
    for(const [h,t,w,colour] of courses){
      const row=p=>[p(h,-w),p(h,w),p(h+t,w),p(h+t,-w)];
      const first=row(edges[i-1]),last=row(edges[i]);
      for(let j=0;j<4;j++)quad(first[j],last[j],last[(j+1)%4],first[(j+1)%4],colour);
    }
    for(const f of [0,.5]){
      const x=a+(c-a)*f,z=b+(d-b)*f,post=f===0&&i%4===1;
      const w=post?.075:.032;
      box(x,y+.75,z,w,1.6,w,iron);
      if(post)box(x,y+2.25,z,.11,.085,.11,bronze);
      spear(x,y+2.35,z,.063,.16,edge);
    }
  }
}

function standard(x,y,z) {
  for(const [h,w,t,c] of [[-.3,1.08,.61,shade],[.31,1,.13,light],[.44,.86,1.09,stone],
    [1.53,.97,.12,shade],[1.65,1.07,.14,light],[1.79,.6,.1,iron]])
    box(x,y+h,z,w,t,w,c);
  ring(x,y+1.89,z,.26,.35,.092,iron,8);
  ring(x,y+2.24,z,.092,.12,.34,bronze,8);
  surface(0,lantern([x,y+2.72,z],.3));
  ring(x,y+2.36,z,.283,.7,.353,0xedd7a2,8);
  surface(0);
  for(let i=0;i<8;i++){
    const a=i*TAU/8,p=(h,r,k)=>[x+r*Math.cos(a+k),y+h,z+r*Math.sin(a+k)];
    quad(p(2.35,.29,-.07),p(2.35,.29,.07),p(3.07,.36,.07),p(3.07,.36,-.07),iron);
  }
  for(const [h,r,t,R,c] of [[3.06,.421,.07,.421,iron],[3.13,.41,.23,.12,edge],
    [3.36,.124,.105,.095,iron],[3.465,.082,.148,.012,bronze]])ring(x,y+h,z,r,t,R,c,8);
}

// Low relief: paired sprays of laurel above and below the roebuck.
// The edge of each leaf is sunk into the panel, the midrib stands proud.
function garland(point) {
  for(const hand of [-1,1]) for(const top of [-1,1]) {
    const p=(v,h,d)=>point(hand*v,3.22+top*h,d);
    const stem=t=>.49-.39*t*t;
    for(let i=0;i<4;i++) {
      const t=i/4,u=(i+1)/4;
      const a=stem(t),b=stem(u),h=.65+1.05*t,k=.65+1.05*u;
      quad(p(a-.027,h,-.003),p(a+.027,h,.025),p(b+.027,k,.025),p(b-.027,k,-.003),shade);
      for(const sign of [-1,1]) {
        const v=b+sign*.16,w=k+.16;
        const root=p(a,h,.016),tip=p(v,w,-.003);
        const mid=p((a+v)*.5,(h+w)*.5,.093);
        const l=p((a+v)*.5-.077,(h+w)*.5+sign*.046,-.005);
        const r=p((a+v)*.5+.077,(h+w)*.5-sign*.046,-.005);
        tri(root,l,mid,light);tri(tip,l,mid,light);
        tri(root,r,mid,stone);tri(tip,r,mid,stone);
      }
    }
  }
}

function pier(y,z) {
  const course=(base,h,w,col)=>box(gateX,y+base,z,w,h,w,col);
  course(-.6,1.26,2.39,shade);
  course(.66,.16,2.36,light);
  course(.82,.21,2.29,stone);
  // Shadow in the narrow, recessed beds between the rusticated blocks.
  course(1.03,4.32,2.18,0x978975);
  for(let i=0;i<12;i++)
    course(1.04+i*.36,.344,pierWidth,tint(stone,[.985,.95,1,.975][i%4]));
  for(const [h,d,w,col] of [[5.34,.11,2.33,shade],[5.45,.22,2.4,stone],
    [5.67,.12,2.53,shade],[5.79,.15,2.72,light],[5.94,.09,2.84,stone],
    [6.03,.12,2.14,shade],[6.15,.17,1.62,light],[6.32,.08,1.73,stone]])
    course(h,d,w,col);
  for(const face of [-1,1]) {
    const x=gateX+face*pierWidth/2;
    box(x+face*.024,y+1.14,z,.09,4.10,1.65,shade);
    box(x+face*.062,y+1.18,z,.04,4.02,1.58,light);
    box(x+face*.086,y+1.23,z,.018,3.92,1.49,0x97846a);
    box(x+face*.097,y+1.25,z,.021,3.88,1.45,stone);
    const point=(v,h,d)=>[x+face*(.107+d),y+h,z+v];
    garland(point);
    carveShield((u,v,d)=>point(u*.0012,3.22+v*.0012,d*.001));
  }
  huntFigure(gateX,y+6.40,z,z<gateZ?-1:1);
}

// Swept shoulders descend to the curved screens. Each profile shares
// its edges with the next along the soffit, fascia and projecting cap.
function shoulder(y,side) {
  const p=(u,h,d)=>[gateX+d,y+h,gateZ+side*u];
  box(...p(6.77,-.6,0),1.15,1.26,2.46,shade);
  box(...p(6.77,.66,0),1.24,.16,2.46,light);
  const section=t=>{
    const u=5.54+2.46*t,k=2.8+2.76*(1-t)**2;
    return [[.54,.82],[.54,k-.31],[.59,k-.31],[.59,k-.19],
      [.66,k-.19],[.66,k],[-.66,k],[-.66,k-.19],[-.59,k-.19],
      [-.59,k-.31],[-.54,k-.31],[-.54,.82]].map(([d,h])=>p(u,h,d));
  };
  const tones=[stone,shade,stone,shade,light,stone,light,shade,stone,shade,stone];
  let prev=section(0);
  for(let i=1;i<=12;i++) {
    const next=section(i/12);
    for(let j=0;j<tones.length;j++)
      quad(prev[j],next[j],next[j+1],prev[j+1],tones[j]);
    prev=next;
  }
  for(const j of [0,2,4]) quad(prev[j],prev[j+1],prev[10-j],prev[11-j],tones[j]);
  // Shallow raised panel with a curled terminal, repeated on the park side.
  for(const face of [-1,1]) {
    const panel=(v,h)=>p(v,h,.545*face);
    for(let i=0;i<8;i++) {
      const a=i/8,b=(i+1)/8;
      const at=(t,lower)=>panel(5.59+1.9*t,lower?1.17:2.13+1.82*(1-t)**2);
      quad(at(a,true),at(a,false),at(b,false),at(b,true),0xd7c4a3);
    }
    strap(Array.from({length:20},(_,i)=>{
      const t=i/19,r=.37-.32*t,a=1.53+TAU*1.45*t;
      return p(7.47+r*Math.cos(a),1.765+r*Math.sin(a),.564*face);
    }),.072,.07,light);
  }
}

// A strip of rectangular bar, with mitred joints at the bends.
function strap(points,width,depth,col) {
  let prev;
  for(let i=0;i<points.length;i++) {
    const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const du=b[1]-a[1],dv=a[2]-b[2], k=width*.5/Math.hypot(du,dv);
    const [x,y,z]=points[i];
    const next=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>
      [x+depth*.5*s,y+dv*k*t,z+du*k*t]);
    if(prev) for(let j=0;j<4;j++) {
      const n=(j+1)%4;
      quad(prev[j],prev[n],next[n],next[j],col);
    }
    prev=next;
  }
}
function spear(x,y,z,r,h,col) {
  const pts=[[r*.55,0],[0,r],[-r*.55,0],[0,-r]].map(([a,b])=>[x+a,y+h*.3,z+b]);
  for(let j=0;j<4;j++) {
    const a=pts[j],b=pts[(j+1)%4];
    tri(a,b,[x,y+h,z],col);
    tri(a,b,[x,y,z],tint(col,.72));
  }
}
function leaf(y,side) {
  const x=gateX, pivot=gateZ+side*hinge, span=hinge-.053;
  const p=(u,v,d=0)=>[x+d,y+v,pivot-side*u];
  const bar=(u,v,w,h,d,col=iron)=>box(...p(u,v),d,h,w,col);
  const top=t=>3.28+1.61*(1-t)**2;
  const path=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n));
  // The vertex shader rotates each complete leaf about its pintles.
  surface(side<0 ? 8 : 9);
  for(const h of [.25,.40,1.84,2.24]) bar(span/2,h,span,.045,.054);
  for(const h of [0,-.16])
    strap(path(14,t=>p(span*t,top(t)+h)),.055,.072,iron);
  for(let i=0;i<=14;i++) {
    const t=i/14,u=t*span,h=top(t),end=i===0||i===14;
    const w=end ? .072 : .028;
    bar(u,.19,w,h-.14,w);
    bar(u,h-.025,w+.014,.053,w+.014,edge);
    if(end) {
      ring(...p(u,h+.04),.043,.078,.042,bronze,8);
      ring(...p(u,h+.118),.042,.083,.008,brass,8);
    } else spear(...p(u,h+.025),.055,.188,edge);
    if(i%2) {
      // Seven elongated ovals under the lock rail, with little gilt florets.
      strap(path(16,t=>p(u+.205*Math.cos(TAU*t),1.145+.676*Math.sin(TAU*t),.027)),.023,.032,edge);
      for(const dir of [-1,1]) {
        for(const [du,dv] of [[.1,0],[-.1,0],[0,.14],[0,-.14]]) {
          const a=p(u,1.145,.067*dir),b=p(u+du,1.145+dv,.036*dir);
          const c=p(u-dv*.24+du*.41,1.145+du*.24+dv*.41,.031*dir);
          const d=p(u+dv*.24+du*.41,1.145-du*.24+dv*.41,.031*dir);
          tri(a,b,c,brass);tri(a,b,d,bronze);
        }
      }
      // Hammered water leaves, each pair following the rising upper rail.
      for(const hand of [-1,1]) {
        const rise=top(t+hand*.035)-2.5;
        const curl=[[0,0],[.062,.23],[.16,.48],[.204,.73],[.196,.89],
          [.154,.98],[.085,1],[.037,.93],[.035,.83],[.081,.79],[.122,.83]];
        strap(curl.map(([v,f])=>p(u+hand*v,2.26+rise*f,-.014)),.027,.037,edge);
        const root=p(u,2.28),tip=p(u+hand*.14,2.26+.48*rise);
        const mid=p(u+hand*.051,2.26+.29*rise,-.045);
        tri(root,mid,tip,edge);
        tri(root,p(u+hand*.091,2.26+.23*rise,.019),tip,iron);
      }
    }
    for(const h of [.39,1.84,2.24,top(t)-.16])
      bar(u,h-.009,.063,.067,.092,h===1.84?bronze:edge);
  }
  bar(span-.076,1.42,.201,.39,.123,iron);
  for(const sign of [-1,1]) {
    box(...p(span-.076,1.45,sign*.068),.021,.32,.113,bronze);
    box(...p(span-.113,1.615,sign*.103),.058,.043,.185,brass);
  }
  surface(0);
  for(const h of [.35,2.24,4.48]) {
    box(x-.072,y+h-.07,pivot+side*.16,.144,.145,.32,iron);
    ring(x,y+h-.103,pivot,.078,.206,.078,edge,10);
    ring(x,y+h+.103,pivot,.061,.039,.05,bronze,10);
  }
}

export function buildGate(terrain) {
  const y=terrain(gateX,gateZ);
  surface(0);
  for(const points of gateScreens)screen(points,y);
  for(const [x,z,r] of gateFurniture){
    const bed=terrain(x,z);
    if(r>.4)standard(x,bed,z);
    else {
      ring(x,bed-.26,z,r,.86,.215,shade,10);
      ring(x,bed+.6,z,.215,.115,.105,stone,10);
    }
  }
  for(const side of [-1,1]) {
    pier(y,gateZ+side*pierOffset);
    shoulder(y,side);
    leaf(y,side);
  }
}
