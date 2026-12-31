import {inscription} from './lettering.js';
import {surface} from './mesh.js';

const titles=['MUSICALIA','CHOPIN','SCHUBERT','PETERS · LEIPZIG','ARTARIA · WIEN',
  'BREITKOPF & HÄRTEL','GEBETHNER I WOLFF','MONIUSZKO',
  'SONATY','PIEŚNI','WALCE','ETIUDY','DUETY','MARSZE'];

// The same outlines work on the horizontal wrappers and the vertical slips.
// Work in the plane of the paper so the type follows a canted portfolio.
export function musicLabel(index,a,b,c,d) {
  const title=titles[index],width=9*title.length;
  const height=Math.min(.67, .88*distance(a,b)/distance(a,d)/title.length);
  function distance(p,q) { return Math.hypot(...p.map((v,i)=>v-q[i])); }
  surface(0,3);
  inscription(title,(x,y)=>{
    const u=.5+.9*x/width, v=.5+height*(y/9-.5);
    return a.map((s,i)=>(1-v)*(s+(b[i]-s)*u)+v*(d[i]+(c[i]-d[i])*u));
  },0x39251b,width,true);
}

export function makerMark(p) {
  surface(0,3);
  inscription('CONRAD GRAF',(x,y)=>p(.002*x,.953,.838+y*.0019),0xecd292,102,true);
  inscription('WIEN',(x,y)=>p(.00145*x,.953,.822+y*.00124),0xe4bd79,42,true);
}
