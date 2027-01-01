// Main park gate, modified A. Local heights are above the carriage sill.
import {box,hip,quad,ring,tri,TAU,surface,tint} from './mesh.js';
import {carveShield} from './sarnRelief.js';
import {lantern} from './illumination.js';
import {huntFigure} from './gateSculpture.js';

export const gateX=-467, gateZ=-35.5, halfSpan=6.7/2, pierWidth=2.42;
export const pierOffset=halfSpan+pierWidth/2, hinge=halfSpan-.19;
const iron=0x172422, edge=0x445049, bronze=0x98713d, brass=0xd0a35c;
const stone=0xe3d3b6, light=0xf4e5c7, shade=0xb8a98e;

// At walking distance the leaves are fully back, even at the fastest pace.
// The whole sweep is inside this radius, so the walker can only touch
// a stationary leaf. The gate remains open for reduced-motion visitors.
export function gateAngle(x,z,still) {
  if(still) return Math.PI/2;
  const t=Math.max(0,Math.min(1,(13-Math.hypot(x-gateX,z-gateZ))/7));
  return Math.PI/2*t*t*(3-2*t);
}
// The 78 m frontage turns seven metres into the park. Both wicket
// leaves stand open on the park side, against the lesser piers.
export const wicketCentre=6.76, wicketPier=8.25;
const quadrant=Array.from({length:17},(_,i)=>{
  const t=i/16;
  return [7*t*t,wicketPier+(26-wicketPier)*t];
});
// Seen from the village, the left screen turns against the north lodge.
// Stop short of the first shutter and bed the coping into the corner.
const left=[...quadrant.slice(0,-1),[6.72,26],[6.72,26.99]];
export const gateScreens=[left,quadrant].map((line,i)=>line.map(([u,v])=>[gateX+u,gateZ+(i?v:-v)]));
const apronEdge=[[-515,-46,3],[-502,-39.7,5],[-496,-38.55,8],[-490,-37.75,10],
  [-480,-36.7,10],[-474,-36,9],[-470,-35.69,8.2],[-467,-35.5,7.8]];
export const gateApron=[...apronEdge.map(([x,z,r])=>[x,z-r]),
  ...apronEdge.map(([x,z,r])=>[x,z+r]).reverse()];
export const gateFurniture=[-1,1].flatMap(s=>[
  [-496,-38.55+s*8.7,.55],[-474,-36+s*9.5,.55],[-470.1,-35.7+s*8.6,.30],[-490,-37.75+s*10.27,.30]
]);

export function gateBlocked(x,z,mounted=false) {
  const u=x-gateX,v=Math.abs(z-gateZ);
  if(v>28 || u< -30 || u>8) return false;
  const margin=mounted?.58:.25;
  if(Math.abs(u)<1.31+margin && Math.abs(v-pierOffset)<1.31+margin)return true;
  if(u>-.15 && u<hinge+.33 && Math.abs(v-hinge)<.11+margin)return true;
  if(u< -2)return gateFurniture.some(([a,b,r])=>(x-a)**2+(z-b)**2<(r+margin)**2);
  if(v<5.8)return false;
  if(mounted && u<1 && v<8)return true;
  if(Math.abs(u)<.64+margin && Math.abs(v-wicketPier)<.64+margin)return true;
  if(u>-.1 && u<1.94+margin && Math.abs(v-7.64)<.08+margin)return true;
  if(v<7) return false;
  const line=z<gateZ?left:quadrant;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i],dx=c-a,dz=d-b;
    if(i>1 && i<line.length-1 && i%4===1 && Math.max(Math.abs(u-a),Math.abs(v-b))<.39+margin)return true;
    const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz)));
    if((u-a-t*dx)**2+(v-b-t*dz)**2<(.27+margin)**2)return true;
  }
  return false;
}

