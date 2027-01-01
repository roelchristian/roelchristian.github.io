import {towerStep,towerGrade,towerBlocked,upperStairZ,limeWalkZ,flowerApronZ,lowerStairZ,lowerEndZ,lowerZ} from './towerWalkPlan.js';
// Heights above the water. Subtract the displacement field once, even
// where a horizontal tread crosses from one survey cell to another.
import {lift} from './gradeField.js';
const {abs,min,max,hypot,PI,cos,sin}=Math;
const clip=t=>min(1,max(0,t));
function ease(t){t=clip(t);return t*t*(3-2*t);}
export const flights=[
  {top:upperStairZ,foot:upperStairZ+16,level:26.3,steps:32,intervals:[[0,16],[9.6,16]],runs:[[-143,-137],[-61,-55],[-16,16],[55,61],[137,143]]},
  {top:lowerStairZ,foot:lowerStairZ+20,level:21.5,steps:40,intervals:[[0,14],[7.6,12],[14.4,14]],runs:[[-143,-137],[-61,-55],[-17,-7],[7,17],[55,61],[137,143]]}
];
export function tread(f,z){
  let k=0;
  for(const [offset,n] of f.intervals) k+=min(n,max(0,(z-f.top-offset)/.4));
  return f.level-.15*k;
}
// The four flights occupy the first 39 m of the falling northern avenue.
// Make the pauses long enough for a pair walking abreast to turn.
export const limeFlights=[146,156.8,166,175.5];
export function limeLevel(a){
  let y=26.3;
  for(const start of limeFlights)y-=1.5795*clip((a-start)/5);
  return y;
}
export function terraceStep(x,z){
  if(x<=-143&&x>=-182&&abs(z-limeWalkZ)<3.85)return limeLevel(-x)+.09-lift(x,z);
  if(z<upperStairZ||z>flights[1].foot||abs(x)>143)return towerStep(x,z);
  for(const f of flights)if(z>=f.top&&z<=f.foot)
    for(const [l,r] of f.runs)if(x>l&&x<r)return tread(f,z)+.065-lift(x,z);
}
function northernGrade(a){
  if(a<=143)return 26.3;
  if(a<182)return 26.3-(a-143)*6.318/39;
  if(a<240)return 19.982-(a-182)*4.982/58;
  if(a<280)return 15-(a-240)*.0625;
  return 12.5-(a-280)*.078;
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

  if(z>=86&&abs(x)>121&&abs(x)<169)y=towerGrade(x,z,y);
  if(x<=-143&&x>=-182&&abs(z-limeWalkZ)<8){
    const d=abs(z-limeWalkZ);
    y+=(limeLevel(-x)-lift(x,z)-y)*(1-ease((d-3.95)/4));
  }
  return y;
}
function gardenPlanes(x,z,h){
  // The lawn takes over at the brow. No separate axial road grade.
  if(z<12||z>=lowerEndZ+9||abs(x)>=338)return h;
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
  if(a>143&&z<146){
    const east=ease((z-12)/7)*max(ease((a-148)/6),clip((z-73)/12));
    const shoulder=ease((a-143)/11);
    const west=1-ease((z-upperStairZ+6*shoulder)/(36-21*shoulder));
    let target=x>0?26.3:northernGrade(a);
    if(x<0)target+=(20-target)*(1-ease((hypot(x+197,z-49.5)-10)/16));
    if(x<0){
      const bed=max(224-a,a-281,z-63);
      target+=(14.4-target)*(1-ease(bed/16));
      if(z<37)target=h+(target-off-h)*ease((z-14)/23)+off;
    }
    h+=(target-off-h)*east*west*(1-ease((a-330)/8))*(1-padWeight(x,z));
  }
  if(a>=163)return h;
  // Follow the curved gallery from the stair foot to the outer tower.
  // Blend both banks gradually where the promenade meets the balcony.
  const join=ease((a-89)/8);
  const start=max(19.25,min(a,89)-31.5)-7.5*join+36*ease((a-105)/27);
  let fade=ease((z-start)/(a>49?4+7*join:1.25));
  if(z<23.5&&a<10)fade*=ease((z-19.25)/4.25)+(1-ease((z-19.25)/4.25))*ease((a-6.45)/3.55);
  fade*=1-ease((a-143)/20);
  if(!fade)return h;
  let y=26.3-.3*clip((z-upperStairZ)/16)*16-.3*clip((z-lowerStairZ)/20)*20;
  if(z>lowerEndZ)fade*=1-ease((z-lowerEndZ)/(a<110?2:9));
  for(const f of flights)if(z>f.top&&z<f.foot)
    for(const [l,r] of f.runs)if(x>=l-.55&&x<=r+.55)
      y=min(y,tread(f,z))-.16*min(1,z-f.top,f.foot-z);
  return h+(y-off-h)*fade;
}
// Centre of the 32 by 64 metre tapis vert, between the two embroidered beds.
export const stagZ=54, stagScale=1.26, stagRadius=4.35*stagScale, stagApron=6.65*stagScale;
export const sideX=34,sideRadius=2.85,sideApron=3.85,halfWalk=5.5;
export {lowerZ,lowerEndZ};
export const flowerZ=128,ovalZ=90.25,ovalDepth=2.42,arbourRadius=8.2;
export const sideBasins=[stagZ,flowerZ,lowerZ].flatMap((z,i)=>
  [-sideX,sideX].map(x=>({x,z,level:[26.3,21.5,15.5][i]})));
