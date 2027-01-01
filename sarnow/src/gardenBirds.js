import {randomStream,TAU} from './mesh.js';
import {fall,terrain} from './estate.js';
import {safeGround} from './mammalHabitat.js';
import {openingDay,sunPath} from './seasons.js';

// Opposite feeding places on the same lawn or across a walk. The
// movement is local to a bird, independent of the camera's heading.
const patches=[
  ['pigeon',-5,-80,6,-76],['jackdaw',-9,-96,8,-91],
  ['sparrow',-4,78,6,84],['blackbird',-7,96,8,99],
  ['wagtail',-4,141,5,144],['sparrow',5,150,-4,147],
  ['thrush',-4,180,5,183],['blackbird',-7,198,5,207],
  ['pigeon',-5,231,8,239],['wagtail',-4,288,5,294],
  ['blackbird',-151,111,-148,126],['thrush',149,111,149,129],
  ['pigeon',-151,180,-145,177],['blackbird',146,177,152,183],
  ['wagtail',-154,249,-148,252],['sparrow',152,249,161,255],
  ['sparrow',95,51,101,57],['pigeon',-481,-39,-478,-30],
  ['rook',-400,60,-394,66],['pheasant',-301,129,-295,138],
  ['pigeon',-193,-119,-187,-111],['pheasant',-361,180,-355,174],
  ['rook',-250,120,-250,135],['thrush',-67,723,-61,717],
  ['wagtail',-46,687,-40,681],['blackbird',-70,720,-82,720],
  ['sparrow',135,-245,147,-240],['sparrow',-179,-593,-192,-590],
  ['pheasant',350,1447,357,1446],['pigeon',358,1430,365,1436],
  ['blackbird',-103,150,-94,144],['wagtail',-490,-39,-487,-33],
  ['thrush',-130,135,-121,141],['sparrow',-340,-96,-331,-93]
];

const {sin,cos,atan2,PI}=Math;
function landing(x,z) {
  for(const [dx,dz] of [[0,0],[2,0],[-2,0],[0,2],[0,-2],[3,3],[-3,-3]]) {
    const u=x+dx,v=z+dz;
    if(safeGround(u,v)) return {x:u,y:terrain(u,v),z:v};
  }
}

export function gardenBirds(seed) {
  const rand=randomStream(seed^0x546123);
  let lastDay,sun;
  const birds=patches.map(([kind,x,z,u,v],i)=>({
    kind,x,z,u,v,id:1500+i,phase:rand()*TAU,side:rand()<.5?1:-1,
    homeX:x,homeZ:z,rest:11+rand()*17,last:-Infinity,
    duration:Math.max(1.35,Math.hypot(x-u,z-v)/6.4),start:-Infinity,
    size:.94+rand()*.12,scale:1,flight:0,flap:0,bank:0,pitch:0,stand:1,turn:0
  }));
  return (seconds,camera,minutes,weather,still,emit)=>{
    const day=weather.day??openingDay;
    if(day!==lastDay){lastDay=day;sun=sunPath(day);}
    const light=fall(-4,12,Math.min(minutes-sun.rise,sun.set-minutes));
    if(!light)return;
    const rain=weather.sky?.[1]??0,winter=day<65||day>320;
    const t=still?0:seconds;
    for(const b of birds) {
      const d2=(camera.x-b.homeX)**2+(camera.z-b.homeZ)**2;
      if(d2>85**2 || (winter && (b.kind==='wagtail'||b.id%3===0)) ||
          (rain>.7 && b.id%3!==1))continue;
      if(!b.ready) {
        b.a=landing(b.homeX,b.homeZ);b.c=landing(b.u,b.v);
        b.ready=true;
      }
      if(!b.a||!b.c)continue;
      if(still || t<b.last || t-b.last>2) {
        b.from=b.a;b.to=b.c;b.start=-Infinity;b.next=t+3+b.phase*2.5;
        b.x=b.a.x;b.z=b.a.z;
      }
      b.last=t;
      const dx=b.to.x-b.from.x,dz=b.to.z-b.from.z;
      const dist=(camera.x-b.x)**2+(camera.z-b.z)**2;
      const escape=camera.mounted||camera.carriage?11:5.5;
      const safer=(camera.x-b.to.x)**2+(camera.z-b.to.z)**2>dist+9;
      if(!still && b.start===-Infinity && (t>=b.next ||
          (dist<escape*escape && safer && Math.abs(camera.y-b.from.y)<5))) b.start=t;
      const flying=b.start!==-Infinity;
      const u=flying?Math.min(1,(t-b.start)/b.duration):0;
      const arc=sin(PI*u),curve=.13*b.side*arc;
      const phase=t*2.5+b.phase,hop=Math.max(0,sin(phase*3))**4;
      b.flight=Math.min(1,arc*4);b.stand=1-b.flight;
      b.x=b.from.x+dx*u-dz*curve;
      b.z=b.from.z+dz*u+dx*curve;
      b.y=b.from.y+(b.to.y-b.from.y)*u+arc*(2.15+.16*b.duration)+
        (flying?0:.048*hop);
      b.yaw=atan2(dx,-dz)+(flying?.38*b.side*cos(PI*u):.84*sin(.4*phase));
      b.bank=.27*arc*b.side;b.pitch=flying?.45*cos(PI*u):0;
      b.flap=t*TAU*(b.kind==='sparrow'?12:6.8)+b.phase;
      b.turn=.5*sin(phase);b.dip=flying?0:Math.max(0,cos(phase))**6;
      b.scale=b.size*light*(1-fall(55**2,85**2,d2));
      if(b.scale>.04)emit(b);
      if(u===1) {
        const a=b.from;b.from=b.to;b.to=a;
        b.start=-Infinity;b.next=t+b.rest*(winter?1.6:1)*(1+rain);
      }
    }
  };
}
