// Metres east and south of the Latin church centre. The shaft stands
// behind the west gable, clear of the organ case and the nave roof.
import {latin,naveFloor} from './churchPlan.js';
import {ring,quad,tri,TAU,tint,surface,localMesh} from './mesh.js';

export const shaftU=-15.2,shaftV=-2.02,bellU=-13.62,bellV=.6;
export const deck=19.21;
const turns=4.75,steps=95,rise=(deck-naveFloor)/steps,radius=.76;
const endU=shaftU+radius,endV=shaftV+radius;
const stone=0xc6b394,plaster=0xe7d7b8,oak=0x90633e,dark=0x553922,iron=0x39342e;
const brass=0xd5a451;
const point=(u,v)=>({x:latin.x+v,z:latin.z-u});

export function onDeck(x,z) {
  const u=latin.z-z,v=x-latin.x;
  if(u< -16.73 || u> -11.67 || Math.abs(v)>3.02) return false;
  if(u< -13.82 && v<-.54) return false;
  return Math.abs(u-bellU)>1.46 || Math.abs(v-bellV)>1.38;
}
export function landing(upper) {
  return upper ? {...point(-12.78,-2.78),yaw:1.82,pitch:.02} :
    {...point(endU,-.35),yaw:1.57,pitch:0};
}

export function enterTower(c,dx,dz) {
  const u=latin.z-c.z,v=c.x-latin.x,down=!!c.belfry;
  const inward=.5*Math.hypot(dx,dz);
  if(down ? dz<=inward || u< -13.85 || u-dz> -13.76 || Math.abs(v+dx-endV)>.42 :
      dx>=-inward || v<-.86 || v+dx>-.78 || Math.abs(u-dz-endU)>.61) return false;
  const {x,y,z,yaw,pitch}=c;
  c.stair={tower:true,down,from:{x,y,z,yaw,pitch},time:0};
  return true;
}

// Follow the same pitch and tangents as the treads. The first and last
// straight sections take the visitor through the gaps in the rail.
export function walkTower(c,dt,eye,skip=false) {
  const trip=c.stair;
  trip.time+=dt;
  const t=skip?1:Math.min(1,trip.time/21.4);
  const progress=trip.down ? .96*(1-t) : t;
  const fraction=Math.max(0,Math.min(1,(progress-.04)/.88));
  const a=-TAU*turns*fraction;
  const base=trip.from.y-eye-(trip.down?deck:naveFloor);
  const step={...point(shaftU+radius*Math.cos(a),shaftV+radius*Math.sin(a)),
    y:base+eye+naveFloor+fraction*(deck-naveFloor),
    yaw:a+(trip.down?1:-1)*Math.PI/2,pitch:trip.down?-.58:.14};
  // Turn round the end of the guard rail before facing the bell.
  const deckY=base+eye+deck;
  const top={...landing(true),y:deckY},bottom={...landing(false),y:base+eye+naveFloor};
  const corner={...point(-13.32,endV),y:deckY,yaw:trip.down?Math.PI:0,pitch:0};
  const interpolate=(p,q,k)=>{
    const f=k*k*(3-2*k),angle=q.yaw-p.yaw;
    for(const key of ['x','y','z','pitch']) c[key]=p[key]+(q[key]-p[key])*f;
    c.yaw=p.yaw+Math.atan2(Math.sin(angle),Math.cos(angle))*f;
  };
  const end=trip.down?bottom:top;
  if(progress<.04) interpolate(trip.down?bottom:trip.from,step,progress/.04);
  else if(progress>.96) interpolate(corner,top,(progress-.96)/.04);
  else if(progress>.92) interpolate(step,trip.down?trip.from:corner,(progress-.92)/.04);
  else Object.assign(c,step);
  if(t===1) {
    Object.assign(c,end,{belfry:!trip.down,stair:null});
  }
}

