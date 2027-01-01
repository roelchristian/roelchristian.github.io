import assert from 'node:assert/strict';
import {terraceViews,terracePaths,flights,tread,beds,terraceBlocked} from '../src/terracePlan.js';
import {buildTerraces} from '../src/terraceGarden.js';
import {lift} from '../src/gradeField.js';
import {localMesh} from '../src/mesh.js';
import {ground,terrain,canStand,views} from '../src/estate.js';
import {matches} from '../src/map.js';
import {planRoute} from '../src/mapRoutes.js';

const near=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' vs '+b);
for(const [top,end,level] of [[24,100,26.3],[116,140,21.5],[160,179,15.5]]){
  for(let z=top;z<=end;z+=2)for(let x=-40;x<=40;x+=4)
    near(terrain(x,z)+lift(x,z),level);
}
for(const f of flights){
  near(tread(f,f.foot),f.level-.15*f.steps);
  for(const [a,b] of f.runs){
    for(const x of [a+1,(a+b)/2,b-1]){
      for(let i=0;i<=(f.foot-f.top)*10;i++){
        const z=f.top+i/10;
        near(ground(x,z)+lift(x,z),tread(f,z)+.065);
        assert(canStand(x,z),'Stair obstruction at '+[x,z]);
        assert(!canStand(x,z,true));
      }
    }
  }
}
for(const [flight,start] of [146,156.8,166,175.5].entries())for(let i=0;i<=50;i++){
  const x=-start-i*.1;
  near(ground(x,96.75)+lift(x,96.75),26.39-1.5795*(flight+i/50));
  assert(canStand(x,96.75)&&!canStand(x,96.75,true));
}
for(const p of [[0,54],[0,150],[30,108],[30,150],[34,128],[-34,128]])assert(!canStand(...p));
for(const {p,kind} of beds){
  assert.deepEqual(p[0],p.at(-1));
  const [x,z]=p.reduce(([a,b],[u,v])=>[a+u/p.length,b+v/p.length],[0,0]);
  for(const side of [-1,1])assert.equal(terraceBlocked(side*x,z),kind!=='green');
}
for(const [line] of terracePaths)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(x-u,z-v)*2);
  for(let j=0;j<=n;j++)assert(canStand(x+(u-x)*j/n,z+(v-z)*j/n),'Blocked walk '+line);
}
for(const v of terraceViews){
  assert(matches(v.label).includes(views.indexOf(v)));
  const r=planRoute(views[2],v);
  assert(!r.via&&r.points.length>1&&r.points.every(([x,z])=>canStand(x,z)));
}
const {data}=localMesh(buildTerraces);
assert(data.count>0&&data.count/3<50000);
for(let i=0;i<data.count;i++){
  const k=i*20;
  assert(Number.isFinite(data.xyz[i*5]+data.xyz[i*5+1]+data.xyz[i*5+2]));
  assert(data.bytes[k+12]||data.bytes[k+13]||data.bytes[k+14],String(data.xyz.slice(i*5,i*5+3)));
}
console.log('Three terraces, eleven main flights, lime walk, pools, grass steps and garden walks passed.',data.count/3,'triangles');
