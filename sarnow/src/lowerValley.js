import {townDetail,hasTownDetail} from './drohobycz.js';
import {stationDetail} from './station.js';
import {liszniaDetail} from './lisznia.js';
import {localMesh,box,hip,ring,surface,tri,tint,randomStream,windSurface} from './mesh.js';
import {inscription} from './lettering.js';
import {sheaves,drying} from './harvestSeason.js';
import {terrain} from './estate.js';
import {estateTree} from './estateTrees.js';
import {farms,markers,groves} from './lowerPlan.js';
import {roadX,riverX,halfChannel,monasteryLevel} from './regionPlan.js';
import {buildMonastery} from './monastery.js';

export function buildLowerValley(){
  for(const [x,z,w,d,barn] of farms){
    const y=terrain(x,z),h=barn?3.8:2.8;
    surface(16);
    box(x,y-2,z,w,2.34,d,0x867860);
    surface(barn?25:30);
    box(x,y+.32,z,w,h-.32,d,barn?0x735439:0xe0cfaa);
    surface(25);
    hip(x,y+h,z,w+1.4,d+1.55,3.67,.21,d-4,barn?0x655343:0x87704c);
    for(const s of [-1,1]){
      const u=x+s*w/2;
      box(u,y+.33,z,.12,h-.33,barn?4:1.22,0x493325);
      if(!barn) for(const a of [-4.7,-2.7,2.7,4.7]){
        box(u,y+1.08,z+a,.09,1.26,.98,0x4d6a76);
        box(u,y+1.66,z+a,.15,.07,1.08,0xe7d8b7);
        box(u,y+1.08,z+a,.145,1.26,.072,0xe7d8b7);
      }
    }
    if(!barn){
      surface(16);
      box(x+.6,y+4,z-2,.64,3.2,.71,0xc3b49d);
      box(x+.6,y+7.12,z-2,.78,.16,.84,0x945944);
    }
  }
  for(const [x,z,shrine] of markers){
    const y=terrain(x,z);
    surface(16);
    box(x,y-.27,z,.79,.54,.79,0x807463);
    box(x,y+.27,z,.48,shrine?1.42:.68,.48,0xd7cfb9);
    if(shrine){
      box(x,y+1.68,z,.96,.19,.96,0xcfc2a4);
      surface(24);
      for(const s of [-1,1])box(x,y+1.87,z+s*.34,.66,1.06,.1,0x805338);
      hip(x,y+2.9,z,1.29,1.29,.68,.12,.12,0x485644);
      box(x,y+1.86,z,.11,.94,.09,0x543d29);
      box(x,y+2.46,z,.11,.09,.58,0x543d29);
    }else{
      const side=x>roadX(z)?-1:1;
      inscription(String(Math.round(15.61-(1.05-z/1000))),
        (u,v)=>[x+side*.242,y+.44+v*.021,z-side*u*.021],0x342e27,15,true);
      ring(x,y+.94,z,.32,.14,.18,0xccc3ad,8);
      box(x,y+.72,z,.51,.084,.51,0x433e37);
    }
  }
  const rand=randomStream(1895162);
  for(const [x,z] of [[-57,-3850],[-46,-3945],[103,-4200],[121,-4480],[375,-3620],[140,-4670]]){
    for(let j=0;j<9;j++){
      const u=x+3.5*j,v=z+rand()*3,h=terrain(u,v);
      surface(j%3?sheaves:drying);
      ring(u,h-.23,v,.93,1.24,.53,0xb19456,9);
      ring(u,h+1.01,v,.55,.51,.065,0xd2b574,9);
    }
  }
  for(const [x,z,h,kind] of groves) estateTree(x,terrain(x,z),z,h,h*.023,kind);
  surface(0);
}

// A moving window of seed heads, stones, rushes and grasses. The permanent
// terrain and every solid object remain available on the first frame.
function verge(i,dense){
  if(dense){
    if(i>=51&&i<=104)liszniaDetail(i);
    if(i>=131&&i<=137)stationDetail(i);
  }
  const rng=randomStream(35037+i);
  for(let n=0;n<(dense?900:350);n++){
    const z=-(i+rng())*96,s=rng()<.5?-1:1;
    if(Math.abs(z+6320)<115||Math.abs(z+9600)<50||Math.abs(z+8970)<12||Math.abs(z+3800)<18 || Math.abs(z+4500)<5) continue;
    const wet=rng()<.26, u=roadX(z), slope=Math.hypot(1,(roadX(z-1)-roadX(z+1))/2);
    const half=halfChannel(z);
    const x=wet?riverX(z)+s*(half+.65+6*rng()):u+s*(4.1*slope+6*rng()**2);
    if(z<-10000&&!wet)continue;
    if(Math.abs(x-u)<4*slope || Math.abs(x-riverX(z))<half+.45) continue;
    const y=terrain(x,z)-.064,h=(wet?.89:.46)*rng()+.19;
    if(!wet&&rng()<.04){
      surface(16);
      ring(x,y,z,.09+rng()*.19,.12,.05,0x94826d,5);continue;
    }
    windSurface(38,8,y,h);
    for(let j=0;j<4;j++){
      const a=x+rng()*.36,b=z+rng()*.39;
      tri([a-.054,y,b],[a+.04,y,b+.066],[a+rng()*.35-.13,y+h,b+.1],tint(wet?0x708042:0x96a451,.73+.46*rng()));
    }
  }
}
export function lowerRenderer(gl,upload,draw){
  const cache=new Map();
  function release(key){
    const b=cache.get(key);
    gl.deleteVertexArray(b.vao);upload.release(b.buffer);gl.deleteBuffer(b.buffer);
    cache.delete(key);
  }
  return (camera,visible)=>{
    if(camera.z>=-3120 && !cache.size) return false;
    const {x,z,detailed}=camera, i=Math.floor(-z/96);
    const active=z<-3120 && z>-13600;
    const desired=new Set();
    let made=false,pending=false;
    function patch(key,build){
      desired.add(key);
      if(!cache.has(key)){
        if(made){pending=true;return;}
        const block=localMesh(build);
        upload(block);cache.set(key,block);made=true;
      }
      draw(cache.get(key));
    }
    if(active && detailed && Math.hypot(x+50,z+4500)<230)
      patch('church',()=>buildMonastery(null,monasteryLevel,true));
    if(active) for(const j of [i,i-1,i+1,i-2,i+2]){
      if(j<33||j>141)continue;
      const n=-(j+1)*96;
      const a=roadX(n),b=riverX(n);
      // Stream the cross streets independently of the full valley strip.
      // A distant riverbank should not pull in every shop on the Rynek.
      if(detailed&&j>=103&&j<=132){
        const centre=Math.floor(x/144);
        for(const band of [centre,centre-1,centre+1]){
          const l=band*144;
          if(!hasTownDetail(j,band)||!visible({l:l-18,r:l+162,n:n-16,f:n+112,b:-70,t:-22}))continue;
          patch('town/'+j+'/'+band,()=>townDetail(j,band));
        }
      }
      if(!visible({l:Math.min(a,b)-310,r:Math.max(a,b)+310,n:n-90,f:n+186,b:-95,t:65})) continue;
      patch(j+(detailed?'D':'B'),()=>verge(j,detailed));
    }
    // Release both roadside strips and town cells as the camera leaves.
    for(const key of cache.keys()) if(!desired.has(key)) release(key);
    return pending;
  };
}
