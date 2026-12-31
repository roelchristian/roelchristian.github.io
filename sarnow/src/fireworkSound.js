import {randomStream} from './mesh.js';
import {fireworkShells} from './fireworks.js';

// A sharp pressure front, a low rolling report, then scattered returns
// from the far bank. Reuse two short noise buffers for the entire display.
function reportBuffer(audio,willow) {
  const rate=24000,buffer=audio.createBuffer(1,rate*2,rate);
  const samples=buffer.getChannelData(0),random=randomStream(willow?617:190);
  let bass=0,body=0,air=0;
  for(let i=0;i<samples.length;i++) {
    const t=i/rate,noise=random()*2-1;
    air+=.25*(noise-air);
    body+=.048*(air-body);
    bass+=.023*(body-bass);
    const crack=(noise-air)*.43*Math.exp(-56*t)+air*.76*Math.exp(-17*t);
    const boom=(body-bass)*2.5*Math.exp(-5*t)+bass*1.85*Math.exp(-3.4*t);
    samples[i]=(crack+boom)*Math.min(i/18,1);
  }
  for(const [delay,gain] of [[.134,.21],[.323,.135],[.487,.08]]) {
    let echo=0;
    for(let i=Math.round(delay*rate),j=0;i<samples.length;i++,j++) {
      echo+=.12*(samples[j]-echo);
      samples[i]+=gain*echo;
    }
  }
  if(willow) for(let j=0;j<35;j++) {
    const start=Math.floor((.19+random()**2*.96)*rate),level=.03+random()*.11;
    for(let i=0;i<800;i++) samples[start+i]+=level*(random()*2-1)*Math.exp(-i/107);
  }
  return buffer;
}

export function reportPath(shell,listener) {
  const dx=shell.x-listener.x,dy=shell.h-listener.y,dz=shell.z-listener.z;
  const distance=Math.hypot(dx,dy,dz);
  const inside=listener.service || listener.inPalace || listener.inSee || listener.inChurch && !listener.belfry;
  const level=1/Math.sqrt(1+(distance/335)**2);
  return {
    delay:distance/343,
    volume:(inside ? .20 : .54)*level,
    cutoff:(inside?1050:8900)*level,
    pan:.85*(dx*Math.cos(listener.yaw)+dz*Math.sin(listener.yaw))/Math.max(1,distance)
  };
}

export function createFireworkSound() {
  const active=new Set(),buffers=new Map();
  let index=0;
  function stop(offset=0) {
    for(const source of active) source.stop();
    active.clear();
    index=0;
    if(offset>0) {
      const shells=fireworkShells();
      while(index<shells.length && shells[index].burst<offset) index++;
    }
  }
  function update(time,listener,audio) {
    if(!listener || audio?.state!=='running') return;
    const shells=fireworkShells();
    while(index<shells.length && shells[index].burst<=time) {
      const shell=shells[index++];
      const {delay,volume,cutoff,pan}=reportPath(shell,listener);
      // Schedule on the audio clock so a slow frame does not quantise
      // the distance delay. Never replay missed reports on unlocking.
      const remaining=delay-(time-shell.burst);
      if(remaining<-.12) continue;
      const start=audio.currentTime+Math.max(0,remaining);
      const source=audio.createBufferSource(),filter=audio.createBiquadFilter();
      const gain=audio.createGain(),panner=audio.createStereoPanner?.();
      if(!buffers.has(shell.willow)) buffers.set(shell.willow,reportBuffer(audio,shell.willow));
      source.buffer=buffers.get(shell.willow);
      source.playbackRate.value=1.03-.0019*(shell.h-90)+.04*Math.sin(index*4);
      filter.type='lowpass';
      filter.frequency.value=cutoff;
      filter.Q.value=-3;
      // The small charges answer the main report with lighter, higher cracks.
      if(shell.parent) source.playbackRate.value*=1.68;
      gain.gain.value=volume*(shell.parent?.23:1)/Math.sqrt(1+.18*active.size);
      source.connect(filter).connect(gain);
      if(panner) {
        panner.pan.value=pan;
        gain.connect(panner).connect(audio.destination);
      } else gain.connect(audio.destination);
      active.add(source);
      source.onended=()=>{active.delete(source);source.disconnect();};
      source.start(start);
    }
  }
  return {update,stop};
}
