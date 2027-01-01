import assert from 'node:assert/strict';
import {canStand,ground,terrain,views} from '../src/estate.js';
import {buildPark} from '../src/park.js';
import {erlenSweep,loggiaWalk,erlenHalt} from '../src/parkroads.js';
import {brookWalks,footBridge} from '../src/erlenBrookPlan.js';
import {bridges,channelAt,deck} from '../src/waterways.js';
import {carriageControls,carriagePoint,lakeSpan} from '../src/carriage.js';
import {matches,visibleViews} from '../src/map.js';
import {planRoute} from '../src/mapRoutes.js';

if(process.env.FULL_PARK)buildPark();
const [x,z,u,v]=bridges[1];
for(const side of [-1,1]) {
  for(let d=0;d<=3.2;d+=.05)assert(canStand(x-side*v*d,z+side*u*d));
  assert.equal(deck(x-side*v*3.575,z+side*u*3.575),false);
}
assert(channelAt(-110,705).edge< -5);
assert(!canStand(footBridge[0],footBridge[1],true));
function check(line,mounted=false){
  let previous;
  for(let i=1;i<line.length;i++) {
    const [a,b]=line[i-1],[c,d]=line[i];
    const count=Math.ceil(Math.hypot(c-a,d-b)*5);
    for(let k=0;k<=count;k++) {
      const x=a+(c-a)*k/count,z=b+(d-b)*k/count,h=ground(x,z);
      if(!canStand(x,z,mounted))throw Error('blocked at '+[x,z]);
      if(previous!==undefined && Math.abs(h-previous)>.21)throw Error('step at '+[x,z,previous,h]);
      previous=h;
    }
  }
}
for(const line of [...brookWalks,loggiaWalk,[[-93,717],[-93,705]]])check(line);
check(erlenSweep,true);
const sites=['erlen-halt','erlenloggia','alder-bridge','erlensteg'].map(slug=>views.find(v=>v.slug===slug));
for(const site of sites) {
  assert(canStand(site.x,site.z),site.label);
  assert(matches(site.label).includes(views.indexOf(site)));
  assert(visibleViews(site,390,280).includes(views.indexOf(site)));
}
for(const [from,to] of [[0,1],[1,2],[2,3]]) {
  const route=planRoute(sites[from],sites[to]);
  assert(route?.points?.length>1);
  console.log(sites[from].label,'to',sites[to].label,route.points.length);
  check(route.points);
}
const node=()=>({style:{},children:[],append(el){this.children.push(el);},prepend(el){this.children.unshift(el);},setAttribute(){}});
const body=node();
globalThis.document={body,createElement:node};
const camera={...carriagePoint(0,1)},coach=carriageControls(camera,ground,()=>'en',()=>{},true);
assert(coach.departTo(0,true,false,true));
const button=key=>body.children[0].children.find(e=>e.className==='coach-'+key);
button('more').onclick();
assert(!button('next').hidden);
button('next').onclick();
assert(camera.carriage.target<lakeSpan()[1]);
const target=camera.carriage.target;
const stop=carriagePoint(target,1);
assert(Math.hypot(stop.x-erlenHalt[0],stop.z-erlenHalt[1])<.25);
camera.carriage.s=target-5;
for(let i=0;i<250&&camera.carriage;i++)coach.step(.1,false,false,false);
assert(!camera.carriage && coach.parked());
assert(coach.resume() && camera.carriage.target===lakeSpan()[1]);
console.log('Erlenhain balconies, grove, loggia, mapped walks, alighting and resumption passed.');

// The arrival view must look through the central opening to the brook.
const portico=sites[1];
const axis=z=>portico.x+(portico.z-z)*Math.tan(portico.yaw);
assert(Math.abs(axis(709.79)+93)<.85);
assert(channelAt(axis(687),687).edge<0);
check([[portico.x,portico.z],[axis(705.8),705.8]]);
