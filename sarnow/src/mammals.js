import {mammalHomes} from './mammalHabitat.js';
import {createAnimal,stepAnimal} from './mammalMotion.js';

// Share the outdoor triangle stream, lighting, fog and reflection pass.
// Only nearby animals react behind the viewer. Distant ones cost a range
// check, even in a large wood. Magnification changes detail, never distance
// to the observer for the purposes of flight.
export function createMammals(seed,software) {
  const homes=mammalHomes(),animals=[];
  const eye=[0,0,0],box={},near=[];
  let lastTime;
  let startled=[],alarms=[];
  function collect(camera,time,minutes,still,test,zoom,add,day=180) {
    const dt=still?0:Math.max(0,time-(lastTime??time));
    // Ignore viewpoint changes, long pauses and the first frame.
    const dx=camera.x-eye[0],dz=camera.z-eye[2];
    const rate=dt>0 && dt<.5 && dx*dx+dz*dz<(22*dt)**2?1/dt:0;
    const vx=dx*rate,vz=dz*rate;
    lastTime=time;
    eye[0]=camera.x;eye[1]=camera.y;eye[2]=camera.z;
    let count=0,delay=160;
    startled.length=0;
    for(let j=0;j<homes.length;j++) {
      let a=animals[j]??homes[j];
      const large=a.kind==='roe'||a.kind==='boar';
      const range=large?150:a.kind==='cat'||a.kind==='hare'?65:98;
      const horizontal=(a.x-eye[0])**2+(a.z-eye[2])**2;
      if(horizontal*zoom>range*range || horizontal>900*900) continue;
      if(!animals[j]) animals[j]=a=createAnimal(a,(seed+j+1)>>>0);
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
