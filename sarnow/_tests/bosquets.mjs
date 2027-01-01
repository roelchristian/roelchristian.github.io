import assert from 'node:assert/strict';
import test from 'node:test';
import {bosquetRooms,bosquetPaths,bosquetHedges,bosquetViews,bosquetBlocked,bosquetNames,
  drawBosquets,labyrinthX} from '../src/bosquetsPlan.js';
import {buildBosquets} from '../src/bosquets.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';
import {lift} from '../src/gradeField.js';

test('The six gardens and two alleys share unobstructed through paths',()=>{
  assert.deepEqual(bosquetRooms.map(r=>r.kind),['fountain','grove','labyrinth','grove','fountain','theatre']);
  const ends=[];
  for(const [line,width] of bosquetPaths) {
    if(width===8)ends.push(line.at(-1));
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i];
      const n=Math.ceil(Math.hypot(a-x,b-z)*4);
      assert(n>0);
      for(let k=0;k<=n;k++){
        const u=x+(a-x)*k/n,v=z+(b-z)*k/n;
        assert(!bosquetBlocked(u,v),'Path blocked at '+[u,v]);
      }
    }
  }
  assert.deepEqual(ends,[[-330,85.5],[330,85.5]]);
  for(const {x,z,label} of bosquetViews){
    assert(!bosquetBlocked(x,z));
    assert.equal(bosquetNames[label].length,2);
  }
  for(const {line:[[x,z],[u,v]]} of bosquetHedges)assert(bosquetBlocked((x+u)/2,(z+v)/2));
  assert(!bosquetBlocked(labyrinthX,49.5));
  assert(bosquetBlocked(labyrinthX,65.9));
  assert(bosquetBlocked(-182.5,49.5));
  assert(bosquetBlocked(237.5,49.5));
  assert(bosquetBlocked(296.5,40.25));
  for(const s of [-1,1])assert(bosquetBlocked(118.5*s,106));
});

test('Small-scale maps omit individual hedges, preserving all six enclosures',()=>{
  for(const scale of [.2,2]){
    let rooms=0,hedges=0;
    drawBosquets({rect:(x,z,w,d)=>{if(d===49)rooms++;},ellipse:()=>{},hedge:'green',
      line:(p,col)=>{if(col==='green')hedges++;}},scale);
    assert.equal(rooms,6);
    assert.equal(hedges>=bosquetHedges.length,scale>1);
  }
});

test('Both renderers share the garden silhouettes and horizontal fountain water',()=>{
  let cells;
  const mesh=localMesh(()=>cells=collectExteriors(()=>buildBosquets((x,z)=>
    (x<0?20:26.3)-lift(x,z))));
  function check({data:{count,xyz,bytes}}){
    assert(count>0);
    for(let i=0;i<count;i++){
      const x=xyz[i*5],y=xyz[i*5+1],z=xyz[i*5+2],k=i*20;
      assert(Number.isFinite(x+y+z));
      assert(bytes[k+12]||bytes[k+13]||bytes[k+14]);
      if(bytes[k+19]===20 && y+lift(x,z)<(x<0?21:27.3))
        assert(Math.abs(y+lift(x,z)-(x<0?20.42:26.72))<.002);
    }
    return count/3;
  }
  const triangles=check(mesh);
  assert(triangles<29000);
  assert.equal(cells.length,3);
  const detail=cells.reduce((sum,c)=>sum+check(localMesh(()=>c.parts.forEach(f=>f()))),0);
  assert(detail<1800);
});
