import assert from 'node:assert/strict';
import {levels} from '../src/schemePlan.js';
import {e2Plan} from '../src/e2Plan.js';
import {hearthBounds,palaceFires,fireDepth} from '../src/palaceFires.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';

const rect=(e,s,w,d)=>[e-w/2,s-d/2,e+w/2,s+d/2];
const gap=([a,b,c,d],[l,t,r,u])=>Math.max(a-r,l-c,b-u,t-d);
const inside=(q,e,s)=>e>=q[0]&&e<=q[2]&&s>=q[1]&&s<=q[3];
const levelOf=f=>f.y===palaceFloor?0:f.y===palaceFloor+storey?1:2;
const near=(a,b)=>Math.abs(a-b)<.001;
function clear(p,foot,own) {
  for(const r of [...p.walls,...p.furniture,...p.rails])
    if(r!==own)assert.ok(gap(foot,r)>=-.001,'overlap '+foot+' / '+r);
  for(const [e,s,side,w] of p.windows) {
    const cross='NS'.includes(side);
    assert.ok(gap(foot,rect(e,s,cross?w:.25,cross?.25:w))>=0,'window '+foot);
  }
  for(const [e,s,axis,w,,code] of p.openings) {
    const r=code==='-'?.12:w/2,along=axis==='E';
    const swing=rect(e+(along?0:r/2),s+(along?r/2:0),along?w+.12:r+.17,along?r+.17:w+.12);
    assert.ok(gap(foot,swing)>=0,'door '+foot+' / '+swing);
  }
}
for(const p of levels){
  const fixtures=palaceFires.filter(f=>levelOf(f)===p.level),bounds=hearthBounds(p.level);
  let i=0;
  for(const f of fixtures){
    const e=-11-f.z,s=f.x;
    if(f.kind==='insert'){
      const own=p.furniture.find(q=>near(f.dx?(q[0]+q[2])/2:(q[1]+q[3])/2,f.dx?e:s)&&inside(q,e-f.dz*.35,s+f.dx*.35));
      assert.ok(own,'missing stove '+[e,s]);
      clear(p,own,own);
      continue;
    }
    const foot=bounds[i++];
    assert.ok(fireDepth(f.kind)>0);
    // Test the full backing, including where a wall is split by a partition behind it.
    for(let j=-10;j<=10;j++){
      const u=f.width*j/20;
      assert.ok(p.walls.some(q=>inside(q,e+.105*f.dz+u*f.dx,s-.105*f.dx+u*f.dz)),'missing wall '+foot);
    }
    clear(p,foot);
    assert.ok(bounds.every(q=>q===foot||gap(foot,q)>.01));
    assert.ok(p.labels.every(([x,y])=>gap(foot,rect(x,y,.45,.45))>=0));
  }
  assert.equal(i,bounds.length);
  console.log('Floor',p.level,fixtures.length,'heating fixtures');
}
for(const upper of [false,true]){
  const p=e2Plan(upper);
  for(const [e,s,face,w,d] of p.items.filter(q=>q[5]==='stove')){
    assert.ok(face==='W'||face==='E');
    const back=e+(face==='W'?.76:-.76);
    const foot=rect(e,s,d,w);
    assert.equal(p.furniture.filter(q=>gap(foot,q)<0).length,1);
    assert.ok(p.walls.some(q=>inside(q,back,s-w/2)&&inside(q,back,s+w/2)));
    assert.ok([...p.walls,...p.lintels].every(q=>gap(foot,q)>=0));
  }
}
// Sweep an 80 cm load through the reading rooms, around the stair
// landing and past the chart table to the map-room corridor.
const route=[[-2,-43],[-1.46,-43],[-1.46,-46.47],[-5.25,-46.47],[-5.25,-50],
  [-3.06,-50],[-3.06,-61.35],[-3.06,-62.5],[1.4,-62.5]];
for(let i=1;i<route.length;i++){
  const [a,b]=route[i-1],[c,d]=route[i];
  const swept=rect((a+c)/2,(b+d)/2,Math.abs(c-a)+.8,Math.abs(d-b)+.8);
  assert.ok(levels[1].solids.every(q=>gap(swept,q)>=0),'blocked segment '+i);
}
// Freestanding hall stoves have no separate grate in the firing register.
for(const [level,e,s] of [[0,1.22,-8.5],[0,1.22,8.5],[1,20.77,-5.18]]){
  const p=levels[level],own=p.furniture.find(q=>inside(q,e,s));
  assert.ok(own);
  clear(p,own,own);
  assert.ok(p.walls.some(q=>inside(q,level?20:2,s)));
}
