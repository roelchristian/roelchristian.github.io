import {bellAudio} from './belfry.js';

// Share the church clock's audio context. No network or sound work until
// the first gesture, and only fetch a species when it is within earshot.
const voices={hen:'mallard',wild:'geese',goose:'geese',grey:'geese',blackbird:'blackbird',crow:'crow'};
const reach={mallard:100,geese:205,blackbird:74,crow:135};
export function birdCalls() {
  let audio,current,next=0,source,choice,score,last;
  const buffers=new Map();
  function unlock(){
    audio=bellAudio();
    if(audio) for(const e of gestures) window.removeEventListener(e,unlock,true);
  }
  const gestures=['pointerdown','keydown','touchend'];
  function stop() {
    if(current) {
      current.voice.stop();
      current=null;
    }
  }
  if(typeof window!=='undefined') {
    for(const e of gestures) window.addEventListener(e,unlock,{capture:true,passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden) stop();});
  }
  function begin(camera,minute) {
    source=null;
    const muted=camera.birdCalls===false || camera.service || camera.inChurch || camera.inSee ||
      camera.inPalace || minute<255 || minute>1275;
    if(muted || audio?.state!=='running' || document.hidden) {stop();return;}
    if(current) follow(camera);
    if(audio.currentTime<next) return;
    source=camera;
    choice=null;
    score=0;
  }
  function offer(b) {
    if(!source) return;
    const name=voices[b.kind];
    if(!name || b.preen>.3 || b.dip>.3) return;
    const d=Math.hypot(b.x-source.x,b.y-source.y,b.z-source.z)/reach[name];
    if(d>=1) return;
    const weight=(1-d)*(.4+Math.random())*(name===last?.54:1);
    if(weight>score) {score=weight;choice=b;}
  }
  function follow(c) {
    const {bird,volume,pan,name}=current;
    const x=bird.x-c.x,z=bird.z-c.z,d=Math.hypot(x,bird.y-c.y,z);
    const level=Math.max(0,1-d/reach[name])**2;
    volume.gain.setTargetAtTime(.34*level,audio.currentTime,.07);
    pan?.pan.setTargetAtTime(.75*(x*Math.cos(c.yaw)+z*Math.sin(c.yaw))/Math.max(d,1),audio.currentTime,.06);
  }
  function end(minutes) {
    if(!source) return;
    const now=audio.currentTime;
    next=now+1;
    if(!choice) return;
    const name=voices[choice.kind],clip=buffers.get(name);
    if(!buffers.has(name)) {
      buffers.set(name,null);
      fetch(new URL('../calls/'+name+'.mp3',import.meta.url)).then(r=>r.arrayBuffer())
        .then(bytes=>audio.decodeAudioData(bytes)).then(buf=>buffers.set(name,buf)).catch(()=>{});
      return;
    }
    if(!clip) return;
    const voice=audio.createBufferSource(),volume=audio.createGain(),pan=audio.createStereoPanner?.();
    voice.buffer=clip;
    voice.playbackRate.value=.91+.18*Math.random();
    volume.gain.value=0;
    voice.connect(volume);
    if(pan) volume.connect(pan).connect(audio.destination);
    else volume.connect(audio.destination);
    voice.onended=()=>{
      voice.disconnect();volume.disconnect();pan?.disconnect();
      if(current?.voice===voice) current=null;
    };
    current={bird:choice,voice,volume,pan,name};
    follow(source);
    const offset=name==='mallard' && Math.random()<.5?1.16:0;
    voice.start(now,offset);
    last=name;
    next=now+(minutes<485?6:11)*(1+1.5*Math.random());
  }
  return {begin,offer,end,stop};
}
