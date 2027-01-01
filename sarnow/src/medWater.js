// Three through roads cross the Medweżanka. Derive the seats from the
// actual road chords, keeping surface, map and wheel height coincident.
import {districtRoutes} from './districtPlan.js';
import {valleyRoads} from './valleyPlan.js';
import {medChannels,medCourse} from './valleyWater.js';
export const medBridges=[];
for(const [line,width] of [districtRoutes[0],valleyRoads[3],districtRoutes[7]]){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[a,b]=line[i],u=a-x,v=b-z,len=Math.hypot(u,v);
    if(Math.min(x,a)>-1700||Math.max(z,b)<-2218||Math.min(z,b)>-120)continue;
    for(const [water] of medChannels)for(let j=1;j<water.length;j++){
      const [r,s]=water[j-1],[p,q]=water[j],dx=p-r,dz=q-s,det=u*dz-v*dx;
      if(!det)continue;
      const t=((r-x)*dz-(s-z)*dx)/det,k=((r-x)*v-(s-z)*u)/det;
      if(t>0&&t<=1&&k>0&&k<=1){
        const X=x+u*t,Z=z+v*t;
        medBridges.push([X,Z,u/len,v/len,width+.56,medCourse(X,Z).level]);
      }
    }
  }
}
const fade=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
export function medDeck(x,z){
  if(x> -1700||z> -120||z< -2218)return false;
  for(const [a,b,u,v,w] of medBridges)
    if(Math.abs((x-a)*u+(z-b)*v)<10&&Math.abs((x-a)*v-(z-b)*u)<w/2)return true;
  return false;
}
export function medBed(x,z,h){
  // From the final station the district channel continues to the Trudnica.
  // Do not restore a rounded terminal bank across the outgoing bed.
  if(x> -1670||z> -76||z< -2217||x< -2290)return h;
  const c=medCourse(x,z);
  // Retain an uneven, low inundation shelf before the rougher ground
  // rises. Restore the brook through both road embankments.
  if(c&&c.edge<11)h+=(c.level+c.bed-h)*(1-fade((c.edge-2)/9));
  for(const [a,b,u,v,w,y] of medBridges){
    const along=(x-a)*u+(z-b)*v,d=Math.abs(along),e=Math.abs((x-a)*v-(z-b)*u);
    const forest=b< -1000;
    if(d>(forest?155:48)||e>w/2+14)continue;
    const seat=y+.62;
    if(forest){
      // This long forest chord descends from the ridge on the south
      // side. Cut into the bluff gradually, leaving the wet bed beneath
      // the deck and easing level again on the two broad shoulders.
      const rise=b< -1300?(along<0?7.12:1.45):(along<0?.5:3.4);
      const grade=seat+rise*fade((d-10)/108);
      const cut=fade((d-5)/4)*fade((155-d)/55)*fade((w/2+14-e)/13);
      h+=(grade-h)*cut;
    }else{
      const blend=fade((d-5)/4)*fade((48-d)/37)*fade((w/2+8-e)/7);
      h+=(seat-h)*blend;
    }
  }
  return h;
}
