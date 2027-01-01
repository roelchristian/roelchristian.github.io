// The lake is at y=0. Keep the little feeding circuits on the water side
// of the rushes, well clear of the skiff wells and both landing stages.
import {terrain,fall,lakeMargin} from './estate.js';
import {randomStream,ring,tri,tint,surface,TAU} from './mesh.js';

const nests=[[-22,308],[-94.5,403]];
const nestHeights=nests.map(([x,z])=>terrain(x,z));
// The sedge cups remain on the bank after the broods have gone.
export function buildNests() {
  const random=randomStream(48231);
  surface(0);
  for(const [x,z] of nests) {
    const y=terrain(x,z);
    ring(x,y-.12,z,.38,.18,.31,0x725333,13);
    ring(x,y+.058,z,.23,.008,.2,0x483827,11);
    for(let j=0;j<72;j++) {
      const a=j*2.4,r=.208+random()*.084,h=y+.058+random()*.067;
      const u=Math.cos(a),v=Math.sin(a),l=.12+random()*.18;
      tri([x+r*u-l*v,h-.043,z+r*v+l*u],
          [x+(r+.042)*u,h+.011,z+(r+.042)*v],
          [x+r*u+l*v,h-.063,z+r*v-l*u],tint(0xb39259,.56+.54*random()));
    }
  }
}

// Summer centre, radii, angular rate, winter lead. Each group has its own
// drift. The long reach below the Seehaus is reserved for the swans.
const reaches=[
  [-13.5,352,3.8,2.3,.093,-14,396], // landing
  [-21,325,1.9,4.6,.072,-24,384],   // boathouse
  [7,334,4.3,2.7,.065,1,393],       // Seehalle
  [-90.5,393.5,2.2,2.8,.099,-32,397], // island pier
  [-58,372,7.5,5.3,.064,-41,383],  // crossing
  [-111,355,11,35,.021,6,420],     // mute pair
  [-182,-595,2.6,1.9,.065],          // home farm
  [13,347,4,3.3,.074]               // grazing flock's occasional bathing place
];
const offsets=[[0,0],[1.5,1.15],[-1.75,.46],[-1.27,-1.68],[1.22,-1.14],[-2.52,1.91]];
const yard=[[-2.7,-2],[-1.5,-1.16],[.13,-1.54],[2.26,-1.99],[3.3,-.42],
            [-3.1,.6],[-1.38,.26],[.6,.49],[2.06,1.27],[-.33,1.86]];
// Only check a proposed escape if the skiff disturbs a flock. These
// boundaries include moored boats, projecting steps and the island jetty.
function clear(x,z,reach) {
  return !(x> -37 && x< -25 && z<320.5 ||
    Math.abs(x)<2.4 && z<341 ||
    Math.abs(x)<7.6 && z<344.5 && z>339.4 ||
    x> -4 && x<4 && z>343 && z<346.6 ||
    x>9.4 && x<18.6 && z<325.8 ||
    x> -102.6 && x< -95.4 && z>391 && z<396.6 ||
    x> -100.6 && x< -97.4 && z>395.9 && z<407) &&
    lakeMargin(x,z)>reach+2.5;
}

const flapRate=TAU*6.2;
function bird(id,kind,group,index,random) {
  return {id,kind,group,index,x:0,y:0,z:0,yaw:0,pitch:0,bank:0,turn:0,
    dip:0,preen:0,flight:0,flap:0,scale:kind==='swan'?1-index*.072:.93+random()*.13,
    stand:0,step:0,speed:0,swim:true,
    phase:random()*TAU,period:11+random()*19,side:random()<.5?-1:1,
    awayX:0,awayZ:0,seen:-Infinity,flush:-Infinity,vx:0,vz:0};
}

