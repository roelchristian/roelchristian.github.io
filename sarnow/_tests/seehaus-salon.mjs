import assert from 'node:assert/strict';
import {test} from 'node:test';
import {localMesh} from '../src/mesh.js';
import {toHill,house,fromHill} from '../src/grounds.js';
import {seeRooms,seeWalls,buildSeePlan} from '../src/seePlan.js';
import {seeFurniture,buildSeeFurniture} from '../src/seeFurniture.js';
import {seeClear,seeRoom} from '../src/seeAccess.js';

const room=(a,b)=>{
  const [x,z]=toHill(b,10.4-a);
  return seeRoom({x,z});
};
function walk(a,b,c,d) {
  const n=Math.ceil(Math.hypot(c-a,d-b)*20);
  for(let i=0;i<=n;i++) {
    const x=a+(c-a)*i/n,y=b+(d-b)*i/n;
    assert(seeClear(...toHill(y,10.4-x)),`Blocked at ${x}, ${y}`);
  }
}

test('The cross hall, salon and both private apartments retain their own circulation',()=>{
  const salon=seeRooms.find(r=>r[4]==='Lake salon');
  assert.equal(salon[2]-.15-4,6);
  assert.equal(salon[3]-salon[1]-.4,10.1);
  assert.equal(room(12.38,0),'Cross hall');
  assert.equal(room(2,-8.5),'Breakfast room');
  assert.equal(room(2,-21),'Private salon');
  assert.equal(room(2,8),'Private salon');
  assert.equal(room(13,23),'Day nursery');
  walk(12.38,-6,12.38,6);
  walk(15.75,0,4,0);
  walk(4.68,-6,4.68,6);
  walk(2.41,-17.85,2.41,-19.65);
  assert(!seeClear(...toHill(-11.95,10.4-2.41)));
  walk(2.41,11.48,2.41,12.45);
  for(const side of [-1,1]) walk(.72,7.47*side,2.06,7.47*side);
});

test('Breakfast service reaches eight seats without crossing the vestibule',()=>{
  walk(20.06,-7.15,4.23,-7.15);
  const seats=seeFurniture.filter(([x,y,r,s])=>x<5.25 && y>-11.8 && s< -5.45 &&
    Math.abs((r-x)*(s-y)-.52*.48)<1e-5);
  assert.equal(seats.length,8);
  for(const [i,[x,y,r,s]] of seeFurniture.entries()) {
    const overlaps=([a,b,c,d])=>a<r-.001 && b<s-.001 && c>x+.001 && d>y+.001;
    assert(!seeWalls.some(overlaps) && !seeFurniture.slice(i+1).some(overlaps),`Overlap at ${x}, ${y}`);
  }
});

test('The lake salon has a lowered ceiling and the principal mesh fits the prior triangle budget',()=>{
  const p=localMesh(buildSeePlan).data,f=localMesh(buildSeeFurniture).data;
  assert((p.count+f.count)/3<=46764);
  let ceiling=false;
  for(let i=0;i<p.count;i++) {
    const z=p.xyz[i*5+1]-house.floor;
    if(Math.abs(z-4.75)>.001) continue;
    const [u,v]=fromHill(p.xyz[i*5],p.xyz[i*5+2]);
    if(Math.abs(u)<5.26 && v>0 && v<6.81) ceiling=true;
  }
  assert(ceiling);
});