function stair({block,p}) {
  surface(17);
  ring(...p(shaftU,naveFloor,shaftV),.15,deck+1.1-naveFloor,.15,dark,16);
  ring(...p(shaftU,deck+1.1,shaftV),.18,.1,.12,brass,12);
  const at=(i,r,y)=>{
    const a=-i*TAU*turns/steps;
    return p(shaftU+r*Math.cos(a),y,shaftV+r*Math.sin(a));
  };
  for(let i=0;i<steps;i++) {
    const y=naveFloor+rise*(i+1);
    const tread=h=>[at(i,.12,h),at(i,1.13,h),at(i+1,1.13,h),at(i+1,.12,h)];
    const top=tread(y),under=tread(y-.096);
    quad(...top,tint(oak,1+.05*(i%3)));
    quad(...under,dark);
    for(const j of [0,1,2]) quad(top[j],top[j+1],under[j+1],under[j],j===0?0xbaa073:dark);
    const rail=(r,h)=>[at(i,r,y+h),at(i+1,r,y+h+rise)];
    for(const h of [.84,.91]) {
      const [a,b]=rail(1.04,h),[c,d]=rail(1.12,h);
      quad(a,b,d,c,oak);
    }
    for(const r of [1.04,1.12]) {
      const [a,b]=rail(r,.84),[c,d]=rail(r,.91);
      quad(a,b,d,c,dark);
    }
    ring(...at(i,1.08,y-.06),.028,.95,.026,iron,6);
    if(i%5===0) ring(...at(i,0,y-.12),.176,.07,.176,iron,10);
  }
  // Fill the gap between the last wedge and the edge of the landing.
  block(shaftU+.62,deck-.15,endV,1.24,.15,1.02,oak);
  for(const y of [deck,deck+.9]) {
    block(shaftU,y,-.77,2.5,.09,.085,dark);
    block(-13.98,y,-2.55,.085,.09,1.44,dark);
  }
  for(let i=0;i<=6;i++) block(shaftU-1.22+.406*i,deck,-.77,.065,.96,.065,oak);
  for(let i=0;i<=3;i++) block(-13.98,deck,-3.22+i*.46,.065,.96,.065,oak);
  surface(0);
}

// Ring courses and floors stop at the square stair opening.
function floor(f,y,h,u,w,d,col) {
  const a=u-w/2,b=u+w/2,l=shaftU-1.22,r=shaftU+1.22;
  const n=shaftV-1.22,s=shaftV+1.22;
  for(const [x1,x2,z1,z2] of [[a,l,-d/2,d/2],[r,b,-d/2,d/2],[l,r,-d/2,n],[l,r,s,d/2]])
    f.block((x1+x2)/2,y,(z1+z2)/2,x2-x1,h,z2-z1,col);
}

// Four open sound windows. The inner and outer arches share the same
// spring line, with a deep reveal and separate sloping oak louvres.
function opening(f,v,sign,width) {
  const {p,block}=f,r=.94,y=deck+1.42,spring=y+3.28,top=27;
  const face=v*sign;
  block(0,deck,face,width,y-deck,.45,plaster);
  for(const s of [-1,1]) {
    const w=width/2-r;
    block(s*(r+w/2),y,face,w,top-y,.45,plaster);
    block(s*1.08,y,face+sign*.27,.18,3.3,.2,stone);
    block(s*1.08,spring-.12,face+sign*.31,.4,.18,.35,stone);
  }
  block(0,y-.16,face,2.48,.16,.9,stone);
  const arc=(i,k,t)=>p(k*Math.cos(i*Math.PI/16),spring+k*Math.sin(i*Math.PI/16),face+sign*t);
  for(let i=0;i<16;i++) {
    for(const t of [-.225,.225]) {
      const a=arc(i,r,t),b=arc(i+1,r,t),h=p(0,top,0)[1];
      quad(a,b,[b[0],h,b[2]],[a[0],h,a[2]],plaster);
    }
    quad(arc(i,r,-.225),arc(i+1,r,-.225),arc(i+1,r,.225),arc(i,r,.225),stone);
    quad(arc(i,r,.24),arc(i+1,r,.24),arc(i+1,1.2,.24),arc(i,1.2,.24),stone);
  }
  block(0,spring+.88,face+sign*.28,.34,.42,.24,0xf4e5c4);
  surface(17);
  for(let j=0;j<12;j++) {
    const h=y+.15+j*.35,w=Math.sqrt(r*r-Math.max(0,h-spring)**2);
    const q=(s,t,k)=>p(s*w,h-.078*t+k,face+sign*.18*t);
    for(const k of [0,.047]) quad(q(-1,-1,k),q(1,-1,k),q(1,1,k),q(-1,1,k),oak);
    for(const t of [-1,1]) quad(q(-1,t,0),q(1,t,0),q(1,t,.047),q(-1,t,.047),dark);
  }
  block(0,y,face,.08,4.22,.46,dark);
  surface(0);
}

