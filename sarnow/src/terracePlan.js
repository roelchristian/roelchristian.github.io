import {towerStep,towerGrade,towerBlocked,arbourRuns,arbourLevel,arbourBank} from './towerWalkPlan.js';
// Heights above the water. Subtract the displacement field once, even
// where a horizontal tread crosses from one survey cell to another.
import {lift} from './gradeField.js';
const {abs,min,max,hypot,PI,cos,sin}=Math;
const clip=t=>min(1,max(0,t));
function ease(t){t=clip(t);return t*t*(3-2*t);}
export const flights=[
  {top:96,foot:112,level:26.3,steps:32,intervals:[[0,16],[9.6,16]],runs:[[-61,-55],[-16,16],[55,61]]},
  {top:154,foot:174,level:21.5,steps:40,intervals:[[0,14],[7.6,12],[14.4,14]],runs:[[-61,-55],[-17,-7],[7,17],[55,61]]}
];
export function tread(f,z){
  let k=0;
  for(const [offset,n] of f.intervals) k+=min(n,max(0,(z-f.top-offset)/.4));
  return f.level-.15*k;
}
// The existing chapel sits above the water parterre on the south bank.
export const chapelFlight={x:67,z:125,n:34,run:13.6,rise:5.26};
function chapelGrade(x){return 21.5+5.26*clip((x-67)/13.6);}
export function terraceStep(x,z){
  if(x>=95&&x<=105.4&&abs(z-189)<1.35)return arbourLevel(x)-lift(x,z);
  if(abs(x)>136)return towerStep(x,z);
  if(x>=67&&x<=80.6&&abs(z-125)<1.46)return chapelGrade(x)+.065-lift(x,z);
  if(z<96||z>174||abs(x)>62)return;
  for(const f of flights)if(z>=f.top&&z<=f.foot)
    for(const [l,r] of f.runs)if(x>l&&x<r)return tread(f,z)+.065-lift(x,z);
}
function northernGrade(a){
  if(a<182)return 26.3-.081*max(a-104,0);
  if(a<240)return 19.982-(a-182)*4.982/58;
  if(a<280)return 15-(a-240)*.1;
  return 11-(a-280)*.08;
}
// Lengthen the transition only on the footpath out of the south gate.
// At either corner the gravel drive retains its independent camber.
function padWeight(x,z){
  const dx=abs(x-192);
  const run=4.3+3.1*(1-ease((dx-1.25)/5));
  return 1-ease(max((dx-12.8)/4.3,(106.2-z)/4.3,(z-153.8)/run));
}
export function formalGrade(x,z,h){
  let y=gardenPlanes(x,z,h);
  if(z>182&&z<196)y=arbourBank(x,z,y);
  return z>73&&abs(x)>121&&abs(x)<169?towerGrade(x,z,y):y;
}
function gardenPlanes(x,z,h){
  // Carry the axial walk down to the carriage crossing, with the
  // surveyed camber giving way to the original profile below the drive.
  if(z>204 && z<225 && abs(x)<12){
    const y=15.5-.15*(z-204);
    const blend=(1-ease((abs(x)-3)/9))*(1-ease((z-217)/8));
    h+=(y-lift(x,z)-h)*blend;
  }
  if(z<12||z>=214||abs(x)>=338)return h;
  const a=abs(x);
  if(x>=167&&x<247&&z>=97&&z<165){
    // The rose enclosure is a walled court, independent of the chapel.
    const pad=padWeight(x,z);
    const lawn=1-ease(max(abs(x-222)-12,abs(z-118)-6)/9);
    h+=(20.72-h)*pad;
    // Fall of 1 in 500 to the drain, measured after the terrain lift.
    h+=(25.5-.002*(z-118)-lift(x,z)-h)*lawn;
  }
  // The chapel and its sacristy keep their surveyed floor. The lower
  // garden banks out to either side beyond the two terminal arbours.
  // Feather the apron beyond the level court so the side paths can
  // climb without a lip at the property line.
  if(x>70&&x<106&&z>124&&z<167){
    const edge=max((74-x)/4,(x-95)/11,(128-z)/4,(z-154)/13);
    if(edge<=0)return 21.8;
    h+=(21.8-h)*(1-ease(edge));
  }
  if(x>104&&x<140&&z>116&&z<156){
    const edge=max((abs(x-122)-9)/9,(abs(z-136)-10)/10);
    if(edge<=0)return 20.62;
    h+=(20.62-h)*(1-ease(edge));
  }
  if(a>88&&z>154&&a<109){
    const side=ease((z-154)/20)*(1-ease((a-84)/25))*(1-ease((z-204)/10));
    const y=15.5+.3*max(0,174-z)-.15*max(0,z-204);
    return h+side*(y-lift(x,z)-h);
  }
  if(a>88){
    const edge=19;
    if(z<edge-7||z>=(a>=154?111:132))return h;
    const wing=x>0&&z<38?max(ease((a-148)/6),ease((a-140)/12)*(1-ease((z-27)/11))):ease((a-148)/6);
    if(x<0&&a>122&&a<150&&z>73&&z<85){
      const width=ease((a-122)/8)*(1-ease((a-144)/6));
      h+=(20.72+lift(x,73)-lift(x,z)-h)*width;
    }
    const east=ease((z-edge+7)/7)*(wing+(1-wing)*clip((z-73)/12));
    const west=1-ease((z-96)/(36-21*wing));
    const fade=east*west*(1-ease((a-330)/8));
    let target=x>0?26.3:northernGrade(a);
    if(x<0)target+=(20-target)*(1-ease((hypot(x+182.5,z-49.5)-10)/16));
    target-=(1-wing)*max(0,z-96)*(x>0?.038:.104);
    const w=(x>0&&z>=96)?max(padWeight(x,z),ease((z-122)/6)*(1-ease((a-94)/9))):0;
    return h+(target-lift(x,z)-h)*fade*(1-w);
  }
  // Meet the palace stair at its original foot across the entire façade.
  let fade=ease((z-19.25)/1.25);
  if(a>49)fade*=ease((z-(a-31.5))/4);
  if(!fade)return h;
  if(z<23.5&&a<10)fade*=ease((z-19.25)/4.25)+(1-ease((z-19.25)/4.25))*ease((a-6.45)/3.55);
  let y=26.3;
  if(z>96) {
    y=z<112?26.3-.3*(z-96):z<=154?21.5:z<174?21.5-.3*(z-154):15.5;
    // The banks turn back beside the chapel and Seehaus.
    const shoulder=ease((z-154)/20);
    const side=(1-shoulder)*(1-ease((a-67)/(x>0?7:17)))+shoulder*(1-ease((a-84)/25));
    const outer=x<0?26.3-.104*(z-96):26.3-.038*(z-96);
    const returnWeight=1-ease((z-96)/(x>0?32:36));
    if(side<1) {
      const rim=h+(outer-lift(x,z)-h)*returnWeight;
      h=rim;
      fade*=side;
    }
    if(z>204){
      y-=.15*(z-204);
      fade*=1-ease((z-204)/10);
    }
    // Recess the underlying mesh below the nosings and landings.
    if((z<112||z>154&&z<174)&&a<62){
      const f=z<112?flights[0]:flights[1];
      for(const [l,r] of f.runs)if(x>=l-1&&x<=r+1){
        y=min(y,tread(f,z))-.16*min(1,z-f.top,f.foot-z);break;
      }
    }
  }
  h+=fade*(y-lift(x,z)-h);
  if(x>67&&x<84&&z>120&&z<128){
    const w=(1-ease((abs(z-125)-2)/1))*(1-ease((x-81)/3));
    h+=(chapelGrade(x)-lift(x,z)-h-.13*min(1,x-67,max(0,80.6-x)))*w;
  }
  return h;
}
export const beds=[],bowls=[],terracePaths=[];
const walk=(w,...p)=>terracePaths.push([p,w]);
const oval=(x,z,w,h,n=32)=>Array.from({length:n+1},(_,k)=>[x+w*cos(k*2*PI/n),z+h*sin(k*2*PI/n)]);
export const reflecting=oval(0,133,9,5.7);
const polygon=(p,kind)=>beds.push({p:[...p,p[0]],kind});
for(const s of [-1,1]){
  const bed=(coords,k)=>polygon(coords.map(([x,z])=>[x*s,z]),k);
  bed([[50,23],[74,47],[74,53],[50,53]],'fan');
  for(const side of [-1,1])for(const d of [-1,1]){
    const x=62*s,z=72;
    polygon([[3,3],[11,3],[11,10],[3,10]].map(([u,v])=>[x+u*side,z+v*d]),'rose');
  }
  bowls.push([s*62,72,2.2]);
  bed([[6,116],[29,116],[37,130],[12,130],[6,124]],'turf');
  bed([[6,142],[12,136],[40,136],[48,150],[6,150]],'turf');
  bed([[42,116],[62,116],[62,130],[50,130]],'rose');
  bed([[53,136],[62,136],[62,150],[61,150]],'rose');
  bed([[5,179],[47,179],[52,182],[54,186],[54,192],[52,196],[47,199],[5,199],[8,193],[8,185]],'lawn');
  walk(4,[s*84,85.5],[s*48,85.5],[s*48,92],[0,92]);
  walk(3,[s*48,24],[s*48,60],[s*48,85.5]);
  walk(4,[s*6.7,60],[s*48,60],[s*80,60],[s*80,85.5]);
  walk(3,[s*58,92],[s*48,92]);
  walk(4,[s*58,92],[s*58,114],[s*11,114],[0,114]);
  walk(3,[s*34,114],[s*45,133],[s*56,152]);
  walk(4,[s*12,133],[s*45,133],[s*65,133],[s*67,133]);
  walk(3,[s*65,114],[s*65,133],[s*65,152],[s*58,152],[s*12,152],[0,152]);
  walk(3,[s*58,114],[s*65,114]);
  walk(4,[s*58,152],[s*58,176],[s*12,176],[0,176]);
  walk(4,[s*12,152],[s*12,176]);
  walk(3,[s*58,176],[s*58,189],[s*58,202],[0,202]);
  walk(3,[s*84,189],[s*69,189],[s*58,189]);
}
walk(5,[0,68],[0,92],[0,114],[0,124]);
walk(4,[0,142],[0,152]);
walk(5,[0,176],[0,189],[0,202],[0,204]);
terracePaths.push([oval(0,133,12,9),3.8]);
function inside(p,x,z){
  let hit=false;
  for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[u,v]=p[i];
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit;
  }
  return hit;
}
export function terraceBlocked(x,z,mounted=false){
  if(x>94.8&&x<105.6&&abs(z-189)<1.77&&arbourRuns.some(a=>x>a-.2&&x<a+5))return mounted||abs(z-189)>.9;
  if(abs(x)>136)return towerBlocked(x,z,mounted);
  const a=abs(x);
  if(z<19||z>205||a>85)return false;
  if(x>=67&&x<=80.6&&abs(z-125)<1.75)return mounted||abs(z-125)>1.17;
  if(z>=95.64&&z<=174.36&&a<67.3){
    for(const f of flights)if(z>f.top-.36&&z<f.foot+.36)
      return mounted||!f.runs.some(([l,r])=>x>l+.46&&x<r-.46);
    if((x/9.45)**2+((z-133)/6.14)**2<1)return true;
  }
  if(z<95&&hypot(a-62,z-72)<2.6)return true;
  if(z>175&&a>58){
    const d=hypot(a-69,z-189);
    return d>7.5&&d<10.4&&abs(z-189)>2.3;
  }
  return beds.some(({p})=>inside(p,x,z));
}
export const terraceViews=[
  {label:'Grand staircase of the gardens',slug:'grand-stair',x:0,z:94,yaw:PI,pitch:-.25},
  {label:'Water parterre',slug:'water-parterre',x:0,z:119,yaw:PI,pitch:-.2},
  {label:'Garden cascade',slug:'garden-cascade',x:0,z:182,yaw:0,pitch:.24}
];
export const terraceNames={
  'Grand staircase of the gardens':['Wielkie schody ogrodowe','Große Gartentreppe'],
  'Water parterre':['Parter wodny','Wasserparterre'],
  'Garden cascade':['Kaskada ogrodowa','Gartenkaskade']
};

for(const sign of [-1,1]){
  const north=sign<0,side=north?'North':'South',slug=side.toLowerCase()+'-tower-';
  const walk=side+' tower walk',end=side+' tower terrace';
  terraceViews.push(
    {label:walk,slug:slug+'walk',x:140*sign,z:90,yaw:PI,pitch:-.1,aliases:'avenue promenade octagon'},
    {label:end,slug:slug+'terrace',x:156.5*sign,z:251,yaw:PI+sign*.5,pitch:-.115,aliases:'lake outlook stone seats'});
  terraceNames[walk]=north?['Aleja północnej wieży','Nördliche Turmallee']:['Aleja południowej wieży','Südliche Turmallee'];
  terraceNames[end]=north?['Taras północnej wieży','Nördliche Turmterrasse']:['Taras południowej wieży','Südliche Turmterrasse'];
}
