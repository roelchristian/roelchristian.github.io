import assert from 'node:assert/strict';
import {mount,inReach,bearing,lensAngle} from '../src/telescope.js';
import {hillViews} from '../src/hillWalk.js';
import {hillHeight} from '../src/hillPlan.js';
import {terrain,ground,canStand,views} from '../src/estate.js';
import {matches} from '../src/map.js';
import {buildPark} from '../src/park.js';
import {raster} from '../src/raster.js';

buildPark();
const start=hillViews[0],camera={...start,y:ground(start.x,start.z)+1.73};
assert.ok(inReach(camera));
assert.equal(matches('telescope')[0],views.indexOf(start));
assert.ok(!inReach({...camera,y:23}) && !inReach({...camera,x:camera.x+12}));
assert.ok(!canStand(mount.x,mount.z));
for(const fov of [45,57,90]) for(const zoom of [2,8,20]) {
  const angle=lensAngle(fov,zoom);
  assert.ok(Math.abs(Math.tan(fov*Math.PI/360)/Math.tan(angle*Math.PI/360)-zoom)<1e-9);
}
for(const [i,[x,z,y]] of [[0,-10,33],[-91,436,4],[-698,-96,5]].entries()) {
  const {yaw,pitch}=bearing(i),d=Math.hypot(x-mount.x,z-mount.z);
  const test=(t)=>[mount.x+t*Math.sin(yaw),mount.z-t*Math.cos(yaw),mount.y+t*Math.tan(pitch)];
  const [a,b,h]=test(d);
  assert.ok(Math.hypot(a-x,b-z,h-y)<.01);
  for(let t=1;t<d;t++) {
    const [u,v,w]=test(t);
    assert.ok(w>terrain(u,v),'Obstructed sight '+i+' at '+t);
  }
}
for(const [x,z] of [[1080,-665],[1080,-240],[980,140]]) assert.ok(hillHeight(x,z,20)>26);
assert.equal(hillHeight(0,0,22),22);

// The tube must not occlude the software view. Restore normal clipping on exit.
const pixels=new Uint32Array(81),frame=raster(9,9,pixels);
for(const clip of [.12,2.4,undefined]) {
  frame.begin(8,clip);
  for(const z of [5,.45]) frame.draw([-2,-2,z,2,-2,z,0,2,z],z===5?1:2);
  assert.equal(pixels[40],clip===2.4?1:2);
}
console.log('Telescope location, magnification, unobstructed bearings, southern slopes and clipping passed.');
