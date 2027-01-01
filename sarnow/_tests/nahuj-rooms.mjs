import test from 'node:test';
import assert from 'node:assert/strict';
import {villages,nahujVisit,nahujOnFoot,nahujShelter} from '../src/districtVillages.js';
import {ground,terrain,views,canStand} from '../src/estate.js';
import {buildNahujRoom} from '../src/nahujRooms.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {createHusbandry} from '../src/husbandry.js';
import {nahujPlots} from '../src/districtFields.js';

const {lots}=villages.find(v=>v.slug==='nahujowice');
const buildings=lots.filter(p=>['school','forge','forestry'].includes(p[4])||p[7]==='smithHome');
test('Six direct visits share dry, walkable floors and the existing street stops',()=>{
  for(const id of ['nahujowice','nahujowice-upper','nahujowice-school','nahujowice-forestry','sloboda-forge','sloboda-house']){
    const visit=nahujVisit(id+'-interior'),{x,z,street}=visit;
    assert.ok(views.some(v=>v.slug===street));
    assert.ok(canStand(x,z)&&!canStand(x,z,true)&&nahujOnFoot(x,z),id);
    assert.ok(nahujShelter(visit)&&!nahujShelter({...visit,aerial:true}));
    assert.ok(Math.abs(ground(x,z)-terrain(x,z))<.19);
  }
  assert.equal(nahujVisit('court'),undefined);
});
test('Four open doorways, no gap at a window, no walking through desks or the hearth',()=>{
  assert.equal(buildings.length,4);
  for(const [x,z,w,d,kind,,,role] of buildings){
    for(let u=-w/2-3;u<=.1;u+=.11)assert.ok(canStand(x+u,z),[kind,u]);
    assert.ok(!canStand(x-w/2,z,true));
    assert.ok(!canStand(x,z+d/2));
    assert.equal(canStand(x+w/2,z),role==='smithHome');
    assert.ok(Math.abs(ground(x,z)-terrain(x,z)-.14)<1e-5);
    assert.equal(nahujShelter({x:x-w/2-1,z}),false);
    const [u,v]=({school:[-4.35,2],forestry:[-3.7,2.49],forge:[1.9,2.92],house:[-1.99,-2.72]})[kind];
    assert.ok(!canStand(x+u,z+v),[kind,u,v]);
  }
});
test('Street rooms retain fittings in Basic and bounded, finite close detail',()=>{
  let basic;
  const cells=collectExteriors(()=>{
    basic=localMesh(()=>{for(const p of buildings)assert.ok(buildNahujRoom(p,0,-1));}).data;
  });
  assert.equal(cells.length,4);
  const near=localMesh(()=>{for(const c of cells)for(const f of c.parts)f();}).data;
  for(const m of [basic,near]){
    assert.ok(m.count/3>1000&&m.count/3<9000,m.count/3);
    for(let i=0;i<m.count*5;i+=5)assert.ok(Number.isFinite(m.xyz[i]+m.xyz[i+1]+m.xyz[i+2]));
  }
});
test('Grazing, field work and household fowl respect seasons and visibility limits',()=>{
  const home=lots.find(p=>p[7]==='smithHome');
  for(const software of [true,false]){
    const collect=createHusbandry(software);
    const at=(x,z,day,minutes=740)=>{
      const found=[];
      collect({x,z,y:terrain(x,z)+1.6},26,minutes,{day},false,()=>true,1,a=>found.push({...a}));
      assert.ok(found.length<=(software?6:12));
      return found;
    };
    assert.ok(at(home[0],home[1],219).some(a=>a.kind==='hen'));
    assert.ok(!at(home[0],home[1],219,50).length);
    const work=new Set();
    for(const p of nahujPlots){
      const x=(p.minX+p.maxX)/2,z=(p.minZ+p.maxZ)/2;
      const herd=a=>a.kind==='cow'||a.kind==='sheep';
      if(at(x,z,219).some(herd))work.add('herd');
      for(const a of at(x,z,p.kind==='grain'?219:166))work.add(a.tool);
      assert.ok(!at(x,z,32).some(herd));
    }
    for(const t of ['herd','rake','sickle'])assert.ok(work.has(t),t);
  }
});
