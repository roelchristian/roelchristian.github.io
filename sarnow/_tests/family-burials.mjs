import assert from 'node:assert/strict';
import {buildPark} from '../src/park.js';
import {localMesh} from '../src/mesh.js';
import {buildFuneraryInterior,buildFuneraryExterior} from '../src/funeraryChapel.js';
import {buildFamilyVault,tombs,tablets,vaultDepth} from '../src/familyVault.js';
import {buildCrypt,cryptFloor} from '../src/gardenCrypt.js';
import {graves,gate} from '../src/burialPlan.js';
import {family,funeral,funeralSite,vault,vaultHatch,hatch,crypt,chapelDoors,churchDoor,churchFloor,crossThreshold,inNave} from '../src/churchPlan.js';
import {canStand,ground,terrain,views} from '../src/estate.js';
import {funeralPath,funeralView} from '../src/villagePlan.js';
import {indoorBounds,mapFloors} from '../src/indoorMap.js';
import {matches} from '../src/map.js';
import {position,resumePosition} from '../src/tourState.js';
import {travel,eyeHeight} from '../src/travel.js';

const site=funeralSite(terrain);
for(const build of [buildCrypt,()=>buildFamilyVault(site),()=>buildFuneraryExterior(site),()=>buildFuneraryInterior(site)]) {
  const {data}=localMesh(build);
  assert(data.count>0 && data.count%3===0);
  for(let i=0;i<data.count;i++) for(let j=0;j<3;j++) assert(Number.isFinite(data.xyz[i*5+j]));
}
function walk(c,x,z) {
  c.yaw=Math.atan2(x-c.x,c.z-z);
  travel(c,Math.hypot(c.x-x,c.z-z)/2.65,{f:1},{});
  assert(Math.hypot(c.x-x,c.z-z)<.001,'Blocked at '+[c.x,c.z]+' heading for '+[x,z]);
}
function enter(c,door,entering=true) {
  assert.equal(churchDoor(c),door===hatch || chapelDoors.includes(door) ? null : door);
  assert.equal(churchDoor(c,true),null);
  Object.assign(c,crossThreshold(entering,door));
  if(c.inChurch) {
    assert(inNave(c.x,c.z,c.parish));
    c.y=churchFloor(c.parish,c.x,c.z,terrain)+eyeHeight(false);
    const copy=resumePosition(position(c,false,false));
    if(c.parish===family || c.parish===crypt){
      assert.equal(copy.label,c.parish===family?'Chapel':funeralView.label);
      assert(!copy.inChurch);
      return;
    }
    assert.equal(copy.parish,c.parish);
    assert.equal(copy.y,c.y);
    const b=indoorBounds(copy);
    assert(Math.abs(copy.x-b.x)<b.height/2 && Math.abs(copy.z-b.z)<b.width/2);
  }
}
const c={label:'Chapel',boats:[],x:84,z:150};
enter(c,chapelDoors[0]);
walk(c,84,136.2);
assert.equal(churchDoor(c),null);
walk(c,85.2,136.2);
enter(c,hatch);
assert.equal(c.y,cryptFloor+eyeHeight(false));
assert.equal(c.parish,crypt);
assert.equal(mapFloors(c).current,0);
walk(c,83.7,136.2);
assert.equal(churchDoor(c),null);
assert(!inNave(84,133.6,crypt));
assert(!inNave(86,136.2,crypt));
walk(c,85.05,136.2);
enter(c,hatch,false);
assert.equal(c.parish,family);
assert.equal(mapFloors(c).current,1);
walk(c,84,136.2);
walk(c,84,146.5);
enter(c,chapelDoors[0],false);
assert.equal(churchDoor(c),null);

buildPark();
for(const g of graves) {
  const dx=Math.abs(g.x-site.x)-g.width/2;
  assert(dx>3.3 || g.z<site.z-4.8 || g.z-g.length>site.z+4.65);
  assert(dx>1 || g.z<site.z || g.z-g.length>funeralPath[0][1]-.18);
}
assert(matches('kaplica grobowa').includes(views.indexOf(funeralView)));
assert(matches('family vault').includes(views.indexOf(funeralView)));
const a={...funeralView,boats:[],x:gate[0],z:gate[1]};
walk(a,-824,-75);
walk(a,...funeralPath[0]);
walk(a,funeralView.x,funeralView.z);
assert(canStand(a.x,a.z,true));
walk(a,site.x,site.z+5.19);
assert(!canStand(a.x,a.z,true));
assert(ground(a.x,a.z)>terrain(a.x,a.z));
enter(a,funeral);
assert.equal(a.y,site.y+eyeHeight(false));
assert.equal(churchDoor(a),null);
assert.deepEqual(tombs,[
  ['Władysław Franciszek','Sarnowski','1763–1833'],
  ['Aleksander Ksawery','Sarnowski','1797–1866']
]);
assert.deepEqual(tablets,[
  ['Franciszek Ksawery','Sarnowski','1724–1798'],
  ['Aniela','Sarnowska','1806–1881']
]);
assert.equal(mapFloors(a).current,1);
walk(a,site.x,site.z+.85);
enter(a,vaultHatch);
assert.equal(a.parish,vault);
assert(Math.abs(a.y-site.y+vaultDepth-eyeHeight(false))<1e-6);
assert.equal(mapFloors(a).current,0);
assert.equal(mapFloors(a).levels[1].state.parish,funeral);
assert(!inNave(site.x,site.z,vault)); // stair
for(const s of [-1,1]) {
  assert(!inNave(site.x+1.94*s,site.z-1.95,vault));
  walk(a,site.x+1.12*s,site.z-1.95);
  assert.equal(churchDoor(a),null);
  walk(a,site.x+1.12*s,site.z+1.95);
  walk(a,site.x,site.z+1.95);
  walk(a,site.x+1.12*s,site.z+1.95);
  walk(a,site.x+1.12*s,site.z-1.95);
  walk(a,site.x,site.z-1.95);
}
enter(a,vaultHatch,false);
assert.equal(a.parish,funeral);
assert.equal(a.y,site.y+eyeHeight(false));
walk(a,site.x,site.z-2);
assert(!inNave(site.x,site.z-3,funeral));
assert(!inNave(site.x+1.5,site.z-.5,funeral));
walk(a,site.x,site.z+3.61);
enter(a,funeral,false);
assert(canStand(a.x,a.z,true));
assert.equal(churchDoor(a),funeral);
console.log('Family burial places, cemetery walk, doors, map, landings and reload passed.');
