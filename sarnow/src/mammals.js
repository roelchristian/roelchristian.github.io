import {randomStream} from './mesh.js';
import {mammalHomes,parkRoe} from './mammalHabitat.js';
import {createAnimal,stepAnimal} from './mammalMotion.js';

// Sample without replacement once per visit. Winter favours the rack,
// high summer the shaded fringes. Keep all earlier animal seeds intact.
function visitors(seed,day) {
  const rng=randomStream(Math.imul(seed,0x9e3779b1)^Math.imul(day,0x85ebca6b));
  const winter=day>=335||day<=59,autumn=day>=244&&day<335;
  const count=(winter?3:autumn?2:1)+(rng()<.5?1:0);
  return parkRoe.map(home=>{
    const weight=home.visitor<3?(winter?4:day>=152&&day<244?.28:1):1;
    return {home,score:-Math.log(1-rng())/weight};
  }).sort((a,b)=>a.score-b.score).slice(0,count).map(a=>a.home);
}

// Share the outdoor triangle stream, lighting, fog and reflection pass.
// Only nearby animals react behind the viewer. Distant ones cost a range
// check, even in a large wood. Magnification changes detail, never distance
// to the observer for the purposes of flight.
export function createMammals(seed,software) {
  const homes=mammalHomes(),animals=[];
  const eye=[0,0,0],box={},near=[];
  const residents=homes.length;
  let lastTime,visit=0,visitDay,local=false;
  let startled=[],alarms=[];
  function collect(camera,time,minutes,still,test,zoom,add,day=180) {
    const dt=still?0:Math.max(0,time-(lastTime??time));
    // Ignore viewpoint changes, long pauses and the first frame.
    const dx=camera.x-eye[0],dz=camera.z-eye[2];
    const rate=dt>0 && dt<.5 && dx*dx+dz*dz<(22*dt)**2?1/dt:0;
    const vx=dx*rate,vz=dz*rate;
    lastTime=time;
    eye[0]=camera.x;eye[1]=camera.y;eye[2]=camera.z;
    // Hysteresis prevents a change of herd at the edge of the view.
    // A telescope can bring the same animals into range from a distance.
    const parkDistance=((camera.x-366)**2+(camera.z-1450)**2)*zoom;
    if(parkDistance<215**2) {
      const gap=Math.abs(day-visitDay);
      // Allow an ordinary midnight crossing without replacing visible roe.
      if(!local || Math.min(gap,365-gap)>1) {
        homes.length=animals.length=residents;
        homes.push(...visitors(seed+visit++,day));
        visitDay=day;
        local=true;
      }
    } else if(local && parkDistance>255**2) {
      homes.length=animals.length=residents;
      local=false;
    }
    let count=0,delay=160;
    startled.length=0;
    for(let j=0;j<homes.length;j++) {
      let a=animals[j]??homes[j];
      const large=a.kind==='roe'||a.kind==='boar';
      const range=large?150:a.kind==='cat'||a.kind==='hare'?65:98;
      const horizontal=(a.x-eye[0])**2+(a.z-eye[2])**2;
      if(horizontal*zoom>range*range || horizontal>900*900) continue;
      if(!animals[j]) {
        const id=a.visitor===undefined?j:residents+a.visitor;
        animals[j]=a=createAnimal(a,(seed+id+1)>>>0);
        if(a.home.visitor!==undefined) a.scale=.91+.025*((id+seed)%6);
      }
      const d2=horizontal+(a.y-eye[1])**2;
      const apparent=d2*zoom;
      if(apparent>range*range || d2>900*900) continue;
      box.l=a.x-1.5;box.r=a.x+1.5;box.n=a.z-1.5;box.f=a.z+1.5;
      box.b=a.y-.3;box.t=a.y+1.7;
      const seen=test(box);
      if(seen || d2<55*55 || a.flight) {
        let alarmed=false;
        if(a.kind==='roe') {
          for(const other of alarms) if(other!==a && (other.x-a.x)**2+(other.z-a.z)**2<14*14) {
            alarmed=true;
            break;
          }
        }
        stepAnimal(a,dt,time,eye,camera.mounted,minutes/60,vx,vz,alarmed);
        if(a.kind==='roe' && a.flight) startled.push(a);
      }
      if(!seen) continue;
      const d=apparent/(large?1.6:1);
      let i=count;
      // Retain the closest silhouettes if a long sightline crosses several rides.
      while(i>0 && near[i-1].distance>d) {near[i]=near[i-1];i--;}
      a.distance=d;
      near[i]=a;
      count=Math.min(count+1,software?4:8);
    }
    const old=alarms;alarms=startled;startled=old;
    for(let i=0;i<count;i++) {
      const a=near[i],d=a.distance;
      // Keep the full mesh for a close, undisturbed view. A retreating
      // deer keeps its articulated silhouette on the two lighter meshes.
      const close=a.kind==='roe'?(!a.wary && d<(software?36:81)):d<(software?64:400);
      const lod=i<3 && close?0:d<(software?625:2500)?1:2;
      // Permit a richer middle mesh at the distance a feeding pair
      // normally notices the visitor. Keep antlers through the first bounds.
      const rich=camera.detailed && !software && i<3 && lod<2;
      a.detailed=!!rich && !a.flight && d<(a.kind==='roe'?1050:420);
      a.antlers=!!rich && a.kind==='roe' && a.seed%2===0 && day>=85 && day<302;
      delay=Math.min(delay,a.speed>1.6?33:lod===2?125:50);
      add(a,lod);
    }
    return delay;
  }
  return collect;
}
