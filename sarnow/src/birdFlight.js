import {airGroups} from './airGroups.js';
import {randomStream,TAU} from './mesh.js';
import {fall,terrain} from './estate.js';
import {openingDay,sunPath} from './seasons.js';
import {perches} from './birdPerches.js';

const {sin,cos,atan2,PI}=Math;
const distance2=(camera,x,z)=>(x-camera.x)**2+(z-camera.z)**2;

// Fold, settle and turn on the bough, looking about before the next leap.
// All durations are in seconds of play, independent of the estate clock.
function visit(b,t) {
  const lap=Math.floor((t+b.offset)/b.period),cycle=(t+b.offset)%b.period;
  const next=b.returnAt+3*sin(4.3*lap),back=cycle>=next;
  const a=back?b.to:b.from,c=back?b.from:b.to;
  const left=(back?b.period:next)-cycle-b.duration;
  const since=back?cycle-next:cycle;
  const u=fall(0,b.duration,-left);
  const arc=sin(PI*u),curve=b.bend+.025*sin(1.4*lap+b.phase),bend=curve*arc*arc;
  const dx=c.x-a.x,dz=c.z-a.z;
  b.x=a.x+dx*u-dz*bend;
  b.z=a.z+dz*u+dx*bend;
  b.y=a.y+(c.y-a.y)*u+b.lift*arc;
  const v=curve*PI*sin(TAU*u);
  b.yaw=atan2(dx-dz*v,-dz-dx*v)+PI*(1-fall(.48,1.33,since));
  b.flight=fall(-.16,.085,-left)*(1-fall(b.duration-.1,b.duration+.26,-left));
  if(since<.26) b.flight=1-fall(-.1,.26,since);
  b.stand=1-fall(0,.21,-left)*fall(0,.31,left+b.duration);
  // As the legs tuck up the model origin shifts from feet to belly.
  b.y+=b.flight*(b.kind==='crow'?.11:.058)*b.size;
  b.bank=curve*3.1*cos(TAU*u)*arc;
  b.pitch=arc*(.09+.17*cos(PI*u))+.16*b.stand*b.flight;
  b.flap=t*b.freq+b.phase;
  b.turn=(1-b.flight)*(.51*sin(t*1.3+b.phase)+.29*sin(t*3.1+b.phase));
}

// Finish a complete beat before coasting with the primaries extended.
function wingbeat(b,t) {
  const phase=t*b.freq+b.phase,beat=Math.floor(phase/TAU);
  return sin(beat*.29+b.phase)>.56?0:phase;
}

// Swallows quarter open water, the court and the lawns. The slow cross
// drift keeps successive sweeps from retracing the same line.
function hunt(b,t) {
  const p=t*.319+b.phase,q=t*.257;
  const a=t*b.rate+b.phase+.27*sin(p),speed=b.rate+.086*cos(p);
  const dx=b.rx*(-speed*sin(a)+.087*cos(p));
  const dz=b.rz*(speed*cos(a)-.067*sin(q));
  b.x=b.cx+b.rx*(cos(a)+.273*sin(p));
  b.z=b.cz+b.rz*(sin(a)+.26*cos(q));
  b.y=b.height+1.05*sin(2.4*a)+.68*cos(p);
  b.yaw=atan2(dx,-dz);
  b.pitch=.18*cos(2.4*a)*Math.sign(b.rate);
  b.bank=Math.sign(b.rate)*(.47+.27*cos(2*a));
  b.flap=wingbeat(b,t);
}

// The long passages start and end well beyond the visible section.
// Vary the line and the interval on successive runs across each district.
function pass(b,t,dir) {
  const lap=Math.floor((t+b.offset)/b.period);
  const elapsed=t+b.offset-(lap+.5)*b.period;
  const s=elapsed+6*sin(lap*5.43);
  const w=sin(lap*13.67+b.phase),a=s*.56+b.phase;
  const distance=s*b.speed*dir;
  b.x=b.cx+distance;
  b.z=b.cz+48*w+distance*.16*w+6*sin(a);
  b.y=b.height+2.2*cos(a*.63);
  b.yaw=atan2(b.speed*dir,-b.speed*dir*.16*w-3.36*cos(a));
  b.pitch=-.13*sin(a*.63);
  b.bank=-.17*dir*sin(a);
  b.flap=b.kind==='wild'?t*b.freq+b.phase:wingbeat(b,t);
  return b.period*.5-Math.abs(elapsed);
}