// Revolve one continuous section from the crown, round the sound bow
// and back up inside the waist. Leave the mouth open around the clapper.
function bell({p,block}) {
  const at=(u,y,v)=>p(bellU+u,deck+y,bellV+v);
  const B=(u,y,v,...rest)=>block(bellU+u,deck+y,bellV+v,...rest);
  surface(17);
  for(const s of [-1,1]) {
    B(1.13*s,0,0,.31,.23,2.18,dark);
    B(1.13*s,2.87,0,.32,.29,2.18,oak);
    for(const k of [-1,1]) {
      B(1.13*s,.22,k*.83,.25,2.65,.26,oak);
      for(const h of [.31,2.67]) B(1.13*s,h,k*.83,.27,.12,.28,iron);
      for(const side of [-1,1]) {
        const pt=(t,d)=>at(1.13*s+side*.1,.25+2.62*t,k*(.71*(1-t)+d));
        quad(pt(0,-.09),pt(0,.09),pt(1,.09),pt(1,-.09),dark);
      }
    }
    B(1.13*s,3.16,0,.32,.27,.44,iron);
    B(0,.04,.91*s,2.25,.17,.16,oak);
  }
  B(0,3.07,0,1.94,.4,.42,oak);
  B(0,3.24,0,2.56,.12,.13,iron);
  for(const s of [-1,1]) {
    B(s*.73,3.04,0,.09,.46,.46,iron);
    for(const k of [-1,1]) B(s*.24,2.61,k*.13,.093,.9,.09,iron);
    B(0,2.68,s*.18,.63,.09,.057,brass);
  }
  surface(18);
  const profile=[[0,2.74],[.28,2.74],[.49,2.67],[.544,2.6],[.554,2.51],
    [.59,2.48],[.59,2.43],[.56,2.41],[.589,2.21],[.63,1.96],[.696,1.72],
    [.78,1.52],[.857,1.405],[.88,1.395],[.882,1.368],[.87,1.35],
    [.922,1.274],[.952,1.25],[.957,1.205],[.912,1.17],[.829,1.175],
    [.778,1.25],[.735,1.4],[.602,1.75],[.51,2.12],[.46,2.46],[.4,2.54],[0,2.59]];
  const lathe=(i,[r,h])=>at(Math.cos(TAU*i/48)*r,h,Math.sin(TAU*i/48)*r);
  for(let j=1;j<profile.length;j++) for(let i=0;i<48;i++) {
    const a=profile[j-1],b=profile[j];
    const col=[5,6,13,14,17,18].includes(j)?brass:j>=20?0x463b2e:j===9?0x57442e:0x785f3d;
    if(a[0]) tri(lathe(i,a),lathe(i+1,a),lathe(i,b),col);
    if(b[0]) tri(lathe(i,b),lathe(i+1,a),lathe(i+1,b),col);
  }
  // Raised beads below the shoulder and iron keys through the headstock.
  for(let j=0;j<32;j++) {
    const a=TAU*j/32;
    ring(...at(.56*Math.cos(a),2.335,.56*Math.sin(a)),.038,.044,.027,0xb79150,8);
  }
  for(const s of [-1,1]) for(const v of [-.247,.247])
    B(s*.73,3.18,v,.068,.068,.046,brass);
  // Cast cross and narrow moulded bands on both faces.
  for(const s of [-1,1]) {
    const q=(u,h)=>at(u,h,s*(.602-.19*(h-2.21)));
    for(const [w,a,b] of [[.032,1.95,2.35],[.144,2.18,2.24]])
      quad(q(-w,a),q(w,a),q(w,b),q(-w,b),0xe3b660);
  }
  surface(0);
}

