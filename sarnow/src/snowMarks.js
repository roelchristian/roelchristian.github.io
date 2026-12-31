import {snowGaits} from './snowGaits.js';

// A 20 m square, aligned to world texels. Keep a bounded trail behind
// the window so a turn or a short retracing of the route restores it.
const size=512,scale=size/20,capacity=4096,fields=9;
const clamp=v=>Math.min(1,Math.max(0,v));
export function snowMarks() {
  let history,data,dateEdits=0,count=0,head=0,fall=0,loss=0,lastFall=0,lastLoss=0;
  let left=NaN,top=NaN,dirty=false,revision=0,loX,loZ,hiX,hiZ;
  let changed=false;
  function uploaded(){loX=loZ=size;hiX=hiZ=0;}
  uploaded();
  function paint(i) {
    const x=(history[i]-left)*scale,z=(history[i+1]-top)*scale;
    const half=history[i+2],side=history[i+3],sn=history[i+4],cs=history[i+5];
    const kind=history[i+6];
    const fade=1-(fall-history[i+7])/(kind===0?.22:kind===1?.16:.115)
      -(loss-history[i+8])/.22;
    if(fade<=0) return;
    const rx=Math.abs(sn)*half+Math.abs(cs)*side+1;
    const rz=Math.abs(cs)*half+Math.abs(sn)*side+1;
    const a=Math.max(0,Math.floor(x-rx)),b=Math.min(size,Math.ceil(x+rx));
    const c=Math.max(0,Math.floor(z-rz)),d=Math.min(size,Math.ceil(z+rz));
    if(a>=b || c>=d) return;
    changed=true;
    const strength=255*clamp(fade);
    for(let row=c;row<d;row++) for(let col=a;col<b;col++){
      const dx=col+.5-x,dz=row+.5-z;
      const u=dx*cs+dz*sn,v=dx*sn-dz*cs;
      let depth;
      if(kind===0) {
        // Narrow iron tyre. Overlap successive chords by half a texel.
        depth=clamp(side+.52-Math.abs(u))*clamp(half+1-Math.abs(v));
      } else if(kind===1) {
        // Rounded toe, open shoe at the heel, compressed sole inside.
        const r=(u/side)**2+(v/half)**2;
        depth=clamp((1.22-r)*1.9)*(.44+.56*clamp(3*r));
        if(v<0) depth*=clamp(Math.abs(u)/side*2+1+v/half*1.6);
      } else {
        // Separate heel and forepart, with the arch relieved on the inside.
        const along=v/half,across=u/side*(kind===2?1:-1);
        const toe=(across+.07)**2+((along-.39)/.64)**2;
        const heel=(across/.82)**2+((along+.69)/.34)**2;
        depth=Math.max(clamp((1.28-toe)*1.25),clamp((1.27-heel)*1.35),
          .42*clamp(1.1-Math.abs(across+.32)*1.6-Math.abs(along+.23)));
      }
      const k=row*size+col;
      data[k]=Math.max(data[k],Math.round(depth*strength));
    }
    loX=Math.min(loX,a);loZ=Math.min(loZ,c);hiX=Math.max(hiX,b);hiZ=Math.max(hiZ,d);
  }
  function stamp(kind,x,z,yaw,length,width) {
    if(!data) {
      data=new Uint8Array(size*size);
      history=new Float64Array(capacity*fields);
    }
    const i=head*fields;
    if(count===capacity) {
      // An evicted mark inside the window must not survive in the raster.
      if(Math.abs(history[i]-left-10)<11 && Math.abs(history[i+1]-top-10)<11) dirty=true;
    } else count++;
    head=(head+1)%capacity;
    history[i]=x;history[i+1]=z;history[i+2]=length*scale*.5;history[i+3]=width*scale*.5;
    history[i+4]=Math.sin(yaw);history[i+5]=Math.cos(yaw);
    history[i+6]=kind==='wheel'?0:kind==='hoof'?1:kind==='left'?2:3;
    history[i+7]=fall;history[i+8]=loss;
    if(!dirty) paint(i);
  }
  const gait=snowGaits(stamp);
  function update(camera,w,enabled,dt,edits=0) {
    const f=w.snowFall||0,l=w.snowLoss||0;
    if(w.cycle[3]<.025 || f<fall || l<loss || dateEdits!==edits) {
      dateEdits=edits;
      count=head=0;dirty=true;
      gait(camera,false,dt);
    }
    fall=f;loss=l;
    if(w.cycle[3]<.025) return;
    changed=false;
    if(!Number.isFinite(left) || Math.abs(camera.x-left-10)>3.75 || Math.abs(camera.z-top-10)>3.75) {
      left=Math.round(camera.x/2.5)*2.5-10;
      top=Math.round(camera.z/2.5)*2.5-10;
      dirty=true;
    }
    if(fall-lastFall+loss-lastLoss>=.003) dirty=true;
    gait(camera,enabled,dt);
    if(!count) return;
    if(dirty) {
      lastFall=fall;lastLoss=loss;
      data.fill(0);
      for(let j=0;j<count;j++) paint(j*fields);
      loX=loZ=0;hiX=hiZ=size;dirty=false;changed=true;
      const newest=((head+capacity-1)%capacity)*fields;
      if(fall-history[newest+7]+loss-history[newest+8]>=.22) count=head=0;
    }
    if(changed) revision++;
  }
  function sample(x,z) {
    if(!count) return 0;
    const u=(x-left)*scale-.5,v=(z-top)*scale-.5;
    if(u<0 || v<0 || u>=511 || v>=511) return 0;
    const a=u|0,b=v|0,i=a+size*b,fx=u-a,fz=v-b;
    const edge=clamp(Math.min(u,v,511-u,511-v)/32);
    return edge*((data[i]*(1-fx)+data[i+1]*fx)*(1-fz)+
      (data[i+size]*(1-fx)+data[i+size+1]*fx)*fz)/255;
  }
  return {update,sample,uploaded,get active(){return count>0;},get revision(){return revision;},
    get left(){return left;},get top(){return top;},get data(){return data;},
    get x(){return loX;},get z(){return loZ;},get width(){return hiX-loX;},get height(){return hiZ-loZ;}};
}
