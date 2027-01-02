import {test} from 'node:test';
import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {buildLoggias} from '../src/palaceLoggias.js';
import {buildEsplanade} from '../src/esplanade.js';
import {arcadePoint,arcadeBays,arcadeBlocked,upperLoggia} from '../src/loggiaPlan.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';

test('both galleries keep open centres and dressed coping at every radial joint',()=>{
  let cells;
  const {data}=localMesh(()=>{cells=collectExteriors(buildLoggias);});
  const points=new Set();
  const key=(x,y,z)=>[x,y,z].map(v=>Math.round(1000*v)).join('/');
  function inspect(mesh){
    const {xyz}=mesh.pack();
    for(let i=0;i<mesh.count*5;i+=5){
      const x=xyz[i],y=xyz[i+1],z=xyz[i+2];
      assert.ok(Number.isFinite(x+y+z));
      if(mesh===data)points.add(key(x,y,z));
      const h=y-palaceFloor;
      if(z>45.4 && z<79 && Math.abs(x)>106 && Math.abs(x)<131.5 &&
        ((h>.1&&h<1.4)||(h>storey+.1&&h<storey+1.4))){
        const radius=z<55.5?Math.abs(Math.abs(x)-109.5):Math.abs(Math.hypot(Math.abs(x)-132,z-55.5)-22.5);
        assert.ok(radius>1.45,'obstruction in gallery');
      }
    }
  }
  inspect(data);
  for(const k of ['parts','finish'])inspect(localMesh(()=>{
    for(const cell of cells)for(const draw of cell[k])draw();
  }).data);
  for(const sign of [-1,1])for(let j=1;j<2*arcadeBays;j++){
    const t=j/(2*arcadeBays),[x,z]=arcadePoint(t);
    assert.ok(!arcadeBlocked(sign*x,z)&&upperLoggia(sign*x,z));
    for(const side of [-1,1])for(const h of [0,storey]){
      const [a,b]=arcadePoint(t,side*(.936+.186/2.5));
      assert.ok(points.has(key(sign*a,palaceFloor+h+1.152,b)));
    }
  }
});

test('the esplanade retains a lowered mortar bed beneath chamfered coping',()=>{
  const {data}=localMesh(buildEsplanade);
  const {xyz}=data.pack(),levels=new Set();
  for(let i=0;i<data.count*5;i+=5)
    if(xyz[i]>6.4 && xyz[i]<50 && Math.abs(xyz[i+2]-18)<.3)
      levels.add(Math.round((xyz[i+1]-palaceFloor)*1000));
  for(const h of [1152,1158,1174])assert.ok(levels.has(h));
});