export function buildTower(f,west) {
  const {block}=f;
  // Lower shaft, then the broader upper stage above the vault.
  surface(16);
  for(const [base,h,u,w] of [[5.19,4.77,-15.39,4.22],[9.96,8.56,-14.2,6.6]]) {
    for(const s of [-1,1]) {
      block(u,base,s*3.58,w,h,.44,plaster);
      block(u+s*(w/2-.22),base,0,.44,h,6.72,plaster);
    }
  }
  floor(f,5.19,.23,-15.39,4.22,7.6,plaster);
  for(const y of [10.02,18.52]) {
    floor(f,y,.42,-14.2,7.02,7.99,plaster);
    floor(f,y+.4,.14,-14.2,7.31,8.16,stone);
    floor(f,y+.54,.095,-14.2,7.43,8.29,0x475255);
  }
  // Small lights along the stair, to read the return of the treads.
  for(const y of [3.18,6.25,13.02]) {
    block(-15.38,y,-3.33,.88,1.9,.09,dark);
    surface(41);
    block(-15.38,y+.09,-3.27,.74,1.71,.04,0xe5d7b3);
    surface(16);
    block(-15.38,y,-3.24,.044,1.9,.06,iron);
    for(const k of [.6,1.23]) block(-15.38,y+k,-3.24,.8,.04,.06,iron);
  }
  surface(0);
  const side={p:(u,h,v)=>f.p(u-14.2,h,v),block:(u,h,v,...args)=>f.block(u-14.2,h,v,...args)};
  const end={p:(u,h,v)=>west.p(u,h,14.2+v),block:(u,h,v,...args)=>west.block(u,h,14.2+v,...args)};
  for(const s of [-1,1]) {
    opening(side,3.575,s,6.6);
    opening(end,3.075,s,6.7);
  }
  surface(17);
  floor(f,deck-.05,.05,-14.2,6.6,7.6,oak);
  for(let i=-11;i<=11;i++) {
    const u=-14.2+i*.25,start=u< -13.98 && u> -16.42?-.8:-3.34;
    block(u,deck-.003,(3.34+start)/2,.012,.005,3.34-start,dark);
  }
  for(let i=-2;i<=2;i++) block(-14.2+i*1.23,26.6,0,.27,.39,6.85,dark);
  stair(f);
  bell(f);
}

// The iron clapper turns about a pin below the crown. Only this small
// mesh moves, so the supporting frame and the bell keep their shadows.
export function makeClapper() {
  return localMesh(()=>{
    surface(18);
    ring(0,-1.3,0,.048,1.3,.064,iron,12);
    ring(0,-1.46,0,.11,.08,.16,iron,16);
    ring(0,-1.38,0,.16,.17,.145,iron,16);
    ring(0,-1.21,0,.145,.09,.05,iron,16);
    ring(0,-1.72,0,.06,.27,.049,iron,10);
    ring(0,-1.77,0,.077,.065,.06,brass,10);
  });
}
let lastStrike=-Infinity,audio;
export function clapperPose(base,time,still) {
  const t=time-lastStrike;
  const a=still || t<0 || t>4?0:t<.29?.47*Math.sin(t*1.57/.29):
    .47*Math.cos((t-.29)*4.6)*Math.exp(-1.42*(t-.29));
  const c=Math.cos(a),s=Math.sin(a);
  return [c,s,0,0,-s,c,0,0,0,0,1,0,latin.x+bellV,base+deck+2.55,latin.z-bellU,1];
}

// One context serves both the rope and the timed Angelus.
export function bellAudio() {
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context) return;
  try {
    if(!audio || audio.state==='closed') audio=new Context();
    if(audio.state==='suspended' || audio.state==='interrupted') audio.resume().catch(()=>{});
    return audio;
  } catch {
    // The bell can still move if sound is unavailable.
  }
}

// One toll per pull. A null outlet moves just the clapper before the
// visitor enables audio. By hand the listener is beside the bell.
export function toll(outlet) {
  const now=performance.now()/1000;
  if(now-lastStrike<1.35) return;
  lastStrike=now;
  if(outlet===undefined) outlet=bellAudio()?.destination;
  if(!outlet) return;
  const context=outlet.context,start=context.currentTime+.29;
  for(const [hz,level,decay] of [[103,.063,9],[206.4,.103,7],[207,.034,7],[247,.074,5.3],
    [308,.04,4.5],[413,.075,4.8],[618,.041,2.3],[856,.022,1.25],[1196,.016,.74],[1713,.013,.34],[2640,.01,.13]]) {
    const partial=context.createOscillator(),gain=context.createGain();
    partial.frequency.value=hz;
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(level,start+.005);
    gain.gain.exponentialRampToValueAtTime(.00001,start+decay);
    partial.connect(gain).connect(outlet);
    partial.start(start);partial.stop(start+decay);
  }
}
