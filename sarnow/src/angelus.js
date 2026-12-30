import {latin} from './churchPlan.js';
import {bellU,bellV,bellAudio,toll} from './belfry.js';

// Real seconds from the first pull. At the two fastest rates only 24
// or 6 seconds separate the morning and midday calls.
const prayers=[0,2.6,5.2, 12,14.6,17.2, 24,26.6,29.2];
const full=[...prayers, ...Array.from({length:9},(_,i)=>36+i*1.65)];
const brief=[0,1.6,3.2, 6,7.6,9.2, 12,13.6,15.2, 18,19.6,21.2];
const fast=[0,1.6,3.2];

// The high partials carry less well across the park and through masonry.
// A little of the reflected sound reaches both ears even directly abeam.
function soundPath(audio,camera) {
  const filter=audio.createBiquadFilter(),volume=audio.createGain();
  const pan=audio.createStereoPanner?.();
  filter.type='lowpass';
  filter.Q.value=-3;
  filter.connect(volume);
  if(pan) volume.connect(pan).connect(audio.destination);
  else volume.connect(audio.destination);
  function follow() {
    const {x,z,yaw,service,inPalace,inSee,inChurch,belfry}=camera;
    const dx=latin.x+bellV-x,dz=latin.z-bellU-z;
    const distance=Math.hypot(dx,dz);
    const inside=!belfry && (service || inPalace || inSee || inChurch);
    const level=1/Math.sqrt(1+(distance/260)**2);
    const now=audio.currentTime;
    volume.gain.setTargetAtTime(level*(inside?.48:1),now,.05);
    filter.frequency.setTargetAtTime((inside?700:4400)*Math.sqrt(level),now,.05);
    pan?.pan.setTargetAtTime(.74*(dx*Math.cos(yaw)+dz*Math.sin(yaw))/Math.max(3,distance),now,.05);
  }
  return {filter,follow,close:()=>filter.disconnect()};
}

export function createAngelus(camera) {
  let audio,path,sequence,start,index,nextFollow;
  // Safari needs a user gesture to allow sound. Never queue missed
  // strokes behind the browser's autoplay gate.
  function unlock() {
    if(audio?.state==='running') return;
    const next=bellAudio();
    if(audio!==next) {
      path?.close();
      path=null;
      nextFollow=0;
      audio=next;
    }
  }
  for(const event of ['pointerdown','keydown','touchend'])
    window.addEventListener(event,unlock,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});

  function stop() {
    sequence=null;
    path?.close();
    path=null;
  }
  function ring(speed=60) {
    if(document.hidden) return;
    stop();
    sequence=speed>=3600?fast:speed>=900?brief:full;
    start=performance.now();
    index=nextFollow=0;
    update();
  }
  function update() {
    if(!sequence) return;
    const elapsed=(performance.now()-start)/1000;
    if(elapsed>sequence.at(-1)+9.3) return stop();
    if(elapsed>=nextFollow && audio?.state==='running') {
      path??=soundPath(audio,camera);
      path.follow();
      nextFollow=elapsed+.08;
    }
    if(elapsed>=sequence[index]) {
      // A slow frame must not replay several strokes in a rush.
      do {index++;} while(elapsed>=sequence[index]);
      toll(audio?.state==='running'?path.filter:null);
    }
  }
  return {ring,update,stop,get audio(){return audio;}};
}