// Offset the path of a feeding bird, then gradually let it rejoin
// the company. Yield sideways to the projected course of the bow.
function avoid(b,boat,t,reach,dt,canFly) {
  const oldX=b.awayX,oldZ=b.awayZ;
  let targetX=0,targetZ=0;
  if(boat) {
    const dx=b.x-boat.x,dz=b.z-boat.z,c=Math.cos(boat.yaw),s=Math.sin(boat.yaw);
    const flank=dx*c+dz*s,ahead=(dx*s-dz*c)*(boat.speed<0?-1:1);
    const near=1-fall(4,12,Math.hypot(flank,Math.max(0,ahead)-Math.min(0,ahead)*1.75));
    if(near>0) {
      // Keep to the same side of the bow when the unperturbed
      // feeding circuit would carry the bird across its course.
      const side=flank+oldX*c+oldZ*s<0?-1:1;
      const gap=side*Math.max(0,6.5-flank*side)*near;
      targetX=c*gap;targetZ=s*gap;
      if(canFly && ahead>1 && ahead<9 && Math.abs(flank)<4.35 && Math.abs(boat.speed)>1.1 &&
         t-b.flush>53) b.flush=t;
    }
  }
  if(targetX || targetZ || oldX || oldZ) {
    const rate=Math.min(1,dt*(targetX || targetZ?1.73:.23));
    const gain=Math.min(rate,dt*3.7/(Math.hypot(targetX-oldX,targetZ-oldZ)||1));
    b.awayX=oldX+(targetX-oldX)*gain;
    b.awayZ=oldZ+(targetZ-oldZ)*gain;
    // Don't cut through the piles on a turn. Prefer the alongshore
    // component if the direct line away from the skiff would run aground.
    if(!clear(b.x+b.awayX,b.z+b.awayZ,reach)) {
      if(clear(b.x+b.awayX,b.z+oldZ,reach)) b.awayZ=oldZ;
      else if(clear(b.x+oldX,b.z+b.awayZ,reach)) b.awayX=oldX;
      else b.awayX=b.awayZ=0;
    }
    if(Math.abs(b.awayX)+Math.abs(b.awayZ)<.012 && !targetX && !targetZ) b.awayX=b.awayZ=0;
    b.x+=b.awayX;b.z+=b.awayZ;
    if(dt>0) {
      b.vx+=(b.awayX-oldX)/dt;
      b.vz+=(b.awayZ-oldZ)/dt;
    }
  }
}

// A short banking circuit over the open reach. At both ends the
// trajectory is tangent to the water, with a run before the lift.
function flush(b,age,group) {
  const duration=8.3, q=age/duration;
  const a=TAU*(q-.82*Math.sin(TAU*q)/TAU),w=TAU*(1-.82*Math.cos(TAU*q))/duration;
  const u=Math.sin(a),v=Math.cos(a),sign=group===3?-1:1;
  const lift=fall(.07,.25,q)*(1-fall(.73,.935,q));
  b.flight=fall(0,.05,q)*(1-fall(.95,1,q));
  b.flap=flapRate*age+b.phase;
  b.x+=b.side*8*u;
  b.z+=sign*11*(1-v);
  b.y+=lift*(3.1+1.4*(1-v));
  b.vx+=b.side*8*v*w;
  b.vz+=sign*11*u*w;
  b.pitch=.29*lift*u;
  b.bank=b.side*sign*.51*lift;
  b.swim=lift<.01;
}

function pose(b,t,night,still,dt) {
  const p=t/b.period+b.phase;
  const idle=1-fall(.18,.5,b.speed);
  const active=1-b.flight;
  const nap=fall(night?-.65:.86,.98,Math.sin(.73*p));
  b.preen=active*idle*Math.max(nap,.86*fall(.66,.96,Math.cos(p*2.27)));
  b.dip=active*(1-b.preen)*(night?.07:1)*idle*fall(.72,.97,Math.sin(p*4.6))*fall(.11,.87,Math.sin(3.22*t+b.phase));
  b.turn=active*(.23*Math.sin(p*5.1)+.12*Math.cos(2.07*t+b.phase)+
    .38*Math.sin(p*2.7)*fall(.3,.86,Math.cos(1.63*t+b.phase)));
  if(b.stand) b.step=dt?b.step+dt*b.speed*11:b.phase;
  if(b.swim) {
    b.y+=.009*Math.sin(t*2.5+b.phase);
    b.bank=.026*Math.sin(t*1.7+b.phase);
  }
  if(still) b.speed=0;
}

