// Two pauses on the lower walk of XVI. The front of each seat faces
// across the gravel, one towards the mill and one up the palace slope.
import {box,quad,tri,cross,unit,TAU,surface,tint} from './mesh.js';

import {seeSite,seePoint} from './parkroads.js';
export const parkSeats=[
  {x:-285.2,z:109.8,angle:Math.atan2(2,1),rustic:true},
  {x:-207.85,z:-93,angle:Math.atan2(-5,1),rustic:false}
].map(b=>({...b,c:Math.cos(b.angle),s:Math.sin(b.angle)}));

// Backs are on the outside of the walks. The two wing seats face the lake,
// the rest look across the path towards a break in the lakeside trees.
// Rest on the uphill side, between the two mature trees on the bend.
export const grottoSeat=[-84.05,239.18,-1.18];
const upperSeat=[-55.5,206.2,-.35],southSeat=[48,207.5,1.25];
const recessed=[upperSeat,southSeat,grottoSeat];
const spit=[319.3,439.45,-.03],southern=[107.2,252.7,.52];
const circuitSeats=[
  [...seePoint(29.25,7.2),seeSite.angle+.208],[...seePoint(-31.4,10.3),seeSite.angle],
  [-53,94,.23],upperSeat,southSeat,
  [-231.5,532.4,-2.54],[-167.4,610,-2.32],[63.73,692.8,3.06],
  [119.3,666.4,2.32],grottoSeat,
  // Look across the carriage road towards the southern gravel spit.
  spit,southern,
  [143.5,239,.2],[144.5,244,.2],[-23,708,-.75],
  [222,116,0],[-32,204,0],[32,204,0],[259,246,Math.PI],[239,279,Math.PI],
  [175,-53,1.4],[-165,106,0],[-242,105,-.4]
].map((seat,i)=>{
  const [x,z,angle]=seat;
  return {x,z,angle,prospect:seat===spit?"spit":seat===southern?"southern":null,c:Math.cos(angle),s:Math.sin(angle),foundry:i<2,pad:i===0?.094:0,hasBay:recessed.includes(seat)};
});
export const allParkSeats=[...parkSeats,...circuitSeats];
export const spitSeat=circuitSeats.find(b=>b.prospect==="spit"),southernSeat=circuitSeats.find(b=>b.prospect==="southern");

export function parkSeatBlocked(x,z) {
  if(x< -287 || x>352 || z< -95 || z>712) return false;
  for(const b of allParkSeats) {
    const dx=x-b.x,dz=z-b.z;
    if(Math.abs(dx*b.c+dz*b.s)<1.29 && Math.abs(dz*b.c-dx*b.s)<.68) return true;
  }
  return false;
}

// Unpeeled poles with a lighter disk of end grain at each cut.
function rusticSeat(p,block) {
  surface(39);
  function pole(a,b,r,t=r*.88,col=0x674b35) {
    const axis=b.map((v,i)=>v-a[i]);
    const u=unit(cross(axis,Math.abs(axis[1])>.01?[1,0,0]:[0,1,0]));
    const v=unit(cross(axis,u));
    const edge=(pt,w,i)=>pt.map((q,k)=>q+w*(u[k]*Math.cos(i*TAU/6)+v[k]*Math.sin(i*TAU/6)));
    for(let i=0;i<6;i++) {
      const A=edge(a,r,i),B=edge(a,r,i+1),C=edge(b,t,i+1),D=edge(b,t,i);
      quad(A,B,C,D,tint(col,.91+.06*(i%4)));
      tri(A,B,a,0xaa8053);
      tri(C,D,b,0xba9062);
    }
  }
  for(const k of [-1,1]) {
    const u=k*.91;
    pole(p(u,-.12,-.17),p(u,1.03,-.307),.065,.048);
    pole(p(u,-.1,.187),p(u,.69,.19),.063,.045);
    pole(p(u,.376,-.267),p(u,.376,.274),.058,.052);
    pole(p(u,.71,-.276),p(u,.684,.277),.049,.043,0x886445);
    pole(p(u,.131,-.19),p(u*.57,.365,-.196),.033);
    pole(p(u,.443,-.205),p(u,.675,.12),.028);
  }
  pole(p(-.99,.355,-.177),p(.983,.355,-.177),.057,.058);
  pole(p(-.97,.36,.169),p(.98,.36,.169),.058,.06);
  // Hazel diagonals are mortised into the lower rail and the crest.
  pole(p(-1,.545,-.238),p(.988,.545,-.238),.041,.044);
  pole(p(-.984,.933,-.294),p(.992,.933,-.294),.058,.054,0x75583c);
  for(let i=0;i<6;i++) {
    const a=-.912+i*.304;
    pole(p(a,.55,-.219),p(a+.304,.928,-.28),.022,.018);
    pole(p(a,.926,-.316),p(a+.304,.54,-.26),.019,.022,0x74513a);
  }
  surface(24);
  for(let i=0;i<3;i++)
    block(0,.41,-.14+i*.155,1.71,.052,.145,[0x876343,0x926c49,0x9b7550][i]);
}

