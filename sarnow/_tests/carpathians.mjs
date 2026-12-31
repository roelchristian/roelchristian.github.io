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
assert.deepEqual(ridgeVisibility(mount.y,{sky:[.91,0,0,.96],fog:1}),[0,0,0,0]);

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

// The new wooded divides must clear the coarse terrain grid, close
// without a seam, and leave the southern mountain sightline unobstructed.
import {hillProfiles,mountainWeight} from '../src/outerHills.js';
import {BELWEDER} from '../src/hillPlan.js';
const hills=hillProfiles();
assert.equal(hills.length,3);
assert.equal(hills,hillProfiles());
assert.ok(hills.reduce((sum,row)=>sum+row.length/4-1,0)<5000);
for(const row of hills) {
  assert.deepEqual(row.slice(0,4),row.slice(-4));
  assert.ok(row.every(Number.isFinite));
  for(let k=0;k<row.length;k+=4)
    assert.ok(Math.max(Math.abs(row[k]),Math.abs(row[k+2]))>3510);
}

// Render a 70° panorama at the terrace. A missing column exposes the
// sky. Check visible pixels of each new slope, not just its summit.
function skyline(angle,eye=mount) {
  const w=1401,h=131,frame=new Uint32Array(w*h),surface=raster(w,h,frame);
  const sin=Math.sin(angle),cos=Math.cos(angle);
  const project=(k,x,y,z)=>{
    x-=eye.x;z-=eye.z;
    p[k]=cos*x+sin*z;p[k+1]=y-eye.y;p[k+2]=sin*x-cos*z;
  };
  surface.begin(1000,.12);
  softwareRidges({...eye,yaw:angle},fair,{ambient:[1,1,1],sun:[0,1,0],beam:[1,1,1]},
    project,p,surface,()=>0xffffffff,.71);
  const heights=[],visible=new Map();
  for(let x=0;x<w;x++) {
    let top=h;
    for(let y=0;y<h;y++) {
      const tag=frame[y*w+x]>>>24;
      if(!tag) continue;
      top=Math.min(top,y);
      visible.set(tag,(visible.get(tag)||0)+1);
    }
    assert.ok(top<h);
    heights.push(top);
  }
  return {visible,centre:heights[700],top:Math.min(...heights),relief:Math.max(...heights)-Math.min(...heights)};
}
const panorama=skyline(BELWEDER.yaw);
// Facing back across the lake, the Dniester foreland sits below eye
// level (centre row 65) but still has individual wooded interfluves.
assert.ok(panorama.top>65 && panorama.relief>=2 && panorama.relief<9);
for(const tag of [248,249,250]) assert.ok(panorama.visible.get(tag)>300);
const southView=skyline(yaw);
assert.ok(southView.top<50 && southView.relief>=10);
for(const layer of [-3,-2,-1,0,1,2,3]) {
  for(const compass of [315,0,45,90]) {
    const angle=(compass-90)*Math.PI/180;
    assert.equal(mountainWeight(layer,angle),0);
    assert.equal(mountainWeight(layer,angle+2*Math.PI),0);
  }
  assert.equal(mountainWeight(layer,yaw),1);
}
// The survey puts the distant plain roughly 0.4 degrees below the
// horizontal. At focal length 1000, this is about seven pixels down.
for(const compass of [315,0,45,90]) {
  const {centre}=skyline((compass-90)*Math.PI/180);
  assert.ok(centre>=69 && centre<=79);
}
for(const tag of [244,245,246,247]) assert.ok(southView.visible.get(tag)>1000);

// Keep the mountain front to the traveller’s right all the way east.
// Measure from the changing viewpoint, not just the centre of the estate.
import {regionalSites} from '../src/regionPlan.js';
for(const [name,y] of [['monastery',-18],['lisznia',-35],['drohobycz',-55],['station',-60]]) {
  const [x,z]=regionalSites[name],eye={x,y,z};
  const north=skyline(-Math.PI/2,eye),east=skyline(0,eye);
  const south=skyline(yaw,eye);
  assert.ok(north.centre>52 && east.centre>52,name+' must be open to the north and east');
  assert.ok(south.centre<45,name+' should retain its Beskid prospect');
}

// Exercise the actual fronts, including the combined rain/snow case.
// Each successive range loses contrast sooner than the one before it.
import {estateClock} from '../src/daylight.js';
import {weatherModes} from '../src/weather.js';
const clock=estateClock(new URLSearchParams('time=10:30&date=04-18&wind=0&lapse=0'),()=>0);
const views={};
for(const mode of Object.keys(weatherModes)) {
  clock.setWeather(mode);
  const report=clock.weather;
  const road=ridgeVisibility(-45,report),hill=ridgeVisibility(mount.y,report);
  for(const values of [road,hill]) {
    assert.ok(values.every((v,i)=>v>=0 && v<=1 && (!i || v<=values[i-1])),mode);
  }
  assert.ok(road.every((v,i)=>v<=hill[i]),mode);
  views[mode]=hill;
}
for(const mode of ['light','drizzle','flurries','overcast','mist']) {
  assert.ok(views[mode][0]>.2 && views[mode][3]<views.clear[3],mode);
}
for(const mode of ['snow','heavy','sleet']) {
  assert.ok(views[mode][0]>0 && views[mode][0]<views.light[0] && views[mode][3]===0,mode);
}
for(const mode of ['blizzard','fog']) assert.deepEqual(views[mode],[0,0,0,0]);