// The two arms, fishery, Seehaus and woodland landing. Keep the
// original seed sequence for the palace birds and their broods.
const outer=[
  [-46,637,4,3,.071], [181,588,3,3,.079], [-340,380,4,2,.068],
  [382,503,6,3,.056], [-145,564,2,2,.08], [-25,608,16,22,.018], [3,361,3,2,.082]
];
export function createWaterfowl(seed=1895) {
  const random=randomStream(seed),birds=[],leaders=[],phases=reaches.map(()=>TAU*random());
  function add(kind,g,j) {
    const b=bird(birds.length,kind,g,j,random);
    leaders[g]??=b;
    birds.push(b);
  }
  for(let g=0;g<5;g++) for(let i=0;i<(g===0?6:5);i++) add(i%2?'drake':'hen',g,i);
  add('swan',5,0);add('swan',5,1);
  for(let i=0;i<10;i++) add(i%3===1?'grey':'goose',6,i);
  for(const group of [1,3]) for(let i=0;i<5;i++) add('duckling',group,i);
  for(let i=0;i<outer.length;i++) {
    phases.push(random()*TAU);
    const coot=i===1 || i===3 || i===6;
    for(let j=0;j<(i===5?2:coot?3:5);j++)
      add(i===5?'swan':coot?'coot':j%2?'drake':'hen',8+i,j);
  }
  return (seconds,camera,minutes,weather,still,emit)=>{
    const x=camera.x,z=camera.z;
    const lake=camera.scope || (z>65 && z<780 && x> -550 && x<570);
    const farm=camera.scope || (z< -225 && z> -965 && x> -552 && x<188);
    if(!lake && !farm) return;
    const {day,ice=0}=weather,night=minutes<300 || minutes>1190;
    const t=still?0:seconds, boat=!still && camera.boat;
    const spring=day>=70 && day<=155;
    const autumn=fall(235,270,day)*(1-fall(312,347,day));
    const winter=day<65 || day>335;
    const retreat=fall(.015,.36,ice);
    // Same edge as the lake ice shader.
    const reach=ice*14+88*Math.pow(Math.max(0,(ice-.36)/.64),1.45);
    const bath=day>91 && day<292 && day%3===0 && minutes>=550 && minutes<810 &&
      (weather.sky?.[1]??0)<.45 && ice===0;
    for(const b of birds) {
      const j=b.index,g=b.group===6 && bath && j<4?7:b.group;
      if(!(g===6?farm:lake)) continue;
      const chick=b.kind==='duckling',swan=b.kind==='swan';
      if(g>=8) {
        const [cx,cz]=outer[g-8];
        if(!camera.scope && (x-cx)**2+(z-cz)**2>(swan?405:180)**2) continue;
        if(ice>.36 || (winter && !swan && j>1)) continue;
      }
      if(g!==6 && (ice>.79 || ice>.6 && !swan)) continue;
      if(g<5 && (winter && j>2 || ice>.44 && j>0)) continue;
      const hatch=g===1?121:132;
      const nesting=(g===1 || g===3) && day>=hatch-28 && day<hatch && j===0 && !chick;
      if(chick && (day<hatch || day>hatch+47 || ice>0)) continue;
      const dt=still || t-b.seen>1?0:Math.max(0,t-b.seen);
      if(!dt && (still || t!==b.seen)) {
        b.flush=-Infinity;
        b.awayX=b.awayZ=0;
      }
      b.seen=t;
      b.y=b.flight=b.pitch=b.bank=b.flap=0;
      b.stand=g===6?1:0;
      b.swim=!b.stand && !nesting;
      if(nesting) {
        const place=nests[g===1?0:1];
        b.x=place[0];b.z=place[1];b.y=nestHeights[g===1?0:1]+.096;
        b.speed=0;b.yaw=g===1?Math.PI-.53:.49;
        b.dip=0;b.preen=night?.93:.4*fall(.4,.93,Math.cos(.17*t));
        b.turn=.29*Math.sin(.47*t);
        emit(b);
        continue;
      }
      if(chick) {
        const mother=leaders[g];
        const c=Math.cos(mother.yaw),s=Math.sin(mother.yaw);
        const along=.53+.225*j,side=(j%2?1:-1)*(.16+j*.035)+.048*Math.sin(3*t+b.phase);
        // Follow the turn a little behind the hen, especially when
        // she changes direction abruptly in front of a passing boat.
        const dx=mother.x-s*along+c*side-b.x,dz=mother.z+c*along+s*side-b.z;
        const follow=dt?Math.min(1,dt*6,dt*4.2/(Math.hypot(dx,dz)||1)):1;
        b.x+=dx*follow;b.z+=dz*follow;
        b.yaw=mother.yaw+.18*Math.sin(t*1.56+b.phase);
        b.scale=.83+1.15*fall(hatch,hatch+47,day);
        b.speed=mother.speed;
        pose(b,t,night,still,dt);
        emit(b);
        continue;
      }
      const courting=spring && j<2 && g<=5 &&
        ((g!==1 && g!==3) || day<hatch-28);
      const r=g>=8?outer[g-8]:reaches[g],pair=swan || courting;
      const p=pair?leaders[g].phase:b.phase;
      const phase=phases[g]+r[4]*t;
      // Periodic slack in the stroke gives each bird time to dabble
      // and groom. The others continue a little way without it.
      const slack=Math.min(2.25*r[4],.39/Math.max(r[2],r[3]));
      const a=phase+slack*Math.sin(.34*t+p);
      const w=r[4]+slack*.34*Math.cos(.34*t+p);
      const ox=swan?j*2.13:(g===6||g===7)?yard[j][0]:offsets[j][0];
      let oz=swan?j*1.53:(g===6||g===7)?yard[j][1]:offsets[j][1];
      // Leave the hen a clear strip of water to turn her brood in.
      if((g===1 || g===3) && day>=hatch && day<=hatch+47 && j) oz+=g===1?4.34:-4.34;
      const merge=g<5?autumn:0;
      const cold=g>=6?0:retreat;
      const shiftX=g===1?-1:g===2?-2:0;
      const shiftZ=g===1?27:g===2?19:0;
      const u=r[0]+shiftX*merge,v=r[1]+shiftZ*merge;
      // Pull the swans' long circuit short before it swings across the
      // island pier. As more open water closes, the two join the leads.
      const drift=swan?fall(.25,1,cold):cold;
      const rx=r[2]*(1-.61*cold),rz=r[3]*(1-(swan?.91*fall(0,.45,cold):.61*cold));
      b.x=u+(drift?drift*(r[5]-u):0)+ox+rx*Math.cos(a);
      b.z=v+(drift?drift*(r[6]-v):0)+oz+rz*Math.sin(a);
      b.vx=-rx*w*Math.sin(a);b.vz=rz*w*Math.cos(a);
      if(g===6) b.y=terrain(b.x,b.z);
      else if(boat || b.awayX || b.awayZ || t-b.flush<8.3) {
        avoid(b,boat,t,reach,dt,g<5 && j===1);
        if(!still && t>=b.flush && t-b.flush<8.3) flush(b,t-b.flush,g);
      }
      b.speed=Math.hypot(b.vx,b.vz);
      b.yaw=Math.atan2(b.vx,-b.vz);
      pose(b,t,night,still,dt);
      if(courting && !b.flight && b.speed<.7) {
        // The pair turn inwards and answer one another's head pumps.
        const display=fall(.68,.94,Math.cos(.16*t+p))*(1-fall(.4,.7,b.speed));
        const towards=Math.atan2(swan?2.13:1.5,swan?-1.53:-1.15)-b.yaw;
        b.turn+=display*(j?-1:1)*Math.sin(towards)*.93;
        b.dip+=display*(.26+.21*Math.cos((swan?2.4:4.8)*t-j*.81)-b.dip);
        b.preen*=1-display;
      }
      emit(b);
    }
  };
}
