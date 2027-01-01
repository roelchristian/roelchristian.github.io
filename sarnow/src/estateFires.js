// Existing tiled heaters stay closed. Only the Seehaus grate, the new
// stone hearth and the mouth of the bread oven expose their fires.
import {innFloor,world as innPoint} from './innPlan.js';
import {villageRooms} from './villageRoomsPlan.js';
import {porters,lodgeRidge,sill} from './lodgePlan.js';
import {palaceFloor} from './palaceThresholds.js';
import {seeSite,seePoint} from './seeWalk.js';
import {cottages,cottageLine} from './farmPlan.js';

export const extraStacks=[];
export function estateFires(terrain) {
  const fires=[];
  extraStacks.length=0;
  function stack(x,y,z,height) {
    extraStacks.push([x,y,z,height]);
    return [x,y,z];
  }
  function add(x,y,z,dx,dz,width,kind,use,flue,service,tone) {
    fires.push({x,y,z,dx,dz,width,kind,use,flue,service,tone});
  }
  function closed(x,y,z,use,flue,service) {
    add(x,y,z,1,0,1,'insert',use,flue,service);
  }
  function at(point,u,y,v) {
    const [x,z]=point(u,v);
    return [x,y,z];
  }

  // The fire irons in seeFurniture are on the positive local u face.
  const {angle,floor}=seeSite;
  const lake=(u,y,v)=>at(seePoint,u,floor+y,v);
  add(...lake(-4.40,.16,2.84),Math.cos(angle),Math.sin(angle),1.24,
    'grate','pavilion',lake(-4.84,9.849,2.85));
  for(const s of [-1,1]) for(const [u,v,stackV,h] of [
    [11.16,5.71,5.71,11.7],[12.8,5.71,5.71,11.7],
    [21.08,5.71,-4.98,10.51],[23.98,-5.74,-5.74,10.51]
  ]) closed(...lake(s*u,0,v),'pavilion',lake(s*u+.18,h+.309,stackV));
  for(const f of fires) f.see=true;

  // The enclosed changing room backs the lakeside hearth. Neither
  // the open boat wells nor the shed has a fire.
  add(-21.37,1.24,318.43,0,1,1.55,'open','pavilion',
    stack(-21.37,7.12,318.35,2.57),undefined,0xb6a187);

  // Gallery stove, then closed stoves against the cross walls of the
  // harness room and equerry's office. No fire among horses or fodder.
  const riding=terrain(141,-354);
  closed(151.52,riding+3.895,-332.2,'riding',stack(150.85,riding+10.8,-332.2,3.53));
  for(const [service,z,wall,face] of [['harness',-226,13,-1],['orders',-284,6,1]]) {
    add(115.4,22.29,z+wall+face*.10,0,face,.69,'iron','riding',
      stack(115.4,terrain(113,z)+10.1,z+wall,2.6),service);
  }
  for(const {x,z,sign} of porters) {
    const y=terrain(x,z);
    closed(x,y+sill,z,'lodge',[x,y+lodgeRidge+.93,z+sign*.19]);
  }
  // Keep the iron box in the enclosed clerk's room, off the dusty
  // packing, gearing and stone floors. Use the brick shaft at bay 2.
  add(-495.75,.93,100.34,-1,0,.69,'iron','service',[-493.19,16.82,104.1075],'mill');

  const service=palaceFloor+.29;
  const pot=side=>[102.97,palaceFloor+13.6+(side>0?1.16:.76)+.64,
    -45+side*32*3/14+(side>0?0:.235)];
  add(108.085,service+.875,-51.49,-1,0,1.05,'grate','bake',pot(-1),'kitchen');
  closed(99.19,service,-47.32,'range',pot(1),'kitchen');
  // The two communal rooms get first call on fuel. The long rows of
  // small bedrooms, linen cupboards and attic stores do not.
  const annexe=side=>[101+side*42*.24-.224,terrain(101,-100.5)+17.938,-100.13];
  add(107.12,service,-98.30,1,0,.92,'tile','service',annexe(1),'annexe',0x757e65);
  for(const [x,y,side] of [[116.12,service,1],[101.12,service+3.32,-1]])
    add(x,y,-102.85,1,0,.69,'iron','service',annexe(side),'annexe');

  const base=innFloor(terrain);
  for(const [u,v,a,b,h,use] of [[-7.63,-.35,-7.63,-.52,8.438,'inn'],
    [7.83,-1.57,7.83,-.52,8.438,'inn'],[-7.32,-10.27,-7.27,-10.2,5.898,'range']])
    closed(...at(innPoint,u,base,v),use,at(innPoint,a,base+h,b),'inn');

  // The master cooks in his lodging even when the classroom is cold.
  for(const [id,u,v,h,use] of [['school',-.09,-4.8,4.24,'service'],
    ['school',4.43,1.86,4.24,'house'],['halpern',7.36,-.13,3.9,'house'],
    ['post-office',4.2,.78,3.61,'house'],['office',-8.39,.09,3.47,'service'],['apothecary',-.43,-2.48,5.84,'house']]) {
    const {world,x,z,w,d,base}=villageRooms.get(id),y=terrain(x,z)+h;
    const chem=id==='apothecary';
    const flue=chem?at(world,(w/2+.67-(d/2+.65)*.88)*.61,y+d*.377+.685,-.43):
      at(world,w*.28,y+Math.min(4.46,d*.408)+.78,-.3);
    closed(...at(world,u,base(terrain)+(chem?3.09:0),v),use,flue,id);
  }
  // farm.js seats the roof on the highest sample of each footprint.
  for(const [x,z,w,d,id] of [...cottages.map((z,i)=>[cottageLine,z,9,18,'cottage'+(i+1)]),
    [207,-400,9,18,'bailiff'],[218,-222,12,31,'laundry']]) {
    let y=-Infinity;
    for(let i=-2;i<=2;i++) for(let j=-2;j<=2;j++)
      y=Math.max(y,terrain(x+w*i/4,z+d*j/4));
    const cottage=id.startsWith('cottage'),top=y+(cottage?3.35:4.05)+w*.36+1.285;
    if(id==='laundry') {
      for(const u of [-2.8,7.75]) closed(x+.22,22.29,z+u,'wash',[x,top,z+u],id);
    } else {
      const flue=[x,top,z+4.5];
      closed(x+(cottage?0:2.46),22.29,z+(cottage?4.5:4.22),'house',flue,id);
      if(cottage) closed(x+2.84,22.29,z-3.25,'house',flue,id);
    }
  }
  return fires;
}
