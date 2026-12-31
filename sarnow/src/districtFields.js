// Słownik geograficzny Królestwa Polskiego, entries for the five villages
// and the district of Drohobycz. The reported land uses guide the balance
// of crops, hay and pasture. Lots, orchard rows and wayside objects are
// interpretations, not individual parcels taken from a cadastral survey.
import {districtRoutes,districtSites} from './districtPlan.js';
import {districtClearance,districtInside,villageNear} from './districtLand.js';
import {roadX,riverX} from './regionPlan.js';
import {inWoods} from './forestPlan.js';
import {randomStream,treeWind,winterBoughs,leafQuad,ring,box,quad,surface,tint} from './mesh.js';
import {drying,sheaves,stubble} from './harvestSeason.js';

export const districtPlots=[],districtFruit=[];
const fields=new Map(),obstacles=new Map(),markers=[],work=[];
const key=(i,j)=>i*512+j;
const random=randomStream(18850907);
const between=(a,b)=>a+(b-a)*random();
const sites=Object.values(districtSites);
const linear=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function inside(plot,x,z){
  if(x<plot.minX||x>plot.maxX||z<plot.minZ||z>plot.maxZ)return false;
  const p=plot.points;
  for(let j=0;j<4;j++){
    const a=p[j],b=p[(j+1)%4];
    if((b[0]-a[0])*(z-a[1])<(b[1]-a[1])*(x-a[0]))return false;
  }
  return true;
}
const at=(x,z)=>fields.get(key(Math.floor(x/128),Math.floor(z/128)));
export function districtFieldTint(x,z){
  if(Math.abs(x)<2000&&Math.abs(z)<2000)return 0;
  const plots=at(x,z);
  if(plots)for(const p of plots)if(inside(p,x,z)){
    // Leave the outer baulk and the turning ground at both ends in
    // grass. The blue byte on the tilled ground still carries the
    // furrow angle for the lower-valley seasonal shader.
    const a=p.points[0],u=x-a[0],v=z-a[1];
    const across=p.ux*u+p.uz*v,along=p.vx*u+p.vz*v;
    if(across<1.7||across>p.width-1.7||along<3.6||along>p.depth-4)
      return p.kind==='meadow'?0x708147:0x7c8d4a;
    return p.colour;
  }
  return 0;
}
function register(index,box,size,item){
  for(let i=Math.floor(box.minX/size);i<=Math.floor(box.maxX/size);i++)
    for(let j=Math.floor(box.minZ/size);j<=Math.floor(box.maxZ/size);j++){
      const k=key(i,j);
      if(!index.has(k))index.set(k,[]);
      index.get(k).push(item);
    }
}
function obstacle(x,z,r){
  const m=r+.8;
  register(obstacles,{minX:x-m,maxX:x+m,minZ:z-m,maxZ:z+m},64,[x,z,r]);
}
export function districtFieldBlocked(x,z,mounted=false){
  const list=obstacles.get(key(Math.floor(x/64),Math.floor(z/64)));
  if(list)for(const [a,b,r] of list)if((x-a)**2+(z-b)**2<(r+(mounted?.61:.29))**2)return true;
  return false;
}