export const crossHalf=2.6;
export const seats=[-69,69].flatMap(x=>[-1,1].map(s=>({x,s,z:lowerZ})));
export const seatArc=.52,seatRadius=6.5;
export const grassSteps=Array.from({length:5},(_,i)=>({z:lowerStairZ+4*i,h:21.5-1.2*i}));
export const stagView={label:'Stag fountain',slug:'stag-fountain',aliases:'deer fountain bronze stag jeleń jelenia Hirschbrunnen',x:0,z:stagZ+15,yaw:0,pitch:.12};
export const beds=[],pools=[],terracePaths=[];

// Retain the gallery knots and repeat their outlines below the stairs.
export const firstKnots=[],firstYews=[];
for(const s of [-1,1]){
  for(const [u,z,w,d,lobes] of [[17.5,lowerZ,5.6,4.45,4],[65,65,10.6,8.7,8],[57,45,3.6,4.3,4]]){
    const x=s*u;
    const outline=Array.from({length:lobes*6},(_,i)=>{
      const a=i*2*PI/(lobes*6),r=.84+.16*cos(lobes*a);
      return [x+s*w*r*cos(a),z+d*r*sin(a)];
    });
    outline.push(outline[0]);
    firstKnots.push({x,z,w,d,outline,h:z===lowerZ?15.5:26.3});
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
  for(const end of [-1,1]){
    const near=stagZ+end*halfWalk,far=stagZ+end*32;
    bed([[23,near],[45,near],[45,far],[23,far]],'scroll');
  }
  // Narrow the pendants to leave the transverse lime walk unobstructed.
  bed([[23,90],[27,87.3],[41,87.3],[45,90],[45,90.5],[41,93.2],[27,93.2],[23,90.5]],'oval');
  for(const z of [120.25,132.75])bed([[10,z],[54,z],[54,z+3],[10,z+3]],'ribbon');
  for(const x of [17,49]){
    const c=1.5,a=flowerZ-4.1,b=flowerZ+4.1;
    bed([[x-7+c,a],[x+7-c,a],[x+7,a+c],[x+7,b-c],
         [x+7-c,b],[x-7+c,b],[x-7,b-c],[x-7,a+c]],'rose');
  }
  const lawn=coords=>bed(coords.map(([u,v])=>[u,lowerZ+v]),'lawn');
  lawn([[7,-3.2],[11,-5.2],[26,-5.2],[30,-3.6],[28,-1.7],[28,1.7],[30,3.6],[26,5.2],[11,5.2],[7,3.2]]);
  lawn([[38,-3.6],[42,-5.2],[47,-5.2],[52,-3.6],[54,-1.7],[54,1.7],[52,3.6],[47,5.2],[42,5.2],[38,3.6],[40,1.7],[40,-1.7]]);
  for(const x of [19.5,47.5])walk(x===19.5?7:4,p(x,20),p(x,limeWalkZ));
  walk(4,p(0,20),p(19.5,20),p(47.5,20));
  walk(6,...[0,19.5,47.5,58,84].map(x=>p(x,limeWalkZ)));
  walk(5,p(58,limeWalkZ),p(58,flowerApronZ));
  for(const z of [flowerApronZ,138])walk(4,...[0,12,58,65,84,140].map(x=>p(x,z)));
  walk(4,p(65,flowerApronZ),p(65,138));
  walk(4,p(58,138),p(58,162),p(58,lowerZ),p(58,177));
  walk(6,p(12,138),p(12,162));
  walk(4,p(0,162),p(12,162),p(58,162));
  walk(4,...[58,69,84,140].map(x=>p(x,lowerZ)));
  walk(4,p(0,177),p(58,177));
}
walk(5,[0,88],[0,limeWalkZ],[0,upperStairZ],[0,flowerApronZ],[0,138]);
walk(5,[0,162],[0,lowerZ],[0,177],[0,lowerEndZ]);
function inside(p,x,z){
  let hit=false;
  for(let i=1;i<p.length;i++){
    const [a,b]=p[i-1],[u,v]=p[i];
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit;
  }
  return hit;
}
export function plantedBed(x,z){
  return Math.abs(x)<=80 && z>=22 && z<=175 && beds.some(b=>b.kind!=='green'&&inside(b.p,x,z));
}
export function terraceBlocked(x,z,mounted=false){
  if(mounted&&x< -143&&x> -182&&abs(z-limeWalkZ)<4)return true;
  if(abs(x)>136&&towerBlocked(x,z,mounted))return true;
  const a=abs(x);
  if(z<19||z>lowerEndZ+1||a>143.3)return false;
  if(abs(a-sideX)<5 && hypot(a-sideX,min(abs(z-stagZ),abs(z-flowerZ),abs(z-lowerZ)))<sideRadius+(mounted?1.15:.48))return true;
  if(abs(a-48.95)<.65&&[31,45,63,78].some(v=>abs(z-v)<.65))return true;
  if(a<8 && hypot(a,z-stagZ)<stagRadius+(mounted?1.15:.48))return true;
  for(const f of flights)if(z>f.top-.36&&z<f.foot+.36)
    return mounted||!f.runs.some(([l,r])=>x>l+.46&&x<r-.46);
  if(z>=flights[1].foot&&a>58){
    const d=hypot(a-69,z-lowerZ);
    if(abs(d-seatRadius)<(mounted?1.35:.78) && abs(a-69)<3.75)return true;
    return d>arbourRadius-1.15&&d<arbourRadius+1.25&&abs(z-lowerZ)>2.3;
  }
  if(mounted)return plantedBed(x,z);
  // The clipped skirts yield. Leave the woody centres of the tall yews solid.
  return a>=53&&a<=77&&z>=35&&z<=76&&firstYews.some(([u,v])=>(x-u)**2+(z-v)**2<.42**2);
}
export const terraceViews=[
  {label:'Grand staircase of the gardens',slug:'grand-stair',x:0,z:98,yaw:PI,pitch:-.25},
  {label:'Flower parterre',slug:'water-parterre',x:0,z:121,yaw:PI,pitch:-.2},
  {label:'Grass terraces',slug:'garden-cascade',x:0,z:166,yaw:0,pitch:.24}
];
export const terraceNames={
  'Stag fountain':['Fontanna z jeleniem','Hirschbrunnen'],
  'Grand staircase of the gardens':['Wielkie schody ogrodowe','Große Gartentreppe'],
  'Flower parterre':['Parter kwiatowy','Blumenparterre'],
  'Grass terraces':['Tarasy trawiaste','Rasenterrassen']
};

for(const sign of [-1,1]){
  const north=sign<0,side=north?'North':'South',slug=side.toLowerCase()+'-tower-';
  const walk=side+' tower walk',end=side+' tower terrace';
  terraceViews.push(
    {label:walk,slug:slug+'walk',x:140*sign,z:limeWalkZ,yaw:PI,pitch:-.1,aliases:'avenue promenade octagon'},
    {label:end,slug:slug+'terrace',x:156.5*sign,z:251,yaw:PI+sign*.5,pitch:-.115,aliases:'lake outlook stone seats'});
  terraceNames[walk]=north?['Aleja północnej wieży','Nördliche Turmallee']:['Aleja południowej wieży','Südliche Turmallee'];
  terraceNames[end]=north?['Taras północnej wieży','Nördliche Turmterrasse']:['Taras południowej wieży','Südliche Turmterrasse'];
}

// Spare surface bytes for the outdoor stonework. Decode before lamp lookup.
// Only the treads, radial paving and gravel take a shovel or a footprint.
export const gardenCap=116, gardenWalk=117;

// Fold the paired walks at the centre line. The upper lawn is unbroken
// except for the cross-walk to the stag. Below the roses the route divides
// around the grass cascade. Keep in step with gardenDistance in shaders.js.
export function clearedDistance(x,z){
  const a=abs(x);
  if(z<99){
    const end=min(abs(z-20.5),abs(z-limeWalkZ));
    const across=max(a-19.5,end);
    const along=max(abs(a-19.5),20.5-z,z-limeWalkZ);
    const cross=max(abs(z-stagZ),a-19.5,7-a);
    const circle=abs(Math.sqrt(a*a+(z-stagZ)**2)-7);
    return min(across,along,cross,circle,a+max(0,min(z-20.5,limeWalkZ-z)));
  }
  if(z<136)return a;
  if(z>164)return a;
  const turn=min(abs(z-138),abs(z-162));
  return min(max(turn,a-12),max(abs(a-12),138-z,z-162),max(a,min(z-138,162-z)));
}

// Shallow ornamental pools freeze sooner than the lake. Use accumulated
// cold so a passing flurry or a short sunny interval cannot flip the sheet.
export function basinFreeze(weather){
  return ease(((weather.cold??0)-.4)/5);
}
