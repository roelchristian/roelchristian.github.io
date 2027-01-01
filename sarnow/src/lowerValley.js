import {townDetail,hasTownDetail} from './drohobycz.js';
import {stationDetail} from './station.js';
import {liszniaDetail} from './lisznia.js';
import {localMesh,quad,box,hip,ring,surface,tri,tint,randomStream,windSurface} from './mesh.js';
import {inscription} from './lettering.js';
import {sheaves,drying} from './harvestSeason.js';
import {terrain} from './estate.js';
import {estateTree} from './estateTrees.js';
import {farms,markers,groves,cordwood,postFields,stryjskaFields} from './lowerPlan.js';
import {roadX,riverX,halfChannel,monasteryLevel} from './regionPlan.js';
import {buildMonastery} from './monastery.js';

// The piles stand between paired stakes. Keep the pale split ends visible
// from the ride and sink the bottom course into the uneven verge.
function timberPiles(){
  const random=randomStream(188512);
  for(const [x,z] of cordwood){
    const y=terrain(x,z);
    surface(17);
    for(const s of [-1,1])for(const t of [-1,1])
      box(x+s*.64,y-.32,z+t*1.73,.105,1.85+random()*.19,.11,0x57402c);
    for(let j=0;j<4;j++)for(let k=0;k<9-j;k++){
      const u=z+(k-4+j*.5)*.37,base=y-.16+j*.337;
      const length=1.66+random()*.26;
      box(x,base,u,length,.35,.36,tint(0x634630,.78+.4*random()));
      for(const s of [-1,1]){
        const end=x+s*(length*.5+.008);
        const point=(h,d)=>[end,base+h,u+s*d];
        quad(point(.035,-.145),point(.305,-.145),point(.305,.145),point(.035,.145),
          tint(0xc59c67,.78+.33*random()));
      }
    }
  }
}

// Follow the undulations of the aftermath in broken swaths. The lighter
// cocks belong to the two hay cuts, the tied sheaves to the cereal harvest.
const cuts=[[3684,21,6,drying],[3904,143,8,drying],[4085,159,6,drying],
    [4320,139,7,drying],[4712,214,9,drying],[4850,334,5,sheaves],[4961,464,7,sheaves],
    [5138,618,8,drying],[5221,677,8,sheaves],[5370,826,9,sheaves],[5512,1026,7,sheaves],
    [5722,1356,8,sheaves],[5843,1521,9,sheaves],[5954,1668,7,sheaves],
    [6972,2293,6,drying],[7040,2190,8,drying],[7103,2258,6,drying],
    [7206,2440,8,drying],[7256,2327,6,drying],[7380,2535,8,drying]];
// Leave some holdings standing. Use the same cereal flag as cropColour
// and keep the outermost stook well inside the parcel.
for(const [a,b,l,r,colour] of [...postFields,...stryjskaFields]){
  if((colour>>16)<=(colour>>8&255)||a%3===0)continue;
  const count=Math.min(10,Math.floor((r-l-12)/4.8));
  cuts.push([Math.floor((a+b)/2),l+6+(r-l-12-count*4.8)*.4,count,sheaves]);
}
function harvestRows(i,dense){
  for(const [e,x,n,kind] of cuts){
    if(Math.floor(e/96)!==i)continue;
    const rng=randomStream(e),hay=kind===drying;
    surface(kind);
    for(let j=0;j<n;j++){
      const u=x+j*(hay?6:4.8)+rng(),v=-e+Math.sin(j*.72)*2+rng();
      const y=terrain(u,v),r=(hay?1.45:.77)*(.84+.25*rng()),h=.86+.42*rng();
      ring(u,y-.32,v,r,h+.32,r*.67,hay?0x938747:0xad8546,8);
      ring(u,y+h,v,r*.67,.53,.08,hay?0xafa057:0xcaa660,8);
      if(dense&&!hay)ring(u,y+h*.7,v,r*.81,.086,r*.8,0x76532d,8);
    }
  }
}

export function buildLowerValley(){
  timberPiles();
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
  if(i>=38&&i<=130)harvestRows(i,dense);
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
      // Keep the five-buffer valley budget. Only decorate the adjoining
      // blocks on either side of the observer, even in the dense centre.
      const town=detailed&&j>=103&&j<=132;
      const centre=Math.floor(x/144);
      const bands=town?[centre,centre-1,centre+1].filter(k=>hasTownDetail(j,k)):[];
      if(!visible({l:Math.min(a,b,bands.length?centre*144:a)-310,r:Math.max(a,b)+310,n:n-90,f:n+186,b:-95,t:65})) continue;
      patch(j+(detailed?'D':'B')+bands.join('/'),()=>{
        verge(j,detailed);
        for(const band of bands)townDetail(j,band);
      });
    }
    // Retire roadside strips as the camera leaves.
    for(const key of cache.keys()) if(!desired.has(key)) release(key);
    return pending;
  };
}