// The old tracks from the estate enter the new roads at these three
// forks. Leave their approaches unplanted, including room for turning.
const forks=[[-2620,2820],[2773,1862],[2764,-1979]];
function clear(x,z,setback=17){
  if(Math.max(Math.abs(x),Math.abs(z))<2050||villageNear(x,z,216)||
    !districtInside(x,z)||districtClearance(x,z,setback)||inWoods(x,z))return false;
  if(z< -2250&&(Math.abs(x-roadX(z))<300||Math.abs(x-riverX(z))<65))return false;
  for(const [a,b] of forks)if((x-a)**2+(z-b)**2<360**2)return false;
  return true;
}
function intersects(a,b){
  if(a.maxX<=b.minX||a.maxZ<=b.minZ||a.minX>=b.maxX||a.minZ>=b.maxZ)return false;
  for(const plot of [a,b]){
    const p=plot.points,other=plot===a?b.points:a.points;
    for(let i=0;i<4;i++){
      const [x,z]=p[i],[u,v]=p[(i+1)%4];
      if(other.every(([m,n])=>(u-x)*(n-z)<=(v-z)*(m-x)))return false;
    }
  }
  return true;
}
function parcel(points,kind,colour){
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  const plot={points,kind,colour,minX:Math.min(...xs),maxX:Math.max(...xs),
    minZ:Math.min(...zs),maxZ:Math.max(...zs)};
  const a=linear(points[0],points[1],.5),b=linear(points[3],points[2],.5);
  for(const f of [0,.5,1]){
    const p=linear(points[0],points[1],f),q=linear(points[3],points[2],f);
    for(const t of [0,.25,.5,.75,1])if(!clear(...linear(p,q,t)))return;
  }
  for(let i=Math.floor(plot.minX/128);i<=Math.floor(plot.maxX/128);i++)
    for(let j=Math.floor(plot.minZ/128);j<=Math.floor(plot.maxZ/128);j++){
      const near=fields.get(key(i,j));
      if(near?.some(other=>intersects(plot,other)))return;
    }
  // A narrow stream or a railway may enter and leave a long lot
  // between the five cross-sections above. Check the perimeter too.
  for(let i=0;i<4;i++){
    const [x,z]=points[i],[u,v]=points[(i+1)%4],n=Math.ceil(Math.hypot(u-x,v-z)/16);
    for(let j=1;j<n;j++)if(districtClearance(x+(u-x)*j/n,z+(v-z)*j/n,17))return;
  }
  const [o,r,,l]=points,dx=r[0]-o[0],dz=r[1]-o[1],ex=l[0]-o[0],ez=l[1]-o[1];
  const width=Math.hypot(dx,dz),depth=Math.hypot(ex,ez),det=dx*ez-dz*ex;
  if(det<1)return;
  Object.assign(plot,{width,depth,ux:width*ez/det,uz:-width*ex/det,vx:-depth*dz/det,vz:depth*dx/det});
  districtPlots.push(plot);
  register(fields,plot,128,plot);
  if(kind==='orchard'){
    for(let i=0;i<3;i++)for(let j=0;j<5;j++){
      if(random()<.13)continue;
      const t=.5+(i-1)*.19+between(-.018,.018);
      const [x,z]=linear(linear(points[0],points[1],t),linear(points[3],points[2],t),.17+j*.159+between(-.02,.02));
      if(!clear(x,z))continue;
      districtFruit.push([x,z]);obstacle(x,z,.16);
    }
  }else if((kind==='meadow'||kind==='grain')&&random()<.27){
    work.push([a,b,kind]);
  }
  if(random()<.14){
    const [x,z]=points[0],angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const f=random(),u=x-13*Math.cos(angle),v=z-13*Math.sin(angle);
    if(!clear(u,v,7))return;
    markers.push([u,v,angle,f]);
    obstacle(u,v,.27);
    if(f>=.62)for(let k=.4;k<=2.21;k+=.4)obstacle(u+k*Math.cos(angle),v+k*Math.sin(angle),.12);
  }
}

