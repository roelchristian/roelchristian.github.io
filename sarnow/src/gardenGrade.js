// West garden. The staked levels are heights above the water, whereas
// terrain and collision live beneath the estate-wide rise. Undo it once
// at the point of sampling, including on the tilted Seehaus shoulder.
import {lift} from './gradeField.js';

const clamp=t=>t<0?0:t>1?1:t;
function ease(t){return t<=0?0:t>=1?1:t*t*(3-2*t);}
const mix=(h,y,w)=>h+(y-h)*w;
const bank=(d,r,b)=>ease((b-d)/(b-r));

// Set the three flights between the end of the winter gallery walk and
// the easternmost point of the lime oval. Keep both junctions clear.
export const limeHead=[-98.3,96], limeFoot=[-111,111];
const dx=limeFoot[0]-limeHead[0],dz=limeFoot[1]-limeHead[1];
export const stairRun=Math.hypot(dx,dz),stairGoing=.385;
const ux=dx/stairRun,uz=dz/stairRun;
const pitch=(stairRun-2.2-12*stairGoing)/2;
export const flights=[1.1,1.1+pitch,1.1+2*pitch];
export const stairTop=25.52,stairBottom=20.57,drop=(stairTop-stairBottom)/36;
export const stairPoint=(s,t=0)=>[limeHead[0]+s*ux-t*uz,limeHead[1]+s*uz+t*ux];
const along=(x,z)=>(x-limeHead[0])*ux+(z-limeHead[1])*uz;
const across=(x,z)=>Math.abs((z-limeHead[1])*ux-(x-limeHead[0])*uz);
function stairSurface(s){
  let y=stairTop;
  for(let i=0;i<3;i++)y-=12*drop*clamp((s-flights[i])/(12*stairGoing));
  return y;
}
export function stairFloor(x,z){
  const s=along(x,z);
  if(s>=0 && s<=stairRun && across(x,z)<1.65)
    return stairSurface(s)+.028-lift(x,z);
}
export function stairBlocked(x,z,riding){
  const s=along(x,z),u=across(x,z);
  // Leave room to turn onto the oval and the glasshouse path.
  return s>.54 && s<stairRun-.53 && u<2.4 && (riding||u>1.27);
}

// Short sections, indexed once rather than walking every bend for each
// blade of grass. The centre, both verges and the plan share the survey.
const cells=new Map();
const key=(x,z)=>Math.floor(x/8)*128+Math.floor(z/8);
export function gradePromenade(line,from,to,reach=12){
  let run=0;
  const points=line.map(([x,z],i)=>{
    if(i)run+=Math.hypot(x-line[i-1][0],z-line[i-1][1]);
    return {x,z,s:run};
  });
  // Ease the head and foot, maintaining a gentle middle gradient.
  const end=Math.min(5,run*.1);
  for(const p of points){
    const a=Math.min(p.s,run-p.s);
    const t=(a<end?a*a/(2*end):a-end/2)/(run-end);
    p.h=mix(from,to,p.s<run/2?t:1-t);
  }
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],u=b.x-a.x,v=b.z-a.z;
    if(u*u+v*v<1e-8)continue;
    const q={a,u,v,k:1/(u*u+v*v),dh:b.h-a.h,r:reach};
    for(let j=Math.floor((Math.min(a.x,b.x)-reach)/8);j<=Math.floor((Math.max(a.x,b.x)+reach)/8);j++)
      for(let m=Math.floor((Math.min(a.z,b.z)-reach)/8);m<=Math.floor((Math.max(a.z,b.z)+reach)/8);m++){
        const id=j*128+m;
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(q);
      }
  }
}
function walks(x,z,h){
  const nearby=cells.get(key(x,z));
  if(!nearby)return h;
  let best=Infinity,level=h,sum=0,total=0,weight=0;
  for(let i=0;i<nearby.length;i++){
    const {a,u,v,k,dh,r}=nearby[i];
    const p=x-a.x,q=z-a.z,t=clamp((p*u+q*v)*k);
    const d2=(p-t*u)**2+(q-t*v)**2;
    if(d2>=r*r)continue;
    const y=a.h+dh*t;
    if(d2<best){best=d2;level=y;}
    // Blend the two sloping banks continuously inside a returning bend.
    const w=bank(Math.sqrt(d2),1.65,r);
    const f=w*w/(1+d2);
    sum+=y*f;total+=f;weight=Math.max(weight,w);
  }
  if(!total)return h;
  const target=mix(sum/total,level,bank(Math.sqrt(best),1.6,3.6));
  return mix(h,target,weight);
}

function north(x,z,h){
  // Merge the gallery apron and the narrow cross path into one bank.
  const verge=96+(x+88.5)*.203;
  const t=clamp((x+88.5)/39.5);
  const link=bank(Math.abs(z-verge),1.1,7)*bank(Math.abs(x+68.75),19.75,24);
  h=mix(h,25.96+.16*t,link);
  if(x< -90 && z<122){
    const s=along(x,z),u=across(x,z);
    const width=bank(u,2.35,9.5)*bank(Math.abs(s-stairRun*.5),stairRun*.5,stairRun*.5+5);
    // Sink the supporting bank slightly below the paving so the coarse
    // terrain triangles cannot emerge through the stone landings.
    const cut=.17*bank(u,1.7,2.35)*ease(s/.85)*ease((stairRun-s)/.85);
    h=mix(h,stairSurface(s)-cut,width);
  }
  return mix(h,20.58,bank(Math.hypot(x+78,z-130),2.45,8));
}

