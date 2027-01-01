import {gardenBirds} from './gardenBirds.js';
import {createHusbandry,drawHusbandry} from './husbandry.js';
import {drawMammal} from './mammalModels.js';
import {createMammals} from './mammals.js';
import {paintBird} from './birdModels.js';
import {createWaterfowl} from './waterfowl.js';
import {createFlights} from './birdFlight.js';
import {birdCalls} from './birdCalls.js';

// One simulation per walk. A single set of poses serves the camera, its
// reflection and the listener, even when the lake mirror is refreshed first.
export const walkSeed=Math.floor(Math.random()*4294967296);
export function createBirds(seed=walkSeed,software=false) {
  const mammals=createMammals(seed,software);
  const stock=createHusbandry(software);
  const garden=gardenBirds(seed),lake=createWaterfowl(seed),sky=createFlights(seed),sound=birdCalls();
  const visible=[],detail=[],box={},batch={count:0,version:0,swimmers:0,update,paint};
  function add(a,lod) {
    const i=batch.count++;
    visible[i]=a;detail[i]=lod;
  }
  let birdCount=0,next=0,day,paused,eye,test,zoom,delay;
  function collect(b) {
    sound.offer(b);
    const d2=((b.x-eye.x)**2+(b.y-eye.y)**2+(b.z-eye.z)**2)*zoom;
    const big=b.kind==='swan'||b.kind==='wild'||b.kind==='goose'||b.kind==='grey';
    const far=big?370:b.large?540:b.kind==='rook'||b.kind==='jackdaw'?285:165;
    if(d2>far*far && eye.followBirds!==b.kind) return;
    const r=big||b.large?1.8:1;
    box.l=b.x-r;box.r=b.x+r;box.n=b.z-r;box.f=b.z+r;box.b=b.y-r;box.t=b.y+r;
    if(!test(box)) return;
    const d=d2/(big||b.large?2:1);
    const lod=d<196 && (!software || d<49)?0:d<(software?900:2500)?1:2;
    add(b,lod);
    if(b.swim && !paused && lod<2) batch.swimmers++;
    delay=Math.min(delay,b.flight>.01?33:b.swim || big?(lod===2?110:50):180);
  }
  function update(camera,seconds,minutes,weather,still,outdoors,now) {
    const previous=batch.count;
    seconds=camera.birdTime??seconds;
    if(!outdoors) {
      sound.stop();next=0;batch.count=batch.swimmers=0;
      if(previous) batch.version++;
      return !!previous;
    }
    const moved=eye && (camera.x-eye.x)**2+(camera.z-eye.z)**2+(camera.y-eye.y)**2>4;
    if(now<next && camera.detailed===eye.detailed && (!camera.followBirds || still) && eye.followBirds===camera.followBirds && day===weather.day && still===paused && !moved &&
        Math.abs(camera.yaw-eye.yaw)+Math.abs(camera.pitch-eye.pitch)<(camera.scope?camera.fov*.0015:.09) &&
        eye.fov===camera.fov && eye.birdCalls===camera.birdCalls) return false;
    eye??={};
    const {x,y,z,yaw,pitch,fov,birdCalls,followBirds}=camera;
    Object.assign(eye,{detailed:camera.detailed,x,y,z,yaw,pitch,fov,birdCalls,followBirds});
    test=outdoors;day=weather.day;paused=still;
    zoom=camera.scope?((camera.fov??10)/57)**2:1;
    batch.count=batch.swimmers=0;
    delay=160;
    sound.begin(camera,minutes);
    lake(seconds,camera,minutes,weather,still,collect);
    sky(seconds,camera,minutes,weather,still,collect);
    garden(seconds,camera,minutes,weather,still,collect);
    sound.end(minutes);
    birdCount=batch.count;
    delay=Math.min(delay,mammals(camera,seconds,minutes,still,test,zoom,add,day));
    delay=Math.min(delay,stock(camera,seconds,minutes,weather,still,test,zoom,add));
    next=now+(still?500:Math.max(software?100:0,delay));
    if(!previous && !batch.count) return false;
    batch.version++;
    return !still || previous!==batch.count;
  }
  function paint(triangle,wake) {
    for(let i=0;i<batch.count;i++) {
      const b=visible[i];
      if(b.husbandry) drawHusbandry(triangle,b,detail[i]);
      else if(i>=birdCount) drawMammal(triangle,b,detail[i]);
      else paintBird(b,detail[i],triangle);
      if(wake && b.swim && !paused && detail[i]<2) wake(b);
    }
  }
  return batch;
}
