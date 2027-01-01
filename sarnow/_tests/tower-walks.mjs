import assert from 'node:assert/strict';
import test from 'node:test';
import {towerWalks,towerGrade,towerStep,towerBlocked} from '../src/towerWalkPlan.js';
import {bosquetPaths,bosquetBlocked,drawBosquets} from '../src/bosquetsPlan.js';
import {buildTowerWalks} from '../src/bosquets.js';
import {lift} from '../src/gradeField.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {canStand,ground,terrain} from '../src/estate.js';

const world=(x,z)=>ground(x,z)+lift(x,z);
for(const {s,line,bend,terrace,flights} of towerWalks){
  const side=s<0?'north':'south';
  test(side+' walk has one outward turn at the original bend and a continuous walking route',()=>{
    assert.deepEqual(line[0],[140*s,87.3]);
    assert.deepEqual(line.at(-1),[156.5*s,257.4]);
    assert(line.some(([x,z])=>x===140*s && z===232));
    assert(bosquetPaths.some(([l,w])=>l===line&&w===5.5));
    let previous;
    for(let j=1;j<line.length;j++){
      const [a,b]=line[j-1],[u,v]=line[j],n=Math.ceil(Math.hypot(a-u,b-v)*4);
      for(let k=0;k<=n;k++){
        const x=a+(u-a)*k/n,z=b+(v-b)*k/n,h=world(x,z);
        assert(s*x>=140 && (z>=232||x===s*140));
        assert(canStand(x,z),'obstruction at '+[x,z]);
        assert(previous===undefined||Math.abs(h-previous)<.125,'abrupt grade at '+[x,z]);
        previous=h;
      }
    }
    for(const chord of bend){
      for(const [x,z] of chord)assert(bosquetBlocked(x,z),'missing parapet '+[x,z]);
    }
    for(const [x,z] of [[s*140,232],[s*156.5,251]]){
      assert(Math.abs(world(x,z)-terrace)<.005);
      assert(Math.abs(towerGrade(x,z,30)+lift(x,z)-terrace)<.005);
    }
  });
  test(side+' stairs share their levels, cheeks and foot-only status in both directions',()=>{
    for(const {x,top,foot,level,lower,w} of flights){
      const z=(top+foot)/2;
      assert(!towerBlocked(x,z,false)&&towerBlocked(x,z,true));
      assert(!canStand(x,z,true));
      assert(towerBlocked(x+w/2,z,false));
      for(const [v,h] of [[top,level],[foot,lower]]){
        assert(Math.abs(towerStep(x,v)+lift(x,v)-h)<.001);
        assert(Math.abs(world(x,v)-h)<.001);
      }
    }
  });
  test(side+' walkway appears on the small and large maps',()=>{
    for(const scale of [.2,1,4]){
      let found=false;
      drawBosquets({line:points=>{if(points===line)found=true;},ellipse(){},rect(){}},scale);
      assert(found);
    }
  });
}
test('Terrace stonework, seats and lime trees are present in the shared estate mesh',()=>{
  const {data}=localMesh(()=>collectExteriors(()=>buildTowerWalks(terrain)));
  assert(data.count>0&&data.count/3<11000);
  const found=new Set();
  for(let i=0;i<data.count;i++){
    const x=data.xyz[5*i],y=data.xyz[5*i+1],z=data.xyz[5*i+2];
    assert(Number.isFinite(x+y+z));
    if(Math.abs(x)>158&&z>246&&z<254&&data.bytes[20*i+19]===16)found.add(Math.sign(x));
  }
  assert.equal(found.size,2);
});

test('The lower crosswalks meet both arbours on one level',()=>{
  for(const s of [-1,1]){
    let h=world(s*84,169.5);
    for(let n=1;n<=560;n++){
      const x=s*(84+n/10),y=world(x,169.5);
      assert(canStand(x,169.5),'crosswalk obstruction at '+x);
      assert(Math.abs(y-15.5)<.001 && Math.abs(y-h)<.001,'crosswalk lip at '+x+' '+h+' to '+y);
      h=y;
    }
  }
});

test('The northern descent has two level stone rests and the south stair climbs to its original prospect',()=>{
  const [north,south]=towerWalks;
  const runs=north.flights.slice(1,-1);
  assert.deepEqual(runs.map(f=>f.n),[16,16,16]);
  assert.equal(runs[0].top,182);
  assert(Math.abs(runs.at(-1).foot-204.8)<1e-6);
  for(const [i,f] of runs.slice(0,2).entries()){
    assert(Math.abs(runs[i+1].top-f.foot-1.8)<1e-6);
    assert(towerBlocked(f.x+f.w/2,f.foot+.9,false));
    assert(!canStand(f.x,f.foot+.9,true));
    for(let j=1;j<18;j++)assert(Math.abs(world(f.x,f.foot+j/10)-f.lower)<.001);
  }
  assert.equal(south.flights[1].lower,19.6);
  assert.equal(south.flights[1].foot,192.4);
});