function screen(points,y) {
  const courses=[[-.32,.91,.44,stone],[.59,.04,.47,shade],[.63,.12,.54,light],[.86,.06,.06,iron],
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
      surface(h<.59?13:h<.75?16:0);
      const row=p=>[p(h,-w),p(h,w),p(h+t,w),p(h+t,-w)];
      const first=row(edges[i-1]),last=row(edges[i]);
      for(let j=0;j<4;j++)quad(first[j],last[j],last[(j+1)%4],first[(j+1)%4],colour);
    }
    const bars=Math.ceil(Math.hypot(c-a,d-b)/.265);
    for(let j=0;j<bars;j++){
      const f=j/bars;
      const x=a+(c-a)*f,z=b+(d-b)*f,post=f===0&&i%4===1&&i<points.length-1;
      const w=post?.075:.032;
      if(post && i>1){
        // Intermediate dies break up the long curve of the railings.
        surface(16);
        box(x,y-.28,z,.78,1.12,.78,shade);
        box(x,y+.84,z,.65,1.89,.65,stone);
        box(x,y+2.73,z,.76,.12,.76,shade);
        box(x,y+2.85,z,.87,.13,.87,light);
        ring(x,y+2.98,z,.125,.24,.27,stone,8);
        ring(x,y+3.22,z,.27,.22,.068,light,8);
        surface(0);
      }else if(post){
        box(x,y+.75,z,w,1.6,w,iron);
        box(x,y+2.25,z,.11,.085,.11,bronze);
        spear(x,y+2.35,z,.063,.16,edge);
      }else{
        // Thin pickets share two crossed blades, including their tips.
        // The 35 m of additional railing needs no separate draw pass.
        for(const [dx,dz] of [[w*.5,0],[0,w*.5]]){
          quad([x-dx,y+.75,z-dz],[x+dx,y+.75,z+dz],
            [x+dx,y+2.35,z+dz],[x-dx,y+2.35,z-dz],iron);
          tri([x-dx*3,y+2.35,z-dz*3],[x+dx*3,y+2.35,z+dz*3],[x,y+2.51,z],edge);
        }
      }
    }
  }
}

