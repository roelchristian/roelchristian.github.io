import assert from 'node:assert/strict';
import {districtRoutes} from '../src/districtPlan.js';
import {views,ground,canStand,terrain} from '../src/estate.js';
import {matches} from '../src/map.js';
import {ponds,pondWater,pondOutline} from '../src/ponds.js';
import {section,onStage,stageY,keeper,skiff} from '../src/longPond.js';
import {pondDrive,pondPath,keeperWalk,pondLink} from '../src/valleyPlan.js';
import {roadRoutes} from '../src/roadRoutes.js';
import {roadAt} from '../src/roadFollow.js';
import {lakeSpan,carriagePoint,carriageControls,coachSpan} from '../src/carriage.js';
import {itinerary} from '../src/planner.js';
import {planRoute} from '../src/mapRoutes.js';
const site=views.find(v=>v.slug==='staw-dlugi');
for(const q of ['Staw Długi','Long Pond','Langer Teich'])assert(matches(q).includes(views.indexOf(site)),q);
assert(roadRoutes.some(r=>r.points===pondDrive));
assert(!roadRoutes.some(r=>r.points===pondPath || r.points===keeperWalk));
const ring=pondOutline(7,0);
const area=Math.abs(ring.reduce((s,[x,z],i)=>s+x*ring.at(i-1)[1]-z*ring.at(i-1)[0],0))/2;
assert(area>11000 && area<13000);
assert.equal(Math.max(...ring.map(p=>p[0]))-Math.min(...ring.map(p=>p[0])),300);
assert(section(1917)[1]<10);
assert.equal(ponds[7].depth,4.6);
assert(!canStand(keeper[0],keeper[1]) && !canStand(skiff[0],skiff[1]));
for(let z=-380.9;z<-368;z+=.2) {
  assert(onStage(1860,z) && canStand(1860,z) && !canStand(1860,z,true));
  assert.equal(ground(1860,z),stageY);
}
const [start,end]=lakeSpan('pond'),palace=carriagePoint(0,1);
const trip=itinerary(palace,site,'coach','pond');
assert.equal(trip.drive,end-start);
assert.equal(trip.lake,'pond');
assert(lakeSpan()[1]<start);
let worst=0,turn=0;
for(const dir of [1,-1]){
 let p=carriagePoint(start,dir);
 for(let d=start+1;d<end;d++){
  const q=carriagePoint(d,dir);
  assert(roadAt(q.x,q.z) && canStand(q.x,q.z,true));
  assert.equal(pondWater(q.x,q.z),null);
  assert(Math.hypot(q.x-p.x,q.z-p.z)<1.002);
  turn=Math.max(turn,Math.abs(Math.sin((p.heading-q.heading)/2)));
  if(q.x>1450)worst=Math.max(worst,Math.abs(terrain(q.x,q.z)-terrain(p.x,p.z)));
  p=q;
 }
}
console.log({area,drive:end-start,worst,turn});
assert(worst<.09);
assert(turn<.17);
const [x,z]=pondPath[0],[a,b]=pondPath.at(-1);
for(const mounted of [true,false]){
 const r=planRoute({x,z,mounted},{x:a,z:b});
 assert(r.points.length>5);
 assert.equal(r.points.some(([u,v])=>u>1830 && u<1890 && v< -425),!mounted);
}
const node=()=>({children:[],style:{},append(el){this.children.push(el)},setAttribute(k,v){this[k]=v}});
globalThis.document={body:node(),createElement:node};
const camera={...palace},coach=carriageControls(camera,ground,()=> 'en',()=>{},true);
coach.step(.1,false,false,false);
coach.choose();
const button=document.body.children[0].children.find(el=>el.textContent==='Long Pond circuit');
assert(button && !button.hidden);
button.onclick();
assert.equal(camera.carriage.lake,'pond');
camera.carriage.s=start+2500;
coach.step(.1,false,false,false);
coach.exit();
assert(coach.resume());
assert.equal(camera.carriage.terminus,end);
camera.carriage.s=end;
coach.step(.1,false,false,false);
assert.equal(camera.carriage,null);

// The circuit remains available when the coach takes the southern exit.
assert(roadRoutes.some(r=>r.points===pondLink));
for(const [path,p] of [[pondDrive,pondLink[0]],[districtRoutes[2][0],pondLink.at(-1)]])
  assert(path.some(([x,z])=>x===p[0] && z===p[1]));
for(let i=1;i<pondLink.length;i++){
  const [x,z]=pondLink[i-1],[a,b]=pondLink[i],d=Math.hypot(a-x,b-z),n=Math.ceil(d);
  let h=terrain(x,z);
  for(let j=1;j<=n;j++){
    const u=x+(a-x)*j/n,v=z+(b-z)*j/n,y=terrain(u,v);
    assert(roadAt(u,v) && canStand(u,v,true) && pondWater(u,v)===null);
    assert(Math.abs(y-h)*n/d<.095,[u,v,(y-h)*n/d].join(','));
    h=y;
  }
}
for(const stop of [8,9]){
  const [a,b]=coachSpan(0,stop);
  assert.deepEqual(coachSpan(stop,0),[b,a]);
  let gap=Infinity;
  for(let s=a;s<b;s+=2){
    const {x,z}=carriagePoint(s,1);
    assert(canStand(x,z,true),[stop,x,z].join(','));
    gap=Math.min(gap,Math.hypot(x-2420,z+486));
  }
  assert(gap<2);
}
