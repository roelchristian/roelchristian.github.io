import assert from 'node:assert/strict';
import {ridgePoint,ridgeVisibility,softwareRidges} from '../src/carpathians.js';
import {bearing,mount} from '../src/telescope.js';
import {raster} from '../src/raster.js';

const {yaw,pitch}=bearing(4),s=Math.sin(yaw),c=Math.cos(yaw);
assert.ok(yaw>Math.PI/2 && yaw<Math.PI*.75);
let previous=-Infinity;
for(let j=0;j<4;j++) {
  assert.deepEqual(ridgePoint(j,0),ridgePoint(j,1));
  let north=-Infinity,south=-Infinity,closest=Infinity,elevation;
  for(let i=0;i<4096;i++) {
    const [x,y,z]=ridgePoint(j,i/4096);
    if(x<0) north=Math.max(north,y);
    else south=Math.max(south,y);
    const dx=x-mount.x,dz=z-mount.z;
    const off=Math.abs(Math.atan2(dx,-dz)-yaw);
    if(off<closest) {
      closest=off;
      elevation=Math.atan2(y-mount.y,Math.hypot(dx,dz));
    }
  }
  assert.ok(north<south);
  if(j>=2) assert.ok(north<.5*south && south>500);
  assert.ok(elevation>previous && elevation<.04,'The divides should be distinct and low on the horizon');
  previous=elevation;
}
assert.ok(previous>pitch);

const fair={sky:[.2,0,0,0],cycle:[1,0,0,0]},fog={sky:[.8,.6,0,.9]};
const high=ridgeVisibility(mount.y,fair),low=ridgeVisibility(8,fair);
const hazy=ridgeVisibility(mount.y,{sky:[.2,0,0,.55]});
assert.ok(high.every((a,i)=>a>low[i] && (!i || a<high[i-1])));
assert.ok(hazy[3]/high[3]<hazy[0]/high[0]);
assert.deepEqual(ridgeVisibility(mount.y,fog),[0,0,0,0]);

// A nearby object must still cover the hills in the software eyepiece.
const pixels=new Uint32Array(81),buffer=raster(9,9,pixels),p=new Float64Array(9);
function project(k,x,y,z) {
  x-=mount.x;z-=mount.z;
  p[k]=c*x+s*z;p[k+1]=y-mount.y;p[k+2]=s*x-c*z;
}
function draw(weather) {
  softwareRidges({...mount,yaw,scope:true},weather,{ambient:[1,1,1],sun:[0,1,0],beam:[1,1,1]},
    project,p,buffer,()=>0xff112233,.075);
}
buffer.begin(60,.12);
draw(fog);
assert.equal(buffer.depth[40],0);
draw(fair);
assert.ok(buffer.depth[40]>0 && buffer.depth[40]<.001);
buffer.draw([-2,-2,8,2,-2,8,0,2,8],1);
draw(fair);
assert.equal(pixels[40],1);

// A cold ridge retains its mantle into April after the valley and lower
// spurs have thawed. Weather changes alter both the level and the cloud.
import {mountainWeather,mountainDrift} from '../src/carpathians.js';
import {weatherAt,defaults} from '../src/weather.js';
const normal=day=>weatherAt(day,840,0,1895,{...defaults,variability:'Off'});
const april=normal(94),line=mountainWeather(april)[0];
assert.equal(april.cycle[3],0);
assert.ok(line>300 && line<710);
assert.ok(mountainWeather(normal(15))[0]<0);
assert.ok(mountainWeather(normal(195))[0]>1100);
assert.ok(mountainWeather({...april,groundTemp:april.groundTemp+4})[0]>line);
const fine=mountainWeather(fair),wet=mountainWeather(fog);
assert.ok(fine[1]>wet[1] && fine[2]<wet[2] && fine[3]<wet[3]);
const drift=mountainDrift(),wind=[1,0,.5];
drift(1,wind);
assert.deepEqual([...drift(1.25,wind)],[2.75,0]);
assert.deepEqual([...drift(1.25,wind)],[2.75,0]); // reflection
assert.deepEqual([...drift(1.50,[0,1,.5])],[2.75,2.75]);
assert.deepEqual([...drift(0,[0,0,0])],[2.75,2.75]); // reduced motion