export function createFlights(seed=1895) {
  const groups=airGroups(seed);
  const rand=randomStream(seed^0x6e187),hunters=[],crossings=[],locals=[],skein=[];
  let id=500,lastDay,sun;
  function bird(kind,hz) {
    return {id:id++,kind,phase:TAU*rand(),freq:TAU*hz*(.92+.16*rand()),
      size:.93+.14*rand(),flight:1,stand:0,turn:0,pitch:0,bank:0};
  }
  for(const [cx,cz,height,rx,rz] of [[0,-46,28,11,7],[0,50,28,19,17],
    [-6,365,4.8,22,13],[8,393,6,28,17],[2,477,4.3,29,21]]) {
    hunters.push({...bird('swallow',7.4),cx,cz,height,rx,rz,
      rate:(rand()<.5?-1:1)*(9.5+rand()*3)/rx});
  }
  for(const [cx,cz,height] of [[-698,-95,51],[-331,-155,51],[-60,-62,52],
    [0,57,50],[115,-226,52],[-55,253,51],[0,390,48]]) {
    const period=74+rand()*61;
    crossings.push({...bird('crow',4.2),cx,cz,height,period,speed:9+rand()*3,
      offset:period*(.24+rand()*.51),dir:rand()<.5?-1:1});
  }
  const n=7+Math.floor(rand()*5),period=115+rand()*43;
  for(let i=0;i<n;i++) {
    const rank=Math.ceil(i/2),side=i%2?1:-1;
    skein.push({...bird('wild',3.65),trail:rank*(1.64+.24*rand()),lateral:side*rank*(2+.13*rand())});
  }
  Object.assign(skein[0],{cx:0,cz:378,height:59,speed:16,period,offset:period*.5-9-rand()*16});

  // Flight heights are relative to the local ground, except over water.
  // Draw their phases from a separate stream to preserve the old flights.
  const extra=randomStream(seed^0x71ce),routes=[];
  for(const [kind,cx,cz,h,rx,rz] of [
    ['jackdaw',-38,-39,36,30,28],['jackdaw',38,-36,37,25,31],
    ['pigeon',0,-82,17,24,12],['swallow',0,139,6,21,9],
    ['swallow',0,196,7,24,12],['pigeon',0,231,10,20,17],
    ['swallow',-150,138,11,14,31],['swallow',150,138,11,14,31],
    ['jackdaw',-151,240,38,18,23],['jackdaw',151,240,38,18,23],
    ['rook',-486,-36,19,19,24],['rook',-344,106,31,54,38],
    ['rook',-231,192,29,42,35],['pigeon',-387,-130,27,29,24],
    ['pigeon',370,1457,16,18,15],['rook',339,1412,26,21,22],
    ['swallow',233,-318,12,18,16],['swallow',-167,-596,14,17,16],
    ['swallow',-54,680,17,27,23],['pigeon',-66,714,20,27,24],
    ['kingfisher',-42,632,2.6,12,7],['kingfisher',174,582,2.6,14,8],
    ['kingfisher',-332,380,2.6,16,6],['kingfisher',380,505,2.6,18,9],
    ['heron',-12,578,11,44,52],['heron',-238,383,12,44,12],
    ['heron',266,501,14,62,16]
  ]) {
    const water=kind==='kingfisher'||kind==='heron';
    const hz=kind==='kingfisher'?14:kind==='heron'?2.8:kind==='swallow'?7.5:5;
    routes.push({kind,cx,cz,h,water,rx,rz,phase:TAU*extra(),freq:TAU*hz,
      id:1200+routes.length,flight:1,stand:0,turn:0,size:.95+.1*extra(),
      large:kind==='heron',rate:(extra()<.5?-1:1)*(8+3*extra())/Math.max(rx,rz)});
  }

  // The renderer can be created before the park is built.
  function plant() {
    for(const [key,ends] of perches) {
      if(!ends[0] || !ends[1]) continue;
      const side=rand()<.5?0:1,from=ends[side],to=ends[1-side];
      const span=Math.hypot(from.x-to.x,from.z-to.z);
      const crow=key==='court' || key==='lake304' || (key!=='courtGate' && rand()<.34);
      const duration=.61+span/(crow?8.1:9.8),returnAt=duration+51+rand()*20;
      const first=key==='court'?8+rand()*14:key==='courtGate'?33+rand()*15:rand()*48+1;
      locals.push({...bird(crow?'crow':'blackbird',crow?4.6:7.3),from,to,span,
        offset:returnAt-duration-first,returnAt,period:returnAt+duration+49+rand()*24,
        duration,lift:.37+.031*span,bend:(rand()-.5)*.15});
    }
  }

  return (seconds,camera,minutes,weather,still,emit)=>{
    const day=weather.day??openingDay;
    if(day!==lastDay) {lastDay=day;sun=sunPath(day);}
    const light=fall(-12,4,Math.min(minutes-sun.rise,sun.set-minutes));
    if(!light) return;
    const t=still?0:seconds;
    const range=camera.scope?Math.max(1,57/(camera.fov??7.75)):1;
    const rain=weather.sky?.[1]??0;
    function show(b,r,weight=1) {
      const d2=distance2(camera,b.x,b.z)+(b.y-(camera.y??b.y))**2,far=(r*range)**2;
      if(d2>=far) return;
      b.scale=b.size*light*weight*(1-fall(.73*far,far,d2));
      if(b.scale>.05) emit(b);
    }
    if(!locals.length && perches.size) plant();
    for(const b of locals) {
      // Keep the far perch visible across the widened court.
      const a=b.from,r=b.kind==='crow'?165:Math.max(85,b.span+12);
      if(distance2(camera,a.x,a.z)>(r*range+b.span)**2) continue;
      visit(b,t);
      show(b,r);
    }
    if(!still || camera.scope) groups(t,camera,weather,range,show);
    if(still) return;
    if(day>=96 && day<=273 && rain<.88) for(const b of hunters) {
      if(distance2(camera,b.cx,b.cz)>(85*range+48)**2) continue;
      hunt(b,t);
      show(b,85,1-fall(.4,.88,rain));
    }
    for(const b of routes) {
      if(b.kind==='swallow' && (day<96||day>273))continue;
      if(b.water && weather.ice>.36)continue;
      const radius=b.large?245:b.kind==='kingfisher'?65:95;
      if(distance2(camera,b.cx,b.cz)>(radius*range+1.4*Math.max(b.rx,b.rz))**2)continue;
      b.height??=b.h+(b.water?0:terrain(b.cx,b.cz));
      hunt(b,t);
      show(b,radius,1-fall(.48,.94,rain));
    }
    for(const b of crossings) {
      const margin=pass(b,t,b.dir);
      show(b,165,fall(0,3,margin));
    }
    // North is -X. Spring flights go north and autumn flights south.
    if((day>=65 && day<=135) || (day>=251 && day<=321)) {
      const dir=day<180?-1:1,lead=skein[0],margin=pass(lead,t,dir);
      if(distance2(camera,lead.x,lead.z)>(360*range+24)**2) return;
      const dx=sin(lead.yaw),dz=-cos(lead.yaw);
      for(const b of skein) {
        if(b!==lead) {
          b.x=lead.x-b.trail*dx-b.lateral*dz;
          b.z=lead.z-b.trail*dz+b.lateral*dx;
          b.y=lead.y+.38*sin(t*.84+b.phase);
          b.yaw=lead.yaw+.02*sin(t*.7+b.phase);
          b.bank=lead.bank;b.pitch=lead.pitch;
          b.flap=t*b.freq+b.phase;
        }
        show(b,360,fall(0,3,margin));
      }
    }
  };
}
