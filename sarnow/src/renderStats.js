import {t} from './i18n.js';
// Count work submitted to WebGL, including instances and all offscreen
// passes. One multi-draw is one API call, with several index ranges.
// Keep the native context untouched and never read pixels or wait on it.
export function drawCommands(gl,multi,meter) {
  return {
    drawArrays(mode,first,count) {
      if(meter?.enabled) meter.count(count);
      gl.drawArrays(mode,first,count);
    },
    drawArraysInstanced(mode,first,count,instances) {
      if(meter?.enabled) meter.count(count*instances);
      gl.drawArraysInstanced(mode,first,count,instances);
    },
    drawElements(mode,count,type,offset) {
      if(meter?.enabled) meter.count(count);
      gl.drawElements(mode,count,type,offset);
    },
    arrays:multi?.multiDrawArraysWEBGL && ((mode,first,counts,n)=>{
      if(meter?.enabled) {
        let total=0;
        for(let i=0;i<n;i++) total+=counts[i];
        meter.count(total);
      }
      multi.multiDrawArraysWEBGL(mode,first,0,counts,0,n);
    }),
    indexed(mode,counts,type,offsets,n) {
      if(meter?.enabled) {
        let total=0;
        for(let i=0;i<n;i++) total+=counts[i];
        meter.count(total);
      }
      multi.multiDrawElementsWEBGL(mode,counts,0,type,offsets,0,n);
    }
  };
}

const compact=n=>n>=1e6?(n/1e6).toFixed(2)+'M':n>=10000?Math.round(n/1000)+'k':String(Math.round(n));
const ms=n=>n.toFixed(n<100?1:0);

// The previous frame's existing GPU fence is polled once per animation
// tick. Sample only completed renders, never idle ticks or skipped frames.
export function renderStats(panel) {
  const [rate,peak,geometry,size]=panel.children;
  let enabled=false,waiting=false,calls=0,vertices=0;
  let start,last,painted,dimensions;
  const samples=[];
  function reset() {
    waiting=false;
    start=last=undefined;
    painted=-Infinity;
    samples.length=calls=vertices=0;
    rate.textContent=t('— FPS');
    peak.textContent=t('Peak — ms');
    geometry.textContent=t('— calls · — triangles');
    size.textContent=t('Measuring…');
  }
  function paint(now) {
    if(now-painted<250) return;
    painted=now;
    // Keep the interval crossing the one-second boundary for slow GPUs.
    while(samples.length>1 && samples[0].end<=now-1000) samples.shift();
    const n=samples.length;
    if(!n && !waiting) return;
    let longest=waiting?now-start:0,draws=0,tris=0;
    for(const sample of samples) {
      longest=Math.max(longest,sample.end-sample.start);
      draws+=sample.calls;
      tris+=sample.triangles;
    }
    const idle=!waiting && now-last>650;
    const until=waiting && now-start>250?now:last;
    const fps=n?1000*n/Math.max(1,until-samples[0].start):0;
    rate.textContent=t(idle?'Idle':!n?'— FPS':fps.toFixed(fps<10?1:0)+' FPS');
    peak.textContent=t(idle?'Peak — ms':'Peak '+ms(longest)+' ms');
    if(n) geometry.textContent=t(compact(draws/n)+' calls · '+compact(tris/n)+' triangles');
    size.textContent=dimensions;
  }
  reset();
  return {
    get enabled(){return enabled;},
    get needsFrame(){return enabled && !waiting && !samples.length;},
    toggle(value) {
      if(enabled===value) return;
      enabled=value;
      panel.hidden=!enabled;
      reset();
    },
    reset,
    count(count) {calls++;vertices+=count;},
    submitted(now,width,height,scale) {
      // A deliberate pause between draws is not a hitch on resuming.
      if(last===undefined || now-last>250) {
        samples.length=0;
        start=now;
      } else start=last;
      dimensions=width+' × '+height+' · '+Math.round(scale*100)+'%';
      waiting=true;
    },
    poll(now,busy) {
      if(waiting && !busy) {
        samples.push({start,end:now,calls,triangles:vertices/3});
        last=now;
        waiting=false;
        calls=vertices=0;
      }
      paint(now);
    }
  };
}
