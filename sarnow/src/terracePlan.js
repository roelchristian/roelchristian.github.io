import {towerStep,towerGrade,towerBlocked} from './towerWalkPlan.js';
// Heights above the water. Subtract the displacement field once, even
// where a horizontal tread crosses from one survey cell to another.
import {lift} from './gradeField.js';
const {abs,min,max,hypot,PI,cos,sin}=Math;
const clip=t=>min(1,max(0,t));
function ease(t){t=clip(t);return t*t*(3-2*t);}
export const flights=[
  {top:96,foot:112,level:26.3,steps:32,intervals:[[0,16],[9.6,16]],runs:[[-143,-137],[-61,-55],[-16,16],[55,61],[137,143]]},
  {top:154,foot:174,level:21.5,steps:40,intervals:[[0,14],[7.6,12],[14.4,14]],runs:[[-143,-137],[-61,-55],[-17,-7],[7,17],[55,61],[137,143]]}
];
export function tread(f,z){
  let k=0;
  for(const [offset,n] of f.intervals) k+=min(n,max(0,(z-f.top-offset)/.4));
  return f.level-.15*k;
}
export function terraceStep(x,z){
  if(z<96||z>174||abs(x)>143)return towerStep(x,z);
  for(const f of flights)if(z>=f.top&&z<=f.foot)
    for(const [l,r] of f.runs)if(x>l&&x<r)return tread(f,z)+.065-lift(x,z);
}
function northernGrade(a){
  if(a<=143)return 26.3;
  if(a<182)return 26.3-(a-143)*6.318/39;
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
  // Keep the outer compartments on the hillside, with one level fountain base.
  const off=lift(x,z);
  if(a>143&&z<132){
    const east=ease((z-12)/7)*max(ease((a-148)/6),clip((z-73)/12));
    const west=1-ease((z-96)/(a>=154?15:36));
    let target=x>0?26.3:northernGrade(a);
    if(x<0)target+=(20-target)*(1-ease((hypot(x+197,z-49.5)-10)/16));
    h+=(target-off-h)*east*west*(1-ease((a-330)/8))*(1-padWeight(x,z));
  }
  if(a>=163)return h;
  const start=a<89?max(19.25,a-31.5):a<113?64:73;
  let fade=ease((z-start)/(a>=89?11:a>49?4:1.25));
  if(z<23.5&&a<10)fade*=ease((z-19.25)/4.25)+(1-ease((z-19.25)/4.25))*ease((a-6.45)/3.55);
  fade*=1-ease((a-143)/20);
  if(!fade)return h;
  let y=26.3-.3*clip((z-96)/16)*16-.3*clip((z-154)/20)*20;
  if(z>204){
    y-=.15*(z-204);
    fade*=1-ease((z-204)/10);
  }
  for(const f of flights)if(z>f.top&&z<f.foot)
    for(const [l,r] of f.runs)if(x>=l-.55&&x<=r+.55)
      y=min(y,tread(f,z))-.16*min(1,z-f.top,f.foot-z);
  return h+(y-off-h)*fade;
}
// Centre of the 32 by 64 metre tapis vert, between the two embroidered beds.
export const stagZ=54, stagScale=1.26, stagRadius=4.35*stagScale, stagApron=6.65*stagScale;
export const stagView={label:'Stag fountain',slug:'stag-fountain',aliases:'deer fountain bronze stag jeleń jelenia Hirschbrunnen',x:0,z:stagZ+15,yaw:0,pitch:.12};
export const beds=[],pools=[],terracePaths=[];

