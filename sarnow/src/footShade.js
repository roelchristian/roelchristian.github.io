// World-locked 12.5 cm texels. The centre changes in whole eight-metre
// increments, leaving the inner twenty metres undisturbed during a walk.
import {trees} from './estate.js';
import {buildings,villageLots,walls} from './grounds.js';

export function footShade() {
  const data=new Uint8Array(512*512), cells=new Map();
  let eyeX,eyeZ,left=Infinity,top=Infinity,indexed=0;
  function add(x,z,w,d,angle=0,round=false,falloff=1.15,strength=1) {
    const c=Math.cos(angle),s=Math.sin(angle);
    const rx=Math.abs(w*c)+Math.abs(d*s)+falloff,rz=Math.abs(w*s)+Math.abs(d*c)+falloff;
    const item={x,z,w,d,c,s,rx,rz,round,falloff,strength};
    // Index by possible tile centres. Each stamp is visited once per rebuild.
    for(let i=Math.floor((x-rx-32)/32);i<=Math.floor((x+rx+32)/32);i++)
      for(let j=Math.floor((z-rz-32)/32);j<=Math.floor((z+rz+32)/32);j++){
        const key=i*65536+j;
        if(!cells.has(key)) cells.set(key,[]);
        cells.get(key).push(item);
      }
  }
  for(const [x,z,w,d,a] of villageLots) add(x,z,w*.5,d*.5,a,w===d && w<4);
  for(const [,x,z,w,d] of buildings) add(x,z,w*.5,d*.5);
  for(const [x,z,u,v] of walls)
    add((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z)/2,.14,Math.atan2(v-z,u-x),false,.68,.78);
  add(0,-11,28,11);
  add(0,-11,10,13.5);
  for(const x of [-35,35]) add(x,-22,7,24);
  function update(x,z) {
    eyeX=x;eyeZ=z;
    const cx=Math.round(x/8)*8,cz=Math.round(z/8)*8;
    if(left===cx-32 && top===cz-32 && indexed===trees.length) return false;
    while(indexed<trees.length){
      const [u,v,r,tub]=trees[indexed++];
      if(tub || r>1) continue;
      const radius=Math.max(.07,r-.37);
      add(u,v,radius,radius,0,true,.54+radius*1.42);
    }
    left=cx-32;top=cz-32;data.fill(0);
    for(const o of cells.get(Math.floor(cx/32)*65536+Math.floor(cz/32))??[]){
      const u=o.x-left,v=o.z-top;
      const endX=Math.min(512,Math.ceil((u+o.rx)*8)),endZ=Math.min(512,Math.ceil((v+o.rz)*8));
      const startX=Math.max(0,Math.floor((u-o.rx)*8));
      for(let j=Math.max(0,Math.floor((v-o.rz)*8));j<endZ;j++){
        const dz=(j+.5)/8-v;
        for(let i=startX;i<endX;i++){
          const dx=(i+.5)/8-u;
          const a=Math.max(0,Math.abs(dx*o.c+dz*o.s)-o.w);
          const b=Math.max(0,Math.abs(dz*o.c-dx*o.s)-o.d);
          const distance=o.round?Math.max(0,Math.sqrt(dx*dx+dz*dz)-o.w):Math.sqrt(a*a+b*b);
          const t=Math.max(0,1-distance/o.falloff),k=j*512+i;
          data[k]=Math.max(data[k],255*o.strength*t*t*(.48+.52*t*t));
        }
      }
    }
    return true;
  }
  function sample(x,z){
    const u=(x-left)*8-.5,v=(z-top)*8-.5;
    if(u<0 || u>=511 || v<0 || v>=511) return 0;
    const i=u|0,j=v|0,k=i+512*j,f=u-i,g=v-j;
    const a=data[k]*(1-f)+data[k+1]*f,b=data[k+512]*(1-f)+data[k+513]*f;
    const dx=x-eyeX,dz=z-eyeZ;
    const t=Math.max(0,Math.min(1,(729-dx*dx-dz*dz)/329));
    const fade=t*t*(3-2*t);
    return (a+(b-a)*g)*fade/255;
  }
  return {update,sample,data,get left(){return left;},get top(){return top;}};
}