function ironSeat(p,block) {
  const iron=0x29443d, edge=0x456055;
  // Extrude the profile of the end frames, including the returned scroll
  // on each arm. The same section in thinner stock carries the sloping back.
  function bar(u,w,d,profile,col=iron) {
    let prev;
    for(let i=0;i<profile.length;i++) {
      const [h,v]=profile[i],a=profile[i-1]||profile[i],b=profile[i+1]||profile[i];
      const dh=b[0]-a[0],dv=b[1]-a[1],r=d/(2*Math.hypot(dh,dv));
      const next=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>p(u+w*s/2,h+dv*r*t,v-dh*r*t));
      if(prev) for(let j=0;j<4;j++) {
        const k=(j+1)%4;
        quad(prev[j],prev[k],next[k],next[j],col);
      }
      if(!i || i===profile.length-1) quad(...next,col);
      prev=next;
    }
  }
  surface(0);
  for(const k of [-1,1]) {
    const u=k*.82;
    for(const sign of [-1,1]) {
      const h=sign*.017;
      surface(16);
      block(u,h-.12,sign*.219,.175,.145,.17,0xae9c7c);
      surface(0);
      block(u,h+.025,sign*.219,.108,.029,.101,edge);
      bar(u,.051,.046,[[h+.046,.219*sign],[.2,.112*sign],[.287,.104*sign],[.405,.188*sign]]);
    }
    bar(u,.061,.048,[[.915,-.331],[.41,-.225],[.405,.237]]);
    block(u,.206,0,.039,.029,.231,edge);
    const arm=[[.69,-.28],[.707,-.114],[.704,.07]];
    for(let i=0;i<=16;i++) {
      const a=TAU*i/16,r=.111-.0047*i;
      arm.push([.575+r*Math.cos(a),.147+r*Math.sin(a)]);
    }
    bar(k*.887,.045,.032,arm);
    bar(k*.887,.033,.027,[[.701,-.201],[.608,-.041],[.543,.039],[.438,.104],[.414,.117]]);
    for(const [h,v] of [[.69,-.28],[.412,.117]]) block(k*.854,h-.022,v,.107,.044,.049,edge);
  }
  block(0,.201,0,1.71,.038,.036,iron);
  // Domed rivets on the oak boards follow the pitch of the back.
  function rivets(h,v,back=false) {
    surface(18);
    for(const u of [-.82,.82]) {
      const rim=i=>{
        const a=i*TAU/6,r=.011*Math.sin(a);
        return p(u+.011*Math.cos(a),h+(back?r:0),v+(back?-.22*r:r));
      };
      const tip=p(u,h+(back?0:.007),v+(back?.007:0));
      for(let i=0;i<6;i++) tri(rim(i),rim(i+1),tip,0x927346);
    }
    surface(24);
  }
  surface(24);
  for(let i=0;i<5;i++) {
    rivets(.466,.2-i*.096);
    block(0,.428,.2-i*.096,1.71,.037,.085,tint(0xa56b3f,.93+.032*i));
  }
  for(let i=0;i<4;i++) {
    const h=.535+i*.097,v=-.214-.22*(h-.535);
    rivets(h+.042,v+.008,true);
    bar(0,1.71,.032,[[h,v],[h+.084,v-.018]],tint(0x996039,1+.035*i));
  }
}

