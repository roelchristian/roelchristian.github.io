import {courtPlots} from './farmCourtsPlan.js';
import {courtRows} from './courtFixtures.js';
import {nahujPlots} from './districtFields.js';
import {villages} from './districtVillages.js';
import {pastureViews} from './landPlan.js';
import {terrain,canStand,wadeDepth} from './estate.js';
import {stations} from './domesticPlan.js';
import {outCentres} from './outfarmPlan.js';
import {lowerRoad,upperRoad,timberRoad} from './valleyPlan.js';
import {harvestVisible,drying,sheaves} from './harvestSeason.js';
export {drawHusbandry} from './husbandryModels.js';

// Local reconstructions, not individual animals enumerated in the cadastre.
// Yards use the actual railed offsets of the seven byres in outfarmPlan.
const pens=[-63,-66,-60,-65,-62,-61,-66];
const yards=outCentres.map(([x,z],j)=>[x,z+pens[j],['ox','sheep','cow','pig','cow','ox','ox'][j]]);
const runs=[...stations.filter(s=>s[0]==='run'),['run',-181,-580,.2],['run',-192,-610,1.4]];
const tasks=[[-37,-533,'book'],[-356,-1468,'barrel'],[-300,-668,'bundle'],[-1723,-1311,'bundle'],[-438,1580,'milk'],[-92,-623,'bundle']];
const meadows=[[-582,-611,'cow',10],[-457,1542,'cow',8],[420,-705,'sheep',11],[657,1104,'cow',8]];
const fields=[[-205,-882],[-871,-386],[1188,-578],[706,-601],[-665,705]];
// Distribute small groups among existing holdings, leaving the four
// cattle lanes and the long interval before Słoboda free of obstacles.
const farmLots=villages.find(v=>v.slug==='nahujowice').lots;
const farmRuns=farmLots.filter(p=>p[7]==='smithHome'||p[4]==='byre'&&p[5]<.45)
  .map(([x,z,w,d])=>d>w?[x+w/2+2.2,z]:[x,z+d/2+2.2]);
const valley=[];
for(const kind of ['pasture','grain','meadow']){
  let last=-Infinity;
  for(const p of nahujPlots.filter(p=>(p.pasture?'pasture':p.kind)===kind)
    .sort((a,b)=>a.minZ-b.minZ)){
    if(p.minZ-last<440||p.depth<26||p.width<22)continue;
    const x=p.points.reduce((n,q)=>n+q[0]/4,0),z=p.points.reduce((n,q)=>n+q[1]/4,0);
    valley.push([x,z,kind]);
    last=p.minZ;
  }
}
const {sin,cos}=Math;
const clamp=x=>Math.min(1,Math.max(0,x));

// Reuse the plot frame and individual standings. The visible animals are
// a sample of the capacity, each in a fixed place as the observer turns.
const turnout=['cow','horse','sheep','cow','pig','cow','ox','horse'];
const occupants={stable:'horse',ox:'ox',byre:'cow',calves:'cow',sheep:'sheep',pigs:'pig'};
function courtHerds(){
  const groups=[];
  for(const b of courtPlots){
    const {x,z,w,d,farm,a=0,n}=b,fold=b.kind==='fold';
    const kind=fold?turnout[farm]:occupants[b.kind];
    if(!kind)continue;
    const c=cos(a),s=sin(a),places=[];
    function place(u,v,turn){
      const id=100+farm*29+places.length;
      const scale=b.kind==='calves'?.61+.04*(id%4):.914+.02*(id%4);
      places.push({x:x+c*u-s*v,z:z+s*u+c*v,yaw:turn-a,id,scale});
    }
    if(fold){
      const count=n||5,cols=Math.ceil(count/2);
      for(let j=0;j<count;j++){
        const t=(j%cols+.5)/cols;
        place((t-.5)*(w-2.8),d*(j<cols?-.18:.21)+.42*cos(4*j),j*2.4+farm);
      }
    }else courtRows(b,(u,v,side,face,count,pitch)=>{
      const turn=face<0?Math.PI:0;
      for(let j=0;j<count;j++){
        const x=u+side*(j+.5)*pitch;
        const grouped=kind==='sheep'||kind==='pig'||b.kind==='calves';
        if(!grouped&&j%3===2)continue;
        if(grouped&&pitch>2.56){
          for(const t of sides)place(x+t*pitch*.23,v+.14*t,turn+.12*t);
        }else place(x,v,turn);
      }
    });
    groups.push({x,z,kind,fold,r:Math.hypot(w,d)/2,places});
  }
  return groups;
}
const sides=[-1,1];

