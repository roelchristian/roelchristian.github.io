import {randomStream,TAU} from './mesh.js';

// The first pressure front has a little treble. Later arrivals from
// successive stretches of the channel merge into a low rolling rumble.
function rumble(audio) {
  const rate=12000,buffer=audio.createBuffer(1,5*rate,rate);
  const data=buffer.getChannelData(0),random=randomStream(1863);
  let air=0,body=0,bass=0,low=0,crack=1,roll=0;
  let next=0;
  for(let i=0;i<data.length;i++) {
    const t=i/rate;
    if(i===next) {
      roll+=i===0?1:(.21+.68*random())*Math.exp(-.56*t);
      next+=Math.round(rate*(.08+.47*random()));
    }
    const noise=random()*2-1;
    air+=.48*(noise-air);
    body+=.12*(air-body);
    bass+=.047*(body-bass);
    low+=.014*(bass-low);
    const front=.29*(air-body)*crack;
    data[i]=(front+roll*(1.48*(bass-low)+.47*(body-bass)))*
      Math.min(1,i/150,(data.length-i-1)/5400);
    crack*=.9983;
    roll*=.99986;
  }
  return buffer;
}

// Keep following the listener during the delay and the roll itself.
// Stepping through a door before the sound arrives muffles the report.
function follow(voice,ear) {
  const {strike,filter,gain,pan,audio}=voice;
  const dx=strike.x-ear.x,dz=strike.z-ear.z;
  const distance=Math.hypot(dx,strike.y-ear.y,dz);
  const level=1/Math.sqrt(1+(distance/900)**2);
  const inside=ear.service || ear.inPalace || ear.inSee || ear.inChurch && !ear.belfry;
  const t=audio.currentTime;
  gain.gain.setTargetAtTime(strike.strength*level*(inside?.33:.85),t,.06);
  filter.frequency.setTargetAtTime((inside?340:2600)*level,t,.06);
  pan?.pan.setTargetAtTime(.59*(dx*Math.cos(ear.yaw)+dz*Math.sin(ear.yaw))/Math.max(1,distance),t,.06);
  voice.next=t+.09;
  return distance/343;
}

// Like the Angelus, an individual discharge runs in real seconds. Pausing
// the estate clock holds a storm in place without speeding up the sound.
export function createThunder(seed) {
  const random=randomStream(seed^0x943ba15);
  let buffer,seek,due,strike,voice;
  function resetTimer() {
    if(voice) voice.source.stop();
    voice=due=strike=undefined;
  }
  function play(audio,ear) {
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter();
    const gain=audio.createGain(),pan=audio.createStereoPanner?.();
    source.buffer=buffer??=rumble(audio);
    source.playbackRate.value=.88+.24*strike.strength;
    filter.type='lowpass';
    filter.Q.value=-3;
    source.connect(filter).connect(gain);
    if(pan) gain.connect(pan).connect(audio.destination);
    else gain.connect(audio.destination);
    source.onended=()=>{
      source.disconnect(); filter.disconnect(); gain.disconnect(); pan?.disconnect();
      if(voice?.source===source) voice=undefined;
    };
    voice={strike,source,filter,gain,pan,audio};
    const delay=follow(voice,ear);
    source.start(audio.currentTime+delay);
  }
  function update(now,ear,audio,seeks,storm,still) {
    const active=storm>.16;
    if(seeks!==seek || !active) {
      if(due!=null) resetTimer();
      seek=seeks;
      if(!active) return null;
    }
    if(voice) {
      if(audio!==voice.audio || audio.state!=='running') {
        voice.source.stop();
        voice=undefined;
      } else if(audio.currentTime>=voice.next) follow(voice,ear);
    }
    due??=now+1300+random()*2100;
    if(now>=due) {
      const angle=TAU*random(),range=450+1550*random();
      strike={x:ear.x+range*Math.cos(angle),y:ear.y+360+350*random(),
        z:ear.z+range*Math.sin(angle),strength:storm*(.68+.32*random()),start:now};
      // The furthest report and its echo die out before the next flash.
      due=now+12500+(1-storm)*16500+random()*12800;
      if(audio?.state==='running') play(audio,ear);
    }
    if(!strike || still) return null;
    const age=now-strike.start;
    if(age>=850) return null;
    // One broad pulse, without a rapid train of return flashes.
    const power=strike.strength*Math.min(1,.45+age/105)*Math.exp(-Math.max(0,age-60)/185);
    return {x:strike.x,y:strike.y,z:strike.z,power};
  }
  return {update,resetTimer};
}