function standard(x,y,z) {
  surface(16);
  for(const [h,w,t,c] of [[-.3,1.08,.61,shade],[.31,1,.13,light],[.44,.86,1.09,stone],
    [1.53,.97,.12,shade],[1.65,1.07,.14,light],[1.79,.6,.1,iron]])
    box(x,y+h,z,w,t,w,c);
  surface(18);
  ring(x,y+1.89,z,.26,.35,.092,iron,8);
  ring(x,y+2.24,z,.092,.12,.34,bronze,8);
  surface(0,lantern([x,y+2.72,z],.3));
  ring(x,y+2.36,z,.283,.7,.353,0xedd7a2,8);
  surface(0);
  for(let i=0;i<8;i++){
    const a=i*TAU/8,p=(h,r,k)=>[x+r*Math.cos(a+k),y+h,z+r*Math.sin(a+k)];
    quad(p(2.35,.29,-.07),p(2.35,.29,.07),p(3.07,.36,.07),p(3.07,.36,-.07),iron);
  }
  // Brass glazing beads meet each upright below the vented hood.
  surface(18);
  ring(x,y+2.385,z,.298,.036,.302,bronze,8);
  ring(x,y+3.003,z,.363,.036,.367,bronze,8);
  surface(0);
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

// Return the chamfer around each corner. The recessed core closes
// the beds, so the stones need no concealed top or bottom faces.
function ashlar(y,z,colour) {
  const profile=[[0,1.174],[.036,pierWidth/2],[.33,pierWidth/2],[.359,1.174]];
  for(const sign of [-1,1]) {
    for(const along of [false,true]) {
      const corner=([h,r],end)=>along
        ? [gateX+end*r,y+h,z+sign*r] : [gateX+sign*r,y+h,z+end*r];
      for(let i=1;i<profile.length;i++){
        const a=profile[i-1],b=profile[i];
        quad(corner(a,-1),corner(a,1),corner(b,1),corner(b,-1),
          i===1?tint(colour,.81):i===2?colour:tint(colour,1.045));
      }
    }
  }
}

function pier(y,z) {
  surface(16);
  const course=(base,h,w,col)=>box(gateX,y+base,z,w,h,w,col);
  course(-.6,.79,2.59,0x908675);
  course(.19,.41,2.56,shade);
  hip(gateX,y+.6,z,2.56,2.56,.06,2.47,2.47,stone);
  course(.66,.16,2.56,light);
  course(.82,.21,2.49,stone);
  // Shadow in the narrow, recessed beds between the rusticated blocks.
  course(1.03,4.87,2.35,0x978975);
  for(let i=0;i<13;i++)
    ashlar(y+1.04+i*.375,z,tint(stone,[.985,.95,1,.975][i%4]));
  for(const [h,d,w,col] of [[5.34,.11,2.33,shade],[5.45,.22,2.4,stone],
    [5.67,.12,2.53,shade],[5.79,.15,2.72,light],[5.94,.09,2.84,stone],
    [6.03,.12,2.14,shade],[6.15,.17,1.62,light],[6.32,.08,1.73,stone]])
    course(h+.55,d,w+.17,col);
  // Drip beneath the projecting cornice and a sunlit bevel above it.
  course(6.294,.046,2.82,0x978975);
  hip(gateX,y+6.58,z,3.01,3.01,.076,2.47,2.47,light);
  for(const face of [-1,1]) {
    const x=gateX+face*pierWidth/2;
    box(x+face*.024,y+1.14,z,.09,4.65,1.65,shade);
    box(x+face*.062,y+1.18,z,.04,4.57,1.58,light);
    box(x+face*.086,y+1.23,z,.018,4.47,1.49,0x97846a);
    box(x+face*.097,y+1.25,z,.021,4.43,1.45,stone);
    const point=(v,h,d)=>[x+face*(.107+d),y+h+.275,z+v];
    garland(point);
    carveShield((u,v,d)=>point(u*.0012,3.22+v*.0012,d*.001));
  }
  // A high square die brings the hunters clear of the lodge roofs.
  course(6.95,.13,1.86,shade);
  course(7.08,.69,1.64,stone);
  for(const s of [-1,1]){
    box(gateX+s*.825,y+7.16,z,.04,.52,1.34,shade);
    box(gateX+s*.85,y+7.21,z,.03,.42,1.23,light);
  }
  course(7.77,.09,1.77,shade);
  course(7.86,.14,1.95,light);
  huntFigure(gateX,y+8,z,z<gateZ?-1:1);
}

// Stone wicket posts with ball finials. The fixed-open leaves are
// built once with the screen rather than animated on every approach.
function wicket(y,side) {
  surface(16);
  const z=gateZ+side*wicketPier;
  for(const [h,t,w,c] of [[-.4,.87,1.25,shade],[.47,.16,1.24,light],
    [.63,2.8,1.1,stone],[3.43,.14,1.18,shade],[3.57,.19,1.32,light],
    [3.76,.22,.7,stone]])box(gateX,y+h,z,w,t,w,c);
  for(const face of [-1,1]){
    // Raised margins and a weathered sill on the wicket dies.
    box(gateX+face*.558,y+.78,z,.028,2.48,.86,light);
    box(gateX+face*.575,y+.84,z,.012,2.36,.74,shade);
    box(gateX+face*.584,y+.87,z,.012,2.30,.68,stone);
    box(gateX+face*.571,y+.72,z,.09,.065,.92,shade);
  }
  ring(gateX,y+3.98,z,.16,.3,.36,stone,8);
  ring(gateX,y+4.28,z,.36,.29,.085,light,8);
  surface(0);
  const leafZ=gateZ+side*7.64;
  for(const h of [.22,.47,1.32,2.58,2.78]){
    box(gateX+.94,y+h,leafZ,1.88,.06,.075,iron);
    box(gateX,y+h,leafZ,.14,.09,.22,bronze);
  }
  for(let j=0;j<=8;j++){
    const x=gateX+.235*j,w=j===0||j===8?.075:.036;
    box(x,y+.18,leafZ,w,2.7,w,iron);
    surface(18);
    spear(x,y+2.88,leafZ,.064,.19,bronze);
    box(x,y+1.31,leafZ,.064,.076,.093,bronze);
    surface(0);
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
  const x=gateX, pivot=gateZ+side*hinge, span=hinge-.064;
  const p=(u,v,d=0)=>[x+d,y+v,pivot-side*u];
  const bar=(u,v,w,h,d,col=iron)=>box(...p(u,v),d,h,w,col);
  const top=t=>4.18+1.49*(1-t)**2;
  const path=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n));
  // The vertex shader rotates each complete leaf about its pintles.
  surface(side<0 ? 8 : 9);
  for(const h of [.25,.40,1.84,2.24]) bar(span/2,h,span,.045,.054);
  for(const h of [0,-.16])
    strap(path(14,t=>p(span*t,top(t)+h)),.055,.072,iron);
  for(let i=0;i<=14;i++) {
    const t=i/14,u=t*span,h=top(t),end=i===0||i===14;
    const w=end ? .09 : .041;
    bar(u,.19,w,h-.14,w);
    bar(u,h-.025,w+.014,.053,w+.014,edge);
    if(end) {
      ring(...p(u,h+.04),.043,.078,.042,bronze,8);
      ring(...p(u,h+.118),.042,.083,.008,brass,8);
    } else if(i<12)spear(...p(u,h+.025),.07,.245,bronze);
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
  // The paired gilt lances part with the leaves. Nothing spans the drive.
  for(let j=0;j<3;j++){
    const u=span-j*span/14, h=top(u/span), rise=.86-.28*j;
    bar(u,h,.047,rise,.047);
    ring(...p(u,h+rise-.05),j?.079:.052,.082,j?.063:.041,bronze,8);
    spear(...p(u,h+rise),j?.108:.054,.36,brass);
  }
  bar(span-.076,1.42,.201,.39,.123,iron);
  for(const sign of [-1,1]) {
    box(...p(span-.076,1.45,sign*.068),.021,.32,.113,bronze);
    // A keyway below the lever and a tapered strap riveted to the stile.
    box(...p(span-.076,1.505,sign*.081),.01,.07,.016,iron);
    box(...p(span-.076,1.558,sign*.081),.011,.03,.031,iron);
    for(const h of [1.47,1.73]){
      box(...p(span-.25,h,sign*.035),.022,.044,.34,edge);
      for(const u of [.22,.385])
        box(...p(span-u,h+.005,sign*.049),.016,.034,.034,bronze);
    }
    box(...p(span-.113,1.615,sign*.103),.058,.043,.185,brass);
  }
  surface(0);
  for(const h of [.35,2.24,5.35]) {
    // Fixed wall plate behind the pintle, clear of the rotating stile.
    const wall=gateZ+side*(halfSpan-(h<.66?.07:0));
    box(x,y+h-.155,wall-side*.016,.32,.31,.05,iron);
    surface(18);
    for(const dx of [-.108,.108]) for(const dy of [-.104,.104])
      box(x+dx,y+h+dy-.022,wall-side*.05,.044,.044,.027,bronze);
    surface(0);
    box(x-.072,y+h-.07,pivot+side*.16,.144,.145,.32,iron);
    ring(x,y+h-.103,pivot,.078,.206,.078,edge,10);
    ring(x,y+h+.103,pivot,.061,.039,.05,bronze,10);
  }
}

export function buildGate(terrain) {
  const y=terrain(gateX,gateZ);
  surface(0);
  for(const points of gateScreens)screen(points,y);
  surface(16);
  const [x,z]=gateScreens[0].at(-1);
  box(x,y-.32,z,.48,2.94,.45,stone);
  box(x,y+.62,z,.54,.13,.5,light);
  box(x,y+2.62,z,.56,.14,.54,light);
  box(x,y+2.76,z,.45,.075,.43,shade);
  for(const [x,z,r] of gateFurniture){
    const bed=terrain(x,z);
    if(r>.4)standard(x,bed,z);
    else {
      surface(16);
      ring(x,bed-.26,z,r,.86,.215,shade,10);
      ring(x,bed+.6,z,.215,.115,.105,stone,10);
    }
  }
  for(const side of [-1,1]) {
    pier(y,gateZ+side*pierOffset);
    wicket(y,side);
    leaf(y,side);
  }
}