// Different headlands on either side of the road. Each group has one
// general ploughing direction and a common grass baulk at the near end.
// The forest, water meadows and sharp changes of direction break a run.
const palettes={
  grain:[0xab9e56,0xb49c51,0xb19954,0xad8f47],
  garden:[0x83934c,0x788c45,0x879c54],
  orchard:[0x708345,0x738447],meadow:[0x768946,0x7f9255,0x829554]
};
function strips(id,start,end,depth,grass){
  const line=districtRoutes[id][0];
  for(const sign of [-1,1]){
    let i=start+Math.floor(random()*4);
    while(i<Math.min(end,line.length-1)){
      const next=Math.min(i+2+Math.floor(random()*3),line.length-1);
      const a=line[i],b=line[next],dx=b[0]-a[0],dz=b[1]-a[1],span=Math.hypot(dx,dz);
      i=next+(random()<.1?3:0);
      const u=dx/span,v=dz/span;
      const near=between(24,35),f=between(-.12,.12);
      const p=(s,d)=>[a[0]+(s+f*d)*u-d*v*sign,a[1]+(s+f*d)*v+d*u*sign];
      const [x,z]=p(span*.5,near);
      if(!clear(x,z))continue;
      let kind=random()<grass?'meadow':random()<.34?'garden':'grain';
      if(districtFruit.length<155&&random()<.19&&sites.some(([m,n])=>(m-x)**2+(n-z)**2<765**2))kind='orchard';
      const palette=palettes[kind];
      let ink=palette[Math.floor(random()*palette.length)];
      // In the lower valley the blue byte encodes the furrow angle.
      if(z< -3420&&(kind==='grain'||kind==='garden'))
        ink=(ink&0xffff00)+Math.round(192+Math.min(58,Math.max(-34,100*v/(u||.01))));
      const reach=kind==='orchard'?54:between(.6,1.05)*depth;
      const far=near+reach;
      const pts=[p(2,near),p(span-2,near),p(span-3,far),p(3,far+between(-.06,.06)*reach)];
      parcel(sign<0?[pts[1],pts[0],pts[3],pts[2]]:pts,kind,ink);
    }
  }
}
// Mixed pasture on the Niedźwiedza side. The Zbór and Bar side changes
// from arable lots at Nahujowice to a high share of pasture at Uniatycze.
strips(0,4,112,185,.44);
strips(1,51,166,116,.42);
strips(2,0,216,159,.28);
strips(2,219,461,174,.56);
// The cultivated side of Jasienica faces north-east. Keep the wooded
// south-western heights clear. Bronica has long runs of peasant tillage.
strips(3,0,112,165,.37);
strips(3,171,428,201,.29);
strips(5,4,282,291,.14);
strips(5,290,515,203,.25);
strips(6,39,160,132,.32);

// Roadside witness stones, occasional plank crosses and stiles at the
// ends of the strips. Their bases follow the local slope individually.
function post(x,z,angle,f,terrain){
  const y=terrain(x,z),oak=0x735336;
  if(f<.3){
    surface(16);
    box(x,y-.65,z,.44,1.31,.4,0x918374,angle);
    box(x,y+.66,z,.46,.11,.43,0xb1a78d,angle);
    surface(25);
    box(x,y+.72,z,.17,2.36,.14,oak,angle);
    box(x,y+2.36,z,1.37,.16,.16,oak,angle);
    box(x,y+2.86,z,.73,.084,.19,0x5a402c,angle);
  }else if(f<.62){
    surface(16);
    ring(x,y-.46,z,.22,.96,.185,0x938875,5);
    ring(x,y+.5,z,.188,.095,.116,0xb5ab92,5);
  }else{
    surface(25);
    const u=2.2*Math.cos(angle),v=2.2*Math.sin(angle);
    const a=terrain(x+u,z+v);
    box(x,y-.44,z,.13,1.46,.15,oak,angle);
    box(x+u,a-.44,z+v,.13,1.49,.15,oak,angle);
    for(const h of [.32,.71])for(const side of [-1,1]){
      const p=(t,k)=>[x+t*u-side*v*.043,y+(a-y)*t+h+k,z+t*v+side*u*.043];
      quad(p(0,0),p(1,0),p(1,.11),p(0,.11),0x927551);
    }
  }
}