// Road stations measured once. Wheels, yoke and driver take separate stations
// on the same polyline. Offset the whole team to one side of the carriageway.
function lane(points){
  let length=0;
  const route=[];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],d=Math.hypot(u-x,v-z);
    route.push({x,z,c:(v-z)/d,s:(u-x)/d,start:length,end:length+d});
    length+=d;
  }
  return function at(distance,offset){
    const p=route.find(r=>r.end>=distance)??route.at(-1),f=distance-p.start;
    return [p.x+p.s*f+p.c*offset,p.z+p.c*f-p.s*offset,Math.atan2(p.s,p.c)];
  };
}
const upper=lane(upperRoad),lower=lane(lowerRoad),timber=lane(timberRoad);

export function farmSeason(day){
  if(day<60||day>320)return 'logs';
  if(harvestVisible(sheaves,day))return 'grain';
  if(harvestVisible(drying,day))return 'hay';
  return day<157?'manure':'roots';
}

export function createHusbandry(software=false){
  // At most twelve candidates survive sorting. Their small pose objects are
  // reused until the next wildlife update (including the mirror and scope).
  const limit=software?6:12,near=Array.from({length:limit+1},()=>({husbandry:true}));
  const box={},herds=courtHerds();
  let camera,test,zoom,seconds,day,winter,count,checkedDay;
  // Grazing sites are fixed within a civil day. Test only on first approach,
  // including when a new day rotates the grazing pattern round a meadow.
  const clear=new Uint8Array(160+valley.length*12+farmRuns.length*3);
  function usable(index,x,z){
    if(!clear[index])clear[index]=canStand(x,z,true)&&wadeDepth(x,z)===null?1:2;
    return clear[index]===1;
  }
  function offer(kind,x,z,yaw,id,tool='',walk=0,phase=seconds,scale=1,sledge=false,level) {
    const d2=(x-camera.x)**2+(z-camera.z)**2;
    const range=kind==='hen'?42:kind==='goose'?67:kind==='pig'?86:175;
    if(d2>950**2||d2*zoom>range*range)return;
    const y=level??terrain(x,z),distance=(d2+(y-camera.y)**2)*zoom;
    if(distance>range*range||(count===limit&&distance>=near[count-1].distance))return;
    const r=kind==='cart'?3.4:kind==='worker'?2:1.85;
    box.l=x-r;box.r=x+r;box.n=z-r;box.f=z+r;box.b=y-.28;box.t=y+2.25;
    if(!test(box))return;
    let i=count;
    const a=near[i];
    while(i&&distance<near[i-1].distance){near[i]=near[i-1];i--;}
    near[i]=a;
    Object.assign(a,{x,y,z,yaw,kind,id,tool,walk,phase,scale,winter,distance,cargo:tool,sledge});
    count=Math.min(count+1,limit);
  }
  function close(x,z,r=20){
    const d=(x-camera.x)**2+(z-camera.z)**2;
    return d<(950+r)**2 && d<(175/Math.sqrt(zoom)+r)**2;
  }
  function group(index,x,z,kind,n,field=false){
    if(!close(x,z))return;
    for(let j=0;j<n;j++){
      const id=Math.abs(Math.floor(x))+j;
      const angle=j*2.4+day*.071,span=field?Math.sqrt(j+1)*4:0;
      const u=x+(field?cos(angle)*span:(j-(n-1)/2)*3.38);
      const v=z+(field?sin(angle)*span:1.11*cos(j*4+day));
      if(!usable(index*12+j,u,v))continue;
      if(field&&pastureViews.some(p=>(u-p.x)**2+(v-p.z)**2<2.4**2))continue;
      const young=j===2&&day>104&&day<236&&kind!=='ox';
      offer(kind,u,v,field?angle:1.25*sin(id),id,'',0,seconds*.93+id*2.45,young?.67:.92+.035*(id%5));
    }
    if(field)offer('worker',x,z,.65,19,'staff');
  }
  function team(at,dist,side,cargo,sledge) {
    const [x,z,yaw]=at(dist,side);
    if(!close(x,z,6))return;
    offer('cart',x,z,yaw,5,cargo,1,dist/.575,1,sledge);
    for(const sign of [-1,1]){
      const [u,v,h]=at(dist+2.42,side+sign*.608);
      offer('ox',u,v,h,sign+3,'',1,dist*4.3+.5*sign);
    }
    const [u,v,h]=at(dist+.96,side-1.15);
    offer('worker',u,v,h,3,'staff',1,dist*5.4);
  }
  return (eye,time,minutes,weather,still,visible,magnification,add)=>{
    camera=eye;test=visible;zoom=magnification;seconds=time;day=weather.day??219;count=0;
    if(day!==checkedDay){checkedDay=day;clear.fill(0);}
    winter=day<=65||day>313;
    const severe=weather.storm>.45||weather.sky?.[2]>.78||weather.sky?.[1]>.84;
    const outside=!severe&&minutes>=(winter?462:313)&&minutes<=(winter?972:1170);
    for(const g of herds){
      if(g.fold&&!outside||!close(g.x,g.z,g.r))continue;
      // Exclude distant indoor stock hidden behind walls. Local floor
      // heights include the straw mat, even where underlying soil slopes.
      if(!g.fold&&(camera.x-g.x)**2+(camera.z-g.z)**2>(g.r+32)**2)continue;
      const level=terrain(g.x,g.z)+(g.fold?0:.125);
      for(const p of g.places){
        const phase=g.fold?seconds*.83+p.id:8.91+.67*sin(seconds*.88+p.id*5.31);
        offer(g.kind,p.x,p.z,p.yaw,p.id,'',0,phase,p.scale,false,level);
      }
    }
    if(!outside)return emit(add);
    const work=(day+3)%7!==0,grazing=day>=98&&day<=300&&(weather.cycle?.[3]??0)<.25;
    const cargo=farmSeason(day);
    const pasture=grazing&&minutes>=420&&minutes<=1065;
    for(let i=0;i<yards.length;i++){
      const [x,z,kind]=yards[i];
      group(i,x,z,kind,pasture&&kind!=='pig'?2:kind==='sheep'?7:4);
    }
    if(pasture)for(let i=0;i<meadows.length;i++)group(i+7,...meadows[i],true);
    for(const [,x,z,a] of runs)if(close(x,z,2)){
      for(let i=-1;i<=1;i++){
        const u=i*.86,v=.42*sin(x+i*3);
        offer('hen',x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),x+i,3+i,'',0,time*2.4+i);
      }
    }
    if(!winter){
      for(const [x,z] of outCentres)if(close(x,z,6))
        for(let j=0;j<4;j++)offer('goose',x+j*.78,z+5+.8*sin(j*4),j,6+j,'',0,time*1.98+j);
    }
    if(camera.x>1500&&camera.z> -1000&&camera.z<5450){
      for(let i=0;i<farmRuns.length;i++){
        const [x,z]=farmRuns[i];
        if(!close(x,z,2))continue;
        for(let j=0;j<3;j++){
          const a=x+.4*sin(i+j*4),b=z+(j-1)*.85;
          if(usable(160+valley.length*12+i*3+j,a,b))
            offer('hen',a,b,i+j,4+j,'',0,time*2.4+i+j);
        }
      }
      if(!winter)for(let i=0;i<valley.length;i++){
        const [x,z,kind]=valley[i];
        if(!close(x,z))continue;
        const key=160+12*i;
        if(kind==='pasture'){
          if(!pasture)continue;
          for(let j=0;j<6;j++){
            const angle=j*2.4+day*.071,radius=3+j*.82;
            const a=x+cos(angle)*radius,b=z+sin(angle)*radius;
            if(usable(key+j,a,b))offer(i%3?'cow':'sheep',a,b,angle,j+2,'',0,time*.93+j*2.45,j===2?.72:1);
          }
          if(usable(key+6,x,z))offer('worker',x,z,.64,19,'staff');
        }else if(work&&(kind==='meadow'?cargo==='hay':cargo!=='hay')){
          const tool=kind==='meadow'?'rake':cargo==='grain'?'sickle':'hoe';
          for(let j=0;j<3;j++){
            const a=x+(j-1)*2.8,b=z+(j-1)*1.61;
            if(usable(key+j,a,b))offer('worker',a,b,.32,4+j,tool,0,time*1.79+j*3);
          }
        }
      }
    }
    // A short daily drove on the village road. At entry and departure each
    // cow takes a different turn, fanning out into the verge beside the crofts.
    if(grazing&&!pasture&&minutes>=360&&minutes<=1125){
      const home=minutes>720,elapsed=home?1125-minutes:minutes-360;
      for(let j=0;j<9;j++){
        const p=clamp((elapsed-j*.65)/53);
        if(p<=0||p>=1)continue;
        const d=183+4*j+71*p,off=1.57+.42*sin(j*7)+3.6*(1-clamp(p*15));
        const [x,z,h]=lower(d,off);
        offer(j===8?'worker':'cow',x,z,h+(home?Math.PI:0),j+8,'staff',1,d*(home?-4:4));
      }
    }
    if(work){
      for(const [x,z,tool] of tasks)offer('worker',x,z,1.22,tool==='milk'?4:8,tool);
      if(weather.frozen&&weather.ice>.65){
        offer('worker',-164,560,.45,6,'ice');
        if(close(166,398.5))offer('worker',166,398.5,.12,7,'ice');
      }
      if(!winter){
        const tool=cargo==='grain'?'sickle':cargo==='hay'?'rake':'hoe';
        const places=tool==='rake'?meadows:fields;
        for(const [i,[x,z]] of places.entries())if(close(x,z))for(let j=0;j<3;j++){
          const u=x+14+j*2.25,v=z+4+j*2.4;
          if(usable(144+i*3+j,u,v))offer('worker',u,v,.32,4+j,tool,0,time*1.79+j*3);
        }
      }
      // Work follows civil time, even when time is accelerated or reversed.
      const sledge=(weather.cycle?.[3]??0)>.4,elapsed=minutes-(winter?462:313);
      const outbound=(elapsed+17*day)%862;
      if(outbound<740)team(lower,45+outbound*1.19,1.65,cargo,sledge);
      const second=(elapsed+11*day)%803;
      if(second<680)team(cargo==='logs'?timber:upper,78+second*1.18,cargo==='logs'?1:1.5,cargo,sledge);
      // 1 January 1885 was a Thursday. Monday trading draws walkers to town.
      if((day+3)%7===1&&minutes<645)for(let j=0;j<4;j++){
        const d=(minutes-305)*1.36-j*3.16;
        if(d<0)continue;
        const [x,z,h]=lower(d,2.61);
        offer('worker',x,z,h,j,'bundle',1,d*5.2);
      }
    }
    return emit(add);
  };
  function emit(add){
    for(let i=0;i<count;i++){
      const a=near[i];
      const lod=i<(software?1:3)&&a.distance<(software?64:324)?0:i<(software?3:7)&&a.distance<(software?750:2500)?1:2;
      a.fine=!!camera.detailed&&!software&&lod===0;
      add(a,lod);
    }
    return count?(near[0].distance<900?60:125):160;
  }
}