// The small knots sit between the two rose bosses. The larger ones
// occupy the broad ends of the triangular lawns beside the galleries.
export const firstKnots=[],firstYews=[];
for(const s of [-1,1]){
  for(const [u,z,w,d,lobes] of [[34,54,7.7,2.95,4],[65,65,10.6,8.7,8],[57,45,3.6,4.3,4]]){
    const x=s*u;
    const outline=Array.from({length:lobes*6},(_,i)=>{
      const a=i*2*PI/(lobes*6),r=.84+.16*cos(lobes*a);
      return [x+s*w*r*cos(a),z+d*r*sin(a)];
    });
    outline.push(outline[0]);
    firstKnots.push({x,z,w,d,outline});
  }
  for(const [u,z] of [[54,36],[75,56],[54,75],[76,75]])firstYews.push([s*u,z]);
}
const walk=(w,...p)=>terracePaths.push([p,w]);
function panel(p,kind){beds.push({p:[...p,p[0]],kind});}
panel([[-16,22],[16,22],[16,86],[-16,86]],'green');
for(const sign of [-1,1]){
  const p=(x,z)=>[sign*x,z];
  const bed=(coords,k)=>panel(coords.map(([x,z])=>p(x,z)),k);
  bed([[50,26],[80,56],[80,80],[50,80]],'turf');
  bed([[23,22],[45,22],[45,86],[23,86]],'scroll');
  for(const z of [117,144])bed([[12,z],[60,z],[60,z+5],[12,z+5]],'turf');
  for(const x of [19,36,53]){
    const cut=x===36?4:2;
    bed([[x-7+cut,126],[x+7-cut,126],[x+7,126+cut],[x+7,140-cut],
         [x+7-cut,140],[x-7+cut,140],[x-7,140-cut],[x-7,126+cut]],'rose');
  }
  bed([[7,183],[11,179],[47,179],[52,182],[54,186],[54,192],[52,196],[47,199],[11,199],[7,195]],'lawn');
  for(const x of [19.5,47.5])walk(x===19.5?7:4,p(x,20),p(x,91));
  walk(4,p(0,20),p(19.5,20),p(47.5,20));
  walk(6,p(0,91),p(19.5,91),p(47.5,91),p(58,91),p(84,91),p(84,85.5));
  walk(5,p(58,91),p(58,114));
  for(const z of [114,152])walk(4,...[0,12,58,65,84,140].map(x=>p(x,z)));
  walk(4,p(65,114),p(65,152));
  walk(4,p(58,152),p(58,176),p(58,189),p(58,202));
  walk(6,p(12,152),p(12,176));
  walk(4,p(0,176),p(12,176),p(58,176));
  walk(4,...[58,69,84,140].map(x=>p(x,189)));
  walk(4,p(0,202),p(58,202));

}
walk(5,[0,88],[0,96],[0,114],[0,152]);
walk(5,[0,176],[0,189],[0,202],[0,204]);
function inside(p,x,z){
  let hit=false;
  for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[u,v]=p[i];
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit;
  }
  return hit;
}
export function terraceBlocked(x,z,mounted=false){
  if(abs(x)>136&&towerBlocked(x,z,mounted))return true;
  const a=abs(x);
  if(z<19||z>205||a>143.3)return false;
  if(a<8 && hypot(a,z-stagZ)<stagRadius+(mounted?1.15:.48))return true;
  for(const f of flights)if(z>f.top-.36&&z<f.foot+.36)
    return mounted||!f.runs.some(([l,r])=>x>l+.46&&x<r-.46);
  if(z>175&&a>58){
    const d=hypot(a-69,z-189);
    return d>7.5&&d<10.4&&abs(z-189)>2.3;
  }
  return a<82&&beds.some(({p,kind})=>kind!=='green'&&inside(p,x,z));
}
export const terraceViews=[
  {label:'Grand staircase of the gardens',slug:'grand-stair',x:0,z:94,yaw:PI,pitch:-.25},
  {label:'Flower parterre',slug:'water-parterre',x:0,z:119,yaw:PI,pitch:-.2},
  {label:'Garden cascade',slug:'garden-cascade',x:0,z:182,yaw:0,pitch:.24}
];
export const terraceNames={
  'Stag fountain':['Fontanna z jeleniem','Hirschbrunnen'],
  'Grand staircase of the gardens':['Wielkie schody ogrodowe','Große Gartentreppe'],
  'Flower parterre':['Parter kwiatowy','Blumenparterre'],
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