// A few hand-worked beds near the headland, hay gathered into loose
// windrows, and rows of cut straw left between the stooks. Bound the
// number of groups, not the extent of the fields. These low, soft
// details use existing seasonal surfaces and add no collision shapes.
function headlands(terrain){
  const rng=randomStream(18850703);
  const left={garden:32,meadow:24,grain:30,orchard:7};
  for(const {points,kind,width,depth} of districtPlots){
    const hay=kind==='meadow'||kind==='orchard',bed=kind==='garden';
    if(!left[kind]||rng()>(hay?.74:bed?.61:.33))continue;
    left[kind]--;
    const [a,b,c,d]=points,side=rng()<.5?1:-1;
    const pitch=hay?2.8:bed?.82:1.7,count=hay?2:bed?6:3;
    const radius=hay?.54:bed?.32:.245;
    const length=Math.min(depth*.41,hay?16:bed?10:12);
    const low=hay?0x877a42:bed?0x62462e:0x948048;
    const high=hay?0xb1a465:bed?0x855f39:0xc5ac68;
    surface(hay?drying:bed?16:stubble);
    for(let row=0;row<count;row++){
      const offset=3.2+row*pitch,start=4.6+rng()*2.5;
      let prev;
      for(let j=0;j<=4;j++){
        const t=(start+length*j/4)/depth;
        const near=linear(a,d,t),far=linear(b,c,t);
        const across=offset+(hay?.47:.12)*(rng()-.5);
        const centre=linear(near,far,side>0?across/width:1-across/width);
        const [x,z]=centre,y=terrain(x,z),top=hay?.31:bed?.168:.14;
        const crown=[x,y+top*(j===0||j===4?.28:.87+.25*rng()),z];
        const edges=[-1,1].map(s=>{
          const f=s*radius/width;
          const u=x+(far[0]-near[0])*f,v=z+(far[1]-near[1])*f;
          return [u,y-.19,v];
        });
        // Break the row on abrupt changes of grade instead of spanning
        // the hollow. Sink the feet below the mesh on either flank.
        if(prev&&Math.abs(prev.y-y)<length*.034){
          quad(prev.edges[0],prev.crown,crown,edges[0],low);
          quad(prev.crown,prev.edges[1],edges[1],crown,high);
        }
        prev={edges,crown,y};
      }
    }
  }
}

export function buildDistrictFields(terrain){
  headlands(terrain);
  const rng=randomStream(18850821);
  for(const [x,z] of districtFruit){
    const y=terrain(x,z),h=4.1+2.4*rng(),r=h*(.32+.12*rng()),phase=rng()*3;
    treeWind(rng()<.68?'apple':'pear',y,h,()=>{
      surface(39);
      ring(x,y-.7,z,.16,.74*h+.7,.055,0x574132,5,1,false);
      const kind=winterBoughs(x,y,z,h,r);
      for(let j=0;j<3;j++){
        const angle=phase+j*Math.PI/3,u=r*Math.cos(angle),v=r*Math.sin(angle);
        leafQuad([x-u,y+.29*h,z-v],[x+u,y+.29*h,z+v],[x+u,y+h,z+v],[x-u,y+h,z-v],
          tint(0x738342,.78+.37*rng()),4,kind,j%2);
      }
    });
  }
  for(const [x,z,angle,f] of markers)post(x,z,angle,f,terrain);
  // Use the established harvest windows, including the second hay cut.
  // A bound sheaf has a narrow waist, the haycocks spread at the foot.
  for(const [a,b,kind] of work){
    const hay=kind==='meadow';
    surface(hay?drying:sheaves);
    const count=hay?3:5;
    for(let i=0;i<count;i++){
      const [x,z]=linear(a,b,.082+i*(hay?.14:.045)+.009*rng());
      const y=terrain(x,z),h=(hay?1.18:1.41)*(.87+.25*rng());
      if(hay){
        ring(x,y-.51,z,1.65,h*.88+.51,.92,0x9b8d50,6,1,false);
        ring(x,y+h*.88,z,.92,h*.53,0,0xafa05f,6);
      }else{
        ring(x,y-.31,z,.74,h*.58+.31,.28,0xb3924c,5,1,false);
        ring(x,y+h*.58,z,.28,h*.37,.52,0xbda159,5,1,false);
        ring(x,y+h*.95,z,.52,h*.21,0,0xd2b873,5);
      }
    }
  }
  surface(0);
}