// Keep the six garden steps, the camber at the carriage crossing and
// the level standing ground above the landing. Two gently eased slopes
// replace the breaks in the old bank at 160 and 225 metres.
function axis(z){
  // Join the two profiles across the drive as well as at its centre.
  // The turf beyond the oblique wheel tracks shares this tangent.
  if(z>=212.5 && z<=217.5)return 13.81-.052*(z-212.5);
  const upper=z<215;
  const a=upper?.067:.044,b=upper?.045:0;
  const length=upper?67.5:68.5,start=upper?22.96:13.55;
  const d=upper?z-145:z-217.5,end=6;
  const g=((upper?9.15:9.94)-end*(a+b)/2)/(length-end);
  // Integrate a constant grade with rounded changes over the first and
  // last six metres. This keeps the middle of each lawn below 16%.
  const t=Math.min(end,d),r=Math.max(0,d+end-length);
  return start-g*d+(g-a)*t*(1-t/(2*end))+(g-b)*r*r/(2*end);
}

export function gardenGrade(x,z,base){
  const a=Math.abs(x);
  if(z<89 || z>312.5 || a>123 || (z>230 && a>39) || (z<129 && x> -43))return base;
  const rise=lift(x,z);
  let h=base+rise;
  if(x< -43 && z<174){
    // Keep the glasshouse foundation and the graded esplanade level
    // through their last cross walk, then ease into the gallery apron.
    const apron=ease((z-93)/3);
    if(apron)h=mix(h,north(x,z,h),apron);
  }
  if(a>25 && a<123 && z>96 && z<230){
    const apron=x<0 ? ease((z-96)/4)*ease((a-42)/7) : 0;
    const edge=x>0?ease((110-x)/7)*ease((z-149)/4+Math.max(0,58-x)*.1):1;
    const start=x<0?Math.max(apron,ease((z-140)/5)):ease((z-142)/5);
    // Blend into the original graded drive before the pair of side
    // walks meet it. Keep the drive elevation through the junctions.
    const road=x<0 ? 202.5-.10*(x+39) : 217.9-.013*(x-34);
    const shoulder=ease((road-z-2.1)/6);
    const w=start*edge*ease((a-25)/7)*ease((123-a)/6)*shoulder;
    if(w>0)h=mix(h,walks(x,z,h),w);
  }
  if(z>135 && z<154 && a>35){
    // Draw the transition farther up the parterre approach, keeping the
    // level seat and the short lower lip of each bay in their old places.
    const d=z-144.5,u=Math.abs(a-45);
    const chord=Math.sqrt(Math.max(0,3.82*3.82-u*u));
    const w=d<0 ? bank(u,3.82,5.15)*ease((z-135)/(9.5-chord))
                : bank(Math.hypot(u,d),3.82,5.15);
    h=mix(h,22.99,w);
  }
  if(z>145 && z<288 && a<39){
    // The wheel tracks lie obliquely across the allée. Spare their
    // transverse fall and feather the lawn into their existing verges.
    const road=214.53+x*(x<0?.312:.145);
    // Narrow the axial grading above the lake, leaving the southern
    // walk and the return bend on their own surveyed road beds.
    const width=33-26*ease((z-216)/45);
    const w=bank(a,4,width)*ease((z-145)/5)*ease((288-z)/2)*
      ease((Math.abs(z-road)-2.3)/2.7);
    h=mix(h,axis(Math.min(286,z)),w);
  }
  // Carry the existing lawn into the hollow inside the long southern
  // turn. The old survey crest left between the graded walks stood
  // seven metres above the avenue, hiding the drive from the seat.
  // Feather the low grassy shoulder into the uphill turn and its return.
  if(x>5 && x<49 && z>176 && z<216){
    const uphill=174+.19*x+.0015*x*x;
    const downhill=218-.93*Math.max(0,x-36);
    const weight=ease((x-5)/10)*ease((49-x)/7)*
      ease((z-uphill-2)/7)*ease((downhill-z-2)/6);
    const crown=Math.max(0,1-((x-26)/21)**2-((z-198)/17)**2);
    // The drive dips at its southern crossing. Draw that fall up
    // through the grass to avoid a shelf immediately above the wheels.
    const dip=.99*ease((x-4)/19)*ease((41-x)/12)*ease((z-203)/13);
    h=mix(h,axis(z)+1.05*crown*crown-dip,weight);
  }
  if(z>290 && z<312.5 && a<13){
    const w=bank(a,4.6,11)*ease((z-290)/1.5);
    h=mix(h,3.61-.098*(z-290)+.076*ease((z-310)/2),w*ease((312.5-z)/.5));
  }
  return h-rise;
}
