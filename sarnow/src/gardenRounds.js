// Coordinates in metres south and west. Each building shares its survey
// with the clipping tests, the model, the map and the shelter check.
import {lift} from './gradeField.js';
export const houses=[],roundViews=[],roundNames={};
function visit(label,pl,de,slug,x,z,yaw=0){
  roundNames[label]=[pl,de];
  roundViews.push({label,slug,x,z,yaw,pitch:-.09,aliases:pl+' '+de});
}
function house(label,pl,de,slug,x,z,w,d,kind){
  houses.push({x,z,w,d,kind});
  visit(label,pl,de,slug,x,z+d/2+4);
}
house('Family loggia','Loggia rodzinna','Familienloggia','family-loggia',153,-14,10,5,'loggia');
house('Games pavilion','Pawilon gier','Spielpavillon','games-pavilion',246,248,15,7,'games');
house('Ornamental dairy','Mleczarnia parkowa','Parkmeierei','park-dairy',404,137,13,8,'dairy');
house('Lower Belweder','Dolny Belweder','Unteres Belvedere','lower-belweder',455,-55,7,4,'lookout');
house('Willow shelter','Altana wierzbowa','Weidenlaube','willow-shelter',205,652,8,5,'picnic');
visit('Tennis lawn','Kort trawiasty','Rasentennisplatz','tennis-lawn',253,280,0);
// Look back across the terraces from the crown of the southern shoulder.
visit('South prospect','Taras południowy','Südterrasse','south-prospect',140,236,Math.atan2(-140,236));
roundViews.at(-1).pitch=.065;
roundViews.at(-1).aliases+=' southern eminence palace view południowe wzgórze Südhöhe';
visit('Seehaus garden','Ogród willi nad jeziorem','Seehausgarten','seehaus-garden',-26,703,1.57);
export const tennis=[253,268,34,17];
const pads=houses.map(p=>[p.x,p.z,p.w+1,p.d+1,5]);
pads.push([246,224,41,33,10],[253,268,35,18,8]);
const abs=Math.abs;
const cells=new Map();
for(const p of pads){
  const [x,z,w,d,r]=p;
  for(let i=Math.floor((x-w/2-r)/16);i<=Math.floor((x+w/2+r)/16);i++)
    for(let j=Math.floor((z-d/2-r)/16);j<=Math.floor((z+d/2+r)/16);j++){
      const k=i*256+j;
      if(!cells.has(k))cells.set(k,[]);
      cells.get(k).push(p);
    }
}
const near=(x,z)=>x>=140&&x<460&&z>=-142&&z<665?cells.get(Math.floor(x/16)*256+Math.floor(z/16)):null;
export function gardenReserve(x,z){
  return near(x,z)?.some(([u,v,w,d])=>abs(x-u)<w/2+3&&abs(z-v)<d/2+3);
}
// Sample the original survey once per footprint, outside the terrain wrapper.
export function gardenBench(x,z,h,original){
  if(x>193&&x<301&&z>174&&z<305){
    // The two lawns lie on shallow benches with a level verandah between.
    const t=Math.min(1,Math.max(0,215-x,x-277,199-z,z-281)/21);
    const run=Math.max(0,Math.min(20,z-240));
    const y=23.58-.002*(z-224)-.056*run+.023*Math.max(0,206-z);
    h+=(y-lift(x,z)-h)*(1-t*t*(3-2*t));
  }
  const list=near(x,z);
  if(!list)return h;
  for(const p of list){
    const [u,v,w,d,r]=p;
    const t=Math.max(0,abs(x-u)-w/2,abs(z-v)-d/2)/r;
    if(t>=1)continue;
    p.level??=v===248?23.08:w>30?(v===224?23.58:22.372):original(u,v)+lift(u,v);
    h+=(p.level-(w>30?.002*(z-v):0)-lift(x,z)-h)*(1-t*t*(3-2*t));
  }
  return h;
}
export function sheltered(x,z){
  return near(x,z)&&houses.some(p=>abs(x-p.x)<p.w/2&&abs(z-p.z)<p.d/2);
}
export function roundBlocked(x,z,mounted){
  if(!near(x,z))return false;
  if(abs(x-253)<.38&&abs(z-268)<6.9)return true;
  if(mounted&&x>225&&x<272&&z>207&&z<278)return true;
  for(const {x:a,z:b,w,d,kind} of houses){
    const u=abs(x-a),v=z-b,l=w/2,r=d/2;
    if(u>l+.35||abs(v)>r+.35)continue;
    if(mounted)return true;
    if(abs(v-r)<.4&&(abs(u-l)<.4||abs(u-l/3)<.4))return true;
    if(kind==='dairy'||kind==='games'){
      if(v<.84&&(u>l-.38||v< -r+.4||v>.1&&u>1||abs(u-l*.52)<.34&&v< -1))return true;
      if(v< -r+1.22&&u<l-.44)return true;
    }else if(abs(v+r)<.38&&(abs(u-l)<.4||abs(u-l/3)<.4))return true;
    if(v< -.45&&v> -1.6&&abs(u-l*.68)<1.18)return true;
    if(kind==='picnic'&&u<1.95&&abs(v)<.8)return true;
  }
  return false;
}
