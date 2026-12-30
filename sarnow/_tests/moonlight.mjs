import assert from 'node:assert/strict';
import {daylight} from '../src/daylight.js';
import {moonlight,moonCloud} from '../src/sky.js';
import {randomStream} from '../src/mesh.js';

const clear={sky:[.035,0,0,.012],cycle:[1,0,0,0]};
const partly={...clear,sky:[.46,0,0,.055]};
const full=daylight(240,276,clear);
const quarter=daylight(1410,150,clear);
const crescent=daylight(1290,177,clear);
const path=(light,w=clear,cloud=0)=>moonlight(light,w,cloud).silver;
assert.ok(full.moon[2]>.9 && full.moon[1]>.2 && full.fraction>.99);
assert.ok(path(full)>.95 && path(quarter)>.15 && path(quarter)<.28);
assert.ok(path(crescent)>.01 && path(crescent)<.08);
assert.equal(path({...full,fraction:0}),0);
assert.equal(path({...full,moon:[0,-.04,1]}),0);
assert.equal(path({...full,solar:[0,.23,1]}),0);
assert.equal(path(full,{...clear,sky:[.96,0,0,.17]}),0);
assert.ok(path(full,{...clear,fog:1})<.025);
assert.ok(path(full,partly,0)>path(full,partly,.35));
assert.ok(path(full,partly,.35)>path(full,partly,.85));
assert.equal(path(full,partly,1),0);

// The red channel repeats with linear filtering, and remains independent
// of the shore-distance and gravel fields packed alongside it.
const grain=new Uint8Array(4*256*256),rng=randomStream(18);
for(let i=0;i<grain.length;i+=4) grain[i]=rng()*256;
const at=x=>moonCloud(grain,full,partly,[x,0]);
const initial=at(0);
for(let i=0;i<grain.length;i+=4) grain.fill(255,i+1,i+4);
assert.equal(at(0),initial);
const series=Array.from({length:200},(_,i)=>path(full,partly,at(i*100)));
assert.ok(Math.max(...series)>.8 && Math.min(...series)<.04);
assert.ok(Math.abs(at(0)-at(.0001))<.001);
for(let d=1;d<=365;d+=3) for(let m=0;m<1440;m+=17) {
  const sky=daylight(m,d,partly);
  const cloud=moonCloud(grain,sky,partly,[m,-m]);
  const {silver,direct}=moonlight(sky,partly,cloud);
  assert.ok(cloud>=0 && cloud<=1 && silver>=0 && silver<=direct && direct<=1);
  if(sky.moon[1]<=0 || sky.solar[1]>=0) assert.equal(silver,0);
}