export function buildParkSeats(terrain) {
  for(const {x,z,angle,c,s,rustic} of parkSeats) {
    const y=terrain(x,z);
    const p=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v];
    const block=(u,h,v,w,r,d,col)=>box(...p(u,h,v),w,r,d,col,angle);
    if(rustic) rusticSeat(p,block);
    else ironSeat(p,block);
  }
  surface(0);
}


// Lighter joinery for the long circuit. Bed each foot separately in
// the falling ground, but keep the slats horizontal from end to end.
export function buildCircuitSeats(terrain) {
  for(const {x,z,angle,c,s,foundry,pad} of circuitSeats) {
    const y=terrain(x,z),paint=z<180?0x2f5246:0x61452f;
    const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
    function timber(u,h,v,w,r,d,col) {
      const [a,b]=at(u,v);
      box(a,y+h,b,w,r,d,col,angle);
    }
    // Both Seehaus seats belong to the same foundry order. The nearer
    // one stands on the flags of the breakfast bay, the other on turf.
    if(foundry) {
      const point=(u,h,v)=>{const [a,b]=at(u,v);return [a,y+h+pad,b];};
      ironSeat(point,(u,h,v,w,r,d,col)=>timber(u,h+pad,v,w,r,d,col));
      continue;
    }
    surface(24);
    for(const side of [-1,1]) {
      const u=side*.81;
      for(const v of [-.195,.195]) {
        const foot=terrain(...at(u,v))-y-.105;
        timber(u,foot,v,.081,(v<0?.94:.665)-foot,.088,paint);
      }
      timber(u,.36,0,.083,.068,.56,paint);
      timber(u,.665,0,.104,.047,.56,paint);
    }
    timber(0,.25,-.19,1.65,.093,.054,paint);
    for(let j=0;j<3;j++) {
      timber(0,.424,.146-j*.146,1.53,.04,.138,tint(0x926e4b,.92+j*.06));
      timber(0,.555+.137*j,-.16,1.86,.109,.037,tint(paint,1+j*.09));
    }
    timber(0,.938,-.19,1.92,.041,.106,paint);
  }
  surface(0);
}
// The gravel follows the slope and joins the nearest path on its centreline.
// A rounded back behind the slats and a splayed throat replace the detached
// discs. Draw these very same outlines in the map and both ground masks.
export const gardenBenches=[[-68,149.8],[68.4,135.5],[-12,286.5],[6.1,269]];
function bay([x,z],X,Z){
  const a=X-x,b=Z-z,d=Math.hypot(a,b),c=a/d,s=b/d;
  const p=(u,v)=>[x+u*c-v*s,z+u*s+v*c];
  const outline=[p(d,-2.24),p(.74*d,-1.76),p(.42*d,-1.54)];
  for(let i=0;i<=10;i++){
    const t=Math.PI*i/10;
    outline.push(p(-1.14*Math.sin(t),-1.51*Math.cos(t)));
  }
  outline.push(p(.42*d,1.59),p(.72*d,1.81),p(d,2.24));
  return outline;
}
export const benchBays=[
  bay(gardenBenches[0],-65,152),bay(gardenBenches[1],65,135.5),
  bay(gardenBenches[2],-12.04,289.28),bay(gardenBenches[3],9.62,269.89),
  bay(upperSeat,-56.5,208.6),bay(southSeat,50.35,202),
  bay([6,294],1.5,294),bay(grottoSeat,-80.6,239.18)
];
