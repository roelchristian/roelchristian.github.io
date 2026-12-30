import {BELWEDER,bridleway,hillFootpath} from './hillPlan.js';

const {x,z,yaw}=BELWEDER;
const [a,b]=bridleway[0],[u,v]=bridleway[2];
const d=Math.hypot(u-a,v-b);
const [fx,fz,dx,dz]=along(hillFootpath,5);
// Stand clear of the cart road so that road-following takes the uphill fork.
export const hillViews=[
  {label:'Belweder',slug:'belweder',aliases:'hill summit Aussichtspunkt Aussichtsplatz panorama observatory viewpoint obelisk telescope brass 480',
    x:x+.58*Math.sin(yaw),z:z-.58*Math.cos(yaw),yaw,pitch:-.128},
  {label:'Bridleway',slug:'bridleway',aliases:'hill ascent ride climb trail',
    x:a+6*(u-a)/d,z:b+6*(v-b)/d,yaw:Math.atan2(u-a,b-v),pitch:.045},
  {label:'Hill footpath',slug:'footpath',aliases:'walk climb steps',
    x:fx,z:fz,yaw:Math.atan2(dx,-dz),pitch:.035}
];
export const hillRoads=[[bridleway,3.4],[hillFootpath,1.45]];

// The valley-wide road sheet is too coarse for a narrow woodland path.
// Use the spare channel of the forest mask with an independent local scale.
export const hillSheet={x:670,z:-126,span:800};
export function hillMask(size,forest) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d'),k=size/hillSheet.span;
  g.setTransform(k,0,0,k,size/2-hillSheet.x*k,size/2-hillSheet.z*k);
  g.lineCap=g.lineJoin='round';
  for(const [points,width] of hillRoads) {
    g.lineWidth=width;
    g.beginPath();
    for(const p of points) g.lineTo(...p);
    g.stroke();
  }
  // The two tracks open onto one gravel turning place behind the stonework.
  g.beginPath();
  g.ellipse(x-7.5*Math.sin(yaw),z+7.5*Math.cos(yaw),6.6,4.7,yaw+Math.PI/2,0,2*Math.PI);
  g.fill();
  const pixels=g.getImageData(0,0,size,size).data;
  canvas.width=0;
  const mask=new Uint8Array(size*size*(forest?2:1));
  for(let i=0;i<size*size;i++) {
    if(forest) mask[2*i]=forest[i];
    mask[forest?2*i+1:i]=pixels[i*4+3];
  }
  return mask;
}

// Short flights have level treads and one oak rail on the downhill side.
// The same stations locate the masonry, its walking plane and the rail.
export function along(line,d) {
  for(let i=1;i<line.length;i++) {
    const [a,b]=line[i-1],[x,z]=line[i],span=Math.hypot(x-a,z-b);
    if(d<=span || i===line.length-1) {
      const c=(x-a)/span,s=(z-b)/span;
      return [a+c*d,b+s*d,c,s];
    }
    d-=span;
  }
}
export const flights=[[113,23,1],[161,27,-1],[179,17,-1],[226,24,1]].map(([start,n,side])=>{
  const treads=Array.from({length:n},(_,i)=>along(hillFootpath,start+i*.49));
  const [x,z]=treads[n>>1];
  return {x,z,side,treads};
});
export function stairSurface(x,z,terrain) {
  if(x<480 || x>650 || z< -300 || z> -245) return;
  for(const f of flights) {
    if(Math.abs(x-f.x)>9 || Math.abs(z-f.z)>9) continue;
    for(const [u,v,c,s] of f.treads) {
      const dx=x-u,dz=z-v;
      if(Math.abs(dx*c+dz*s)<.252 && Math.abs(dz*c-dx*s)<.77)
        return terrain(u+.245*c,v+.245*s)+.017;
    }
  }
}
export const railLines=[];
for(const {treads,side} of flights) {
  let end;
  for(let i=0;i<treads.length;i++) {
    if(i%3 && i!==treads.length-1) continue;
    const [x,z,c,s]=treads[i],p=[x-side*.92*s,z+side*.92*c];
    if(end) railLines.push([...end,...p]);
    end=p;
  }
}
