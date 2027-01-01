import assert from 'node:assert/strict';
import {ground,canStand,views,trees} from '../src/estate.js';
import {iceCart} from '../src/parkroads.js';
import {parkSurface,parkVehicle} from '../src/parkSurface.js';
import {serviceRoom,servicePassage,serviceStep} from '../src/servicePlan.js';
import {gardenMask} from '../src/gardenYear.js';
import {matches} from '../src/map.js';
import {iceLandingView} from '../src/iceLanding.js';
import {kitchenPears} from '../src/grounds.js';
for(const [x,z] of kitchenPears)trees.push([x,z,.45]);

assert.equal(parkSurface(iceCart),'garden');
assert.equal(parkVehicle(iceCart),false);
let length=0,peak=0;
for(let i=1;i<iceCart.length;i++){
  const [x,z]=iceCart[i-1],dx=iceCart[i][0]-x,dz=iceCart[i][1]-z;
  const span=Math.hypot(dx,dz),n=Math.ceil(span*5);
  length+=span;
  for(const offset of [-.65,0,.65]){
    let previous;
    for(let k=0;k<=n;k++){
      const a=x+dx*k/n+offset*dz/span,b=z+dz*k/n-offset*dx/span;
      assert(canStand(a,b),[a,b].join(','));
      const y=ground(a,b);
      if(k)peak=Math.max(peak,Math.abs(previous-y)*n/span);
      previous=y;
    }
  }
}
assert(peak<.065,peak);
assert(length>190&&length<210);
const c={serviceRise:0};
assert(servicePassage(c,105.125,-60.9));
assert.equal(c.service,'kitchen');
for(let z=-60.8;z<=-58.5;z+=.1)assert(serviceStep(c,105.125,z));
for(let x=105.125;x<=108.6;x+=.1)assert(serviceStep(c,x,-58.5));
assert.equal(serviceRoom({...c,x:108.6,z:-58.5}),'Daily ice store');
for(let z=388;z<=401.5;z+=.2)assert(canStand(166,z));
assert.equal(ground(166,400.5),.75);
assert(!canStand(162.8,399));
assert(!canStand(166,400.5,true));
assert(matches('Eisernteplatz').includes(views.indexOf(iceLandingView)));
const work=(frozen,ice,h)=>!!(gardenMask({day:354,temp:-8,sky:[0,0,0],frozen,ice},h)&1<<25);
assert(work(true,.8,10)&&!work(true,.6,10)&&!work(false,.8,10)&&!work(true,.8,22));
console.log('Ice delivery',length.toFixed(2),'m, maximum grade',(100*peak).toFixed(2)+'%');
const {planRoute}=await import('../src/mapRoutes.js');
const store=views.find(v=>v.slug==='kitchen-ice');
const route=planRoute(views.find(v=>v.label==='Ice-house'),store);
assert.equal(route.mode,'walk');
assert(!route.via&&route.points.length>30);
assert(route.points.some(([x,z])=>Math.abs(x-116.4)<.1&&z< -40));
assert(Math.hypot(route.points.at(-1)[0]-store.x,route.points.at(-1)[1]-store.z)<.1);
