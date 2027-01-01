import assert from 'node:assert/strict';
import {canStand,shore,terrain,views,wadeDepth} from '../src/estate.js';
import {createBoat,boardingDock,boardBoat,nearDock,stepBoat,leaveBoat} from '../src/rowing.js';

for(const inside of [false,true]) for(const dt of [.1,1/60]) {
  const boat=createBoat(inside);
  const label=inside?'Boathouse':'Landing';
  const start=views.find(v=>v.label===label);
  assert.equal(boardingDock(boat,start.x,start.z)?.label,label);
  assert.equal(boardingDock(boat,boat.x,boat.z),null);
  for(const destination of ['Island',label]) {
    boardBoat(boat);
    assert.ok(boat.aboard && !boat.home);
    assert.equal(boardingDock(boat,start.x,start.z),null);
    // A steady course from either berth reaches the opposite pier. Holding
    // forward at the piles must never put the boat through the deck.
    for(let i=0;i<40/dt;i++) {
      stepBoat(boat,dt,1);
      if(i===Math.round(10/dt)) {
        assert.equal(leaveBoat(boat),null);
        assert.ok(boat.aboard && boat.speed>3);
      }
    }
    assert.equal(boat.speed,0);
    assert.equal(nearDock(boat)?.label,destination);
    const dock=leaveBoat(boat);
    assert.ok(!boat.aboard && canStand(dock.x,dock.z));
    assert.equal(wadeDepth(dock.x,dock.z),null);
    assert.equal(boardingDock(boat,dock.x,dock.z),dock);
    if(destination==='Island') assert.equal(boardingDock(boat,start.x,start.z),null);
    const moored={...boat};
    stepBoat(boat,.1,1,1);
    assert.deepEqual(boat,moored);
  }
  assert.deepEqual(boat,createBoat(inside));
}

for(const [x,z,yaw,blocked,inside=false] of [
  [-80,370,Math.PI,b=>terrain(b.x,b.z)<=-.85 && b.z>410], // island shore
  [12,365,Math.PI/2,b=>shore(b.x,b.z)<=-5.8 && b.x>60], // mainland
  [-31,343,0,b=>b.z>=322.9 && b.z<323],                 // boat shed
  [14,355,0,b=>b.z>=328.3 && b.z<329],                   // Seehalle
  [0,360,0,b=>b.z>=349.3 && b.z<350,true]              // moored skiff
]) {
  const boat=createBoat(inside);
  boardBoat(boat);
  Object.assign(boat,{x,z,yaw});
  for(let i=0;i<240;i++) stepBoat(boat,.1,1);
  assert.ok(blocked(boat) && !boat.speed);
  assert.equal(leaveBoat(boat),null);
  stepBoat(boat,.1,-1);
  assert.ok(boat.speed<0);
  stepBoat(boat,.5,0,1);
  assert.ok(boat.yaw>yaw && !boat.speed);
}
console.log('Both skiffs passed round trips, docking, steering, reversing and obstacle checks.');

// The jetty, path and boathouse door must remain usable once the trees
// and the furniture have been placed. Keep the two wells closed to walkers.
const {buildPark}=await import('../src/park.js');
const {islandWalk,islandPier}=await import('../src/island.js');
const {ground,onIsland}=await import('../src/estate.js');
buildPark();
for(const route of [
  [[-31,289],[-31,315]],
  [[islandPier.x,islandPier.z],...islandWalk,[-98,450]]
]) {
  let prev=ground(...route[0]);
  for(let i=1;i<route.length;i++) {
    const [a,b]=route[i-1], [c,d]=route[i];
    const count=Math.ceil(Math.hypot(c-a,d-b)*10);
    for(let j=0;j<=count;j++) {
      const x=a+(c-a)*j/count,z=b+(d-b)*j/count;
      assert.ok(canStand(x,z),'Blocked at '+x+', '+z);
      assert.equal(wadeDepth(x,z),null);
      assert.ok(Math.abs(ground(x,z)-prev)<.26);
      prev=ground(x,z);
      if(z>390) assert.ok(onIsland(x,z));
    }
  }
}
for(const [x,z] of [[-28.8,315],[-33.2,315],[-101.4,427],[-96,398],[-99,390]])
  assert.ok(!canStand(x,z));
console.log('Boathouse approach, island jetty and woodland path passed.');
